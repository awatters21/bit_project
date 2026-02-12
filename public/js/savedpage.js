const container = document.getElementById("saved-results");
const noSavedMsg = document.getElementById("no-saved-msg");

// load saved activities
fetch("/api/saved")
  .then(res => res.json())
  .then(places => {

    if (!places.length) {
      noSavedMsg.style.display = "block";
      container.innerHTML = "";
      return;
    }

    noSavedMsg.style.display = "none";

    container.innerHTML = places.map(place => `
      <div class="place-card" data-id="${place._id}">

        <div class="image-wrap">
          <img src="${place.image}" alt="${place.name}">
          <button
            class="bookmark-btn saved"
            data-id="${place._id}"
            aria-label="Unsave place">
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
    `).join("");
  })
  .catch(err => {
    console.error("Error loading saved places:", err);
  });

document.addEventListener("click", async (e) => {

// bookmark toggle
  if (e.target.classList.contains("bookmark-btn")) {

    e.stopPropagation();

    const btn = e.target;
    const placeId = btn.dataset.id;

    try {
      const res = await fetch("/api/saved/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ placeId })
      });

      if (!res.ok) return;

      const { saved } = await res.json();

      btn.classList.toggle("saved", saved);

      // If unsaved → remove card
      if (!saved) {
        btn.closest(".place-card").remove();

        if (!container.querySelector(".place-card")) {
          noSavedMsg.style.display = "block";
        }
      }

    } catch (err) {
      console.error("Error toggling save:", err);
    }

    return; // Stop here so card click doesn’t trigger
  }

  const card = e.target.closest(".place-card");
  if (!card) return;

  const placeId = card.dataset.id;

  if (placeId) {
    window.location.href = `place.html?id=${placeId}`;
  }

});
