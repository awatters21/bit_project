const params = new URLSearchParams(window.location.search);



fetch(`/api/places?${params.toString()}`)
  .then(res => res.json())
  .then(places => {
    const results = document.getElementById("results");

    if (places.length === 0) {
      results.innerHTML = "<p>No places found.</p>";
      return;
    }

    results.innerHTML = places.map(place => `
      <div class="place-card">

        <img src="${place.image}" alt="${place.name}">

        <div class="place-content">

          <div class="place-meta">
            <span class="badge">${place.category}</span>
            <span class="rating">
              <span>★ ${place.rating}</span>
              · ${place.distance}
            </span>
          </div>

          <div class="place-title">${place.name}</div>

          <div class="place-desc">
            ${place.description}
          </div>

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
    document.getElementById("results").innerHTML =
      "<p>Error loading results.</p>";
  });
