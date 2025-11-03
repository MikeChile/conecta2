const input = document.getElementById("password");
const toggle = document.getElementById("togglePassword");
toggle.addEventListener("click", () => {
    const isPassword = input.type === "password";
    input.type = isPassword ? "text" : "password";
    toggle.className = isPassword
        ? "ri-eye-fill toggle-password"
        : "ri-eye-off-fill toggle-password";
});


// ./public/js/login.js
(() => {
    const SECRET = "D1oses"; // clave secreta (cliente). NO es segura para producción.
    const MAX_ATTEMPTS = 5;
    const LOCK_TIME_MS = 30000; // 30s

    const form = document.getElementById("form-login");
    const passwordInput = document.getElementById("password");
    const toggleBtn = document.getElementById("togglePassword");
    const submitBtn = form.querySelector('button[type="submit"]');

    // Crea un contenedor para mensajes de feedback si no existe
    let feedback = document.querySelector(".login-feedback");
    if (!feedback) {
        feedback = document.createElement("div");
        feedback.className = "login-feedback mt-4 text-sm";
        form.appendChild(feedback);
    }

    // Estado local (no persistente)
    let attempts = 0;
    let lockedUntil = 0;

    function showMessage(msg, { type = "error", timeout = 4000 } = {}) {
        feedback.textContent = msg;
        feedback.classList.remove("text-green-600", "text-red-600", "text-yellow-600");
        if (type === "success") feedback.classList.add("text-green-600");
        else if (type === "warning") feedback.classList.add("text-yellow-600");
        else feedback.classList.add("text-red-600");

        if (timeout) {
            clearTimeout(feedback._t);
            feedback._t = setTimeout(() => {
                feedback.textContent = "";
            }, timeout);
        }
    }

    function lockUI(ms) {
        lockedUntil = Date.now() + ms;
        submitBtn.disabled = true;
        passwordInput.disabled = true;
        let remaining = Math.ceil(ms / 1000);
        showMessage(`Demasiados intentos. Intenta de nuevo en ${remaining} s.`, { type: "warning", timeout: 0 });

        const interval = setInterval(() => {
            const rem = Math.ceil((lockedUntil - Date.now()) / 1000);
            if (rem <= 0) {
                clearInterval(interval);
                submitBtn.disabled = false;
                passwordInput.disabled = false;
                attempts = 0;
                feedback.textContent = "";
                return;
            }
            showMessage(`Demasiados intentos. Intenta de nuevo en ${rem} s.`, { type: "warning", timeout: 0 });
        }, 1000);
    }

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        // Bloqueo temporal
        if (Date.now() < lockedUntil) {
            const rem = Math.ceil((lockedUntil - Date.now()) / 1000);
            showMessage(`Login bloqueado. Intenta de nuevo en ${rem} s.`, { type: "warning" });
            return;
        }

        const value = passwordInput.value.trim();

        // validación simple
        if (!value) {
            showMessage("Ingresa la contraseña.", { type: "error" });
            return;
        }

        if (value === SECRET) {
            showMessage("Contraseña correcta. Redirigiendo...", { type: "success" });
            // Pequeña espera para mostrar mensaje, luego redirigir
            setTimeout(() => {
                localStorage.setItem("session", "on");
                // ruta relativa a tu HTML
                window.location.href = "./admin/index.html";
            }, 700);
            return;
        }

        // contraseña incorrecta
        attempts += 1;
        const remaining = Math.max(0, MAX_ATTEMPTS - attempts);
        if (remaining > 0) {
            showMessage(`Contraseña incorrecta. Te quedan ${remaining} intentos.`, { type: "error" });
        } else {
            showMessage("Has excedido el número de intentos. Bloqueando temporalmente...", { type: "warning" });
            lockUI(LOCK_TIME_MS);
        }

        // pequeño efecto visual en el input
        passwordInput.classList.add("shake");
        setTimeout(() => passwordInput.classList.remove("shake"), 500);
    });

    // Toggle mostrar/ocultar contraseña
    if (toggleBtn && passwordInput) {
        toggleBtn.style.cursor = "pointer";
        toggleBtn.addEventListener("click", () => {
            const isPassword = passwordInput.type === "password";
            passwordInput.type = isPassword ? "text" : "password";

            // Cambia clases del icono si usas iconos (por ejemplo RemixIcon ri-eye / ri-eye-off)
            if (toggleBtn.classList.contains("ri-eye-off-fill")) {
                toggleBtn.classList.remove("ri-eye-off-fill");
                toggleBtn.classList.add("ri-eye-fill");
            } else if (toggleBtn.classList.contains("ri-eye-fill")) {
                toggleBtn.classList.remove("ri-eye-fill");
                toggleBtn.classList.add("ri-eye-off-fill");
            } else {
                // si no tienes esas clases, cambia el texto (fallback)
                toggleBtn.textContent = isPassword ? "Ocultar" : "Mostrar";
            }
        });
    }
})();
