(function () {
  // reusable save-to-list modal used across pages
  class SaveListModal {
    constructor() {
      // ensure shared modal/toast elements exist in DOM
      this.ensureMarkup();

      this.popup = document.getElementById("save-popup");
      this.listsContainer = document.getElementById("lists-container");
      this.newListInput = document.getElementById("new-list-input");
      this.createListBtn = document.getElementById("create-list-btn");
      this.closePopupBtn = document.getElementById("close-popup");
      this.toggleSaveBtn = document.getElementById("toggle-save-btn");
      this.toast = document.getElementById("save-toast");

      this.selectedPlaceId = null;
      this.selectedListId = null;
      this.currentSavedListId = null;
      this.triggerEl = null;
      this.onSavedChange = null;

      this.bindEvents();
    }

    redirectToAuth() {
      const next = `${window.location.pathname}${window.location.search}`;
      window.location.href = `/landingpage.html?mode=login&next=${encodeURIComponent(next)}`;
    }

    async parseJsonOrRedirect(res) {
      if (res.status === 401) {
        this.redirectToAuth();
        return null;
      }

      return res.json();
    }

    // create modal markup only if missing/incomplete
    ensureMarkup() {
      let popup = document.getElementById("save-popup");
      const requiredIds = [
        "lists-container",
        "new-list-input",
        "create-list-btn",
        "toggle-save-btn",
        "close-popup"
      ];

      const hasAllRequired = popup
        ? requiredIds.every((id) => popup.querySelector(`#${id}`))
        : false;

      if (!popup || !hasAllRequired) {
        if (popup) {
          popup.remove();
        }

        popup = document.createElement("div");
        popup.id = "save-popup";
        popup.className = "save-popup hidden";
        popup.innerHTML = `
          <div class="save-popup-content" role="dialog" aria-modal="true" aria-labelledby="save-popup-title">
            <h3 id="save-popup-title">Save to list</h3>
            <p class="save-popup-subtitle">Choose a list for this activity.</p>

            <div id="lists-container"></div>

            <div class="new-list-section">
              <input type="text" id="new-list-input" placeholder="Create new list" maxlength="40" />
              <button id="create-list-btn" type="button">Create</button>
            </div>

            <div class="popup-actions">
              <button id="toggle-save-btn" class="save-list-btn" type="button">Save to list</button>
              <button id="close-popup" class="close-popup" type="button">Cancel</button>
            </div>
          </div>
        `;

        document.body.appendChild(popup);
      }

      if (!document.getElementById("save-toast")) {
        const toast = document.createElement("div");
        toast.id = "save-toast";
        toast.className = "save-toast hidden";
        document.body.appendChild(toast);
      }
    }

    // bind one-time modal interactions
    bindEvents() {
      this.closePopupBtn.addEventListener("click", () => this.close());

      this.popup.addEventListener("click", (e) => {
        if (e.target === this.popup) {
          this.close();
        }
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !this.popup.classList.contains("hidden")) {
          this.close();
        }
      });

      this.listsContainer.addEventListener("change", (e) => {
        if (e.target.name !== "list") return;
        this.selectedListId = e.target.value;
        this.updateToggleLabel();
      });

      this.listsContainer.addEventListener("click", async (e) => {
        if (!e.target.classList.contains("delete-list-btn")) return;

        const listId = e.target.dataset.id;
        await this.deleteList(listId);
      });

      this.createListBtn.addEventListener("click", async () => {
        await this.createList();
      });

      this.newListInput.addEventListener("keydown", async (e) => {
        if (e.key !== "Enter") return;
        e.preventDefault();
        await this.createList();
      });

      this.toggleSaveBtn.addEventListener("click", async () => {
        await this.saveOrRemove();
      });
    }

    // open modal for a specific place and preload saved state
    async open({ placeId, triggerEl = null, onSavedChange = null }) {
      if (!placeId) return;

      this.selectedPlaceId = placeId;
      this.triggerEl = triggerEl;
      this.onSavedChange = onSavedChange;
      this.selectedListId = null;
      this.currentSavedListId = null;

      try {
        const res = await fetch(`/api/saved/list/${placeId}`);
        const data = await this.parseJsonOrRedirect(res);
        if (!data) return;
        this.currentSavedListId = data.listId || null;
        this.selectedListId = this.currentSavedListId;
      } catch (err) {
        console.error("Failed to load saved list", err);
      }

      await this.loadLists(this.selectedListId);
      this.updateToggleLabel();
      this.popup.classList.remove("hidden");
      this.newListInput.focus();
    }

    // close modal UI
    close() {
      this.popup.classList.add("hidden");
    }

    // load available lists and render radio selection rows
    async loadLists(activeListId) {
      try {
        const res = await fetch("/api/lists");
        const lists = await this.parseJsonOrRedirect(res);
        if (!lists) return;

        this.listsContainer.innerHTML = "";

        if (!lists.length) {
          this.listsContainer.innerHTML = '<p class="empty-list-msg">No lists yet. Create one below.</p>';
          return;
        }

        lists.forEach((list) => {
          const row = document.createElement("div");
          row.className = `list-row ${activeListId === String(list._id) ? "active" : ""}`;

          row.innerHTML = `
            <label class="list-select">
              <input type="radio" name="list" value="${list._id}" ${activeListId === String(list._id) ? "checked" : ""}>
              <span>${this.escapeHtml(list.name)}</span>
            </label>
            <button class="delete-list-btn" data-id="${list._id}" type="button" aria-label="Delete ${this.escapeHtml(list.name)}">Delete</button>
          `;

          this.listsContainer.appendChild(row);
        });
      } catch (err) {
        console.error("Failed to load lists", err);
        this.listsContainer.innerHTML = '<p class="empty-list-msg">Could not load lists.</p>';
      }
    }

    // create a new user list from input value
    async createList() {
      const name = this.newListInput.value.trim();
      if (!name) return;

      try {
        const res = await fetch("/api/lists", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name })
        });

        if (res.status === 401) {
          this.redirectToAuth();
          return;
        }

        if (!res.ok) throw new Error("Failed to create list");

        const created = await res.json();
        this.newListInput.value = "";

        this.selectedListId = String(created._id);
        await this.loadLists(this.selectedListId);
        this.updateToggleLabel();
        this.showToast("List created");
      } catch (err) {
        console.error(err);
        this.showToast("Could not create list");
      }
    }

    // delete a list and update local saved/selected state
    async deleteList(listId) {
      try {
        const res = await fetch(`/api/lists/${listId}`, { method: "DELETE" });
        if (res.status === 401) {
          this.redirectToAuth();
          return;
        }

        if (!res.ok) throw new Error("Failed to delete list");

        if (this.selectedListId === listId) {
          this.selectedListId = null;
        }

        if (this.currentSavedListId === listId) {
          this.currentSavedListId = null;
          this.notifySavedChange(false, null);
          if (this.triggerEl) {
            this.triggerEl.classList.remove("saved");
          }
        }

        await this.loadLists(this.selectedListId);
        this.updateToggleLabel();
        this.showToast("List deleted");
      } catch (err) {
        console.error(err);
        this.showToast("Could not delete list");
      }
    }

    // toggle current place saved status for selected list
    async saveOrRemove() {
      if (!this.selectedPlaceId) return;

      if (!this.selectedListId) {
        this.showToast("Select or create a list first");
        return;
      }

      try {
        const res = await fetch("/api/saved/toggle", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            placeId: this.selectedPlaceId,
            listId: this.selectedListId
          })
        });

        if (res.status === 401) {
          this.redirectToAuth();
          return;
        }

        if (!res.ok) throw new Error("Failed to save place");

        const data = await res.json();
        const isSaved = Boolean(data.saved);
        const listId = data.listId || null;

        this.currentSavedListId = isSaved ? listId : null;
        this.selectedListId = this.currentSavedListId;

        if (this.triggerEl) {
          this.triggerEl.classList.toggle("saved", isSaved);
        }

        this.notifySavedChange(isSaved, this.currentSavedListId);
        this.showToast(isSaved ? "Saved to list" : "Removed from list");

        this.close();
      } catch (err) {
        console.error(err);
        this.showToast("Could not update saved state");
      }
    }

    // notify caller so page-level UI can sync bookmark state
    notifySavedChange(saved, listId) {
      if (typeof this.onSavedChange === "function") {
        this.onSavedChange({
          placeId: this.selectedPlaceId,
          saved,
          listId,
          triggerEl: this.triggerEl
        });
      }
    }

    // switch primary button text based on current selection
    updateToggleLabel() {
      const shouldRemove =
        this.currentSavedListId &&
        this.selectedListId &&
        this.currentSavedListId === this.selectedListId;

      this.toggleSaveBtn.textContent = shouldRemove ? "Remove from list" : "Save to list";

      const rows = this.listsContainer.querySelectorAll(".list-row");
      rows.forEach((row) => {
        const input = row.querySelector('input[name="list"]');
        if (!input) return;
        row.classList.toggle("active", input.value === this.selectedListId);
      });
    }

    // short-lived feedback toast for save/list actions
    showToast(message) {
      if (!this.toast) return;

      this.toast.textContent = message;
      this.toast.classList.remove("hidden");
      this.toast.classList.add("show");

      window.setTimeout(() => {
        this.toast.classList.remove("show");
        this.toast.classList.add("hidden");
      }, 2000);
    }

    // escape dynamic text before injecting into HTML
    escapeHtml(value) {
      return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
    }
  }

  // expose class globally for page scripts
  window.SaveListModal = SaveListModal;
})();
