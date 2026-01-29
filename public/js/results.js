const params = new URLSearchParams(window.location.search);

const search = (params.get("search") || "").trim().toLowerCase();
const locationParam = (params.get("location") || "").trim().toLowerCase();
const category = (params.get("category") || "").trim().toLowerCase();
const difficulty = (params.get("difficulty") || "").trim().toLowerCase();

let savedIDs = [];

// -------------------------------
// Load saved IDs FIRST
// -------------------------------
fetch("/api/saved/ids")
  .then(res => res.json())
  .then(ids => {
    savedIDs = ids;
    loadPlaces();
  });

// -------------------------------
// Update header
// -------------------------------
const locationTitle = document.getElementById("top-location");
if (locationTitle) {
  locationTitle.textContent = locationParam
    ? `Places in ${params.get("location")}`
    : "All Locations";
}

// -------------------------------
// Fetch + filter + render places
// -------------------------------
function loadPlaces() {
  fetch("/api/places")
    .then(res => res.json())
    .then(places => {
      const results = document.getElementById("results");

      if (!Array.isArray(places) || places.length === 0) {
        results.innerHTML = "<p>No places available.</p>";
        return;
      }

      const filtered = places.filter(place => {
        const name = (place.name || "").toLowerCase();
        const loc = (place.location || "").toLowerCase();
        const cat = (place.category || "").toLowerCase();
        const diff = (place.difficulty || "").toLowerCase();

        if (search && !name.includes(search)) return false;
        if (locationParam && !loc.includes(locationParam)) return false;
        if (category && category !== "all" && !cat.includes(category)) return false;
        if (difficulty && difficulty !== "all" && !diff.includes(difficulty)) return false;

        return true;
      });

      if (filtered.length === 0) {
        results.innerHTML = "<p>No places match your search.</p>";
        return;
      }

      results.innerHTML = filtered.map(place => {
        const isSaved = savedIDs.includes(place._id);

        return `
          <a href="place.html?id=${place._id}" class="place-link">
           <div class="place-card">
            <div class="image-wrap">
              <img src="${place.image}" alt="${place.name}">
              <button
                class="bookmark-btn ${isSaved ? "saved" : ""}"
                data-id="${place._id}"
                aria-label="Save place">
              </button>
            </div>

            <div class="place-content">
              <div class="place-meta">
                <span class="badge">${place.category}</span>
                <span class="rating">★ ${place.rating || "4.5"}</span>
              </div>

              <div class="place-title">${place.name}</div>
              <div class="place-desc">${place.description}</div>

              <div class="place-footer">
                <span>${place.duration || "1–2 hours"}</span>
                <span>${place.difficulty || "Easy"} · ${place.ageGroup || "All Ages"}</span>
              </div>
            </div>
          </div>
          </a>
        `;
      }).join("");
    })
    .catch(err => {
      console.error(err);
      const results = document.getElementById("results");
      if (results) results.innerHTML = "<p>Error loading results.</p>";
    });
}

// -------------------------------
// Toggle save / unsave (bookmark)
// -------------------------------
document.addEventListener("click", async (e) => {
  if (!e.target.classList.contains("bookmark-btn")) return;
    e.preventDefault();
    e.stopPropagation();

  const btn = e.target;
  const placeId = btn.dataset.id;

  const res = await fetch("/api/saved/toggle", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ placeId })
  });

  if (!res.ok) return;

  const { saved } = await res.json();
  btn.classList.toggle("saved", saved);
});
