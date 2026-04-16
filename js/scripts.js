/* ============================================================
   scripts.js — Star Wars Starship Database
   ============================================================ */

console.log("I am connected");

// ── Constants ──────────────────────────────────────────────
const IMAGE_BASE      = "https://resources.dgmuvu.com/ships/";
const PLACEHOLDER_IMG = "https://resources.dgmuvu.com/ships/placeholder.jpg";
const DATA_PATH       = "data/starships.json";

// ── DOM references ─────────────────────────────────────────
const navEl       = document.getElementById("ship-nav");
const welcomeEl   = document.getElementById("welcome-screen");
const displayEl   = document.getElementById("ship-display");
const shipImg     = document.getElementById("ship-img");
const shipClass   = document.getElementById("ship-class");
const shipName    = document.getElementById("ship-name");
const shipSpecs   = document.getElementById("ship-specs");

// ── Extract ship ID from SWAPI URL ─────────────────────────
function getShipId(url) {
    // URL format: https://swapi.co/api/starships/15/
    const parts = url.replace(/\/$/, "").split("/");
    return parts[parts.length - 1];
}

// ── Build spec list HTML ───────────────────────────────────
function buildSpecsHTML(ship) {
    const specs = [
        { label: "Model",           value: ship.model },
        { label: "Class",           value: ship.starship_class },
        { label: "Manufacturer",    value: ship.manufacturer },
        { label: "Length",          value: ship.length !== "unknown" ? `${ship.length} m` : "Unknown" },
        { label: "Crew",            value: ship.crew },
        { label: "Passengers",      value: ship.passengers },
        { label: "Hyperdrive",      value: ship.hyperdrive_rating !== "unknown" ? `Rating ${ship.hyperdrive_rating}` : "Unknown" },
        { label: "Max Speed",       value: ship.max_atmosphering_speed !== "n/a" ? ship.max_atmosphering_speed : "Space only" },
    ];

    return specs.map(s => `
        <li class="spec-item">
            <span class="spec-label">${s.label}</span>
            <span class="spec-value">${s.value}</span>
        </li>
    `).join("");
}

// ── Display selected ship ──────────────────────────────────
function displayShip(ship, btnEl) {
    // Update active button
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");

    const shipId  = getShipId(ship.url);
    const imgSrc  = `${IMAGE_BASE}${shipId}.jpg`;

    // Reset error state
    const wrap = shipImg.parentElement;
    wrap.classList.remove("img-error");
    const existingBadge = wrap.querySelector(".error-badge");
    if (existingBadge) existingBadge.remove();

    // Set image with error handling
    shipImg.alt = ship.name;
    shipImg.src = imgSrc;

    shipImg.onerror = function () {
        this.src = PLACEHOLDER_IMG;
        wrap.classList.add("img-error");

        const badge = document.createElement("span");
        badge.className = "error-badge";
        badge.textContent = "Image unavailable";
        wrap.appendChild(badge);

        // If placeholder also fails, hide gracefully
        this.onerror = function () {
            this.alt = "No image available";
            this.style.display = "none";
        };
    };

    // Populate text
    shipClass.textContent = ship.starship_class;
    shipName.textContent  = ship.name;
    shipSpecs.innerHTML   = buildSpecsHTML(ship);

    // Show display, hide welcome
    welcomeEl.hidden  = true;
    displayEl.hidden  = false;

    // Re-trigger animation
    displayEl.classList.remove("fade-in-trigger");
    void displayEl.offsetWidth; // reflow
    displayEl.classList.add("fade-in-trigger");

    // Scroll to content on mobile
    displayEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ── Build navigation buttons ───────────────────────────────
function buildNav(ships) {
    navEl.innerHTML = "";

    const list = document.createElement("ul");
    list.className = "nav-inner";

    ships.forEach((ship, index) => {
        const li  = document.createElement("li");
        const btn = document.createElement("button");

        btn.className   = "nav-btn";
        btn.textContent = ship.name;
        btn.setAttribute("type", "button");
        btn.setAttribute("aria-label", `View ${ship.name}`);

        btn.addEventListener("click", () => displayShip(ship, btn));

        li.appendChild(btn);
        list.appendChild(li);

        // Auto-select first ship
        if (index === 0) {
            btn.classList.add("active");
            displayShip(ship, btn);
        }
    });

    navEl.appendChild(list);
}

// ── Fetch & initialize ─────────────────────────────────────
fetch(DATA_PATH)
    .then(response => {
        if (!response.ok) {
            throw new Error(`Network error: ${response.status} ${response.statusText}`);
        }
        return response.json();
    })
    .then(ships => {
        buildNav(ships);
    })
    .catch(error => {
        console.error("Failed to load starship data:", error);
        navEl.innerHTML = `<p class="nav-loading" style="color:#c0392b;">
            &#9888; Could not load fleet data. Check that starships.json is in the data/ folder.
        </p>`;
    });
