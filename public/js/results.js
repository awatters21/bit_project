const params = new URLSearchParams(window.location.search);

const search = (params.get("search") || "").trim().toLowerCase();
const locationParam = (params.get("location") || "").trim().toLowerCase();
const category = (params.get("category") || "").trim().toLowerCase();
const difficulty = (params.get("difficulty") || "").trim().toLowerCase();

// Update header
const locationTitle = document.getElementById("top-location");
if (locationTitle) {
  locationTitle.textContent = locationParam
    ? `Places in ${params.get("location")}`
    : "All Locations";
}

// Fetch places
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

    results.innerHTML = filtered.map(place => `
      <div class="place-card">
        <img src="${place.image}" alt="${place.name}">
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
    `).join("");
  })
  .catch(err => {
    console.error(err);
    const results = document.getElementById("results");
    if (results) results.innerHTML = "<p>Error loading results.</p>";
  });
