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

    checkAuthentication();
    // 1. Configuración de las APIs
    const API_BASE_MIEMBRO = "https://localhost:7271/api/Miembro";
    const API_BASE_ENTRENADOR = "https://localhost:7271/api/Entrenador"; // Necesario para la asignación

    // Arreglos y objetos de estado
    const miembros = [];
    let miembroSeleccionado = null; // Objeto completo del miembro seleccionado (local)
    let entrenadoresDisponibles = []; // Para llenar el selector de asignación

    // --- Cliente integrado de la API ---

    // CRUD Miembro
    function obtenerTodosLosMiembros() {
        return fetch(API_BASE_MIEMBRO).then(res => res.json());
    }

    function crearMiembro(formData) {
        // Utilizamos FormData porque es compatible con ASP.NET Core y maneja fácilmente tipos mixtos
        return fetch(API_BASE_MIEMBRO, {
            method: "POST",
            body: formData
        });
    }

    function actualizarMiembro(id, formData) {
        // Usamos PATCH con ID en la ruta. 
        return fetch(`${API_BASE_MIEMBRO}/${id}`, {
            method: "PATCH",
            body: formData
        });
    }

    function eliminarMiembroAPI(id) {
        return fetch(`${API_BASE_MIEMBRO}/${id}`, { method: "DELETE" });
    }

    // Funciones adicionales
    function obtenerEntrenadores() {
        return fetch(API_BASE_ENTRENADOR).then(res => res.json());
    }

    // *** FUNCIÓN CLAVE: Asignar Entrenador ***
    function asignarEntrenadorAPI(miembroId, entrenadorId) {
        const url = `${API_BASE_MIEMBRO}/asignar-entrenador?miembroId=${miembroId}&entrenadorId=${entrenadorId}`;
        return fetch(url, { method: "PUT" });
    }

    // --- Interfaz y Lógica ---

    // Modales y Botones
    const modalForm = document.getElementById("modalMiembro");
    const form = document.getElementById("miembroForm");
    const tabla = document.getElementById("miembrosTabla").querySelector("tbody");
    const abrirModalBtn = document.getElementById("abrirMiembroBtn");
    const cancelarFormBtn = document.getElementById("cancelarFormBtn");

    // Consulta y Detalle
    const buscarMiembroBtn = document.getElementById("buscarMiembroBtn");
    const modalConsulta = document.getElementById("modalConsulta");
    const confirmarConsultaBtn = document.getElementById("confirmarConsultaBtn");
    const cancelarConsultaBtn = document.getElementById("cancelarConsultaBtn");
    const modalDetalle = document.getElementById("modalDetalle");
    const cerrarDetalleBtn = document.getElementById("cerrarDetalleBtn");
    const btnEditarDetalle = document.getElementById("btnEditarDetalle");
    const btnEliminarDetalle = document.getElementById("btnEliminarDetalle");
    const btnImprimirDetalle = document.getElementById("btnImprimirDetalle");
    const detalleContenido = document.getElementById("detalleContenido");

    // Elementos del Modal de Asignación 
    const modalAsignar = document.getElementById("modalAsignarEntrenador");
    const miembroNombreAsignar = document.getElementById("miembroNombreAsignar");
    const selectEntrenador = document.getElementById("selectEntrenador");
    const confirmarAsignacionBtn = document.getElementById("confirmarAsignacionBtn");
    const cancelarAsignacionBtn = document.getElementById("cancelarAsignacionBtn");
    const asignarEntrenadorTablaBtn = document.getElementById("asignarEntrenadorTablaBtn");

    // Eventos de apertura/cierre de modales principales
    abrirModalBtn.addEventListener("click", () => {
        form.reset();
        miembroSeleccionado = null;
        modalForm.style.display = "flex";
    });

    cancelarFormBtn.addEventListener("click", () => {
        cerrarModal(modalForm);
    });

    buscarMiembroBtn.addEventListener("click", () => {
        modalConsulta.style.display = "flex";
    });

    cerrarDetalleBtn.addEventListener("click", () => {
        cerrarModal(modalDetalle);
    });

    cancelarConsultaBtn.addEventListener("click", () => {
        cerrarModal(modalConsulta);
    });

    cancelarAsignacionBtn.addEventListener("click", () => {
        cerrarModal(modalAsignar);
    });

    function cerrarModal(modalElement) {
        modalElement.style.display = "none";
        if (modalElement === modalForm) {
            miembroSeleccionado = null;
        }
    }


    // --- Lógica de Carga Inicial ---

    async function cargarEntrenadoresParaSelector() {
        try {
            entrenadoresDisponibles = await obtenerEntrenadores();
            selectEntrenador.innerHTML = '<option value="">Seleccione un entrenador</option>';
            entrenadoresDisponibles.forEach(e => {
                const option = document.createElement("option");
                option.value = e.id;
                option.textContent = `${e.nombre} ${e.apellido} (DNI: ${e.dni})`;
                selectEntrenador.appendChild(option);
            });
        } catch (error) {
            console.error("Error al cargar entrenadores:", error);
            selectEntrenador.innerHTML = '<option value="">Error al cargar</option>';
        }
    }

    function cargarMiembros() {
        obtenerTodosLosMiembros()
            .then(data => {
                miembros.length = 0;
                miembros.push(...data);
                renderizarTabla();
            })
            .catch(error => {
                console.error("Error al cargar miembros:", error);
                alert("Error al cargar la lista de miembros.");
            });
    }

    // --- Manejo de la subida de datos (Crear/Modificar) ---
    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const isUpdate = !!miembroSeleccionado;

        // 1. Crear FormData para manejar los datos
        const formData = new FormData();
        formData.append("nombre", form.nombre.value);
        formData.append("apellido", form.apellido.value);

        // ✅ Conversión a int
        formData.append("dni", parseInt(form.dni.value));

        formData.append("direccion", form.direccion.value);

        // ✅ Conversión a int? (manejo opcional)
        const telefonoValue = form.telefono.value.trim();
        if (telefonoValue && !isNaN(telefonoValue)) {
            formData.append("telefono", parseInt(telefonoValue));
        }

        formData.append("fechaNacimiento", form.fechaNacimiento.value);

        // 🛑 NUEVA LÓGICA: Enviar UrlFoto como string (requiere un input de texto con id='urlFotoInput')
        const urlFotoInput = document.getElementById("urlFotoInput");
        if (urlFotoInput && urlFotoInput.value.trim()) {
            // El nombre de la propiedad debe coincidir con el C#: 'UrlFoto'
            formData.append("UrlFoto", urlFotoInput.value.trim());
        } else {
            // Si el campo es null en C#, enviamos un string vacío o no lo adjuntamos.
            // Aquí lo adjuntamos como cadena vacía por seguridad.
            formData.append("UrlFoto", "");
        }

        // IDs de Membresía, Descuento y Pago 
        if (!isUpdate) {
            formData.append("TipoMembresiaId", parseInt(form.tipoMembresia.value));
            formData.append("MetodoPagoId", parseInt(form.metodoPago.value));
        }

        // ✅ Conversión a int
        formData.append("DescuentoId", parseInt(form.descuento.value));


        const accion = isUpdate
            ? actualizarMiembro(miembroSeleccionado.id, formData)
            : crearMiembro(formData);

        accion
            .then(res => {
                if (res.ok || res.status === 201) {
                    cargarMiembros();
                    cerrarModal(modalForm);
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

    // --- Renderizado de la Tabla ---
    function renderizarTabla() {
        tabla.innerHTML = "";
        miembros.forEach(miembro => {
            const fila = document.createElement("tr");

            fila.innerHTML = `
                <td>${miembro.id}</td>
                <td>${miembro.nombre}</td>
                <td>${miembro.apellido}</td>
                <td>${miembro.dni}</td>
                <td>${miembro.direccion}</td>
                <td>${miembro.telefono}</td>
                <td>${miembro.fechaNacimiento ? miembro.fechaNacimiento.substring(0, 10) : ""}</td> 
                <td><img src="${miembro.urlFoto || ''}" width="40" alt="Foto" /></td>
                <td>
                    <button class="btn-small btn btn-edit btn-modificar">Modificar</button>
                    <button class="btn-small btn btn-delete btn-eliminar">Eliminar</button>
                    <button class="btn-small btn btn-info btn-asignar">Asignar Entr.</button>
                </td>
            `;

            const [btnEditar, btnEliminar, btnAsignar] = fila.querySelectorAll("button");

            // Evento para Modificar
            btnEditar.addEventListener("click", () => {
                cargarFormularioParaEdicion(miembro);
            });

            // Evento para Eliminar
            btnEliminar.addEventListener("click", () => {
                if (confirm(`¿Seguro de eliminar a ${miembro.nombre} ${miembro.apellido}?`)) {
                    eliminarMiembroAPI(miembro.id)
                        .then(res => {
                            if (res.status === 204) {
                                cargarMiembros();
                            } else {
                                alert("Error al eliminar.");
                            }
                        })
                        .catch(() => alert("Error de comunicación con la API."));
                }
            });

            // Evento para Asignar Entrenador
            btnAsignar.addEventListener("click", () => {
                miembroSeleccionado = miembro; // Guardar el miembro para la asignación
                miembroNombreAsignar.textContent = `${miembro.nombre} ${miembro.apellido}`;
                modalAsignar.style.display = "flex";
                // La carga de entrenadores ya se hizo al inicio
            });

            tabla.appendChild(fila);
        });
    }

    function cargarFormularioParaEdicion(miembro) {
        form.nombre.value = miembro.nombre;
        form.apellido.value = miembro.apellido;
        form.dni.value = miembro.dni;
        form.direccion.value = miembro.direccion;
        form.telefono.value = miembro.telefono;
        form.fechaNacimiento.value = miembro.fechaNacimiento ? miembro.fechaNacimiento.substring(0, 10) : '';

        // Cargar la URL de la foto existente para editar
        const urlFotoInput = document.getElementById("urlFotoInput");
        if (urlFotoInput) {
            urlFotoInput.value = miembro.urlFoto || '';
        }

        form.descuento.value = miembro.descuentoId || '1';


        miembroSeleccionado = miembro; // Guarda el objeto con el ID
        modalForm.style.display = "flex";
    }

    // ... Lógica de Consulta y Detalle y Lógica de Asignación (Mantenida sin cambios) ...

    confirmarConsultaBtn.addEventListener("click", () => {
        const dniBuscado = document.getElementById("consultaDni").value.trim();

        const miembro = miembros.find(e => String(e.dni) === dniBuscado);

        if (miembro) {
            mostrarDetalleMiembro(miembro);
        } else {
            alert("No se encontró ningún miembro con ese DNI.");
        }

        cerrarModal(modalConsulta);
    });

    function mostrarDetalleMiembro(miembro) {
        miembroSeleccionado = miembro;
        detalleContenido.innerHTML = `
            <p><strong>Nombre Completo:</strong> ${miembro.nombre} ${miembro.apellido}</p>
            <p><strong>DNI:</strong> ${miembro.dni}</p>
            <p><strong>Dirección:</strong> ${miembro.direccion}</p>
            <p><strong>Teléfono:</strong> ${miembro.telefono}</p>
            <p><strong>Fecha de Nacimiento:</strong> ${miembro.fechaNacimiento ? miembro.fechaNacimiento.substring(0, 10) : ""}</p>
            <p><strong>Membresía:</strong> ${miembro.tipoMembresia || 'N/A'}</p>
            <p><strong>Descuento:</strong> ${miembro.descuento || '0'}%</p>
            ${miembro.urlFoto ? `<img src="${miembro.urlFoto}" alt="Foto Miembro" width="150" />` : ''}
        `;
        modalDetalle.style.display = "flex";
    }

    // Eventos de botones del Modal de Detalle
    btnEditarDetalle.addEventListener("click", () => {
        if (!miembroSeleccionado) return;
        cargarFormularioParaEdicion(miembroSeleccionado);
        cerrarModal(modalDetalle);
    });

    btnEliminarDetalle.addEventListener("click", () => {
        if (!miembroSeleccionado) return;
        if (confirm(`¿Seguro de eliminar a ${miembroSeleccionado.nombre} ${miembroSeleccionado.apellido}?`)) {
            eliminarMiembroAPI(miembroSeleccionado.id)
                .then(res => {
                    if (res.status === 204) {
                        cargarMiembros();
                        cerrarModal(modalDetalle);
                    } else {
                        alert("Error al eliminar.");
                    }
                })
                .catch(() => alert("Error de comunicación con la API."));
        }
        miembroSeleccionado = null;
    });

    btnImprimirDetalle.addEventListener("click", () => {
        if (miembroSeleccionado) {
            imprimirMiembro(miembroSeleccionado);
        }
    });

    function imprimirMiembro(miembro) {
        const ventana = window.open('', '_blank');
        ventana.document.write(`
             <html>
                 <head><title>Detalle del Miembro</title></head>
                 <body>
                     <h2>Ficha de Miembro</h2>
                     <p><strong>Nombre:</strong> ${miembro.nombre} ${miembro.apellido}</p>
                     <p><strong>DNI:</strong> ${miembro.dni}</p>
                     <p><strong>Teléfono:</strong> ${miembro.telefono}</p>
                     <p><strong>Membresía:</strong> ${miembro.tipoMembresia || 'N/A'}</p>
                     ${miembro.urlFoto ? `<img src="${miembro.urlFoto}" alt="Foto" width="150" />` : ''}
                     <script>window.onload = () => window.print();</script>
                 </body>
             </html>
        `);
        ventana.document.close();
    }

    // --- Lógica de Asignación de Entrenador ---
    confirmarAsignacionBtn.addEventListener("click", () => {
        const entrenadorId = selectEntrenador.value;
        if (!miembroSeleccionado || !entrenadorId) {
            alert("Debe seleccionar un miembro y un entrenador.");
            return;
        }

        const miembroId = miembroSeleccionado.id;

        asignarEntrenadorAPI(miembroId, entrenadorId)
            .then(res => {
                if (res.ok) {
                    alert("✅ Entrenador asignado con éxito.");
                    cerrarModal(modalAsignar);
                } else if (res.status === 404) {
                    alert("🛑 Error: Miembro o Entrenador no encontrado (Error 404).");
                } else {
                    return res.json().then(error => {
                        alert(`❌ Error al asignar entrenador. Mensaje: ${error.message || 'Error desconocido'}`);
                    }).catch(() => {
                        alert(`❌ Ocurrió un error al asignar el entrenador (Código: ${res.status}).`);
                    });
                }
            })
            .catch(error => {
                console.error("Fallo la comunicación al asignar entrenador:", error);
                alert("Error de red al intentar asignar el entrenador.");
            });
    });


    // --- Inicialización ---
    cargarMiembros();
    cargarEntrenadoresParaSelector();
});