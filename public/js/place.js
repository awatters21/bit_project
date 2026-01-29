const params = new URLSearchParams(window.location.search);
const placeId = params.get("id");

if (!placeId) {
  document.body.innerHTML = "<p>Place not found.</p>";
  throw new Error("No place ID");
}

let currentPlace = null;
let savedIDs = [];

/* -------------------------------
   Load saved IDs FIRST
-------------------------------- */
fetch("/api/saved/ids")
  .then(res => res.json())
  .then(ids => {
    savedIDs = ids;
    loadPlace();
  });

/* -------------------------------
   Fetch + render place
-------------------------------- */
function loadPlace() {
  fetch("/api/places")
    .then(res => res.json())
    .then(places => {
      currentPlace = places.find(p => p._id === placeId);
      if (!currentPlace) throw new Error("Place not found");
      renderPlace(currentPlace);
    })
    .catch(err => {
      console.error(err);
      document.body.innerHTML = "<p>Error loading place.</p>";
    });
}

/* -------------------------------
   Render place
-------------------------------- */
function renderPlace(place) {
  document.getElementById("place-image").src = place.image;
  document.getElementById("place-name").textContent = place.name;
  document.getElementById("place-category").textContent = place.category;
  document.getElementById("place-ext_description").textContent = place.ext_description;

  document.getElementById("place-location").textContent = place.location;
  document.getElementById("place-location-full").textContent = place.location;

  document.getElementById("place-rating").textContent = `★ ${place.rating || "4.8"}`;
  document.getElementById("place-distance").textContent =
    place.distance || "2.1km away";

  document.getElementById("place-duration").textContent =
    place.duration || "1–2 hours";
  document.getElementById("place-difficulty").textContent =
    `${place.difficulty || "Easy"} · ${place.ageGroup || "All Ages"}`;

  document.getElementById("place-price").textContent =
    place.price ? `£${place.price}` : "Free";

  /* Highlights */
  const highlights = document.getElementById("place-highlights");
  highlights.innerHTML = "";

  (place.highlights || []).forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    highlights.appendChild(li);
  });

  /* Bookmark initial state (same logic as explore page) */
  const saveBtn = document.getElementById("save-btn");
  if (savedIDs.includes(place._id)) {
    saveBtn.classList.add("saved");
  }
}

/* -------------------------------
   Toggle save / unsave (bookmark)
   SAME PATTERN AS EXPLORE PAGE
-------------------------------- */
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

/* -------------------------------
   Tabs (Overview / Reviews)
-------------------------------- */
const tabButtons = document.querySelectorAll(".place-tabs button");
const overviewSection = document.querySelector(".place-overview");

tabButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    tabButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    if (btn.textContent === "Overview") {
      overviewSection.style.display = "block";
    } else {
      overviewSection.style.display = "none";
      // Reviews will go here later
    }
  });
});
