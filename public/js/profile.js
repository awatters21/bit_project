// initialize profile page once DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  initializeProfilePage();
});

// page-level caches/state
let currentUser = {};
let recentActivities = [];
let reviewsCache = [];
let achievementsCache = [];
let showAllRecent = false;
let showAllReviews = false;
let tabButtons = [];

const socialState = {
  friends: [],
  requestsReceived: [],
  requestsSent: [],
  searchResults: [],
  activeFriendId: null,
  chatMessages: []
};

const RECENT_PREVIEW_COUNT = 3;
const REVIEWS_PREVIEW_COUNT = 3;

// page bootstrap for tabs, modal setup, and initial data fetch
async function initializeProfilePage() {
  setupTabs();
  setupEditProfileModal();
  await loadProfile();
  setActiveTab(0);
}

// load current user profile and preload tab data
async function loadProfile() {
  try {
    const res = await fetch("/api/me", {
      credentials: "include",
      cache: "no-store"
    });

    if (!res.ok) {
      window.location.href = "/landingpage.html";
      return;
    }

    currentUser = await res.json();
    displayProfile(currentUser);
    populateEditForm(currentUser);

    await Promise.all([loadRecentlyViewed(), loadMyReviews(true), loadAchievements(true)]);
  } catch (err) {
    console.error("Profile load error:", err);
  }
}

// render profile header + stats summary
function displayProfile(user) {
  document.getElementById("name").textContent = user.fullname || "Your Profile";
  document.getElementById("usernameDisplay").textContent = user.username || "-";
  document.getElementById("ageDisplay").textContent = user.age || "-";
  document.getElementById("location").textContent = user.location || "Location not set";
  document.getElementById("bio").textContent = user.bio || "Add a short bio so others can know more about you.";
  document.getElementById("emailDisplay").textContent = user.email || "-";

  document.getElementById("member").textContent = user.memberSince
    ? `Member since ${new Date(user.memberSince).toLocaleDateString()}`
    : "";

  const stats = user.stats || {};
  document.getElementById("completed").textContent = stats.completed || 0;
  document.getElementById("saved").textContent = stats.saved || 0;
  document.getElementById("reviews").textContent = stats.reviews || 0;
  document.getElementById("points").textContent = stats.points || 0;
}

// attach click handlers for top-level tabs
function setupTabs() {
  tabButtons = Array.from(document.querySelectorAll(".tabs button"));
  tabButtons.forEach((btn, index) => {
    btn.addEventListener("click", () => {
      setActiveTab(index);
    });
  });
}

// switch tab content and trigger corresponding loader/renderer
function setActiveTab(index) {
  tabButtons.forEach((btn, i) => btn.classList.toggle("active", i === index));

  switch (index) {
    case 0:
      renderRecentlyViewed();
      break;
    case 1:
      loadMyReviews();
      break;
    case 2:
      loadAchievements();
      break;
    case 3:
      loadAddFriendsTab();
      break;
    case 4:
      loadChatTab();
      break;
    case 5:
      loadSettings();
      break;
    default:
      renderRecentlyViewed();
  }
}

// fetch + cache recently viewed activities
async function loadRecentlyViewed() {
  const res = await fetch("/api/recently-viewed", { credentials: "include" });
  recentActivities = await res.json();
  recentActivities.sort((a, b) => new Date(b.viewedAt) - new Date(a.viewedAt));
  showAllRecent = false;
}

// render recently viewed cards with See more/less toggle
function renderRecentlyViewed() {
  const container = document.getElementById("visited-list");

  if (!recentActivities.length) {
    container.innerHTML = '<p class="empty-state">No recent activity yet.</p>';
    return;
  }

  const visibleItems = showAllRecent
    ? recentActivities
    : recentActivities.slice(0, RECENT_PREVIEW_COUNT);

  const cards = visibleItems
    .map(
      (activity) => `
        <div class="card recent-card">
          <h3>${escapeHtml(activity.title)}</h3>
          <p>${escapeHtml(activity.location || "Northern Ireland")}</p>
          <small>Viewed ${new Date(activity.viewedAt).toLocaleDateString()}</small>
        </div>
      `
    )
    .join("");

  const needsToggle = recentActivities.length > RECENT_PREVIEW_COUNT;
  container.innerHTML = `${cards}${
    needsToggle
      ? `<button id="recent-toggle" class="see-more-btn" type="button">${
          showAllRecent ? "See less" : "See more"
        }</button>`
      : ""
  }`;

  const toggleEl = document.getElementById("recent-toggle");
  if (toggleEl) {
    toggleEl.addEventListener("click", () => {
      showAllRecent = !showAllRecent;
      renderRecentlyViewed();
    });
  }
}

// fetch + cache my reviews
async function loadMyReviews(skipRender = false) {
  const res = await fetch("/api/my-reviews", { credentials: "include" });
  reviewsCache = await res.json();
  reviewsCache.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  showAllReviews = false;
  if (!skipRender) renderMyReviews();
}

// render review cards with See more/less toggle
function renderMyReviews() {
  const container = document.getElementById("visited-list");
  if (!reviewsCache.length) {
    container.innerHTML = '<p class="empty-state">No reviews written yet.</p>';
    return;
  }

  const visibleReviews = showAllReviews
    ? reviewsCache
    : reviewsCache.slice(0, REVIEWS_PREVIEW_COUNT);

  const cards = visibleReviews
    .map(
      (review) => `
        <div class="card">
          <h3>${escapeHtml(review.activityTitle)}</h3>
          <p>Rating: ${escapeHtml(String(review.rating))}/5</p>
          <p>${escapeHtml(review.comment)}</p>
          <small>${new Date(review.createdAt).toLocaleDateString()}</small>
        </div>
      `
    )
    .join("");

  const needsToggle = reviewsCache.length > REVIEWS_PREVIEW_COUNT;
  container.innerHTML = `${cards}${
    needsToggle
      ? `<button id="reviews-toggle" class="see-more-btn" type="button">${
          showAllReviews ? "See less" : "See more"
        }</button>`
      : ""
  }`;

  const toggleEl = document.getElementById("reviews-toggle");
  if (toggleEl) {
    toggleEl.addEventListener("click", () => {
      showAllReviews = !showAllReviews;
      renderMyReviews();
    });
  }
}

// fetch + cache achievement progress
async function loadAchievements(skipRender = false) {
  const res = await fetch("/api/achievements", { credentials: "include" });
  achievementsCache = await res.json();
  if (!skipRender) renderAchievements();
}

// render achievements list with locked/unlocked state
function renderAchievements() {
  const container = document.getElementById("visited-list");
  if (!achievementsCache.length) {
    container.innerHTML = '<p class="empty-state">No achievements available yet.</p>';
    return;
  }

  container.innerHTML = achievementsCache
    .map((achievement) => {
      const progressText = `${achievement.progress}/${achievement.target}`;
      const unlockedClass = achievement.unlocked ? "unlocked" : "locked";

      return `
        <div class="card achievement ${unlockedClass}">
          <h3>${achievement.unlocked ? "Unlocked" : "In progress"}: ${escapeHtml(achievement.title)}</h3>
          <p>${escapeHtml(achievement.description)}</p>
          <p>Points: <strong>${escapeHtml(String(achievement.points))}</strong></p>
          <small>Progress: ${escapeHtml(progressText)}${
            achievement.unlocked && achievement.unlockedAt
              ? ` ${new Date(achievement.unlockedAt).toLocaleDateString()}`
              : ""
          }</small>
        </div>
      `;
    })
    .join("");
}

// load friends + friend request state shared by social tabs
async function loadSocialData() {
  const [friendsRes, requestsRes] = await Promise.all([
    fetch("/api/friends", { credentials: "include" }),
    fetch("/api/friends/requests", { credentials: "include" })
  ]);

  socialState.friends = await friendsRes.json();
  const requests = await requestsRes.json();
  socialState.requestsReceived = requests.received || [];
  socialState.requestsSent = requests.sent || [];

  if (
    socialState.activeFriendId &&
    !socialState.friends.some((friend) => String(friend._id) === String(socialState.activeFriendId))
  ) {
    socialState.activeFriendId = null;
    socialState.chatMessages = [];
  }
}

// entry point for Add Friends tab
async function loadAddFriendsTab() {
  const container = document.getElementById("visited-list");
  container.innerHTML = '<p class="empty-state">Loading friends...</p>';

  try {
    await loadSocialData();
    renderAddFriendsTab();
  } catch (err) {
    console.error(err);
    container.innerHTML = '<p class="empty-state">Could not load Add Friends section.</p>';
  }
}

// render Add Friends tab shell + subsections
function renderAddFriendsTab() {
  const container = document.getElementById("visited-list");
  container.innerHTML = `
    <section class="friends-hub single-column">
      <div class="friends-column">
        <div class="card friends-card">
          <h3>Add Friends</h3>
          <p>Search by username and send a friend request.</p>
          <div class="friends-search-row">
            <input id="friend-search-input" type="text" placeholder="Search username" aria-label="Search users">
            <button id="friend-search-btn" type="button" class="see-more-btn">Search</button>
          </div>
          <div id="friend-search-results" class="friends-list"></div>
        </div>

        <div class="card friends-card">
          <h3>Incoming Requests</h3>
          <div id="requests-received" class="friends-list"></div>
        </div>

        <div class="card friends-card">
          <h3>Sent Requests</h3>
          <div id="requests-sent" class="friends-list"></div>
        </div>

        <div class="card friends-card">
          <h3>Your Friends</h3>
          <div id="friends-list" class="friends-list"></div>
        </div>
      </div>
    </section>
  `;

  renderFriendsSubsections(true);
  bindAddFriendsEvents();
}

// wire up Add Friends search interactions
function bindAddFriendsEvents() {
  const searchBtn = document.getElementById("friend-search-btn");
  const searchInput = document.getElementById("friend-search-input");

  if (searchBtn) {
    searchBtn.addEventListener("click", async () => searchUsers());
  }

  if (searchInput) {
    searchInput.addEventListener("keydown", async (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      await searchUsers();
    });
  }

  bindFriendActionButtons();
}

// render search results, requests, and friends lists
function renderFriendsSubsections(includeOpenChat) {
  const searchResultsEl = document.getElementById("friend-search-results");
  const requestsReceivedEl = document.getElementById("requests-received");
  const requestsSentEl = document.getElementById("requests-sent");
  const friendsListEl = document.getElementById("friends-list");

  if (searchResultsEl) {
    searchResultsEl.innerHTML = socialState.searchResults.length
      ? socialState.searchResults.map(renderSearchResult).join("")
      : '<p class="empty-state">No search results yet.</p>';
  }

  if (requestsReceivedEl) {
    requestsReceivedEl.innerHTML = socialState.requestsReceived.length
      ? socialState.requestsReceived
          .map(
            (user) => `
              <div class="friend-item">
                <div>
                  <strong>@${escapeHtml(user.username)}</strong>
                  <p>${escapeHtml(user.location || "No location set")}</p>
                </div>
                <div class="friend-item-actions">
                  <button data-friend-action="accept" data-user-id="${user._id}" class="friend-action-btn" type="button">Accept</button>
                  <button data-friend-action="decline" data-user-id="${user._id}" class="friend-action-btn ghost" type="button">Decline</button>
                </div>
              </div>
            `
          )
          .join("")
      : '<p class="empty-state">No incoming requests.</p>';
  }

  if (requestsSentEl) {
    requestsSentEl.innerHTML = socialState.requestsSent.length
      ? socialState.requestsSent
          .map(
            (user) => `
              <div class="friend-item">
                <div>
                  <strong>@${escapeHtml(user.username)}</strong>
                  <p>Pending</p>
                </div>
              </div>
            `
          )
          .join("")
      : '<p class="empty-state">No sent requests.</p>';
  }

  if (friendsListEl) {
    friendsListEl.innerHTML = socialState.friends.length
      ? socialState.friends
          .map(
            (friend) => `
              <div class="friend-item">
                <div>
                  <strong>@${escapeHtml(friend.username)}</strong>
                  <p>${escapeHtml(friend.location || "No location set")}</p>
                </div>
                ${
                  includeOpenChat
                    ? `<button data-friend-action="open-chat" data-user-id="${friend._id}" class="friend-action-btn" type="button">Open chat</button>`
                    : ""
                }
              </div>
            `
          )
          .join("")
      : '<p class="empty-state">You have no friends yet.</p>';
  }
}

// build one user row for friend search results
function renderSearchResult(user) {
  const relationship = user.relationship || "none";

  let actionMarkup = "";
  if (relationship === "friend") {
    actionMarkup = '<span class="friend-status">Friends</span>';
  } else if (relationship === "request_sent") {
    actionMarkup = '<span class="friend-status">Request sent</span>';
  } else if (relationship === "request_received") {
    actionMarkup = '<span class="friend-status">Sent you a request</span>';
  } else {
    actionMarkup = `<button data-friend-action="send" data-user-id="${user._id}" class="friend-action-btn" type="button">Add</button>`;
  }

  return `
    <div class="friend-item">
      <div>
        <strong>@${escapeHtml(user.username)}</strong>
        <p>${escapeHtml(user.location || "No location set")}</p>
      </div>
      <div class="friend-item-actions">${actionMarkup}</div>
    </div>
  `;
}

// bind delegated friend actions for send/accept/decline/chat
function bindFriendActionButtons() {
  document.querySelectorAll("[data-friend-action]").forEach((button) => {
    button.addEventListener("click", async () => {
      const action = button.dataset.friendAction;
      const userId = button.dataset.userId;

      if (action === "send") {
        await sendFriendRequest(userId);
      } else if (action === "accept") {
        await respondToFriendRequest(userId, "accept");
      } else if (action === "decline") {
        await respondToFriendRequest(userId, "decline");
      } else if (action === "open-chat") {
        socialState.activeFriendId = userId;
        setActiveTab(4);
      } else if (action === "select-chat-friend") {
        socialState.activeFriendId = userId;
        await loadChatMessages(userId);
      }
    });
  });
}

// search users by username as requested
async function searchUsers() {
  const searchInput = document.getElementById("friend-search-input");
  if (!searchInput) return;

  const query = searchInput.value.trim();
  if (query.length < 2) {
    socialState.searchResults = [];
    renderFriendsSubsections(true);
    bindFriendActionButtons();
    return;
  }

  const res = await fetch(`/api/users/search?q=${encodeURIComponent(query)}`, {
    credentials: "include"
  });

  socialState.searchResults = await res.json();
  renderFriendsSubsections(true);
  bindFriendActionButtons();
}

// send friend request to selected user
async function sendFriendRequest(userId) {
  const res = await fetch("/api/friends/request", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ targetUserId: userId })
  });

  if (!res.ok) {
    const payload = await res.json().catch(() => ({}));
    alert(payload.error || "Could not send friend request");
    return;
  }

  await loadSocialData();
  renderFriendsSubsections(true);
  bindFriendActionButtons();
}

// accept/decline incoming friend requests
async function respondToFriendRequest(userId, action) {
  const res = await fetch("/api/friends/respond", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fromUserId: userId, action })
  });

  if (!res.ok) {
    const payload = await res.json().catch(() => ({}));
    alert(payload.error || "Could not update friend request");
    return;
  }

  await loadProfile();
  await loadSocialData();
  renderFriendsSubsections(true);
  bindFriendActionButtons();
}

// entry point for chat tab and active thread selection
async function loadChatTab() {
  const container = document.getElementById("visited-list");
  container.innerHTML = '<p class="empty-state">Loading chat...</p>';

  try {
    await loadSocialData();

    if (!socialState.friends.length) {
      socialState.activeFriendId = null;
      socialState.chatMessages = [];
      renderChatTab();
      return;
    }

    if (!socialState.activeFriendId) {
      socialState.activeFriendId = socialState.friends[0]._id;
    }

    await loadChatMessages(socialState.activeFriendId, false);
    renderChatTab();
  } catch (err) {
    console.error(err);
    container.innerHTML = '<p class="empty-state">Could not load chat.</p>';
  }
}

// render chat layout: friend list + active chat panel
function renderChatTab() {
  const container = document.getElementById("visited-list");
  const activeFriend = socialState.friends.find(
    (friend) => String(friend._id) === String(socialState.activeFriendId)
  );

  container.innerHTML = `
    <section class="friends-hub chat-hub">
      <div class="friends-column">
        <div class="card friends-card chat-sidebar-card">
          <h3>Chats</h3>
          <p>Choose a friend to start messaging.</p>
          <div id="chat-friends-list" class="friends-list chat-sidebar-list"></div>
        </div>
      </div>

      <div class="friends-column">
        <div class="card friends-card chat-card chat-main-card">
          <h3>${activeFriend ? `Chat with @${escapeHtml(activeFriend.username)}` : "Select a friend to chat"}</h3>
          <div id="chat-messages" class="chat-messages"></div>
          <form id="chat-form" class="chat-form ${activeFriend ? "" : "hidden"}">
            <input id="chat-input" type="text" maxlength="1000" placeholder="Share tips about activities..." aria-label="Chat message">
            <button type="submit" class="see-more-btn">Send</button>
          </form>
        </div>
      </div>
    </section>
  `;

  const friendsEl = document.getElementById("chat-friends-list");
  friendsEl.innerHTML = socialState.friends.length
    ? socialState.friends
        .map((friend) => {
          const locationText = escapeHtml(friend.location || "Tap to open chat");
          const username = escapeHtml(friend.username || "User");
          const initials = escapeHtml((friend.username || "U").slice(0, 2).toUpperCase());

          return `
            <button
              class="chat-friend-item friend-select-btn ${
                String(friend._id) === String(socialState.activeFriendId) ? "active" : ""
              }"
              data-friend-action="select-chat-friend"
              data-user-id="${friend._id}"
              type="button"
            >
              <span class="chat-friend-avatar" aria-hidden="true">${initials}</span>
              <div class="chat-friend-meta">
                <strong>@${username}</strong>
                <p>${locationText}</p>
              </div>
            </button>
          `;
        })
        .join("")
    : '<p class="empty-state">No friends available.</p>';

  renderChatMessages();

  const chatForm = document.getElementById("chat-form");
  if (chatForm) {
    chatForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      await sendChatMessage();
    });
  }

  bindFriendActionButtons();
}

// load message history for a given friend chat
async function loadChatMessages(friendId, reRender = true) {
  const res = await fetch(`/api/chats/${friendId}`, {
    credentials: "include"
  });

  if (!res.ok) {
    const payload = await res.json().catch(() => ({}));
    alert(payload.error || "Could not load chat");
    return;
  }

  const data = await res.json();
  socialState.chatMessages = data.messages || [];

  if (reRender) {
    renderChatTab();
  }
}

// render chat bubbles and keep scroll pinned to latest message
function renderChatMessages() {
  const chatMessagesEl = document.getElementById("chat-messages");
  if (!chatMessagesEl) return;

  if (!socialState.activeFriendId) {
    chatMessagesEl.innerHTML = '<p class="empty-state">Choose a friend to start chatting.</p>';
    return;
  }

  if (!socialState.chatMessages.length) {
    chatMessagesEl.innerHTML = '<p class="empty-state">No messages yet. Say hello and share your latest activity.</p>';
    return;
  }

  chatMessagesEl.innerHTML = socialState.chatMessages
    .map((message) => {
      const mine = String(message.sender) === String(currentUser._id);

      return `
        <div class="chat-bubble ${mine ? "mine" : "theirs"}">
          <p>${escapeHtml(message.text)}</p>
          <small>${formatShortDate(message.createdAt)}</small>
        </div>
      `;
    })
    .join("");

  chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
}

// post a new chat message then update local thread
async function sendChatMessage() {
  const chatInput = document.getElementById("chat-input");
  if (!chatInput || !socialState.activeFriendId) return;

  const text = chatInput.value.trim();
  if (!text) return;

  const res = await fetch(`/api/chats/${socialState.activeFriendId}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text })
  });

  if (!res.ok) {
    const payload = await res.json().catch(() => ({}));
    alert(payload.error || "Could not send message");
    return;
  }

  const message = await res.json();
  socialState.chatMessages.push(message);
  chatInput.value = "";
  renderChatMessages();
}

// render settings tab and wire dark-mode toggle
function loadSettings() {
  const container = document.getElementById("visited-list");
  const darkModeChecked = typeof window.getTheme === "function" && window.getTheme() === "dark";

  container.innerHTML = `
    <div class="card">
      <h3>Settings</h3>
      <label class="settings-row">
        <span>Dark mode</span>
        <input id="dark-mode-toggle" type="checkbox" ${darkModeChecked ? "checked" : ""}>
      </label>
      <small>Dark mode applies across the application.</small>
    </div>
  `;

  const toggle = document.getElementById("dark-mode-toggle");
  if (toggle) {
    toggle.addEventListener("change", () => {
      if (typeof window.setTheme === "function") {
        window.setTheme(toggle.checked ? "dark" : "light");
      }
    });
  }
}

// configure edit profile modal open/close + submit handlers
function setupEditProfileModal() {
  const modal = document.getElementById("editModal");
  const openBtn = document.getElementById("editProfileBtn");
  const closeBtn = modal.querySelector(".close");
  const form = document.getElementById("editProfileForm");

  openBtn.addEventListener("click", () => {
    modal.style.display = "block";
  });

  closeBtn.addEventListener("click", () => {
    modal.style.display = "none";
  });

  window.addEventListener("click", (event) => {
    if (event.target === modal) {
      modal.style.display = "none";
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const payload = {
      fullname: (formData.get("fullname") || "").toString().trim(),
      email: (formData.get("email") || "").toString().trim(),
      age: Number(formData.get("age")),
      location: (formData.get("location") || "").toString().trim(),
      bio: (formData.get("bio") || "").toString().trim()
    };

    const saveButton = form.querySelector('button[type="submit"]');
    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {
      const res = await fetch("/api/update-profile", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errorPayload = await res.json().catch(() => ({}));
        throw new Error(errorPayload.error || "Failed to update profile");
      }

      modal.style.display = "none";
      await loadProfile();
      setActiveTab(0);
    } catch (err) {
      alert(err.message || "Could not update profile");
    } finally {
      saveButton.disabled = false;
      saveButton.textContent = "Save Changes";
    }
  });
}

// prefill edit profile form with current user values
function populateEditForm(user) {
  const form = document.getElementById("editProfileForm");
  form.fullname.value = user.fullname || "";
  form.email.value = user.email || "";
  form.age.value = user.age || "";
  form.location.value = user.location || "";
  form.bio.value = user.bio || "";
}

// escape user-provided text before injecting into HTML
function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// compact date-time formatter for chat timestamps
function formatShortDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
}
