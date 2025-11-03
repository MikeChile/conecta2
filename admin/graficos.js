// 📊 graficos.js

fetch(url)
    .then(res => res.text())
    .then(text => {
        const json = JSON.parse(text.substr(47).slice(0, -2));
        const rows = json.table.rows;
        const cols = json.table.cols.map(c => c.label);

        const fechaIndex = cols.findIndex(c =>
            c.toLowerCase().includes("marca temporal")
        );
        if (fechaIndex === -1) {
            console.warn("❌ No se encontró la columna 'Marca temporal'");
            return;
        }

        const conteoMeses = {};
        const meses = [
            "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
            "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
        ];

        // 📆 Recorremos todas las filas
        rows.forEach(row => {
            const fechaStr = row.c[fechaIndex]?.v;
            if (!fechaStr) return;

            let fecha;

            // 🧩 Caso formato Date(YYYY,MM,DD)
            const match = fechaStr.match(/Date\((\d+),(\d+),(\d+)\)/);
            if (match) {
                const año = parseInt(match[1]);
                const mes = parseInt(match[2]) + 1; // 👈 sumar 1
                const dia = parseInt(match[3]);
                fecha = new Date(año, mes - 1, dia);
            } else {
                fecha = new Date(fechaStr);
            }

            if (isNaN(fecha)) return;

            const mes = fecha.getMonth();
            const año = fecha.getFullYear();
            const clave = `${meses[mes]} ${año}`;
            conteoMeses[clave] = (conteoMeses[clave] || 0) + 1;
        });

        // 🗓️ Aseguramos que noviembre y diciembre 2025 aparezcan aunque estén vacíos
        const mesesFuturos = ["Noviembre 2025", "Diciembre 2025"];
        mesesFuturos.forEach(m => {
            if (!conteoMeses[m]) conteoMeses[m] = 0;
        });

        // 🧮 Ordenar cronológicamente
        const etiquetas = Object.keys(conteoMeses).sort((a, b) => {
            const [ma, aa] = a.split(" ");
            const [mb, ab] = b.split(" ");
            return new Date(`${ma} 1, ${aa}`) - new Date(`${mb} 1, ${ab}`);
        });

        const valores = etiquetas.map(k => conteoMeses[k]);

        // 🎨 Renderizamos el contenedor
        const contenedor = document.getElementById("graficos");
        contenedor.innerHTML = `
      <div class="card shadow-sm p-4 mb-4">
        <h5 class="text-center mb-3 fw-semibold">📈 Ingresos por mes</h5>
        <canvas id="chartRegistrosMes" height="150"></canvas>
      </div>
    `;

        // 📊 Gráfico con Chart.js
        const ctx = document.getElementById("chartRegistrosMes").getContext("2d");
        new Chart(ctx, {
            type: "bar",
            data: {
                labels: etiquetas,
                datasets: [
                    {
                        label: "Número de Ingresos",
                        data: valores,
                        backgroundColor: etiquetas.map(label =>
                            label.includes("2025") ? "#0d6efd" : "#6c757d"
                        ),
                        borderRadius: 6
                    }
                ]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: "Cantidad de registros" },
                        ticks: { stepSize: 1 }
                    },
                    x: {
                        title: { display: true, text: "Meses de Ingresos" }
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: { mode: "index" }
                }
            }
        });
    })
    .catch(err => console.error("Error al generar gráficos:", err));
