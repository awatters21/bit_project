const container = document.getElementById("saved-results");
const noSavedMsg = document.getElementById("no-saved-msg");
const saveListModal = new window.SaveListModal();

/* -------------------------------
   Load saved places grouped by list
-------------------------------- */
async function loadSaved() {
  const res = await fetch("/api/saved/grouped");
  const data = await res.json();
  const lists = Object.keys(data);

  if (!lists.length) {
    noSavedMsg.style.display = "block";
    container.innerHTML = "";
    return;
  }

  noSavedMsg.style.display = "none";

  container.innerHTML = lists
    .map((list) => {
      const places = data[list];

      return `
        <div class="saved-list-section">
          <h2 class="saved-list-title">${list}</h2>

          <div class="results-grid">
            ${places
              .map(
                (place) => `
                  <a href="place.html?id=${place._id}" class="place-link">
                    <div class="place-card">
                      <div class="image-wrap">
                        <img src="${place.image}" alt="${place.name}">
                        <button class="bookmark-btn saved" data-id="${place._id}" aria-label="Save ${place.name}"></button>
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
                  </a>
                `
              )
              .join("")}
          </div>
        </div>
      `;
    })
    .join("");
}

/* -------------------------------
   Bookmark click -> open modal
-------------------------------- */
document.addEventListener("click", (e) => {
  const bookmarkBtn = e.target.closest(".bookmark-btn");
  if (!bookmarkBtn) return;

  e.preventDefault();
  e.stopPropagation();

  saveListModal.open({
    placeId: bookmarkBtn.dataset.id,
    triggerEl: bookmarkBtn,
    onSavedChange: async () => {
      await loadSaved();
    }
  });
});

/* -------------------------------
   Initial load
-------------------------------- */
loadSaved();




