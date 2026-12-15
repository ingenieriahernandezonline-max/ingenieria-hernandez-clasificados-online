let datosSitio = {
  categorias: [],
  jas_por_municipio: {},
  avisos: []
};

let categoriaActiva = "todas";
let foto1 = { base64: "", mimeType: "", dataUrl: "" };
let foto2 = { base64: "", mimeType: "", dataUrl: "" };

const elBuscarTexto = document.getElementById("buscarTexto");
const elFiltroCategoria = document.getElementById("filtroCategoria");
const elFiltroCiudad = document.getElementById("filtroCiudad");
const elBtnLimpiar = document.getElementById("btnLimpiar");
const elListaCategorias = document.getElementById("listaCategorias");
const elContenedorJas = document.getElementById("contenedorJas");
const elGridAvisos = document.getElementById("gridAvisos");
const elContador = document.getElementById("contadorAvisos");
const elTituloSeccion = document.getElementById("tituloSeccion");
const elSchemaJsonLd = document.getElementById("schemaJsonLd");

const elFormAviso = document.getElementById("formAviso");
const elInpFoto1 = document.getElementById("inpFoto1");
const elPreviewFoto1 = document.getElementById("previewFoto1");
const elInpFoto2 = document.getElementById("inpFoto2");
const elPreviewFoto2 = document.getElementById("previewFoto2");
const elInpTitulo = document.getElementById("inpTitulo");
const elInpDescripcion = document.getElementById("inpDescripcion");
const elInpHashtags = document.getElementById("inpHashtags");
const elInpCategoria = document.getElementById("inpCategoria");
const elInpSubcategoria = document.getElementById("inpSubcategoria");
const elInpPrecio = document.getElementById("inpPrecio");
const elInpCondicion = document.getElementById("inpCondicion");
const elSelectCiudadRapida = document.getElementById("selectCiudadRapida");
const elInpCiudad = document.getElementById("inpCiudad");
const elInpJas = document.getElementById("inpJas");
const elInpContactoNombre = document.getElementById("inpContactoNombre");
const elInpTelefono = document.getElementById("inpTelefono");
const elInpWhatsapp = document.getElementById("inpWhatsapp");
const elInpEmail = document.getElementById("inpEmail");
const elBtnIA = document.getElementById("btnIA");
const elEstadoIA = document.getElementById("estadoIA");
const elSalidaJson = document.getElementById("salidaJson");

function formatearPrecio(precio) {
  const num = Number(precio);
  if (!num || num <= 0) {
    return "Consultar precio";
  }
  return "$" + num.toLocaleString("es-CO") + " COP";
}

function obtenerNombreCategoria(slug) {
  const encontrada = datosSitio.categorias.find((c) => c.slug === slug);
  return encontrada ? encontrada.nombre : slug;
}

function normalizarHashtags(raw) {
  if (Array.isArray(raw)) {
    return raw
      .map((t) => String(t || "").trim())
      .filter(Boolean)
      .map((t) => (t.startsWith("#") ? t : "#" + t));
  }
  if (!raw) return [];
  return String(raw)
    .split(/[\s,]+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => (t.startsWith("#") ? t : "#" + t));
}

function actualizarSchemaSeo(avisosVisibles) {
  if (!elSchemaJsonLd) return;

  const elementos = avisosVisibles.slice(0, 25).map((aviso, idx) => {
    const item = {
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": aviso.condicion === "Servicio" ? "Service" : "Product",
        name: aviso.titulo || "Aviso clasificado",
        description: aviso.descripcion || "",
        category: obtenerNombreCategoria(aviso.categoria),
        areaServed: {
          "@type": "City",
          name: aviso.ciudad || "Colombia"
        }
      }
    };

    if (Array.isArray(aviso.imagenes) && aviso.imagenes.length > 0) {
      item.item.image = aviso.imagenes.filter(Boolean);
    } else if (aviso.imagen) {
      item.item.image = aviso.imagen;
    }

    if (Number(aviso.precio) > 0) {
      item.item.offers = {
        "@type": "Offer",
        price: Number(aviso.precio),
        priceCurrency: aviso.moneda || "COP",
        availability: "https://schema.org/InStock"
      };
    }

    return item;
  });

  elSchemaJsonLd.textContent = JSON.stringify(
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Clasificados Colombia",
      description:
        "Portal de avisos clasificados individuales en Colombia con ubicación por municipio, JAS y contacto directo.",
      inLanguage: "es-CO",
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: elementos.length,
        itemListElement: elementos
      }
    },
    null,
    2
  );
}

function poblarCategorias() {
  elFiltroCategoria.innerHTML = '<option value="todas">Todas las categorías</option>';
  elInpCategoria.innerHTML = "";
  elListaCategorias.innerHTML = "";

  const btnTodas = document.createElement("button");
  btnTodas.type = "button";
  btnTodas.className = "chip-cat" + (categoriaActiva === "todas" ? " activa" : "");
  btnTodas.textContent = "Todas";
  btnTodas.addEventListener("click", () => seleccionarCategoria("todas"));
  elListaCategorias.appendChild(btnTodas);

  datosSitio.categorias.forEach((cat) => {
    const optFiltro = document.createElement("option");
    optFiltro.value = cat.slug;
    optFiltro.textContent = cat.nombre;
    elFiltroCategoria.appendChild(optFiltro);

    const optForm = document.createElement("option");
    optForm.value = cat.slug;
    optForm.textContent = cat.nombre;
    elInpCategoria.appendChild(optForm);

    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip-cat" + (categoriaActiva === cat.slug ? " activa" : "");
    chip.textContent = cat.nombre;
    chip.addEventListener("click", () => seleccionarCategoria(cat.slug));
    elListaCategorias.appendChild(chip);
  });

  elFiltroCategoria.value = categoriaActiva;
}

function seleccionarCategoria(slug) {
  categoriaActiva = slug;
  elFiltroCategoria.value = slug;
  poblarCategorias();
  renderizarAvisos();
}

function renderizarJas() {
  const filtroMuni = elFiltroCiudad.value.trim().toLowerCase();
  const mapaJas = datosSitio.jas_por_municipio || {};
  const municipiosClaves = Object.keys(mapaJas);

  const filtrados = municipiosClaves.filter((muni) => {
    if (!filtroMuni) return true;
    return muni.toLowerCase().includes(filtroMuni);
  });

  elContenedorJas.innerHTML = "";

  if (filtrados.length === 0) {
    elContenedorJas.innerHTML =
      "<p>No hay JAS registrados aún para ese municipio en <code>datavisos.json</code>.</p>";
    return;
  }

  filtrados.forEach((muni) => {
    const listaJas = Array.isArray(mapaJas[muni]) ? mapaJas[muni] : [];
    const tarjeta = document.createElement("article");
    tarjeta.className = "tarjeta-aviso";

    const itemsHtml = listaJas.length
      ? listaJas
          .map(
            (j) =>
              `<p style="margin-bottom:6px;"><strong>${j.codigo || "JAS"}:</strong> ${
                j.nombre || ""
              } ${j.sector ? "(" + j.sector + ")" : ""}</p>`
          )
          .join("")
      : "<p>Sin JAS asignados.</p>";

    tarjeta.innerHTML = `
      <div>
        <div class="badge-fila">
          <span>MUNICIPIO</span>
          <span>${listaJas.length} JAS</span>
        </div>
        <h3>${muni}</h3>
        ${itemsHtml}
      </div>
    `;

    elContenedorJas.appendChild(tarjeta);
  });
}

function renderizarAvisos() {
  const texto = elBuscarTexto.value.trim().toLowerCase();
  const ciudad = elFiltroCiudad.value.trim().toLowerCase();

  const filtrados = datosSitio.avisos.filter((aviso) => {
    if (aviso.activo === false) return false;

    const coincideCat =
      categoriaActiva === "todas" || aviso.categoria === categoriaActiva;

    const coincideCiudad =
      !ciudad ||
      (aviso.ciudad && aviso.ciudad.toLowerCase().includes(ciudad)) ||
      (aviso.departamento && aviso.departamento.toLowerCase().includes(ciudad)) ||
      (aviso.jas && String(aviso.jas).toLowerCase().includes(ciudad));

    const tags = normalizarHashtags(aviso.hashtags).join(" ");
    const textoBuscable = [
      aviso.titulo,
      aviso.descripcion,
      aviso.subcategoria,
      aviso.ciudad,
      aviso.jas,
      aviso.contacto_nombre,
      tags,
      obtenerNombreCategoria(aviso.categoria)
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const coincideTexto = !texto || textoBuscable.includes(texto);

    return coincideCat && coincideCiudad && coincideTexto;
  });

  elTituloSeccion.textContent =
    categoriaActiva === "todas"
      ? "Avisos disponibles"
      : obtenerNombreCategoria(categoriaActiva);

  elContador.textContent =
    filtrados.length === 1
      ? "1 aviso encontrado"
      : `${filtrados.length} avisos encontrados`;

  actualizarSchemaSeo(filtrados);
  elGridAvisos.innerHTML = "";

  if (filtrados.length === 0) {
    elGridAvisos.innerHTML =
      "<p>No hay avisos que coincidan con ese filtro por ahora.</p>";
    return;
  }

  filtrados.forEach((aviso) => {
    const tarjeta = document.createElement("article");
    tarjeta.className =
      "tarjeta-aviso" + (aviso.destacado ? " destacado" : "");

    const telLimpio = String(
      aviso.whatsapp || aviso.telefono || "573504330218"
    ).replace(/\D/g, "");
    const llamadaLimpia = String(
      aviso.telefono || aviso.whatsapp || ""
    ).replace(/\D/g, "");
    const mensajeWA = encodeURIComponent(
      `Hola, vi tu aviso "${aviso.titulo}" en ${aviso.ciudad || "Colombia"}.`
    );
    const linkWA = `https://wa.me/${telLimpio}?text=${mensajeWA}`;

    const fotos =
      Array.isArray(aviso.imagenes) && aviso.imagenes.length
        ? aviso.imagenes.filter(Boolean)
        : aviso.imagen
        ? [aviso.imagen]
        : [];

    const galeriaHtml = fotos.length
      ? `<div style="display:grid; grid-template-columns:repeat(${
          fotos.length > 1 ? 2 : 1
        }, 1fr); gap:6px; margin-bottom:10px;">${fotos
          .slice(0, 2)
          .map(
            (src) =>
              `<img src="${src}" alt="${
                aviso.titulo || "Aviso"
              }" style="width:100%; height:150px; object-fit:cover; border-radius:6px;" />`
          )
          .join("")}</div>`
      : "";

    const tagsArr = normalizarHashtags(aviso.hashtags);
    const tagsHtml = tagsArr.length
      ? `<p style="font-size:0.82rem; color:#334155; margin-top:8px;">${tagsArr.join(
          " "
        )}</p>`
      : "";

    const contactoLineas = [];
    if (aviso.contacto_nombre) {
      contactoLineas.push(
        `<div><strong>Contacto:</strong> ${aviso.contacto_nombre}</div>`
      );
    }
    if (aviso.telefono) {
      contactoLineas.push(`<div><strong>Tel:</strong> ${aviso.telefono}</div>`);
    }
    if (aviso.email) {
      contactoLineas.push(`<div><strong>Email:</strong> ${aviso.email}</div>`);
    }

    const contactoHtml = contactoLineas.length
      ? `<div style="font-size:0.84rem; color:#334155; margin-top:8px;">${contactoLineas.join(
          ""
        )}</div>`
      : "";

    const btnLlamarHtml = llamadaLimpia
      ? `<a class="btn btn-secundario" href="tel:${llamadaLimpia}" style="margin-top:8px; text-align:center; width:100%;">Llamar ahora</a>`
      : "";

    tarjeta.innerHTML = `
      <div>
        ${galeriaHtml}
        <div class="badge-fila">
          <span>${obtenerNombreCategoria(aviso.categoria)}</span>
          <span>${aviso.condicion || "Clasificado"}</span>
        </div>
        <h3>${aviso.titulo || "Aviso sin título"}</h3>
        <p>${aviso.descripcion || ""}</p>
        ${tagsHtml}
        ${contactoHtml}
      </div>
      <div>
        <div class="precio-aviso">${formatearPrecio(aviso.precio)}</div>
        <div class="ubicacion-aviso">${aviso.ciudad || "Colombia"}${
      aviso.jas ? " · " + aviso.jas : ""
    }</div>
        <a class="btn btn-whatsapp" href="${linkWA}" target="_blank" rel="noopener">
          Contactar por WhatsApp
        </a>
        ${btnLlamarHtml}
      </div>
    `;

    elGridAvisos.appendChild(tarjeta);
  });
}

async function cargarDatos() {
  try {
    const respuesta = await fetch("./datavisos.json");
    if (!respuesta.ok) {
      throw new Error("No se pudo cargar datavisos.json");
    }
    const json = await respuesta.json();
    datosSitio = {
      categorias: Array.isArray(json.categorias) ? json.categorias : [],
      jas_por_municipio:
        json.jas_por_municipio && typeof json.jas_por_municipio === "object"
          ? json.jas_por_municipio
          : {},
      avisos: Array.isArray(json.avisos) ? json.avisos : []
    };
    poblarCategorias();
    renderizarJas();
    renderizarAvisos();
  } catch (err) {
    elContador.textContent = "Error cargando datos";
    elGridAvisos.innerHTML =
      "<p>Revisa que <code>datavisos.json</code> esté en la misma carpeta y tenga formato JSON válido.</p>";
  }
}

function enlazarFoto(inputEl, previewEl, destinoObj) {
  inputEl.addEventListener("change", (e) => {
    const archivo = e.target.files && e.target.files[0];
    if (!archivo) {
      destinoObj.base64 = "";
      destinoObj.mimeType = "";
      destinoObj.dataUrl = "";
      previewEl.style.display = "none";
      return;
    }

    const lector = new FileReader();
    lector.onload = () => {
      const dataUrl = String(lector.result || "");
      previewEl.src = dataUrl;
      previewEl.style.display = "block";
      const partes = dataUrl.split(",");
      destinoObj.mimeType = archivo.type || "image/jpeg";
      destinoObj.base64 = partes[1] || "";
      destinoObj.dataUrl = dataUrl;
    };
    lector.readAsDataURL(archivo);
  });
}

enlazarFoto(elInpFoto1, elPreviewFoto1, foto1);
enlazarFoto(elInpFoto2, elPreviewFoto2, foto2);

elSelectCiudadRapida.addEventListener("change", (e) => {
  if (e.target.value) {
    elInpCiudad.value = e.target.value;
    elFiltroCiudad.value = e.target.value;
    renderizarJas();
    renderizarAvisos();
  }
});

elBtnIA.addEventListener("click", async () => {
  const ideaBase =
    elInpDescripcion.value.trim() || elInpTitulo.value.trim() || "";

  if (!ideaBase && !foto1.base64) {
    elEstadoIA.textContent =
      "Sube al menos la Foto 1 o escribe una idea primero.";
    return;
  }

  elEstadoIA.textContent = "Analizando foto y datos con IA...";
  elBtnIA.disabled = true;

  try {
    const resp = await fetch("/api/redactar-aviso", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idea: ideaBase,
        categoria: elInpCategoria.value,
        condicion: elInpCondicion.value,
        ciudad: elInpCiudad.value.trim() || "Medellín",
        jas: elInpJas.value.trim(),
        precio: Number(elInpPrecio.value) || 0,
        imagenBase64: foto1.base64,
        mimeType: foto1.mimeType
      })
    });

    const data = await resp.json();
    if (!resp.ok) {
      throw new Error(data.error || "Error al consultar la IA");
    }

    if (data.resultado?.titulo) elInpTitulo.value = data.resultado.titulo;
    if (data.resultado?.subcategoria)
      elInpSubcategoria.value = data.resultado.subcategoria;
    if (data.resultado?.descripcion)
      elInpDescripcion.value = data.resultado.descripcion;
    if (data.resultado?.hashtags) {
      elInpHashtags.value = normalizarHashtags(data.resultado.hashtags).join(
        " "
      );
    }

    elEstadoIA.textContent = `Listo con ${data.proveedor.toUpperCase()}. Revisa y genera tu aviso individual.`;
  } catch (err) {
    elEstadoIA.textContent = "Error IA: " + err.message;
  } finally {
    elBtnIA.disabled = false;
  }
});

elBuscarTexto.addEventListener("input", renderizarAvisos);
elFiltroCiudad.addEventListener("input", () => {
  renderizarJas();
  renderizarAvisos();
});
elFiltroCategoria.addEventListener("change", (e) => {
  seleccionarCategoria(e.target.value);
});

elBtnLimpiar.addEventListener("click", () => {
  elBuscarTexto.value = "";
  elFiltroCiudad.value = "";
  elSelectCiudadRapida.value = "";
  seleccionarCategoria("todas");
  renderizarJas();
});

elFormAviso.addEventListener("submit", (e) => {
  e.preventDefault();
  const siguienteId =
    datosSitio.avisos.reduce(
      (max, item) => Math.max(max, Number(item.id) || 0),
      0
    ) + 1;

  const imagenes = [foto1.dataUrl, foto2.dataUrl].filter(Boolean);

  const nuevoAviso = {
    id: siguienteId,
    activo: true,
    destacado: false,
    categoria: elInpCategoria.value,
    subcategoria: elInpSubcategoria.value.trim() || "General",
    titulo: elInpTitulo.value.trim(),
    descripcion: elInpDescripcion.value.trim(),
    hashtags: normalizarHashtags(elInpHashtags.value),
    precio: Number(elInpPrecio.value) || 0,
    moneda: "COP",
    negociable: true,
    condicion: elInpCondicion.value,
    ciudad: elInpCiudad.value.trim() || "Medellín",
    departamento: "",
    jas: elInpJas.value.trim(),
    contacto_nombre: elInpContactoNombre.value.trim(),
    telefono: elInpTelefono.value.trim(),
    whatsapp: (
      elInpWhatsapp.value ||
      elInpTelefono.value ||
      "573504330218"
    ).replace(/\D/g, ""),
    email: elInpEmail.value.trim(),
    imagen: imagenes[0] || "",
    imagenes,
    fecha_publicacion: new Date().toISOString().slice(0, 10)
  };

  elSalidaJson.textContent = JSON.stringify(nuevoAviso, null, 2);
  elEstadoIA.textContent =
    'Aviso individual generado. Cópialo dentro de "avisos" en datavisos.json.';
});

cargarDatos();
