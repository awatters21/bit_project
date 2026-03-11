/* -------------------------------
   Read search params
-------------------------------- */
const params = new URLSearchParams(window.location.search);

const search = (params.get("search") || "").toLowerCase();
const locationParam = (params.get("location") || "").toLowerCase();
const category = (params.get("category") || "").toLowerCase();
const difficulty = (params.get("difficulty") || "").toLowerCase();

/* -------------------------------
   DOM elements + state
-------------------------------- */
const resultsContainer = document.getElementById("results");
const locationTitle = document.getElementById("top-location");
const saveListModal = new window.SaveListModal();

let savedIDs = [];

/* -------------------------------
   Header text
-------------------------------- */
if (locationTitle) {
  locationTitle.textContent = locationParam
    ? `Places in ${params.get("location")}`
    : "Explore";
}

/* -------------------------------
   Initial load
-------------------------------- */
fetch("/api/saved/ids")
  .then((res) => res.json())
  .then((ids) => {
    savedIDs = ids;
    loadPlaces();
  });

/* -------------------------------
   Load + render places
-------------------------------- */
function loadPlaces() {
  fetch("/api/places")
    .then((res) => res.json())
    .then((places) => {
      const filtered = places.filter((place) => {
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

      if (!filtered.length) {
        resultsContainer.innerHTML = "<p>No places match your search.</p>";
        return;
      }

      resultsContainer.innerHTML = filtered
        .map((place) => {
          const isSaved = savedIDs.includes(place._id);

          return `
            <div class="place-card" data-id="${place._id}">
              <div class="image-wrap">
                <img src="${place.image}" alt="${place.name}">
                <button class="bookmark-btn ${isSaved ? "saved" : ""}" data-id="${place._id}" aria-label="Save ${place.name}"></button>
              </div>

              <div class="place-content">
                <div class="place-meta">
                  <span class="badge">${place.category}</span>
                  <span class="rating">Rating ${place.rating || "4.5"}</span>
                </div>

                <div class="place-title">${place.name}</div>
                <div class="place-desc">${place.description}</div>

                <div class="place-footer">
                  <span>${place.duration || "1-2 hours"}</span>
                  <span>${place.difficulty || "Easy"} · ${place.ageGroup || "All Ages"}</span>
                </div>
              </div>
            </div>
          `;
        })
        .join("");
    })
    .catch((err) => {
      console.error(err);
      resultsContainer.innerHTML = "<p>Error loading activities.</p>";
    });
}

/* -------------------------------
   Card navigation
-------------------------------- */
document.addEventListener("click", (e) => {
  const card = e.target.closest(".place-card");
  if (!card || e.target.closest(".bookmark-btn")) return;

  window.location.href = `place.html?id=${card.dataset.id}`;
});

/* -------------------------------
   Bookmark click
-------------------------------- */
document.addEventListener("click", (e) => {
  const bookmarkBtn = e.target.closest(".bookmark-btn");
  if (!bookmarkBtn) return;

  e.preventDefault();
  e.stopPropagation();

  const placeId = bookmarkBtn.dataset.id;

  saveListModal.open({
    placeId,
    triggerEl: bookmarkBtn,
    onSavedChange: ({ saved }) => {
      bookmarkBtn.classList.toggle("saved", saved);
    }
  });
});



