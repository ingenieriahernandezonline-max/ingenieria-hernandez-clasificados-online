const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Primera API key (en Render): GEMINI_API_KEY
// Segunda API key (en Render): OPENROUTESERVICE_API_KEY

app.use(express.json({ limit: "15mb" }));
app.use(express.static(path.join(__dirname)));

app.get("/robots.txt", (req, res) => {
  const protocolo =
    req.headers["x-forwarded-proto"] || req.protocol || "https";
  const host = req.headers.host;
  res.type("text/plain");
  res.send(
    `User-agent: *\nAllow: /\nSitemap: ${protocolo}://${host}/sitemap.xml`
  );
});

app.get("/sitemap.xml", (req, res) => {
  const protocolo =
    req.headers["x-forwarded-proto"] || req.protocol || "https";
  const host = req.headers.host;
  const hoy = new Date().toISOString().split("T")[0];
  res.type("application/xml");
  res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${protocolo}://${host}/</loc>
    <lastmod>${hoy}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`);
});

async function llamarGemini(prompt, imagenBase64, mimeType) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Falta configurar GEMINI_API_KEY en Render");
  }

  const modelo = process.env.GEMINI_MODEL || "gemini-3.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const parts = [{ text: prompt }];
  if (imagenBase64 && mimeType) {
    parts.push({
      inlineData: {
        mimeType,
        data: imagenBase64
      }
    });
  }

  const respuesta = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts }],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: "application/json"
      }
    })
  });

  if (!respuesta.ok) {
    const detalle = await respuesta.text();
    throw new Error(`Error Gemini (${respuesta.status}): ${detalle}`);
  }

  const data = await respuesta.json();
  const texto = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  if (!texto) {
    throw new Error("Gemini devolvió respuesta vacía");
  }

  return {
    proveedor: "gemini",
    modelo,
    resultado: JSON.parse(texto)
  };
}

async function consultarOpenRouteService(ciudad = "Medellín") {
  const apiKey = process.env.OPENROUTESERVICE_API_KEY;
  if (!apiKey) {
    throw new Error("Falta configurar OPENROUTESERVICE_API_KEY en Render");
  }

  const url = `https://api.openrouteservice.org/geocode/search?api_key=${encodeURIComponent(
    apiKey
  )}&text=${encodeURIComponent(ciudad + ", Colombia")}&size=1`;

  const respuesta = await fetch(url);
  if (!respuesta.ok) {
    const detalle = await respuesta.text();
    throw new Error(`Error OpenRouteService (${respuesta.status}): ${detalle}`);
  }

  const data = await respuesta.json();
  const feature = data?.features?.[0];
  return {
    proveedor: "openrouteservice",
    ubicacionValidada: feature?.properties?.label || `${ciudad}, Colombia`,
    coordenadas: feature?.geometry?.coordinates || null
  };
}

app.post("/api/redactar-aviso", async (req, res) => {
  const {
    idea = "",
    categoria = "otros-clasificados",
    condicion = "Nuevo",
    ciudad = "Medellín",
    jas = "",
    precio = 0,
    imagenBase64 = "",
    mimeType = ""
  } = req.body || {};

  if (!idea.trim() && !imagenBase64) {
    return res
      .status(400)
      .json({ error: "Sube una foto o escribe una idea del aviso." });
  }

  const prompt = `Eres el redactor experto de 'Ingeniería Hernández Clasificados Online' en Colombia.
Analiza la foto (si viene adjunta) y los datos del clasificado individual.
Genera un JSON válido con exactamente estas claves:
- "titulo": título individual, claro y comercial (máximo 75 caracteres).
- "subcategoria": subcategoría corta acorde al producto o servicio.
- "descripcion": descripción completa, honesta y persuasiva en español de Colombia (máximo 250 caracteres), sin inventar datos falsos.
- "hashtags": arreglo de 3 a 5 hashtags relevantes (ej. ["#AntenasStarlink", "#Internet5G", "#Medellin", "#IngenieriaHernandez"]).

Datos del aviso:
- Idea base: ${idea || "Detectar directamente según la foto"}
- Categoría: ${categoria}
- Condición: ${condicion}
- Municipio / Ciudad: ${ciudad}
- JAS: ${jas || "No especificado"}
- Precio COP: ${Number(precio) > 0 ? "$" + precio + " COP" : "Consultar precio"}`;

  let geoInfo = null;
  if (process.env.OPENROUTESERVICE_API_KEY) {
    try {
      geoInfo = await consultarOpenRouteService(ciudad);
    } catch (errGeo) {
      console.warn("OpenRouteService no disponible:", errGeo.message);
    }
  }

  try {
    const salida = await llamarGemini(prompt, imagenBase64, mimeType);
    return res.json({
      ...salida,
      geo: geoInfo
    });
  } catch (errGemini) {
    return res.status(502).json({
      error: "No se pudo redactar el aviso con GEMINI_API_KEY.",
      detalleGemini: errGemini.message,
      geo: geoInfo
    });
  }
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
  console.log(
    `Servidor Ingeniería Hernández Clasificados Online activo en puerto ${PORT}`
  );
});
