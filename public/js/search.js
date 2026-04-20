let selectedCategory = "";
let selectedDifficulty = "";

// query request based on filter
document.querySelectorAll(".pill").forEach(pill => {
    pill.addEventListener("click", () => {

    if (pill.dataset.category) {
        selectedCategory = pill.dataset.category;
        }

    if (pill.dataset.difficulty) {
        selectedDifficulty = pill.dataset.difficulty;
        }
    });
});
// query request based on search and location input

document.getElementById("searchBtn").addEventListener("click", () => {
    const search = document.getElementById("searchInput").value;
    const location = document.getElementById("locationInput").value;

    if (!location) {
    alert("Please enter a location");
    return;
    }

    const params = new URLSearchParams ({
        search,
        location,
        category: selectedCategory,
        difficulty: selectedDifficulty
      });

    window.location.href = `/results.html?${params.toString()}`;
   });

