
/* =========================================
   COOKIE SECURITY LAB
   FRONTEND JAVASCRIPT
========================================= */

// =========================================
// 1. SELECT HTML ELEMENTS
// =========================================

const loginForm = document.getElementById("loginForm");

const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");

const loginPanel = document.getElementById("loginPanel");
const dashboard = document.getElementById("dashboard");

const message = document.getElementById("message");

const loggedUser = document.getElementById("loggedUser");
const authStatus = document.getElementById("authStatus");

const logoutButton = document.getElementById("logoutButton");


// =========================================
// 2. DISPLAY MESSAGES
// =========================================

function showMessage(text, type = "success") {

    message.textContent = text;

    message.className =
        type === "success"
            ? "message-success"
            : "message-error";
}


// =========================================
// 3. SHOW LOGIN PANEL
// =========================================

function showLogin() {

    loginPanel.hidden = false;

    dashboard.hidden = true;

    loginForm.reset();

    authStatus.textContent = "Not authenticated";
}


// =========================================
// 4. SHOW DASHBOARD
// =========================================

function showDashboard(username) {

    loginPanel.hidden = true;

    dashboard.hidden = false;

    loggedUser.textContent = username;

    authStatus.textContent = "Authenticated";
}


// =========================================
// 5. CHECK ACTIVE SESSION
// =========================================

async function checkSession() {

    try {

        const response = await fetch("/api/session", {
            method: "GET",
            credentials: "same-origin"
        });

        if (!response.ok) {
            throw new Error("Session check failed.");
        }

        const data = await response.json();

        if (data.authenticated) {

            showDashboard(data.username);

        } else {

            showLogin();

        }

    } catch (error) {

        console.error("Session error:", error);

        showLogin();

        showMessage(
            "Unable to connect to the server. Please refresh.",
            "error"
        );
    }
}


// =========================================
// 6. LOGIN SYSTEM
// =========================================

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const username = usernameInput.value.trim();

    const password = passwordInput.value;

    if (!username || !password) {

        showMessage(
            "Please enter your username and password.",
            "error"
        );

        return;
    }

    const submitButton =
        loginForm.querySelector("button");

    submitButton.disabled = true;

    submitButton.textContent = "Signing in...";

    try {

        const response = await fetch("/api/login", {

            method: "POST",

            credentials: "same-origin",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                username,
                password
            })

        });

        const data = await response.json();

        if (!response.ok) {

            showMessage(
                data.message || "Login failed.",
                "error"
            );

            return;
        }

        loginForm.reset();

        showDashboard(username);

        showMessage(
            "Login successful! Your session is active.",
            "success"
        );

    } catch (error) {

        console.error("Login error:", error);

        showMessage(
            "Server connection failed.",
            "error"
        );

    } finally {

        submitButton.disabled = false;

        submitButton.textContent = "Sign In";
    }

});


// =========================================
// 7. LOGOUT SYSTEM
// =========================================

logoutButton.addEventListener("click", async function() {

    logoutButton.disabled = true;

    logoutButton.textContent = "Ending session...";

    try {

        const response = await fetch("/api/logout", {

            method: "POST",

            credentials: "same-origin"

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.message || "Logout failed."
            );

        }

        showLogin();

        showMessage(
            "Your session has been destroyed successfully.",
            "success"
        );

    } catch (error) {

        console.error("Logout error:", error);

        showMessage(
            error.message || "Unable to logout.",
            "error"
        );

    } finally {

        logoutButton.disabled = false;

        logoutButton.textContent = "Destroy Session / Logout";
    }

});


// =========================================
// 8. START APPLICATION
// =========================================

document.addEventListener("DOMContentLoaded", function() {

    checkSession();

});

