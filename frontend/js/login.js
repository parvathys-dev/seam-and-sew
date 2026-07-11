document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("loginForm");
    const email = document.getElementById("email");
    const password = document.getElementById("password");
    const remember = document.getElementById("remember");

    const togglePassword = document.getElementById("togglePassword");
    const loginText = document.getElementById("loginText");

    /* =============================
       Show / Hide Password
    ============================== */

    togglePassword.addEventListener("click", () => {

        const icon = togglePassword.querySelector("i");

        if (password.type === "password") {

            password.type = "text";

            icon.className = "ti ti-eye-off";

        } else {

            password.type = "password";

            icon.className = "ti ti-eye";

        }

    });

    /* =============================
       Login
    ============================== */

    form.addEventListener("submit", async (e) => {

        e.preventDefault();

        const userEmail = email.value.trim();
        const userPassword = password.value.trim();

        if (!userEmail || !userPassword) {

            alert("Please fill all fields.");

            return;

        }

        loginText.innerHTML = "Logging in...";

        try {

            const response = await Api.login({

                email: userEmail,

                password: userPassword,

                remember_me: remember.checked

            });

            TokenStore.set(

                response.access_token,

                response.refresh_token

            );

            localStorage.setItem(

                "currentUser",

                JSON.stringify(response.user)

            );

            loginText.innerHTML = "Success";

            setTimeout(() => {

                window.location.href = "dashboard.html";

            }, 600);

        }

        catch (err) {

            console.error(err);

            alert(err.message);

            loginText.innerHTML = "Log In";

        }

    });

});