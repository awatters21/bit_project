/* -------------------------------
   Get place ID from URL
-------------------------------- */
const params = new URLSearchParams(window.location.search);
const placeId = params.get("id");

if (!placeId) {
  document.body.innerHTML = "<p>Place not found.</p>";
  throw new Error("No place ID");
}

let currentPlace = null;
let savedIDs = [];
let loggedInUsername = "";

const saveListModal = new window.SaveListModal();

/* -------------------------------
   DOM elements
-------------------------------- */
const reviewsSection = document.querySelector(".place-reviews");
const overviewSection = document.querySelector(".place-overview");
const tabButtons = document.querySelectorAll(".place-tabs button");
const reviewForm = document.getElementById("review-form");
const nameField = document.getElementById("review-name");

/* -------------------------------
   Load saved IDs
-------------------------------- */
fetch("/api/saved/ids")
  .then((res) => res.json())
  .then((ids) => {
    savedIDs = ids;
    loadPlace();
  });

/* -------------------------------
   Load logged in user
-------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  if (!nameField) return;

  fetch("/api/profile")
    .then((res) => res.json())
    .then((user) => {
      loggedInUsername = user.username || "";
      nameField.value = loggedInUsername;
      nameField.readOnly = true;
    })
    .catch((err) => console.error("Failed to load profile", err));
});

/* -------------------------------
   Fetch + render place
-------------------------------- */
function loadPlace() {
  fetch("/api/places")
    .then((res) => res.json())
    .then((places) => {
      currentPlace = places.find((p) => p._id === placeId);
      if (!currentPlace) throw new Error("Place not found");
      renderPlace(currentPlace);
    })
    .catch((err) => {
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

  document.getElementById("place-rating").textContent = `Rating ${place.rating || "4.8"}`;
  document.getElementById("place-distance").textContent = place.distance || "2.1km away";

  document.getElementById("place-duration").textContent = place.duration || "1-2 hours";
  document.getElementById("place-difficulty").textContent = `${place.difficulty || "Easy"} · ${place.ageGroup || "All Ages"}`;

  document.getElementById("place-price").textContent = place.price ? `£${place.price}` : "Free";

  const highlights = document.getElementById("place-highlights");
  highlights.innerHTML = "";

  (place.highlights || []).forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    highlights.appendChild(li);
  });

  const saveBtn = document.getElementById("save-btn");
  saveBtn.dataset.id = place._id;
  saveBtn.classList.toggle("saved", savedIDs.includes(place._id));

  saveRecentlyViewed(place);
}

/* -------------------------------
   Bookmark click -> open modal
-------------------------------- */
document.addEventListener("click", (e) => {
  const saveBtn = e.target.closest("#save-btn");
  if (!saveBtn) return;

  e.preventDefault();
  e.stopPropagation();

  saveListModal.open({
    placeId: saveBtn.dataset.id,
    triggerEl: saveBtn,
    onSavedChange: ({ saved }) => {
      saveBtn.classList.toggle("saved", saved);
    }
  });
});

/* -------------------------------
   Tabs (Overview / Reviews)
-------------------------------- */
tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    if (btn.textContent === "Overview") {
      overviewSection.style.display = "block";
      reviewsSection.style.display = "none";
    } else {
      overviewSection.style.display = "none";
      reviewsSection.style.display = "block";
      loadReviews();
    }
  });
});

/* -------------------------------
   Save recently viewed
-------------------------------- */
async function saveRecentlyViewed(place) {
  try {
    await fetch("/api/add-recently-viewed", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        activityId: place._id,
        title: place.name,
        location: place.location
      })
    });
  } catch (err) {
    console.error("Failed to save recently viewed:", err);
  }
}

/* -------------------------------
   Load reviews
-------------------------------- */
function loadReviews() {
  fetch(`/api/places/${placeId}/reviews`)
    .then((res) => res.json())
    .then((reviews) => {
      const container = document.getElementById("reviews-container");
      container.innerHTML = "";

      if (!reviews || reviews.length === 0) {
        container.innerHTML = "<p>No reviews yet. Be the first!</p>";
        return;
      }

      reviews.forEach((r) => {
        const div = document.createElement("div");
        div.className = "review-card";
        div.innerHTML = `
          <strong>${r.name}</strong>
          <span>Rating ${r.rating}</span>
          <p>${r.comment}</p>
        `;
        container.appendChild(div);
      });
    })
    .catch((err) => console.error("Failed to load reviews", err));
}

/* -------------------------------
   Submit review
-------------------------------- */
if (reviewForm) {
  reviewForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const rating = document.getElementById("review-rating").value;
    const comment = document.getElementById("review-comment").value.trim();

    if (!rating || !comment) {
      alert("Please fill in all fields");
      return;
    }

    const res = await fetch(`/api/places/${placeId}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: loggedInUsername,
        rating,
        comment
      })
    });

    if (!res.ok) {
      alert("Failed to post review");
      return;
    }

    await fetch("/api/add-review-to-user", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        activityId: placeId,
        activityTitle: currentPlace.name,
        rating,
        comment
      })
    });

    reviewForm.reset();
    loadReviews();
  });
}




