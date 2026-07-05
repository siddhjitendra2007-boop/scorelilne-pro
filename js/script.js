// ===============================
// HERO BACKGROUND SLIDER
// ===============================

const hero = document.querySelector(".hero-banner, .hero");

if (hero) {

    const images = [
        "images/cricket.jpg",
        "images/football.jpg",
        "images/tennis.jpg"
    ];

    let index = 0;

    setInterval(() => {

        index++;

        if (index >= images.length) {
            index = 0;
        }

        hero.style.backgroundImage =
            `linear-gradient(135deg,#111827 0%,#0f172a 45%,#0f766e 100%),url('${images[index]}')`;

    }, 5000);

}

// ===============================
// SCROLL TO TOP BUTTON
// ===============================

const topBtn = document.getElementById("topBtn");

if (topBtn) {

    window.addEventListener("scroll", () => {

        if (window.scrollY > 500) {

            topBtn.style.display = "block";

        } else {

            topBtn.style.display = "none";

        }

    });

    topBtn.addEventListener("click", () => {

        window.scrollTo({

            top: 0,
            behavior: "smooth"

        });

    });

}

// ===============================
// DARK MODE
// ===============================

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("sw.js").catch((error) => {
            console.warn("Service worker registration failed", error);
        });
    });
}

window.addEventListener("online", () => {
    window.location.reload();
});

const themeBtn = document.getElementById("theme-toggle");

if (themeBtn) {

    const applyTheme = (theme) => {
        document.body.classList.toggle("dark", theme === "dark");
        document.body.classList.toggle("dark-theme", theme === "dark");
        themeBtn.innerHTML = theme === "dark" ? "☀️" : "🌙";
    };

    const savedTheme = localStorage.getItem("theme");
    applyTheme(savedTheme === "dark" ? "dark" : "light");

    themeBtn.addEventListener("click", () => {
        const nextTheme = document.body.classList.contains("dark") ? "light" : "dark";
        localStorage.setItem("theme", nextTheme);
        applyTheme(nextTheme);
    });

}
const searchBtn = document.getElementById("search-btn");
const searchInput = document.getElementById("global-search");
const searchStatus = document.getElementById("search-status");

if (searchBtn && searchInput) {

    searchBtn.addEventListener("click", () => {

        const query = searchInput.value.trim();

        if (query === "") {
            if (searchStatus) {
                searchStatus.textContent = "Please enter a word to search the page.";
            }
            return;
        }

        if (searchStatus) {
            searchStatus.textContent = `Search is ready for: ${query}`;
        }

    });

}