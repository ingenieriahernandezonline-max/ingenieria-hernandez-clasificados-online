const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

// Variables de entorno en Render:
// GITHUB_TOKEN -> Token personal de GitHub con permiso Contents: Read & Write
// GITHUB_REPO -> "ingenieriahernandezonline-max/ingenieria-hernandez-clasificados-online"
// GITHUB_BRANCH -> "main"
// GITHUB_FILE_PATH -> "datavisos.json"
// GITHUB_UPLOADS_DIR -> "uploads"
// GEMINI_API_KEY -> Tu API key de Gemini
// GEMINI_MODEL -> "gemini-2.5-flash" (recomendado)
// OPENROUTESERVICE_API_KEY -> (opcional)
// RENDER_EXTERNAL_URL -> (opcional)

const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "";
const GITHUB_REPO =
  process.env.GITHUB_REPO ||
  "ingenieriahernandezonline-max/ingenieria-hernandez-clasificados-online";
const GITHUB_BRANCH = process.env.GITHUB_BRANCH || "main";
const GITHUB_FILE_PATH = process.env.GITHUB_FILE_PATH || "datavisos.json";
const GITHUB_UPLOADS_DIR = (process.env.GITHUB_UPLOADS_DIR || "uploads").replace(
  /^\/+|\/+$/g,
  ""
);
const ARCHIVO_LOCAL = path.join(__dirname, "datavisos.json");
const CARPETA_UPLOADS_LOCAL = path.join(__dirname, GITHUB_UPLOADS_DIR);

if (!fs.existsSync(CARPETA_UPLOADS_LOCAL)) {
  fs.mkdirSync(CARPETA_UPLOADS_LOCAL, { recursive: true });
}

app.use(express.json({ limit: "10mb" }));
app.use(express.static(path.join(__dirname)));

const CATEGORIAS_LOCANTO = [
  {
    id: "compraventa-celulares-tablets",
    nombre: "Compraventa: Celulares, Tablets y Tecnología",
    subcategorias: [
      "Celulares y Smartphones",
      "Tablets y iPads",
      "Cargadores, cables y power banks",
      "Accesorios móviles y audio"
    ],
    queIncluye:
      "Equipos móviles nuevos o usados, celulares Android o iPhone, tablets, cargadores, baterías externas y accesorios.",
    porQue:
      "Separa los equipos móviles y tablets de otros artículos para que quienes buscan teléfono o tablet encuentren el aviso rápido y Google indexe con palabras clave exactas."
  },
  {
    id: "internet-5g-starlink",
    nombre: "Internet 5G, Módems y Starlink",
    subcategorias: [
      "Routers y módems 5G desbloqueados",
      "Planes y SIM de datos móviles",
      "Antenas Starlink Mini y V4",
      "Activación y optimización de red"
    ],
    queIncluye:
      "Módems 5G residenciales o portátiles, paquetes de datos, kits Starlink y servicios de activación o configuración.",
    porQue:
      "Agrupa soluciones de conectividad para hogar, finca, viaje o transporte en una categoría propia con alta intención de búsqueda."
  },
  {
    id: "vehiculos-repuestos",
    nombre: "Vehículos, Motos y Repuestos",
    subcategorias: [
      "Carros y camionetas",
      "Motos",
      "Repuestos y autopartes multimarca",
      "Iluminación, alarmas y accesorios"
    ],
    queIncluye:
      "Vehículos en venta o permuta, repuestos mecánicos y eléctricos, bombillería, módulos y accesorios automotrices.",
    porQue:
      "Facilita filtrar por tipo de vehículo o repuesto y da contexto claro a los buscadores sobre piezas, marcas o modelos."
  },
  {
    id: "servicios-tecnicos",
    nombre: "Servicios Técnicos y Profesionales",
    subcategorias: [
      "Soporte técnico en sistemas y redes",
      "Reparación de celulares, tablets y electrónica",
      "Instalaciones y mantenimiento",
      "Marketing, bots y diseño digital"
    ],
    queIncluye:
      "Atención técnica a domicilio o remota, diagnóstico de equipos, reparación de aparatos y soluciones digitales.",
    porQue:
      "Distingue mano de obra y servicios de la venta de objetos físicos, ayudando a que quien necesita solución rápida contacte directo."
  },
  {
    id: "inmuebles-hogar",
    nombre: "Inmuebles, Hogar y Muebles",
    subcategorias: [
      "Apartamentos, casas y habitaciones",
      "Locales y bodegas",
      "Electrodomésticos y cocina",
      "Camas, colchones y decoración"
    ],
    queIncluye:
      "Arriendos o ventas de espacios, artículos del hogar, muebles, colchones y electrodomésticos funcionales.",
    porQue:
      "Organiza por utilidad doméstica o de vivienda para que los interesados filtren por ciudad y necesidad sin ruido de otras categorías."
  },
  {
    id: "empleos-negocios",
    nombre: "Empleos, Negocios y Oportunidades",
    subcategorias: [
      "Ofertas de empleo",
      "Busco empleo",
      "Traspaso o socios de negocio",
      "Proveedores y mayoristas"
    ],
    queIncluye:
      "Vacantes, perfiles laborales, oportunidades comerciales y alianzas de distribución o suministro.",
    porQue:
      "Mantiene las oportunidades laborales y comerciales en su propio espacio para que candidatos y aliados revisen condiciones claras."
  },
  {
    id: "comunidad-eventos-varios",
    nombre: "Comunidad, Mascotas y Varios",
    subcategorias: [
      "Mascotas y accesorios",
      "Clases, cursos y entretenimiento",
      "Artículos varios y segunda mano",
      "Avisos de comunidad"
    ],
    queIncluye:
      "Todo lo que no encaja en las categorías anteriores: mascotas, clases, coleccionables, herramientas varias y avisos generales.",
    porQue:
      "Evita que un aviso se quede sin publicar si es de nicho o de ocasión, manteniendo el tablón completo estilo Locanto."
  }
];

const AVISOS_INICIALES = [
  {
    id: "aviso-destacado-1",
    titulo: "Activación, Optimización y Soporte Técnico Starlink en Colombia",
    categoria: "Internet 5G, Módems y Starlink",
    subcategoria: "Antenas Starlink Mini y V4",
    condicion: "Nuevo / Servicio",
    ciudad: "Medellín",
    ubicacionValidada: "Medellín, Antioquia, Colombia",
    precioTexto: "Consultar plan y kit",
    descripcion:
      "Activación, optimización y soporte técnico para Starlink Mini y V4 en Medellín y toda Colombia. Atención directa por Ingeniería Hernández.",
    imagen: "/1797364589941.jpg",
    telefono: "3504330218",
    hashtags: ["#StarlinkColombia", "#Medellin", "#Conectividad", "#IngenieriaHernandez"],
    fecha: "2026-12-15"
  },
  {
    id: "aviso-destacado-2",
    titulo: "Router 5G Desbloqueado Multibanda + Datos Móviles en Colombia",
    categoria: "Internet 5G, Módems y Starlink",
    subcategoria: "Routers y módems 5G desbloqueados",
    condicion: "Nuevo",
    ciudad: "Medellín",
    ubicacionValidada: "Medellín, Antioquia, Colombia",
    precioTexto: "Consultar disponibilidad",
    descripcion:
      "Módems 5G/4G LTE desbloqueados compatibles con operadores en Colombia, ideales para hogar, finca o transporte con envío nacional.",
    imagen: "/1797364572744.jpg",
    telefono: "3504330218",
    hashtags: ["#Internet5G", "#Router5G", "#Colombia", "#Medellin"],
    fecha: "2026-12-15"
  },
  {
    id: "aviso-destacado-3",
    titulo: "Celulares, Tablets y Equipos Móviles — Venta y Revisión Técnica",
    categoria: "Compraventa: Celulares, Tablets y Tecnología",
    subcategoria: "Celulares y Smartphones / Tablets",
    condicion: "Disponible",
    ciudad: "Medellín",
    ubicacionValidada: "Medellín, Antioquia, Colombia",
    precioTexto: "Consultar modelo",
    descripcion:
      "Opciones y soporte en celulares y tablets para trabajo, estudio o uso diario. Consulta disponibilidad y entrega directa.",
    imagen: "/1797364583225.jpg",
    telefono: "3504330218",
    hashtags: ["#Celulares", "#Tablets", "#Medellin", "#Tecnologia"],
    fecha: "2026-12-15"
  },
  {
    id: "aviso-destacado-4",
    titulo: "Servicios Técnicos, Repuestos y Soluciones en Colombia",
    categoria: "Servicios Técnicos y Profesionales",
    subcategoria: "Soporte técnico en sistemas y redes",
    condicion: "Servicio",
    ciudad: "Medellín",
    ubicacionValidada: "Medellín, Antioquia, Colombia",
    precioTexto: "Consultar servicio",
    descripcion:
      "Soporte técnico en sistemas, redes, conectividad y asesoría comercial en Medellín y toda Colombia. Contacto directo por WhatsApp.",
    imagen: "/1797364564638.jpg",
    telefono: "3504330218",
    hashtags: ["#ServiciosTecnicos", "#Colombia", "#Medellin", "#IngenieriaHernandez"],
    fecha: "2026-12-15"
  }
];

function leerAvisosLocal() {
  try {
    if (fs.existsSync(ARCHIVO_LOCAL)) {
      const contenido = fs.readFileSync(ARCHIVO_LOCAL, "utf8");
      const parsed = JSON.parse(contenido);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn("No se pudo leer datavisos.json local:", err.message);
  }
  return [...AVISOS_INICIALES];
}

function guardarAvisosLocal(lista) {
  try {
    fs.writeFileSync(ARCHIVO_LOCAL, JSON.stringify(lista, null, 2), "utf8");
  } catch (err) {
    console.warn("No se pudo actualizar copia local:", err.message);
  }
}

async function obtenerShaArchivoGitHub(rutaArchivo) {
  if (!GITHUB_TOKEN) return null;

  const url = `https://api.github.com/repos/${GITHUB_REPO}/contents/${rutaArchivo}?ref=${encodeURIComponent(
    GITHUB_BRANCH
  )}`;

  const resp = await fetch(url, {
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "Ingenieria-Hernandez-Clasificados"
    }
  });

  if (resp.status === 404) {
    return null;
  }

  if (!resp.ok) {
    const detalle = await resp.text();
    throw new Error(`Error consultando ${rutaArchivo} en GitHub (${resp.status}): ${detalle}`);
  }

  const data = await resp.json();
  return data.sha || null;
}

async function subirArchivoGitHub(rutaArchivo, bufferContenido, mensajeCommit) {
  if (!GITHUB_TOKEN) {
    return { persistenteGitHub: false };
  }

  const shaExistente = await obtenerShaArchivoGitHub(rutaArchivo);
  const url = `https://api.github.com/repos/${GITHUB_REPO}/contents/${rutaArchivo}`;
  const body = {
    message: mensajeCommit,
    content: bufferContenido.toString("base64"),
    branch: GITHUB_BRANCH
  };
  if (shaExistente) {
    body.sha = shaExistente;
  }

  const resp = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "Ingenieria-Hernandez-Clasificados"
    },
    body: JSON.stringify(body)
  });

  if (!resp.ok) {
    const detalle = await resp.text();
    throw new Error(`Error subiendo ${rutaArchivo} a GitHub (${resp.status}): ${detalle}`);
  }

  return { persistenteGitHub: true };
}

async function guardarImagenSeparada(imagenEntrada, idAviso) {
  const texto = String(imagenEntrada || "").trim();
  if (!texto) return "";

  const matchBase64 = texto.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!matchBase64) {
    return texto;
  }

  const subtipo = matchBase64[1].toLowerCase();
  const ext = subtipo === "png" ? "png" : subtipo === "webp" ? "webp" : "jpg";
  const bufferImagen = Buffer.from(matchBase64[2], "base64");

  if (!bufferImagen.length) {
    return "";
  }

  const nombreArchivo = `${idAviso}.${ext}`;
  const rutaRelativaRepo = `${GITHUB_UPLOADS_DIR}/${nombreArchivo}`;
  const rutaDiscoLocal = path.join(CARPETA_UPLOADS_LOCAL, nombreArchivo);

  fs.writeFileSync(rutaDiscoLocal, bufferImagen);

  if (GITHUB_TOKEN) {
    await subirArchivoGitHub(
      rutaRelativaRepo,
      bufferImagen,
      `Subir foto de aviso ${nombreArchivo}`
    );
  }

  return `/${GITHUB_UPLOADS_DIR}/${nombreArchivo}`;
}

async function obtenerEstadoGitHub() {
  if (!GITHUB_TOKEN) return null;

  const url = `https://api.github.com/repos/${GITHUB_REPO}/contents/${GITHUB_FILE_PATH}?ref=${encodeURIComponent(
    GITHUB_BRANCH
  )}`;

  const resp = await fetch(url, {
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "Ingenieria-Hernandez-Clasificados"
    }
  });

  if (resp.status === 404) {
    return { sha: null, avisos: leerAvisosLocal() };
  }

  if (!resp.ok) {
    const detalle = await resp.text();
    throw new Error(`Error leyendo GitHub (${resp.status}): ${detalle}`);
  }

  const data = await resp.json();
  const textoDecodificado = Buffer.from(data.content || "", "base64").toString("utf8");
  const parsed = JSON.parse(textoDecodificado);

  return {
    sha: data.sha,
    avisos: Array.isArray(parsed) && parsed.length > 0 ? parsed : leerAvisosLocal()
  };
}

async function leerAvisos() {
  if (GITHUB_TOKEN) {
    try {
      const estado = await obtenerEstadoGitHub();
      if (estado && Array.isArray(estado.avisos)) {
        guardarAvisosLocal(estado.avisos);
        return estado.avisos;
      }
    } catch (err) {
      console.warn("Fallo lectura desde GitHub, usando copia local:", err.message);
    }
  }
  return leerAvisosLocal();
}

async function guardarAvisos(lista, mensajeCommit = "Publicar nuevo aviso clasificado") {
  guardarAvisosLocal(lista);

  if (!GITHUB_TOKEN) {
    console.warn("GITHUB_TOKEN no configurado: guardado solo localmente (efímero en Render).");
    return { ok: true, persistenteGitHub: false };
  }

  const bufferJson = Buffer.from(JSON.stringify(lista, null, 2), "utf8");
  return await subirArchivoGitHub(GITHUB_FILE_PATH, bufferJson, mensajeCommit);
}

app.get("/api/categorias", (req, res) => {
  res.json({ categorias: CATEGORIAS_LOCANTO });
});

app.get("/robots.txt", (req, res) => {
  const protocolo = req.headers["x-forwarded-proto"] || req.protocol || "https";
  const host = req.headers.host;
  res.type("text/plain");
  res.send(`User-agent: *\nAllow: /\nSitemap: ${protocolo}://${host}/sitemap.xml`);
});

app.get("/sitemap.xml", (req, res) => {
  const protocolo = req.headers["x-forwarded-proto"] || req.protocol || "https";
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

app.get("/api/avisos", async (req, res) => {
  const { categoria = "", ciudad = "", q = "" } = req.query || {};
  const filtroCat = String(categoria).trim().toLowerCase();
  const filtroCiudad = String(ciudad).trim().toLowerCase();
  const filtroQ = String(q).trim().toLowerCase();

  const listaCompleta = await leerAvisos();
  const avisos = listaCompleta.filter((aviso) => {
    const matchCat =
      !filtroCat ||
      filtroCat === "todas" ||
      String(aviso.categoria || "").toLowerCase() === filtroCat;
    const matchCiudad =
      !filtroCiudad ||
      filtroCiudad === "todas" ||
      String(aviso.ciudad || "").toLowerCase().includes(filtroCiudad);
    const textoBuscable = [
      aviso.titulo,
      aviso.subcategoria,
      aviso.descripcion,
      aviso.categoria,
      aviso.ciudad,
      ...(Array.isArray(aviso.hashtags) ? aviso.hashtags : [])
    ]
      .join(" ")
      .toLowerCase();
    const matchQ = !filtroQ || textoBuscable.includes(filtroQ);
    return matchCat && matchCiudad && matchQ;
  });

  res.json({ avisos });
});

app.post("/api/avisos", async (req, res) => {
  try {
    const {
      titulo = "",
      categoria = "Comunidad, Mascotas y Varios",
      subcategoria = "Clasificado General",
      condicion = "Nuevo",
      ciudad = "",
      precio = "",
      descripcion = "",
      imagen = "",
      telefono = "",
      hashtags = []
    } = req.body || {};

    const tituloLimpio = String(titulo).trim();
    const descLimpia = String(descripcion).trim();
    const ciudadLimpia = String(ciudad).trim();
    const telLimpio = String(telefono).trim();

    if (!tituloLimpio || !descLimpia) {
      return res.status(400).json({
        error: "El título y la descripción del aviso son obligatorios."
      });
    }

    if (!ciudadLimpia || !telLimpio) {
      return res.status(400).json({
        error: "La ciudad y el WhatsApp de contacto del anunciante son obligatorios."
      });
    }

    const idAviso = `aviso-${Date.now()}`;
    const rutaImagen = await guardarImagenSeparada(imagen, idAviso);

    const precioNum = Number(String(precio).replace(/[^\d]/g, ""));
    const precioTexto =
      precioNum > 0
        ? `$${precioNum.toLocaleString("es-CO")} COP`
        : String(precio).trim() || "Consultar precio";

    const nuevoAviso = {
      id: idAviso,
      titulo: tituloLimpio.slice(0, 90),
      categoria: String(categoria).trim() || "Comunidad, Mascotas y Varios",
      subcategoria: String(subcategoria).trim().slice(0, 50) || "Clasificado",
      condicion: String(condicion).trim() || "Nuevo",
      ciudad: ciudadLimpia,
      ubicacionValidada: `${ciudadLimpia}, Colombia`,
      precioTexto,
      descripcion: descLimpia.slice(0, 400),
      imagen: rutaImagen,
      telefono: telLimpio,
      hashtags: Array.isArray(hashtags)
        ? hashtags.slice(0, 5)
        : String(hashtags)
            .split(/[\s,]+/)
            .map((t) => t.trim())
            .filter(Boolean)
            .slice(0, 5),
      fecha: new Date().toISOString().split("T")[0]
    };

    const actuales = await leerAvisos();
    actuales.unshift(nuevoAviso);
    const resultadoGuardado = await guardarAvisos(
      actuales,
      `Nuevo aviso (${ciudadLimpia}): ${nuevoAviso.titulo}`
    );

    return res.status(201).json({
      ok: true,
      aviso: nuevoAviso,
      persistenteGitHub: resultadoGuardado.persistenteGitHub
    });
  } catch (err) {
    console.error("Error al publicar aviso:", err.message);
    return res.status(500).json({
      error: "No se pudo guardar el aviso de forma permanente.",
      detalle: err.message
    });
  }
});

async function llamarGemini(prompt, imagenBase64, mimeType) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Falta configurar GEMINI_API_KEY en Render");
  }

  const modelo = process.env.GEMINI_MODEL || "gemini-2.5-flash";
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

  const limpio = texto
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const parseado = JSON.parse(limpio);
  const obj = Array.isArray(parseado) ? parseado[0] || {} : parseado;

  return {
    proveedor: "gemini",
    modelo,
    resultado: {
      titulo: obj.titulo || "Aviso clasificado en Colombia",
      subcategoria: obj.subcategoria || "General",
      descripcion: obj.descripcion || "Disponible para contacto directo.",
      hashtags: Array.isArray(obj.hashtags)
        ? obj.hashtags
        : ["#ClasificadosColombia", "#IngenieriaHernandez"]
    }
  };
}

async function consultarOpenRouteService(ciudad = "Colombia") {
  const apiKey = process.env.OPENROUTESERVICE_API_KEY;
  if (!apiKey) {
    return null;
  }

  const consulta = ciudad ? `${ciudad}, Colombia` : "Colombia";
  const url = `[https://api.openrouteservice.org/geocode/search?api_key=$](https://api.openrouteservice.org/geocode/search?api_key=$){encodeURIComponent(
    apiKey
  )}&text=${encodeURIComponent(consulta)}&size=1`;

  const respuesta = await fetch(url);
  if (!respuesta.ok) {
    const detalle = await respuesta.text();
    throw new Error(`Error OpenRouteService (${respuesta.status}): ${detalle}`);
  }

  const data = await respuesta.json();
  const feature = data?.features?.[0];
  return {
    proveedor: "openrouteservice",
    ubicacionValidada: feature?.properties?.label || consulta,
    coordenadas: feature?.geometry?.coordinates || null
  };
}

app.post("/api/redactar-aviso", async (req, res) => {
  const {
    idea = "",
    categoria = "Comunidad, Mascotas y Varios",
    condicion = "Nuevo",
    ciudad = "",
    precio = 0,
    imagenBase64 = "",
    mimeType = ""
  } = req.body || {};

  if (!String(idea).trim() && !imagenBase64) {
    return res
      .status(400)
      .json({ error: "Sube una foto o escribe una idea del aviso." });
  }

  const prompt = `Eres el redactor experto de 'Ingeniería Hernández — Avisos Clasificados Online' en Colombia.
Analiza la foto (si viene adjunta) y los datos del clasificado individual.
Genera un JSON válido con exactamente estas claves:
- "titulo": título individual, claro y comercial (máximo 75 caracteres).
- "subcategoria": subcategoría corta acorde al producto o servicio.
- "descripcion": descripción completa, honesta y persuasiva en español de Colombia (máximo 250 caracteres), sin inventar datos falsos.
- "hashtags": arreglo de 3 a 5 hashtags relevantes (ej. ["#AntenasStarlink", "#Internet5G", "#IngenieriaHernandez"]).

Datos del aviso:
- Idea base: ${idea || "Detectar directamente según la foto"}
- Categoría: ${categoria}
- Condición: ${condicion}
- Municipio / Ciudad: ${ciudad || "Colombia"}
- Precio COP: ${Number(precio) > 0 ? "$" + precio + " COP" : "Consultar precio"}`;

  let geoInfo = null;
  if (process.env.OPENROUTESERVICE_API_KEY && ciudad) {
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

function iniciarRelojMantenerVivo() {
  const intervaloMs = 10 * 60 * 1000;
  const urlObjetivo =
    process.env.RENDER_EXTERNAL_URL ||
    process.env.KEEP_ALIVE_URL ||
    `[http://127.0.0.1](http://127.0.0.1):${PORT}/api/categorias`;

  setInterval(async () => {
    try {
      const resp = await fetch(urlObjetivo);
      console.log(`[Reloj keep-alive] Ping a ${urlObjetivo} -> estado ${resp.status}`);
    } catch (err) {
      console.warn(`[Reloj keep-alive] Error en ping a ${urlObjetivo}:`, err.message);
    }
  }, intervaloMs);
}

app.listen(PORT, () => {
  console.log(
    `Servidor Ingeniería Hernández Clasificados Online activo en puerto ${PORT}`
  );
  iniciarRelojMantenerVivo();
});
