//map javascript file containing functions needed for map work
// map function through MapLibre api
(function () {
  const map = new maplibregl.Map({
    container: "map",
    style: "https://api.maptiler.com/maps/outdoor/style.json?key=hA0jSI2CHGXJHjooWumw",
    center: [-6.5, 54.6], // map loads into northern ireland
    zoom: window.innerWidth < 700 ? 6.35 : 7
  });

  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
// DOM elements
  const sidebar = document.getElementById("sidebar");
  const sidebarContent = document.getElementById("sidebar-content");
  const closeSidebar = document.getElementById("close-sidebar");
  const searchInput = document.getElementById("search-input");
  const searchBtn = document.getElementById("search-btn");
  const searchResults = document.getElementById("search-results");

  const saveListModal = new window.SaveListModal();

  let allMarkers = [];
  let highlightedMarker = null;
  let savedIds = new Set();

  closeSidebar.addEventListener("click", () => {
    sidebar.classList.remove("open");
    removeHighlight();
    setTimeout(() => map.resize(), 320);
  });

  loadPlaces();

// loads the database places into the map with their given coordinates being shown on the map from the place model
  async function loadPlaces() {
    try {
      const [placesRes, savedRes] = await Promise.all([
        fetch("/api/places"),
        fetch("/api/saved/ids")
      ]);

      const places = await placesRes.json();
      const saved = await savedRes.json();
      savedIds = new Set(saved);

      places.forEach((place) => {
        if (!place.geo || !place.geo.coordinates) return;

        const el = document.createElement("div");
        el.className = "marker";

        const marker = new maplibregl.Marker(el)
          .setLngLat(place.geo.coordinates)
          .addTo(map);

        const cardHTML = buildCardHTML(place);

        marker.getElement().addEventListener("click", () => {
          showSidebar([cardHTML]);
          highlightMarker({ element: el });
          map.flyTo({ center: place.geo.coordinates, zoom: window.innerWidth < 700 ? 11.4 : 14 });
        });

        allMarkers.push({
          marker,
          element: el,
          name: (place.name || "").toLowerCase(),
          location: (place.location || "").toLowerCase(),
          coordinates: place.geo.coordinates,
          cardHTML,
          data: place
        });
      });

      if (window.innerWidth < 700 && allMarkers.length) {
        const northernIrelandBounds = new maplibregl.LngLatBounds(
          [-8.25, 54.0],
          [-5.35, 55.35]
        );
        map.fitBounds(northernIrelandBounds, { padding: 28, duration: 0 });
      }
    } catch (err) {
      console.error("Error loading places:", err);
    }
  }
// render map content
  function buildCardHTML(place) {
    const isSaved = savedIds.has(place._id);

    return `
      <div class="place-card" data-name="${(place.name || "").toLowerCase()}" data-id="${place._id}">
        <div class="image-wrap">
          <img src="${place.image}" alt="${place.name}">
          <button class="bookmark-btn ${isSaved ? "saved" : ""}" data-id="${place._id}" aria-label="Save ${place.name}"></button>
        </div>

        <div class="place-content">
          <div class="place-meta">
            <span class="badge">${place.category || "N/A"}</span>
            <span class="rating">Rating ${place.rating || "N/A"}</span>
          </div>

          <div class="place-title">${place.name}</div>
          <div class="place-desc">${place.description || ""}</div>

          <div class="place-footer">
            <span>${place.duration || "1-2 hours"}</span>
            <span>${place.difficulty || "N/A"} ${place.ageGroup || "All Ages"}</span>
          </div>
        </div>
      </div>
    `;
  }
// sidebar function that includes the built out cards with hover feature on activity
  function showSidebar(cards) {
    sidebarContent.innerHTML = cards.join("");
    sidebar.classList.add("open");
    setTimeout(() => map.resize(), 320);

    const cardElements = sidebarContent.querySelectorAll(".place-card");

    cardElements.forEach((cardEl) => {
      cardEl.addEventListener("click", (e) => {
        if (e.target.closest(".bookmark-btn")) {
          e.preventDefault();
          return;
        }

        const placeId = cardEl.dataset.id;
        if (placeId) {
          window.location.href = `place.html?id=${placeId}`;
        }
      });

      cardEl.addEventListener("mouseenter", () => {
        const name = cardEl.dataset.name;
        const markerObj = allMarkers.find((m) => m.name === name);
        if (markerObj) {
          highlightMarker(markerObj);
          map.flyTo({ center: markerObj.coordinates, zoom: window.innerWidth < 700 ? 12 : 14 });
        }
      });

      cardEl.addEventListener("mouseleave", () => removeHighlight());
    });
  }
// bookmark function that allows activities to be saved from sidebar
  function highlightMarker(markerObj) {
    removeHighlight();
    highlightedMarker = markerObj;
    markerObj.element.classList.add("marker-highlight");
  }
// function that removes highlight
  function removeHighlight() {
    if (highlightedMarker) highlightedMarker.element.classList.remove("marker-highlight");
    highlightedMarker = null;
  }
// function for searchbar on map page, corresponds with the hover
  function showDropdown(matches) {
    searchResults.innerHTML = "";
    if (!matches.length) {
      searchResults.style.display = "none";
      return;
    }

    matches.forEach((item) => {
      const div = document.createElement("div");
      div.textContent = `${item.data.name} (${item.data.location})`;
      div.addEventListener("click", () => {
        showSidebar([item.cardHTML]);
        highlightMarker(item);
        searchResults.style.display = "none";
      });
      searchResults.appendChild(div);
    });

    searchResults.style.display = "block";
  }
// filter function to have an active query based on searchbar request, responsive, provides error message upon no match
  function filterMarkers() {
    const query = searchInput.value.trim().toLowerCase();
    const matches = allMarkers.filter(
      (item) => item.name.includes(query) || item.location.includes(query)
    );

    const cards = matches.map((item) => item.cardHTML);
    if (cards.length) {
      showSidebar(cards);
    } else {
      sidebar.classList.add("open");
      sidebarContent.innerHTML = "<p>No matching places found.</p>";
    }

    showDropdown(matches);

    allMarkers.forEach((item) => {
      item.element.style.display = matches.includes(item) ? "" : "none";
    });
  }

  searchBtn.addEventListener("click", () => {
    filterMarkers();

    const query = searchInput.value.trim().toLowerCase();
    const matches = allMarkers.filter(
      (item) => item.name.includes(query) || item.location.includes(query)
    );

    if (matches.length > 0) {
      const bounds = matches.reduce(
        (b, item) => b.extend(item.coordinates),
        new maplibregl.LngLatBounds(matches[0].coordinates, matches[0].coordinates)
      );
      map.fitBounds(bounds, { padding: window.innerWidth < 700 ? 28 : 50 });
    }
  });
// requires active click of searchbar enter
  searchInput.addEventListener("input", filterMarkers);
  searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") searchBtn.click();
  });

  document.addEventListener("click", (e) => {
    if (!document.getElementById("search-container").contains(e.target)) {
      searchResults.style.display = "none";
    }
  });
// allows for sidebar bookmarking, similar to explore page
  sidebarContent.addEventListener("click", (e) => {
    const bookmarkBtn = e.target.closest(".bookmark-btn");
    if (!bookmarkBtn) return;

    e.preventDefault();
    e.stopPropagation();

    const placeId = bookmarkBtn.dataset.id;

    saveListModal.open({
      placeId,
      triggerEl: bookmarkBtn,
      onSavedChange: ({ saved, placeId: changedPlaceId }) => {
        if (saved) savedIds.add(changedPlaceId);
        else savedIds.delete(changedPlaceId);

        sidebarContent
          .querySelectorAll(`.bookmark-btn[data-id="${changedPlaceId}"]`)
          .forEach((btn) => btn.classList.toggle("saved", saved));
      }
    });
  });

  window.addEventListener("resize", () => map.resize());
})();



