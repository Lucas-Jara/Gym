document.addEventListener("DOMContentLoaded", () => {
  checkAuthentication();
  configurarEventosDescuentos();
  configurarEventosTipos();

  listarDescuentos();
  listarTipos();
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


// =====================================================
// VARIABLES GLOBALES Y CONFIG
// =====================================================
const API_DESCUENTOS = "https://localhost:7271/api/Descuento";
const API_TIPOS = "https://localhost:7271/api/TipoMembresia";
let editando = false;
let idEditando = null;

// =====================================================
// FUNCIONES AUXILIARES
// =====================================================
function mostrarCargando(mostrar) {
  const overlay = document.getElementById("overlay");
  if (!overlay) return;
  overlay.style.display = mostrar ? "block" : "none";
}

function cerrarModal(id) {
  const modal = document.getElementById(id);
  const form = modal.querySelector("form");
  if (form) form.reset();
  modal.classList.remove("show");
  editando = false;
  idEditando = null;
}

// =====================================================
// ======== DESCUENTOS
// =====================================================

// === Listar Descuentos ===
async function listarDescuentos() {
  mostrarCargando(true);
  try {
    const res = await fetch(API_DESCUENTOS);

    // Si la API aún no responde o no devuelve JSON válido
    if (!res.ok) {
      console.warn("Error al obtener descuentos:", res.status);
      return;
    }

    const descuentos = await res.json();

    if (!Array.isArray(descuentos)) {
      console.warn("La respuesta de descuentos no es una lista:", descuentos);
      return;
    }

    const tbody = document.querySelector("#descuentosTabla tbody");
    tbody.innerHTML = descuentos
      .map(
        (d) => `
        <tr>
          <td>${d.id}</td>
          <td>${d.nombre}</td>
          <td>${d.porcentaje}%</td>
          <td>
            <button onclick="editarDescuento(${d.id})" class="btn-small btn btn-edit">Modificar</button>
            <button onclick="eliminarDescuento(${d.id})" class="btn-small btn btn-delete">Eliminar</button>
          </td>
        </tr>`
      )
      .join("");

    actualizarSelectDescuentos(descuentos);
  } catch (err) {
    console.error("Error al listar descuentos:", err);
    // Mostrar solo si no hay ningún dato
    const tbody = document.querySelector("#descuentosTabla tbody");
    if (tbody.innerHTML.trim() === "") {
      alert("No se pudieron cargar los descuentos. Intente más tarde.");
    }
  } finally {
    mostrarCargando(false);
  }
}

// === Guardar / Editar Descuento ===
async function guardarDescuento(e) {
  e.preventDefault();
  const nombre = document.getElementById("descripcionDescuento").value.trim();
  const porcentaje = parseFloat(document.getElementById("porcentajeDescuento").value);

  if (!nombre || isNaN(porcentaje)) return alert("Complete todos los campos");

  const request = { nombre, porcentaje };
  mostrarCargando(true);

  try {
    if (editando) {
      await fetch(`${API_DESCUENTOS}/${idEditando}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });
    } else {
      await fetch(API_DESCUENTOS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });
    }

    cerrarModal("modalDescuento");
    listarDescuentos();
  } catch (err) {
    alert("Error al guardar descuento");
    console.error(err);
  } finally {
    mostrarCargando(false);
  }
}

// === Editar ===
async function editarDescuento(id) {
  mostrarCargando(true);
  try {
    const res = await fetch(`${API_DESCUENTOS}/${id}`);
    if (!res.ok) throw new Error("Descuento no encontrado");
    const d = await res.json();

    document.getElementById("descripcionDescuento").value = d.nombre;
    document.getElementById("porcentajeDescuento").value = d.porcentaje;
    editando = true;
    idEditando = d.id;
    document.getElementById("modalDescuento").classList.add("show");
  } catch (err) {
    alert("Error al obtener el descuento");
  } finally {
    mostrarCargando(false);
  }
}

// === Eliminar ===
async function eliminarDescuento(id) {
  if (!confirm("¿Eliminar descuento?")) return;
  mostrarCargando(true);
  try {
    const res = await fetch(`${API_DESCUENTOS}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Error al eliminar");
    listarDescuentos();
  } catch (err) {
    alert("Error al eliminar descuento");
  } finally {
    mostrarCargando(false);
  }
}

// === Consultar Descuento ===
async function consultarDescuento() {
  const valor = document.getElementById("buscarDescuentoInput").value.trim().toLowerCase();
  cerrarModal("modalConsultaDescuento");

  if (!valor) return alert("Ingrese un nombre o ID");

  mostrarCargando(true);
  try {
    const res = await fetch(API_DESCUENTOS);
    const descuentos = await res.json();
    const encontrado = descuentos.find(
      (d) => d.nombre.toLowerCase() === valor || d.id.toString() === valor
    );

    if (!encontrado) return alert("Descuento no encontrado");

    const detalle = await fetch(`${API_DESCUENTOS}/${encontrado.id}`);
    const d = await detalle.json();
    mostrarDetalleDescuento(d);
  } catch (err) {
    alert("Error al consultar descuento");
  } finally {
    mostrarCargando(false);
  }
}

// === Mostrar Detalle ===
function mostrarDetalleDescuento(d) {
  const div = document.getElementById("detalleContenidoDescuento");
  div.innerHTML = `
    <p><strong>ID:</strong> ${d.id}</p>
    <p><strong>Nombre:</strong> ${d.nombre}</p>
    <p><strong>Porcentaje:</strong> ${d.porcentaje}%</p>
  `;

  const modal = document.getElementById("modalDetalleDescuento");
  modal.classList.add("show");

  document.getElementById("btnEditarDescuento").onclick = () => {
    modal.classList.remove("show");
    editarDescuento(d.id);
  };
  document.getElementById("btnEliminarDescuento").onclick = () => {
    modal.classList.remove("show");
    eliminarDescuento(d.id);
  };
  document.getElementById("btnCerrarDetalleDescuento").onclick = () =>
    modal.classList.remove("show");
}

// === Eventos ===
function configurarEventosDescuentos() {
  document.getElementById("btnRegistrarDesc").onclick = () =>
    document.getElementById("modalDescuento").classList.add("show");

  document.getElementById("descuentoForm").addEventListener("submit", guardarDescuento);
  document.getElementById("cancelarDescuentoBtn").onclick = () =>
    cerrarModal("modalDescuento");

  document.getElementById("btnConsultarDesc").onclick = () =>
    document.getElementById("modalConsultaDescuento").classList.add("show");

  document.getElementById("confirmarConsultaDescuentoBtn").onclick = consultarDescuento;
  document.querySelector("#modalConsultaDescuento #cancelarConsultaBtn").onclick = () =>
    cerrarModal("modalConsultaDescuento");
}

// =====================================================
// ======== TIPOS DE MEMBRESÍA
// =====================================================

// === Listar Tipos ===
async function listarTipos() {
  mostrarCargando(true);
  try {
    const res = await fetch(API_TIPOS);
    if (!res.ok) throw new Error("Error al obtener tipos de membresía");
    const tipos = await res.json();

    const tbody = document.querySelector("#tiposMembresiaTabla tbody");
    tbody.innerHTML = tipos
      .map(
        (t) => `
        <tr>
          <td>${t.id}</td>
          <td>${t.nombre}</td>
          <td>$${t.costo}</td>
          <td>${t.duracionDias} días</td>
          <td>
            <button onclick="editarTipo(${t.id})" class="btn-small btn btn-edit">Modificar</button>
            <button onclick="eliminarTipo(${t.id})" class="btn-small btn btn-delete">Eliminar</button>
            <button onclick="imprimirTipo(${t.id})" class="btn-small btn btn-save">Imprimir</button>
          </td>
        </tr>`
      )
      .join("");
  } catch (err) {
    alert("Error al listar tipos de membresía");
  } finally {
    mostrarCargando(false);
  }
}

// === Guardar / Editar ===
async function guardarTipo(e) {
  e.preventDefault();
  const nombre = document.getElementById("nombreTipo").value.trim();
  const duracionDias = parseInt(document.getElementById("duracionTipo").value);
  const costo = parseFloat(document.getElementById("costoTipo").value);

  if (!nombre || isNaN(duracionDias) || isNaN(costo)) {
    return alert("Complete todos los campos");
  }

  const request = { nombre, duracionDias, costo };
  mostrarCargando(true);

  try {
    if (editando) {
      await fetch(`${API_TIPOS}/${idEditando}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });
    } else {
      await fetch(API_TIPOS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });
    }

    cerrarModal("modalTipo");
    listarTipos();
  } catch (err) {
    alert("Error al guardar tipo de membresía");
  } finally {
    mostrarCargando(false);
  }
}

// === Editar ===
async function editarTipo(id) {
  mostrarCargando(true);
  try {
    const res = await fetch(`${API_TIPOS}/${id}`);
    if (!res.ok) throw new Error("Tipo no encontrado");
    const t = await res.json();

    document.getElementById("nombreTipo").value = t.nombre;
    document.getElementById("duracionTipo").value = t.duracionDias;
    document.getElementById("costoTipo").value = t.costo;
    editando = true;
    idEditando = id;
    document.getElementById("modalTipo").classList.add("show");
  } catch (err) {
    alert("Error al obtener tipo");
  } finally {
    mostrarCargando(false);
  }
}

// === Eliminar ===
async function eliminarTipo(id) {
  if (!confirm("¿Eliminar tipo de membresía?")) return;
  mostrarCargando(true);
  try {
    await fetch(`${API_TIPOS}/${id}`, { method: "DELETE" });
    listarTipos();
  } catch (err) {
    alert("Error al eliminar tipo");
  } finally {
    mostrarCargando(false);
  }
}

// === Consultar Tipo ===
async function consultarTipo() {
  const valor = document.getElementById("buscarTipoInput").value.trim().toLowerCase();
  cerrarModal("modalConsultaTipo");

  if (!valor) return alert("Ingrese un nombre o ID");

  mostrarCargando(true);
  try {
    const res = await fetch(API_TIPOS);
    const tipos = await res.json();
    const encontrado = tipos.find(
      (t) => t.nombre.toLowerCase() === valor || t.id.toString() === valor
    );

    if (!encontrado) return alert("Tipo de membresía no encontrado");

    const detalle = await fetch(`${API_TIPOS}/${encontrado.id}`);
    const t = await detalle.json();
    mostrarDetalleTipo(t);
  } catch (err) {
    alert("Error al consultar tipo de membresía");
  } finally {
    mostrarCargando(false);
  }
}

// === Mostrar Detalle Tipo ===
function mostrarDetalleTipo(t) {
  const div = document.getElementById("detalleContenidoTipo");
  div.innerHTML = `
    <p><strong>ID:</strong> ${t.id}</p>
    <p><strong>Nombre:</strong> ${t.nombre}</p>
    <p><strong>Duración:</strong> ${t.duracionDias} días</p>
    <p><strong>Costo:</strong> $${t.costo}</p>
  `;

  const modal = document.getElementById("modalDetalleTipo");
  modal.classList.add("show");

  document.getElementById("btnEditarTipo").onclick = () => {
    modal.classList.remove("show");
    editarTipo(t.id);
  };
  document.getElementById("btnEliminarTipo").onclick = () => {
    modal.classList.remove("show");
    eliminarTipo(t.id);
  };
  document.getElementById("btnImprimirDetalle").onclick = () => imprimirTipo(t.id);
  document.getElementById("btnCerrarDetalleTipo").onclick = () =>
    modal.classList.remove("show");
}

// === Imprimir Tipo ===
function imprimirTipo(id) {
  const w = window.open("", "_blank");
  w.document.write(`<html><head><title>Tipo ${id}</title></head><body><h1>Imprimiendo tipo ${id}</h1></body></html>`);
  w.document.close();
  w.print();
}

// === Actualizar select ===
function actualizarSelectDescuentos(descuentos = []) {
  const select = document.getElementById("descuentoTipo");
  select.innerHTML =
    `<option value="">Sin descuento</option>` +
    descuentos.map((d) => `<option value="${d.id}">${d.nombre}</option>`).join("");
}

// === Eventos de Tipos ===
function configurarEventosTipos() {
  document.getElementById("btnRegistrarTipo").onclick = () =>
    document.getElementById("modalTipo").classList.add("show");

  document.getElementById("tipoForm").addEventListener("submit", guardarTipo);

  document.getElementById("cancelarTipoBtn").onclick = () =>
    cerrarModal("modalTipo");

  document.getElementById("btnConsultarTipo").onclick = () =>
    document.getElementById("modalConsultaTipo").classList.add("show");

  document.getElementById("confirmarConsultaTipoBtn").onclick = consultarTipo;
  document.querySelector("#modalConsultaTipo #cancelarConsultaBtn").onclick = () =>
    cerrarModal("modalConsultaTipo");
}