(function () {
    const API_VALIDATE_URL = "http://localhost:8080/api/v1/auth/validate-token";
    // Resolved from this script's location, so it works from any folder
    const SIGN_IN_PAGE = new URL("../SignInPage/signIn.html", document.currentScript.src).href;

    const INACTIVITY_LIMIT = 15 * 60 * 1000; // 15 minutes
    const POPUP_TIMEOUT = 60 * 1000;         // 1 minute

    let inactivityTimer;
    let popupTimer;

    async function checkAuth() {
        const token = sessionStorage.getItem("userToken");

        if (!token) {
            return autoLogout("You must be signed in to access this page.");
        }

        try {
            const response = await fetch(API_VALIDATE_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            });

            if (!response.ok) throw new Error("Invalid response from server.");

            const data = await response.json();

            if (!data.valid) {
                return autoLogout("Your session has expired. Please sign in again.");
            }

            // Store username separately for dashboard.js
            if (data.username) {
                sessionStorage.setItem("username", data.username);
            }

            console.log("✅ Token valid for:", data.username || "user");

            // Start inactivity tracking
            startInactivityTracking();
        } catch (err) {
            console.error("Auth check failed:", err);
            autoLogout("Unable to verify your session. Please sign in again.");
        }
    }

    function autoLogout(message) {
        clearTimers();
        sessionStorage.clear();

        if (window.GlobalUtils && window.GlobalUtils.showNotification) {
            window.GlobalUtils.showNotification(message, "error");
        } else {
            alert(message);
        }

        setTimeout(() => {
            window.location.href = SIGN_IN_PAGE;
        }, 1200);
    }

    // ---------------- Inactivity Tracking ----------------
    function startInactivityTracking() {
        resetInactivityTimer();
        ["mousemove", "keydown", "click", "scroll"].forEach(evt => {
            document.addEventListener(evt, resetInactivityTimer, { passive: true });
        });
    }

    function resetInactivityTimer() {
        clearTimeout(inactivityTimer);
        clearTimeout(popupTimer);
        removePopup();

        inactivityTimer = setTimeout(showInactivityPopup, INACTIVITY_LIMIT);
    }

    function showInactivityPopup() {
        removePopup(); // prevent duplicate popups

        const popup = document.createElement("div");
        popup.id = "inactivity-popup";
        popup.innerHTML = `
            <div class="popup-overlay"></div>
            <div class="popup-content">
                <p>Are you still there?</p>
                <button id="stayActiveBtn">Yes, I'm here</button>
            </div>
        `;
        document.body.appendChild(popup);

        document.getElementById("stayActiveBtn").addEventListener("click", () => {
            resetInactivityTimer();
        });

        // If no response in 1 minute → auto logout
        popupTimer = setTimeout(() => {
            autoLogout("You have been logged out due to inactivity.");
        }, POPUP_TIMEOUT);
    }

    function removePopup() {
        const existing = document.getElementById("inactivity-popup");
        if (existing) existing.remove();
    }

    function clearTimers() {
        clearTimeout(inactivityTimer);
        clearTimeout(popupTimer);
        removePopup();
    }

    // ---------------- Run ----------------
    document.addEventListener("DOMContentLoaded", checkAuth);

    // ---------------- Styles ----------------
    const style = document.createElement("style");
    style.textContent = `
        #inactivity-popup {
            position: fixed;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 9999;
            font-family: sans-serif;
        }
        #inactivity-popup .popup-overlay {
            position: absolute;
            inset: 0;
            background: rgba(0,0,0,0.5);
        }
        #inactivity-popup .popup-content {
            position: relative;
            background: var(--background, #fff);
            color: var(--foreground, #000);
            padding: 20px 30px;
            border-radius: 10px;
            text-align: center;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            z-index: 10000;
            transition: background 0.3s ease, color 0.3s ease;
        }
        body.dark #inactivity-popup .popup-content {
            background: #2c2c2c;
            color: #f1f1f1;
        }
        #inactivity-popup button {
            margin-top: 12px;
            padding: 8px 16px;
            border: none;
            border-radius: 6px;
            background: #4cafef;
            color: white;
            cursor: pointer;
            font-size: 14px;
        }
        #inactivity-popup button:hover {
            background: #3a9dd6;
        }
    `;
    document.head.appendChild(style);
})();
