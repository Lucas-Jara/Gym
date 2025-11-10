document.addEventListener("DOMContentLoaded", () => {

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

    checkAuthentication()
    // 1. Configuración de la API para Entrenadores
    const API_BASE = "https://localhost:7271/api/Entrenador";

    // Arreglo local para guardar los datos cargados del API
    const entrenadores = [];
    let entrenadorSeleccionado = null; // Objeto completo del entrenador seleccionado (local)

    // === Cliente integrado de la API ===

    function obtenerTodosLosEntrenadores() {
        return fetch(API_BASE).then(res => res.json());
    }

    function crearEntrenador(data) {
        return fetch(API_BASE, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
    }

    function obtenerEntrenadorPorId(id) {
        return fetch(`${API_BASE}/${id}`).then(res => {
            if (!res.ok) throw new Error("Entrenador no encontrado");
            return res.json();
        });
    }

    function actualizarEntrenador(id, data) {
        // Usa PUT y el ID en la ruta
        return fetch(`${API_BASE}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
    }

    function eliminarEntrenadorAPI(id) {
        // Usa DELETE y el ID en la ruta
        return fetch(`${API_BASE}/${id}`, { method: "DELETE" });
    }

    // --- Interfaz y Lógica ---
    const abrirModal = document.getElementById("abrirEntrenadorBtn");
    const modal = document.getElementById("modalEntrenador");
    const form = document.getElementById("entrenadorForm");
    const tabla = document.getElementById("entrenadoresTabla").querySelector("tbody");

    const modalConsultaEntrenador = document.getElementById("modalConsultaEntrenador");
    const consultaBtnEntrenador = document.getElementById("buscarEntrenadorBtn");
    const confirmarConsultaEntrenadorBtn = document.getElementById("confirmarConsultaEntrenadorBtn");
    const cancelarConsultaEntrenadorBtn = document.getElementById("cancelarConsultaEntrenadorBtn");

    const modalDetalleEntrenador = document.getElementById("modalDetalleEntrenador");
    const detalleEntrenadorContenido = document.getElementById("detalleEntrenadorContenido");
    const cerrarDetalleEntrenadorBtn = document.getElementById("cerrarDetalleEntrenadorBtn");
    const btnEditarEntrenador = document.getElementById("btnEditarEntrenador");
    const btnEliminarEntrenador = document.getElementById("btnEliminarEntrenador");
    const btnImprimirEntrenador = document.getElementById("btnImprimirEntrenador");


    abrirModal.addEventListener("click", () => {
        form.reset();
        entrenadorSeleccionado = null;
        modal.style.display = "flex";
    });

    // Función para manejar la carga de datos desde la API
    function cargarEntrenadores() {
        obtenerTodosLosEntrenadores()
            .then(data => {
                // Limpia y llena el array local con los datos del API
                entrenadores.length = 0;
                entrenadores.push(...data);
                renderizarTabla();
            })
            .catch(error => {
                console.error("Error al cargar entrenadores:", error);
                alert("Error al cargar la lista de entrenadores.");
            });
    }

    // Manejo de la subida de datos (Crear/Modificar)
    form.addEventListener("submit", (e) => {
        e.preventDefault();

        // Datos a enviar a la API
        const data = {
            nombre: form.nombre.value,
            apellido: form.apellido.value,
            dni: form.dni.value,
            direccion: form.direccion.value,
            telefono: form.telefono.value,
            fechaNacimiento: form.fechaNacimiento.value,
            // Las URLs de foto y certificado (si se enviaran) deben manejarse con FormData.
        };

        const accion = entrenadorSeleccionado
            ? actualizarEntrenador(entrenadorSeleccionado.id, data) // Si tiene ID, actualiza
            : crearEntrenador(data); // Si no tiene ID, crea

        accion
            .then(res => {
                if (res.ok || res.status === 201) {
                    cargarEntrenadores(); // Recargar la tabla
                    cerrarModal();
                } else {
                    return res.json().then(error => {
                        alert(`Error al guardar. Código: ${res.status}. Mensaje: ${error.message || 'Error desconocido'}`);
                    }).catch(() => {
                        alert(`Error al guardar. Código: ${res.status}.`);
                    });
                }
            })
            .catch(error => {
                console.error("Fallo la solicitud a la API:", error);
                alert("Ocurrió un error al comunicarse con la API.");
            });
    });

    function renderizarTabla() {
        tabla.innerHTML = "";
        entrenadores.forEach(entrenador => {
            const fila = document.createElement("tr");

            // CORRECCIÓN APLICADA: Se corrigió la sintaxis de los <td> para alinear la tabla.
            fila.innerHTML = `
                <td>${entrenador.id}</td>
                <td>${entrenador.nombre}</td>
                <td>${entrenador.apellido}</td> 
                <td>${entrenador.dni}</td>
                <td>${entrenador.direccion}</td>
                <td>${entrenador.telefono}</td>
                <td>${entrenador.fechaNacimiento ?? ""}</td> 
                <td><img src="${entrenador.urlFoto || ''}" width="40" /></td>
                <td><a href="${entrenador.certificado || '#'}" target="_blank">Ver</a></td>
                <td>
                    <button class="btn-small btn btn-edit">Modificar</button>
                    <button class="btn-small btn btn-delete">Eliminar</button>
                    <button class="btn-small btn btn-save">Imprimir</button>
                </td>
            `;

            const [btnEditar, btnEliminar, btnImprimir] = fila.querySelectorAll("button");

            // Evento para Modificar desde la tabla
            btnEditar.addEventListener("click", () => {
                // Carga los datos del objeto local en el formulario
                form.nombre.value = entrenador.nombre;
                form.apellido.value = entrenador.apellido;
                form.dni.value = entrenador.dni;
                form.direccion.value = entrenador.direccion;
                form.telefono.value = entrenador.telefono;
                form.fechaNacimiento.value = entrenador.fechaNacimiento;

                entrenadorSeleccionado = entrenador; // Guarda el objeto (con el ID) para la función 'submit'
                modal.style.display = "flex";
            });

            // Evento para Eliminar desde la tabla
            btnEliminar.addEventListener("click", () => {
                if (confirm(`¿Está seguro de que desea eliminar a ${entrenador.nombre} ${entrenador.apellido}?`)) {
                    eliminarEntrenadorAPI(entrenador.id) // Usa el ID del objeto local
                        .then(res => {
                            if (res.status === 204) {
                                cargarEntrenadores();
                            } else {
                                alert("Error al eliminar.");
                            }
                        })
                        .catch(() => alert("Error de comunicación con la API."));
                }
            });

            btnImprimir.addEventListener("click", () => {
                imprimirEntrenador(entrenador);
            });

            tabla.appendChild(fila);
        });
    }

    // --- Funciones de Utilidad (Imprimir, Mostrar Detalle) ---

    function imprimirEntrenador(entrenador) {
        const ventana = window.open('', '_blank');
        ventana.document.write(`
            <html>
                <head><title>Detalle del Entrenador</title></head>
                <body>
                    <h2>Detalle del Entrenador</h2>
                    <p><strong>Nombre:</strong> ${entrenador.nombre} ${entrenador.apellido}</p>
                    <p><strong>DNI:</strong> ${entrenador.dni}</p>
                    <p><strong>Dirección:</strong> ${entrenador.direccion}</p>
                    <p><strong>Teléfono:</strong> ${entrenador.telefono}</p>
                    <p><strong>Fecha de Nacimiento:</strong> ${entrenador.fechaNacimiento ?? ""}</p>
                    <img src="${entrenador.urlFoto || ''}" alt="Foto" width="150" />
                    <p><strong>Certificado:</strong> <a href="${entrenador.certificado || '#'}" target="_blank">Ver Certificado</a></p>
                    <script>window.onload = () => window.print();</script>
                </body>
            </html>
        `);
        ventana.document.close();
    }

    function mostrarDetalleEntrenador(entrenador) {
        // Muestra el detalle en el modal de consulta
        entrenadorSeleccionado = entrenador;
        detalleEntrenadorContenido.innerHTML = `
            <p><strong>Nombre:</strong> ${entrenador.nombre} ${entrenador.apellido}</p>
            <p><strong>DNI:</strong> ${entrenador.dni}</p>
            <p><strong>Dirección:</strong> ${entrenador.direccion}</p>
            <p><strong>Teléfono:</strong> ${entrenador.telefono}</p>
            <p><strong>Fecha de Nacimiento:</strong> ${entrenador.fechaNacimiento ?? ""}</p>
            <img src="${entrenador.urlFoto || ''}" alt="Foto" width="150" />
            <p><strong>Certificado:</strong> <a href="${entrenador.certificado || '#'}" target="_blank">Ver Certificado</a></p>
        `;
        modalDetalleEntrenador.style.display = "flex";
    }

    // --- Lógica de Consulta por DNI (Búsqueda Local) ---

    consultaBtnEntrenador.addEventListener("click", () => {
        modalConsultaEntrenador.style.display = "flex";
    });

    confirmarConsultaEntrenadorBtn.addEventListener("click", () => {
        // El DNI ingresado por el usuario (es una cadena)
        const dniBuscado = document.getElementById("consultaDniEntrenador").value.trim();

        console.log("DNI buscado:", dniBuscado);
        console.log("Entrenadores cargados:", entrenadores.length, entrenadores);

        // **IMPORTANTE:** Convertir el DNI del objeto a String para la comparación estricta.
        const entrenador = entrenadores.find(e => String(e.dni) === dniBuscado);

        if (entrenador) {
            // Muestra el detalle usando el objeto local (que tiene el ID)
            mostrarDetalleEntrenador(entrenador);
        } else {
            alert("No se encontró ningún entrenador con ese DNI.");
        }

        modalConsultaEntrenador.style.display = "none";
    });

    // --- Manejo de Modales (Consultas y Detalle) ---

    cancelarConsultaEntrenadorBtn.addEventListener("click", () => {
        modalConsultaEntrenador.style.display = "none";
    });

    cerrarDetalleEntrenadorBtn.addEventListener("click", () => {
        modalDetalleEntrenador.style.display = "none";
    });

    // Evento para Editar desde el modal de Detalle
    btnEditarEntrenador.addEventListener("click", () => {
        if (!entrenadorSeleccionado) return;

        // Carga los datos del objeto seleccionado en el formulario
        form.nombre.value = entrenadorSeleccionado.nombre;
        form.apellido.value = entrenadorSeleccionado.apellido;
        form.dni.value = entrenadorSeleccionado.dni;
        form.direccion.value = entrenadorSeleccionado.direccion;
        form.telefono.value = entrenadorSeleccionado.telefono;
        form.fechaNacimiento.value = entrenadorSeleccionado.fechaNacimiento;

        modalDetalleEntrenador.style.display = "none";
        modal.style.display = "flex";
    });

    // Evento para Eliminar desde el modal de Detalle
    btnEliminarEntrenador.addEventListener("click", () => {
        if (!entrenadorSeleccionado) return;

        // Usa el ID del objeto seleccionado para la eliminación por API
        if (confirm(`¿Está seguro de que desea eliminar a ${entrenadorSeleccionado.nombre} ${entrenadorSeleccionado.apellido}?`)) {
            eliminarEntrenadorAPI(entrenadorSeleccionado.id)
                .then(res => {
                    if (res.status === 204) {
                        cargarEntrenadores();
                        modalDetalleEntrenador.style.display = "none";
                    } else {
                        alert("Error al eliminar.");
                    }
                })
                .catch(() => alert("Error de comunicación con la API."));
        }

        entrenadorSeleccionado = null;
    });

    btnImprimirEntrenador.addEventListener("click", () => {
        if (entrenadorSeleccionado) {
            imprimirEntrenador(entrenadorSeleccionado);
        }
    });

    // --- Manejo de la Interfaz (Cierre de Modales) ---

    document.getElementById("cancelarEntrenadorBtn").addEventListener("click", () => {
        cerrarModal();
    });

    // Cierre al hacer clic fuera del modal
    window.addEventListener("click", (e) => {
        if (e.target === modal) modal.style.display = "none";
        if (e.target === modalConsultaEntrenador) modalConsultaEntrenador.style.display = "none";
        if (e.target === modalDetalleEntrenador) modalDetalleEntrenador.style.display = "none";
    });

    // Cierre al presionar ESC
    window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            if (modal.style.display === "flex") modal.style.display = "none";
            if (modalConsultaEntrenador.style.display === "flex") modalConsultaEntrenador.style.display = "none";
            if (modalDetalleEntrenador.style.display === "flex") modalDetalleEntrenador.style.display = "none";
        }
    });

    function cerrarModal() {
        modal.style.display = "none";
        entrenadorSeleccionado = null;
    }

    // Llamada inicial para cargar los datos
    cargarEntrenadores();
});