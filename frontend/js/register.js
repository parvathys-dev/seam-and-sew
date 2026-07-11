document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("registerForm");

    const name = document.getElementById("name");
    const email = document.getElementById("email");
    const password = document.getElementById("password");
    const confirmPassword = document.getElementById("confirmPassword");
    const role = document.getElementById("role");

    const registerText = document.getElementById("registerText");

    const togglePassword = document.getElementById("togglePassword");

    /* ==========================
       Show Password
    =========================== */

    togglePassword.addEventListener("click", () => {

        const icon = togglePassword.querySelector("i");

        if (password.type === "password") {

            password.type = "text";

            confirmPassword.type = "text";

            icon.className = "ti ti-eye-off";

        } else {

            password.type = "password";

            confirmPassword.type = "password";

            icon.className = "ti ti-eye";

        }

    });

    /* ==========================
       Register
    =========================== */

    form.addEventListener("submit", async (e) => {

        e.preventDefault();

        if (password.value !== confirmPassword.value) {

            alert("Passwords do not match.");

            return;

        }

        if (password.value.length < 6) {

            alert("Password should be at least 6 characters.");

            return;

        }

        registerText.innerHTML = "Creating Account...";

        try {

            await Api.register({

                name: name.value.trim(),

                email: email.value.trim(),

                password: password.value,

                role: role.value

            });

            alert("Account created successfully!");

            window.location.href = "login.html";

        }

        catch (err) {

            console.error(err);

            alert(err.message);

            registerText.innerHTML = "Create Account";

        }

    });

});