const container = document.getElementById("saved-results");
const noSavedMsg = document.getElementById("no-saved-msg");

// Load saved activities
fetch("/api/saved")
  .then(res => res.json())
  .then(places => {
    if (!places.length) {
      // Show message if no saved activities
      noSavedMsg.style.display = "block";
      container.innerHTML = "";
      return;
    }

    // Hide the message if there are saved activities
    noSavedMsg.style.display = "none";

    // Render saved activities
    container.innerHTML = places.map(place => `
      <div class="place-card">
        <div class="image-wrap">
          <img src="${place.image}" alt="${place.name}">
          <button class="bookmark-btn saved" data-id="${place._id}" aria-label="Unsave place"></button>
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
  });

// Toggle bookmark (unsave)
document.addEventListener("click", async (e) => {
  if (!e.target.classList.contains("bookmark-btn")) return;

  const btn = e.target;
  const placeId = btn.dataset.id;

  const res = await fetch("/api/saved/toggle", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ placeId })
  });

  if (!res.ok) return;

  const { saved } = await res.json();

  // Update bookmark icon state
  btn.classList.toggle("saved", saved);

  // If unsaved, remove card from DOM
  if (!saved) {
    btn.closest(".place-card").remove();

    // Show "no saved activities" message if none left
    if (!container.querySelector(".place-card")) {
      noSavedMsg.style.display = "block";
    }
  }
});