const sheetID = "1jdGypIVkOGsWQScimJHDWPBj6zqTeLI8CArjJXWfVf0";
const url = `https://docs.google.com/spreadsheets/d/${sheetID}/gviz/tq?tqx=out:json`;


fetch(url)
    .then(res => res.text())
    .then(text => {
        const json = JSON.parse(text.substr(47).slice(0, -2));
        const rows = json.table.rows;
        const cols = json.table.cols.map(c => c.label);

        let total = 0;
        let masculino = 0;
        let femenino = 0;

        const generoIndex = cols.findIndex(
            c => c.toLowerCase().includes("genero") || c.toLowerCase().includes("sexo")
        );

        rows.forEach(row => {
            total++;
            if (generoIndex !== -1) {
                const genero = (row.c[generoIndex]?.v || "").toLowerCase();
                if (genero.includes("masculino")) masculino++;
                if (genero.includes("femenino")) femenino++;
            }
        });

        // Índice de columna "Fecha de Nacimiento"
        const fechaNacIndex = cols.findIndex(
            c => c.toLowerCase().includes("fecha de nacimiento") || c.toLowerCase().includes("nacimiento")
        );

        let sumaEdades = 0;
        let contadorEdades = 0;

        rows.forEach(row => {
            const fechaNacRaw = row.c[fechaNacIndex]?.v;
            if (fechaNacRaw) {
                // Extraer números de Date(año,mes,dia)
                const match = fechaNacRaw.match(/Date\((\d+),(\d+),(\d+)\)/);
                if (match) {
                    const year = parseInt(match[1]);
                    const month = parseInt(match[2]);
                    const day = parseInt(match[3]);
                    const nacimiento = new Date(year, month, day);

                    const hoy = new Date();
                    let edad = hoy.getFullYear() - nacimiento.getFullYear();
                    const m = hoy.getMonth() - nacimiento.getMonth();
                    if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) {
                        edad--;
                    }

                    sumaEdades += edad;
                    contadorEdades++;
                }
            }
        });

        function formatoFechaAmigable(fechaStr) {
            const match = fechaStr.match(/Date\((\d+),(\d+),(\d+)\)/);
            if (!match) return "";
            const year = parseInt(match[1]);
            const month = parseInt(match[2]); // 0 = enero
            const day = parseInt(match[3]);
            const meses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
                "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
            return `${day} de ${meses[month]} de ${year}`;
        }

        // Promedio de edad
        const promedioEdad = contadorEdades > 0 ? (sumaEdades / contadorEdades).toFixed(1) : 0;


        // Estadísticas manuales
        const fechaCreacion = "2 de octubre 2025";
        const gruposActuales = 9;
        const eventosRealizados = 2;
        const seguidores = { ig: 38, fb: 15, tiktok: 90 };
        const espartanos = { inscritos: 149, registrados: 57 };

        // Calcular porcentajes
        const pctMasculino = total > 0 ? ((masculino / total) * 100).toFixed(1) : 0;
        const pctFemenino = total > 0 ? ((femenino / total) * 100).toFixed(1) : 0;
        const pendientesRegistro = espartanos.inscritos - espartanos.registrados;
        const pctRegistrados = ((espartanos.registrados / espartanos.inscritos) * 100).toFixed(1);
        const promedioSeguidores = ((seguidores.ig + seguidores.fb + seguidores.tiktok) / 3).toFixed(1);


        // 🗓️ Calcular los próximos 3 cumpleaños
        const nombreIndex = cols.findIndex(
            c => c.toLowerCase().includes("nombre") || c.toLowerCase().includes("apellido")
        );

        let hoy = new Date();
        let cumpleaños = [];

        rows.forEach(row => {
            const fechaNacRaw = row.c[fechaNacIndex]?.v;
            const nombre = row.c[nombreIndex]?.v || "Desconocido";

            if (fechaNacRaw) {
                const match = fechaNacRaw.match(/Date\((\d+),(\d+),(\d+)\)/);
                if (match) {
                    const year = parseInt(match[1]);
                    const month = parseInt(match[2]);
                    const day = parseInt(match[3]);
                    const nacimiento = new Date(year, month, day);

                    // Próximo cumpleaños en el año actual
                    let proximo = new Date(hoy.getFullYear(), month, day);

                    // Si ya pasó este año, se mueve al siguiente
                    if (proximo < hoy) {
                        proximo.setFullYear(hoy.getFullYear() + 1);
                    }

                    const diffDias = Math.floor((proximo - hoy) / (1000 * 60 * 60 * 24));
                    cumpleaños.push({ nombre, fecha: proximo, dias: diffDias });
                }
            }
        });

        // Ordenar y tomar los 3 más próximos
        cumpleaños.sort((a, b) => a.dias - b.dias);
        const top3 = cumpleaños.slice(0, 3);

        // Formatear en HTML
        const meses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio",
            "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

        let proxHTML = top3.map(c => {
            const dia = c.fecha.getDate();
            const mes = meses[c.fecha.getMonth()];
            return `<li><i class='bx bx-cake me-1'></i> ${c.nombre} — ${dia} de ${mes}</li>`;
        }).join("");

        if (!proxHTML) proxHTML = "<li>Sin datos disponibles</li>";

        // HTML de resumen con Bootstrap cards
        let resumenHTML = `
        <div id="resumen" class="row g-3 justify-content-center mb-2">

            <!-- Total inscritos -->
            <div class="col-md-6 col-sm-6">
                <div class="card text-center text-white bg-success shadow-sm">
                    <div class="card-body p-0">
                        <i class='bx bx-group fs-1 mb-2'></i>
                        <h5 class="card-title">Total inscritos</h5>
                        <p class="card-text display-6 fw-bold mb-0">${total} / ${espartanos.inscritos} <small>(${pctRegistrados}% registrados)</small></p>
                        <hr>
                        <p class="card-text display-6 fw-bold mb-0">${pendientesRegistro} Pendientes de registro</p>
                        
                    </div>
                </div>
            </div>


            <!-- Masculinos -->
            <div class="col-md-3 col-sm-6">
                <div class="card text-center text-white bg-primary shadow-sm">
                    <div class="card-body">
                    <i class='bx bx-male fs-1 mb-2'></i>
                    <h5 class="card-title">Masculinos</h5>
                    <p class="card-text display-6 fw-bold mb-0">${masculino}</p>
                    <small>(${pctMasculino}%)</small>
                    </div>
                </div>
            </div>

            <!-- Femeninos -->
            <div class="col-md-3 col-sm-6">
            <div class="card text-center text-white bg-danger shadow-sm">
                <div class="card-body">
                <i class='bx bx-female fs-1 mb-2'></i>
                <h5 class="card-title">Femeninos</h5>
                <p class="card-text display-6 fw-bold mb-0">${femenino}</p>
                <small>(${pctFemenino}%)</small>
                </div>
            </div>
            </div>

            <!-- Eventos realizados -->
            <div class="col-md-3 col-sm-6">
                <div class="card text-center text-white bg-info shadow-sm">
                    <div class="card-body">
                        <i class='bx bx-calendar-check fs-1 mb-2'></i>
                        <h5 class="card-title">Eventos realizados</h5>
                        <p class="card-text display-6 fw-bold mb-0">${eventosRealizados}</p>
                        <small>Desde ${fechaCreacion}</small>
                    </div>
                </div>
            </div>

            <!-- Seguidores en redes sociales -->
            <div class="col-md-3 col-sm-6">
                <div class="card text-center text-white bg-secondary shadow-sm">
                    <div class="card-body">
                        <i class='bx bx-badge-check fs-1 mb-2'></i>
                        <h5 class="card-title">Seguidores</h5>
                        <p class="card-text mb-1">
                            <i class='bx bxl-instagram fs-4 me-1'></i> ${seguidores.ig}
                        </p>
                        <p class="card-text mb-1">
                            <i class='bx bxl-facebook fs-4 me-1'></i> ${seguidores.fb}
                        </p>
                        <p class="card-text mb-0">
                            <i class='bx bxl-tiktok fs-4 me-1'></i> ${seguidores.tiktok}
                        </p>
                    </div>
                </div>
            </div>

            <!-- Grupos actuales -->
            <div class="col-md-3 col-sm-6">
                <div class="card text-center text-white bg-dark shadow-sm">
                    <div class="card-body">
                        <i class='bx bx-network-chart fs-1 mb-2'></i>
                        <h5 class="card-title">Grupos actuales</h5>
                        <p class="card-text display-6 fw-bold mb-0">${gruposActuales}</p>
                    </div>
                </div>
            </div>

            <!-- Promedio de edad -->
            <div class="col-md-3 col-sm-6">
                <div class="card text-center text-white bg-warning shadow-sm">
                    <div class="card-body">
                        <i class='bx bx-user fs-1 mb-2'></i>
                        <h5 class="card-title">Promedio de edad</h5>
                        <p class="card-text display-6 fw-bold mb-0">${promedioEdad}</p>
                    </div>
                </div>
            </div>

            <!-- Próximos cumpleaños -->
            <div class="col-12 col-md-6 col-sm-6">
                <div class="card text-center text-white bg-info shadow-sm">
                    <div class="card-body">
                        <i class='bx bx-gift fs-1 mb-2'></i>
                        <h5 class="card-title">Próximos cumpleaños</h5>
                        <ul id="proximosCumples" class="list-unstyled text-start mb-0">
                            <li>—</li>
                        </ul>
                    </div>
                </div>
            </div>
            
        </div>
        `;

        // --- Crear tabla (con THEAD y TBODY correctamente)
        let tablaHTML = `<div>

        <div class="row">
            <div class="col-12">
                <div class="mt-4 mb-2">
                    <div class="input-group">
                        <span class="input-group-text"><i class='bx bx-search'></i></span>
                        <input type="text" id="buscador" class="form-control" placeholder="Buscar en la tabla...">
                    </div>

                    <div id="data"></div>
                </div>
            </div>
        </div>
        
        <div class="table-responsive">
            <table class="table table-striped table-bordered align-middle text-center">
            <thead><tr>`;

        cols.forEach(col => {
            if (col) tablaHTML += `<th>${col}</th>`;
        });

        tablaHTML += `</tr></thead><tbody>`; // <-- abrimos tbody aquí

        rows.forEach(row => {
            tablaHTML += "<tr>";
            row.c.forEach((cell, i) => {
                if (cell && cols[i].toLowerCase().includes("fecha de nacimiento")) {
                    tablaHTML += `<td>${formatoFechaAmigable(cell.v)}</td>`;
                } else {
                    tablaHTML += `<td>${cell ? cell.v : ""}</td>`;
                }
            });
            tablaHTML += "</tr>";
        });

        tablaHTML += "</tbody></table></div></div>"; // <-- cerramos tbody y table

        // Reemplaza el placeholder de próximos cumpleaños
        resumenHTML = resumenHTML.replace("<li>—</li>", proxHTML);

        // Inserta todo en la página (asegúrate NO tener otro <div id="data"> dentro de resumenHTML)
        document.getElementById("data").innerHTML = resumenHTML + tablaHTML;

        // --- 🔍 BUSCADOR EN TIEMPO REAL (usa 'input' para mejor experiencia)
        const buscador = document.getElementById("buscador");
        if (buscador) {
            buscador.addEventListener("input", function () {
                const filtro = this.value.trim().toLowerCase();
                // selecciona las filas dentro de la tabla que acabamos de generar
                const filas = document.querySelectorAll(".table-responsive table tbody tr");

                filas.forEach(fila => {
                    const textoFila = fila.textContent.toLowerCase();
                    fila.style.display = filtro === "" ? "" : (textoFila.includes(filtro) ? "" : "none");
                });
            });
        } else {
            console.warn("No se encontró el input #buscador en el DOM.");
        }


    })
    .catch(err => console.error("Error al obtener datos:", err));