// =============================
// CONFIGURACIÓN
// =============================
const API_URL = "https://localhost:7271/api";
let clases = [];
let actividadesDisponibles = [];
let entrenadores = [];
let editando = false;
let idEditando = null;

// =============================
// INICIALIZACIÓN
// =============================
document.addEventListener("DOMContentLoaded", async () => {
  checkAuthentication();
  await cargarActividades();
  await cargarEntrenadores();
  await listarClases();
  configurarEventos();
});


function checkAuthentication() {
  try {
    const isAuthenticated = localStorage.getItem('isAuthenticated');

    // Verificar explícitamente si es 'false' (string)
    // También podrías verificar si es null/undefined (no está autenticado)
    if (isAuthenticated === 'false' || isAuthenticated === null) {
      window.location.href = 'http://localhost:3000/login';
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error al verificar autenticación:', error);
    // En caso de error, redirigir por seguridad
    window.location.href = 'http://localhost:3000/login';
    return false;
  }
}

// =============================
// FUNCIONES AUXILIARES
// =============================
function obtenerNombreDia(numeroDia) {
  // número esperado: 1 (Monday) .. 6 (Saturday)
  const dias = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  // si el backend devuelve string como "Monday" o number como 1 -> manejamos ambos
  if (typeof numeroDia === "number") return dias[numeroDia - 1] || "Desconocido";
  if (typeof numeroDia === "string") {
    // intentar parseInt
    const n = parseInt(numeroDia);
    if (!isNaN(n)) return dias[n - 1] || "Desconocido";
    // si viene "Monday" / "Tuesday" -> mapear
    const mapEnglish = {
      monday: "Lunes",
      tuesday: "Martes",
      wednesday: "Miércoles",
      thursday: "Jueves",
      friday: "Viernes",
      saturday: "Sábado",
      sunday: "Domingo"
    };
    return mapEnglish[numeroDia.toLowerCase()] || numeroDia;
  }
  return "Desconocido";
}

function mapDiaSelectToDayOfWeekValue(diaTexto) {
  // Devuelve número compatible con DayOfWeek (Monday = 1 .. Saturday = 6)
  const map = {
    "Lunes": 1,
    "Martes": 2,
    "Miércoles": 3,
    "Miercoles": 3,
    "Jueves": 4,
    "Viernes": 5,
    "Sábado": 6,
    "Sabado": 6
  };
  return map[diaTexto] ?? 1;
}

function calcularHoraFin(horaInicio, duracionMin) {
  const [h, m] = horaInicio.split(":").map(Number);
  const total = h * 60 + m + duracionMin;
  const hFin = Math.floor(total / 60) % 24;
  const mFin = total % 60;
  return `${hFin.toString().padStart(2, "0")}:${mFin.toString().padStart(2, "0")}`;
}

function calcularDuracion(horaInicio, horaFin) {
  const [h1, m1] = horaInicio.split(":").map(Number);
  const [h2, m2] = horaFin.split(":").map(Number);
  return h2 * 60 + m2 - (h1 * 60 + m1);
}

// =============================
// CARGAR ACTIVIDADES
// =============================
async function cargarActividades() {
  const contenedor = document.getElementById("listaActividades");
  contenedor.innerHTML = "<p>Cargando actividades...</p>";

  try {
    const res = await fetch(`${API_URL}/Actividad`);
    if (!res.ok) throw new Error("Error al obtener actividades");
    actividadesDisponibles = await res.json();

    if (!actividadesDisponibles || actividadesDisponibles.length === 0) {
      contenedor.innerHTML = "<p>No hay actividades registradas</p>";
      return;
    }

    const select = document.createElement("select");
    select.id = "actividadSelect";
    select.required = true;
    select.innerHTML = `
      <option value="">Seleccione una actividad</option>
      ${actividadesDisponibles.map(a => `<option value="${a.id}">${a.nombre}</option>`).join("")}
    `;

    contenedor.innerHTML = "";
    contenedor.appendChild(select);
  } catch (err) {
    console.error(err);
    contenedor.innerHTML = "<p>Error al cargar actividades</p>";
  }
}

// =============================
// CARGAR ENTRENADORES (select)
// =============================
async function cargarEntrenadores() {
  // Reemplaza (o crea) el control con id "idEntrenador" por un select
  const inputOrContainer = document.getElementById("idEntrenador");
  // Si existe y es input, lo reemplazamos por select; si ya es select, lo usamos
  let select;
  if (inputOrContainer && inputOrContainer.tagName.toLowerCase() === "select") {
    select = inputOrContainer;
  } else {
    // crear select
    select = document.createElement("select");
    select.id = "idEntrenador";
    select.required = true;
    // reemplazar el input con el select si el input existe
    if (inputOrContainer && inputOrContainer.parentNode) {
      inputOrContainer.parentNode.replaceChild(select, inputOrContainer);
    } else {
      // si no existe, buscar el contenedor form-group y añadir después del label
      const cont = document.querySelector(".form-group input#idEntrenador")?.parentNode;
      if (cont) cont.appendChild(select);
    }
  }

  // cargar opciones
  select.innerHTML = `<option value="">Cargando entrenadores...</option>`;
  try {
    const res = await fetch(`${API_URL}/Entrenador`);
    if (!res.ok) throw new Error("Error al obtener entrenadores");
    entrenadores = await res.json();

    if (!entrenadores || entrenadores.length === 0) {
      select.innerHTML = `<option value="">No hay entrenadores</option>`;
      return;
    }

    select.innerHTML = `<option value="">Seleccione un entrenador</option>` +
      entrenadores.map(en => {
        const text = `${en.nombre} ${en.apellido} (${en.dni ?? "sin DNI"})`;
        return `<option value="${en.id}">${text}</option>`;
      }).join("");
  } catch (err) {
    console.error(err);
    select.innerHTML = `<option value="">Error al cargar entrenadores</option>`;
  }
}

// =============================
// LISTAR CLASES
// =============================
async function listarClases() {
  const tbody = document.querySelector("#clasesTabla tbody");
  tbody.innerHTML = "<tr><td colspan='7'>Cargando...</td></tr>";

  try {
    const res = await fetch(`${API_URL}/Clase`);
    if (!res.ok) throw new Error("Error al listar clases");
    clases = await res.json();

    if (!clases || clases.length === 0) {
      tbody.innerHTML = "<tr><td colspan='7'>No hay clases registradas</td></tr>";
      return;
    }

    tbody.innerHTML = clases.map(c => `
      <tr>
        <td>${c.id}</td>
        <td>${c.nombre}</td>
        <td>${c.actividadNombre || "Sin actividad"}</td>
        <td>${c.cupo}</td>
        <td>${(c.entrenadorNombre || "") + " " + (c.entrenadorApellido || "")}</td>
        <td>${obtenerNombreDia(c.dia)} ${c.horaInicio}</td>
        <td>
          <button class="btn btn-edit btn-small" onclick="abrirEditarClase(${c.id})">Modificar</button>
          <button class="btn btn-delete btn-small" onclick="eliminarClase(${c.id})">Eliminar</button>
          <button class="btn btn-save btn-small" onclick="imprimirClase(${c.id})">Imprimir</button>
        </td>
      </tr>
    `).join("");
  } catch (err) {
    console.error(err);
    tbody.innerHTML = "<tr><td colspan='7'>Error al cargar clases</td></tr>";
  }
}

// =============================
// REGISTRAR / MODIFICAR CLASE
// =============================
async function registrarClase() {
  const nombre = document.getElementById("nombre").value.trim();
  const cupo = parseInt(document.getElementById("cupos").value);
  const diaTexto = document.getElementById("dia").value;
  const horaInicio = document.getElementById("horaInicio").value;
  const duracion = parseInt(document.getElementById("duracion").value);
  const entrenadorId = parseInt(document.getElementById("idEntrenador").value);
  const actividadId = parseInt(document.getElementById("actividadSelect").value);

  if (!nombre || !cupo || !diaTexto || !horaInicio || !duracion || !entrenadorId || !actividadId) {
    alert("Complete todos los campos obligatorios");
    return;
  }

  const horaFin = calcularHoraFin(horaInicio, duracion);
  // Convertimos diaTexto (ej. "Lunes") a valor numérico para DayOfWeek (Monday = 1)
  const diaValue = mapDiaSelectToDayOfWeekValue(diaTexto);

  // El backend espera: Nombre, Cupo, Dia (DayOfWeek), HoraInicio (TimeSpan), HoraFin (TimeSpan), EntrenadorId, ActividadId
  // Enviamos Dia como número (1..6) para mayor compatibilidad.
  const claseData = {
    nombre,
    cupo,
    dia: diaValue,
    horaInicio,
    horaFin,
    entrenadorId,
    actividadId
  };

  try {
    const method = editando ? "PATCH" : "POST";
    const url = editando ? `${API_URL}/Clase/${idEditando}` : `${API_URL}/Clase`;

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(claseData)
    });

    if (!res.ok) {
      // intentar leer mensaje del backend para debugging
      let text;
      try { text = await res.text(); } catch { text = res.statusText; }
      console.error("Respuesta no OK:", res.status, text);
      throw new Error("Error del servidor");
    }

    alert(editando ? "Clase modificada correctamente" : "Clase creada correctamente");
    cerrarModal("modalClase");
    limpiarFormularioClase();
    await listarClases();

    editando = false;
    idEditando = null;
  } catch (err) {
    console.error(err);
    alert("Error al guardar la clase");
  }
}

// =============================
// EDITAR CLASE (abrir modal con datos)
// =============================
async function abrirEditarClase(id) {
  try {
    const res = await fetch(`${API_URL}/Clase/${id}`);
    if (!res.ok) throw new Error("No se pudo obtener la clase");
    const clase = await res.json();

    document.getElementById("nombre").value = clase.nombre || "";
    document.getElementById("cupos").value = clase.cupo ?? "";
    // Si el backend regresa Dia como enum numérico o string, intentamos mapear al select
    const diaSelect = document.getElementById("dia");
    // si el select existe, seleccionar la opción que coincida por texto (Lunes..)
    const diaTexto = obtenerNombreDia(clase.dia);
    if (diaSelect) diaSelect.value = diaTexto;

    document.getElementById("horaInicio").value = clase.horaInicio || "";
    document.getElementById("duracion").value = calcularDuracion(clase.horaInicio || "00:00", clase.horaFin || "00:00");
    // entrenadorId y actividadId
    if (clase.entrenadorId) document.getElementById("idEntrenador").value = clase.entrenadorId;
    if (clase.actividadId) document.getElementById("actividadSelect").value = clase.actividadId;

    editando = true;
    idEditando = id;

    // cerrar otros modales si están abiertos y abrir el de edición
    cerrarModal("modalDetalle");
    cerrarModal("modalConsulta");
    abrirModal("modalClase");
  } catch (err) {
    console.error(err);
    alert("Error al cargar la clase");
  }
}

// =============================
// LIMPIAR FORMULARIO
// =============================
function limpiarFormularioClase() {
  document.getElementById("nombre").value = "";
  document.getElementById("cupos").value = "";
  document.getElementById("dia").value = "";
  document.getElementById("horaInicio").value = "";
  document.getElementById("duracion").value = "";
  document.getElementById("idEntrenador").value = "";
  document.getElementById("actividadSelect").value = "";
}

// =============================
// ELIMINAR CLASE
// =============================
async function eliminarClase(id) {
  if (!confirm("¿Desea eliminar esta clase?")) return;
  try {
    const res = await fetch(`${API_URL}/Clase/${id}`, { method: "DELETE" });
    if (!res.ok) {
      let t = await res.text().catch(() => "");
      console.error("Error eliminar:", res.status, t);
      throw new Error("No pudo eliminarse");
    }
    alert("Clase eliminada correctamente");
    // si el modal detalle está abierto, cerrarlo
    cerrarModal("modalDetalle");
    await listarClases();
  } catch (err) {
    console.error(err);
    alert("Error al eliminar la clase");
  }
}

// =============================
// MOSTRAR DETALLE DE CLASE
// =============================
function mostrarDetalleClase(c) {
  const cont = document.getElementById("detalleContenido");

  // construir tabla de inscriptos si vienen
  let inscriptosHtml = "<p>No hay inscriptos registrados</p>";
  if (c.inscripciones && c.inscripciones.length > 0) {
    // las inscripciones pueden venir con MiembroNombre / MiembroApellido y sin DNI; queremos DNI -> lo completaremos en impresión
    inscriptosHtml = `
      <table class="tabla-detalle">
        <thead><tr><th>Nombre</th><th>Apellido</th></tr></thead>
        <tbody>
          ${c.inscripciones.map(i => `
            <tr>
              <td>${i.miembroNombre || i.miembroNombre || "-"}</td>
              <td>${i.miembroApellido || "-"}</td>
            </tr>`).join("")}
        </tbody>
      </table>`;
  }

  cont.innerHTML = `
    <h3>${c.nombre}</h3>
    <p><strong>Actividad:</strong> ${c.actividadNombre || "N/D"}</p>
    <p><strong>Día y horario:</strong> ${obtenerNombreDia(c.dia)} ${c.horaInicio} - ${c.horaFin}</p>
    <p><strong>Cupo:</strong> ${c.cupo}</p>
    <p><strong>Entrenador:</strong> ${(c.entrenadorNombre || "") + " " + (c.entrenadorApellido || "")} ${c.entrenadorDni ? "(" + c.entrenadorDni + ")" : ""}</p>
    <h4>Inscriptos:</h4>
    ${inscriptosHtml}
  `;

  // cerrar consulta y abrir detalle
  cerrarModal("modalConsulta");
  abrirModal("modalDetalle");

  // configurar botones del modal detalle
  document.getElementById("btnEditarClase").onclick = () => {
    cerrarModal("modalDetalle");
    abrirEditarClase(c.id);
  };

  document.getElementById("btnEliminarClase").onclick = async () => {
    if (!confirm("¿Eliminar esta clase?")) return;
    cerrarModal("modalDetalle");
    await eliminarClase(c.id);
  };

  document.getElementById("btnVerInscriptos").onclick = async () => {
    cerrarModal("modalDetalle");
    await mostrarInscriptosModal(c.id);
  };

  document.getElementById("btnImprimirDetalle").onclick = () => imprimirClase(c.id);
}

// =============================
// CONSULTAR CLASE SOLO POR NOMBRE
// =============================
async function consultarClase() {
  const nombre = document.getElementById("buscarClaseInput").value.trim();
  if (!nombre) return alert("Ingrese el nombre de la clase");

  try {
    const res = await fetch(`${API_URL}/Clase`);
    if (!res.ok) throw new Error("Error al obtener clases");
    const lista = await res.json();
    // buscar por nombre (solo nombre)
    const claseEncontrada = lista.find(c => c.nombre && c.nombre.toLowerCase() === nombre.toLowerCase());
    // si no hay exact match, buscar includes (opcional)
    const claseIncludes = !claseEncontrada ? lista.find(c => c.nombre && c.nombre.toLowerCase().includes(nombre.toLowerCase())) : null;
    const clase = claseEncontrada || claseIncludes;

    if (!clase) {
      alert("No se encontró ninguna clase con ese nombre");
      return;
    }

    // traer detalle por id y mostrar
    const detalleRes = await fetch(`${API_URL}/Clase/${clase.id}`);
    if (!detalleRes.ok) throw new Error("No se pudo obtener detalle");
    const detalle = await detalleRes.json();
    mostrarDetalleClase(detalle);
  } catch (err) {
    console.error(err);
    alert("Error al buscar la clase");
  }
}

// =============================
// IMPRIMIR CLASE (LISTA o DETALLE): recolecta inscripciones + miembros + entrenador
// =============================
async function imprimirClase(id) {
  try {
    // traer detalle completo de la clase
    const res = await fetch(`${API_URL}/Clase/${id}`);
    if (!res.ok) throw new Error("Error al obtener clase");
    const clase = await res.json();

    // traer inscripciones por clase
    const insRes = await fetch(`${API_URL}/Inscripcion/by-clase?id=${id}`);
    let inscripciones = [];
    if (insRes.ok) {
      inscripciones = await insRes.json();
    }

    // obtener lista única de miembroIds
    const miembroIds = [...new Set((inscripciones || []).map(i => i.miembroId).filter(Boolean))];

    // fetch miembros en paralelo para obtener DNI y datos completos
    const miembrosMap = {};
    if (miembroIds.length > 0) {
      await Promise.all(miembroIds.map(async mid => {
        try {
          const mRes = await fetch(`${API_URL}/Miembro/${mid}`);
          if (!mRes.ok) return;
          const m = await mRes.json();
          miembrosMap[mid] = m;
        } catch (err) {
          console.error("Error fetch miembro", mid, err);
        }
      }));
    }

    // construir objeto final con inscriptos enriquecidos
    const inscriptosEnriquecidos = (inscripciones || []).map(i => {
      const miembro = miembrosMap[i.miembroId] || {};
      return {
        nombre: miembro.nombre || i.miembroNombre || "",
        apellido: miembro.apellido || i.miembroApellido || "",
        dni: miembro.dni || miembro.dni === 0 ? miembro.dni : (miembro.dni ?? "N/D")
      };
    });

    // intentar traer entrenador completo (ya puede venir en clase, pero por si falta)
    let entrenadorDetalle = null;
    if (clase.entrenadorId) {
      try {
        const eRes = await fetch(`${API_URL}/Entrenador/${clase.entrenadorId}`);
        if (eRes.ok) entrenadorDetalle = await eRes.json();
      } catch (err) {
        console.error("Error fetch entrenador", err);
      }
    }

    // preparar objeto para impresión
    const claseParaImprimir = {
      ...clase,
      inscriptos: inscriptosEnriquecidos,
      entrenadorDetalle
    };

    imprimirDetalleClase(claseParaImprimir);
  } catch (err) {
    console.error(err);
    alert("Error al obtener los datos para imprimir");
  }
}

// =============================
// IMPRIMIR HTML
// =============================
function imprimirDetalleClase(c) {
  const nuevaVentana = window.open("", "_blank");
  let inscriptosHtml = "<p>No hay inscriptos registrados</p>";

  if (c.inscriptos && c.inscriptos.length > 0) {
    inscriptosHtml = `
      <table border="1" style="border-collapse:collapse;width:100%;margin-top:10px;">
        <thead><tr><th>Nombre</th><th>Apellido</th><th>DNI</th></tr></thead>
        <tbody>
          ${c.inscriptos.map(i => `
            <tr>
              <td>${i.nombre || "-"}</td>
              <td>${i.apellido || "-"}</td>
              <td>${i.dni ?? "N/D"}</td>
            </tr>`).join("")}
        </tbody>
      </table>`;
  }

  const entrenadorText = c.entrenadorDetalle
    ? `${c.entrenadorDetalle.nombre} ${c.entrenadorDetalle.apellido} (${c.entrenadorDetalle.dni ?? "DNI no disponible"})`
    : `${c.entrenadorNombre || ""} ${c.entrenadorApellido || ""} ${c.entrenadorDni ? "(" + c.entrenadorDni + ")" : ""}`;

  nuevaVentana.document.write(`
    <html>
    <head>
      <title>Detalle de Clase</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h2 { text-align: center; }
        p { margin: 6px 0; }
        table { font-size: 14px; }
      </style>
    </head>
    <body>
      <h2>Detalle de Clase</h2>
      <p><strong>Nombre:</strong> ${c.nombre}</p>
      <p><strong>Actividad:</strong> ${c.actividadNombre || "N/D"}</p>
      <p><strong>Día y Horario:</strong> ${obtenerNombreDia(c.dia)} ${c.horaInicio} - ${c.horaFin}</p>
      <p><strong>Cupo:</strong> ${c.cupo}</p>
      <p><strong>Entrenador:</strong> ${entrenadorText}</p>
      <h4>Inscriptos:</h4>
      ${inscriptosHtml}
      <script>window.print();</script>
    </body>
    </html>
  `);
  nuevaVentana.document.close();
}

// =============================
// MOSTRAR INSCRIPTOS (modal independiente)
// =============================
async function mostrarInscriptosModal(claseId) {
  try {
    const res = await fetch(`${API_URL}/Inscripcion/by-clase?id=${claseId}`);
    if (!res.ok) throw new Error("Error al obtener inscripciones");
    const inscripciones = await res.json();

    const miembroIds = [...new Set((inscripciones || []).map(i => i.miembroId).filter(Boolean))];
    const miembrosMap = {};

    if (miembroIds.length > 0) {
      await Promise.all(miembroIds.map(async mid => {
        try {
          const mRes = await fetch(`${API_URL}/Miembro/${mid}`);
          if (!mRes.ok) return;
          miembrosMap[mid] = await mRes.json();
        } catch (err) {
          console.error("Error fetch miembro", mid, err);
        }
      }));
    }

    const ul = document.getElementById("listaInscriptos");
    if (!inscripciones || inscripciones.length === 0) {
      ul.innerHTML = "<li>No hay inscriptos</li>";
    } else {
      ul.innerHTML = inscripciones.map(i => {
        const m = miembrosMap[i.miembroId] || {};
        return `<li>${m.nombre || i.miembroNombre || "-"} ${m.apellido || i.miembroApellido || ""} (DNI: ${m.dni ?? "N/D"})</li>`;
      }).join("");
    }

    abrirModal("modalInscriptos");
    // configurar botones del modal inscriptos
    document.getElementById("btnCerrarInscriptos").onclick = () => cerrarModal("modalInscriptos");
    document.getElementById("btnInscribirMiembro").onclick = async () => {
      // flow simple: pedir id de miembro para inscribir
      const miembroId = prompt("Ingrese ID del miembro a inscribir:");
      if (!miembroId) return;
      try {
        const post = await fetch(`${API_URL}/Inscripcion`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ miembroId: parseInt(miembroId), claseId })
        });
        if (!post.ok) throw new Error();
        alert("Miembro inscripto correctamente");
        cerrarModal("modalInscriptos");
      } catch (err) {
        console.error(err);
        alert("Error al inscribir miembro");
      }
    };
    document.getElementById("btnEliminarMiembro").onclick = async () => {
      const miembroId = prompt("Ingrese ID del miembro a eliminar de la clase:");
      if (!miembroId) return;
      // buscar inscripcion id por miembroId y claseId
      const ins = inscripciones.find(i => i.miembroId === parseInt(miembroId));
      if (!ins) return alert("No se encontró la inscripción");
      try {
        const del = await fetch(`${API_URL}/Inscripcion/${ins.id}`, { method: "DELETE" });
        if (!del.ok) throw new Error();
        alert("Inscripción eliminada");
        cerrarModal("modalInscriptos");
      } catch (err) {
        console.error(err);
        alert("Error al eliminar inscripción");
      }
    };
  } catch (err) {
    console.error(err);
    alert("Error al cargar inscriptos");
  }
}

// =============================
// EVENTOS Y MODALES
// =============================
function configurarEventos() {
  document.getElementById("btnRegistrar").onclick = () => {
    limpiarFormularioClase();
    editando = false;
    idEditando = null;
    abrirModal("modalClase");
  };

  document.getElementById("btnConsultar").onclick = () => abrirModal("modalConsulta");
  document.getElementById("confirmarConsultaBtn").onclick = consultarClase;

  document.getElementById("claseForm").onsubmit = (e) => {
    e.preventDefault();
    registrarClase();
  };

  document.getElementById("cancelarBtn").onclick = () => {
    limpiarFormularioClase();
    cerrarModal("modalClase");
  };

  document.getElementById("cancelarConsultaBtn").onclick = () => cerrarModal("modalConsulta");
  document.getElementById("btnCerrarDetalle").onclick = () => cerrarModal("modalDetalle");
}

function abrirModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.add("show");
}
function cerrarModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove("show");
}