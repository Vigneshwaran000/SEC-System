document.addEventListener("DOMContentLoaded", function () {

    const container = document.querySelector('.container');

    // Select only toggle buttons (not form buttons)
    const toggleRegisterBtn = document.querySelector('.toggle-left .register-btn');
    const toggleLoginBtn = document.querySelector('.toggle-right .login-btn');

    if (toggleRegisterBtn) {
        toggleRegisterBtn.addEventListener("click", function () {
            container.classList.add("active");
        });
    }

    if (toggleLoginBtn) {
        toggleLoginBtn.addEventListener("click", function () {
            container.classList.remove("active");
        });
    }

// ================= REGISTER =================
const registerForm = document.querySelector('.form-box.register form');

if (registerForm) {
    registerForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        // Get all input fields safely
        const inputs = registerForm.querySelectorAll("input");

        if (inputs.length < 3) {
            alert("Form inputs not found properly.");
            return;
        }

        const username = inputs[0].value.trim();
        const email = inputs[1].value.trim();
        const password = inputs[2].value.trim();

        // Basic validation
        if (!username || !email || !password) {
            alert("All fields are required");
            return;
        }

        try {
            const response = await fetch("http://localhost:5000/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: username,
                    email: email,
                    password: password
                })
            });

            const data = await response.json();

            alert(data.message);

            if (response.status === 201) {
                // Clear form fields
                registerForm.reset();

                // Switch to login panel
                const container = document.querySelector('.container');
                if (container) {
                    container.classList.remove("active");
                }
            }

        } catch (error) {
            console.error("Register Error:", error);
            alert("Registration Failed. Server not responding.");
        }
    });
}

    // ================= LOGIN =================
const loginForm = document.querySelector('.form-box.login form');

if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const inputs = loginForm.querySelectorAll("input");

        const email = inputs[0].value.trim();
        const password = inputs[1].value.trim();

        if (!email || !password) {
            alert("All fields are required");
            return;
        }

        try {
            const response = await fetch("http://localhost:5000/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            const data = await response.json();
            alert(data.message);

            if (response.status === 200) {
                localStorage.setItem("user", JSON.stringify(data.user));
                window.location.href = "../index.html";
            }

        } catch (error) {
            console.error("Login Error:", error);
            alert("Login Failed");
        }
    });
}
});