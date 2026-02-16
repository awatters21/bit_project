document.addEventListener('DOMContentLoaded', () => {
    loadProfile();
    setupTabs();
});

let currentUser = {};

/* ================= Load Profile ================= */
async function loadProfile() {
    try {
        const res = await fetch('/api/me', {
            credentials: 'include',
            cache: 'no-store'
        });

        if (!res.ok) {
            window.location.href = '/login';
            return;
        }

        currentUser = await res.json();
        displayProfile(currentUser);
        loadRecentlyViewed(); // default tab

    } catch (err) {
        console.error('Profile load error:', err);
    }
}

/* ================= Display ================= */
function displayProfile(user) {
    document.getElementById('name').textContent = user.fullname || '—';
    document.getElementById('usernameDisplay').textContent = user.username || '—';
    document.getElementById('ageDisplay').textContent = user.age || '—';
    document.getElementById('location').textContent = user.location || '—';
    document.getElementById('bio').textContent = user.bio || '—';
    document.getElementById('emailDisplay').textContent = user.email || '—';

    document.getElementById('member').textContent =
        user.memberSince
            ? `Member since ${new Date(user.memberSince).toLocaleDateString()}`
            : '';
}

/* ================= Tabs ================= */
function setupTabs() {
    const buttons = document.querySelectorAll('.tabs button');
    const content = document.getElementById('visited-list');

    buttons.forEach((btn, index) => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            switch (index) {
                case 0: loadRecentlyViewed(); break;
                case 1: loadMyReviews(); break;
                case 2: loadAchievements(); break;
                case 3: loadSettings(); break;
            }
        });
    });
}

/* ================= Recently Viewed ================= */
async function loadRecentlyViewed() {
    const container = document.getElementById('visited-list');
    container.innerHTML = '<p>Loading...</p>';

    const res = await fetch('/api/recently-viewed', { credentials: 'include' });
    const data = await res.json();

    if (!data.length) {
        container.innerHTML = '<p>No recent activity.</p>';
        return;
    }

    container.innerHTML = data
        .sort((a, b) => new Date(b.viewedAt) - new Date(a.viewedAt))
        .map(a => `
            <div class="card">
                <h3>${a.title}</h3>
                <p>${a.location}</p>
                <small>${new Date(a.viewedAt).toLocaleDateString()}</small>
            </div>
        `).join('');
}

/* ================= Reviews ================= */
async function loadMyReviews() {
    const container = document.getElementById('visited-list');
    container.innerHTML = '<p>Loading...</p>';

    const res = await fetch('/api/my-reviews', { credentials: 'include' });
    const reviews = await res.json();

    if (!reviews.length) {
        container.innerHTML = '<p>No reviews yet.</p>';
        return;
    }

    container.innerHTML = reviews.map(r => `
        <div class="card">
            <h3>${r.activityTitle}</h3>
            <p>⭐ ${r.rating}/5</p>
            <p>${r.comment}</p>
            <small>${new Date(r.createdAt).toLocaleDateString()}</small>
        </div>
    `).join('');
}

/* ================= Achievements ================= */
async function loadAchievements() {
    const container = document.getElementById('visited-list');
    container.innerHTML = '<p>Loading...</p>';

    const res = await fetch('/api/achievements', { credentials: 'include' });
    const achievements = await res.json();

    if (!achievements.length) {
        container.innerHTML = '<p>No achievements unlocked yet.</p>';
        return;
    }

    container.innerHTML = achievements.map(a => `
        <div class="card achievement">
            <h3>🏆 ${a.title}</h3>
            <h3>${a.description}</h3>
            <small>${new Date(a.unlockedAt).toLocaleDateString()}</small>
        </div>
    `).join('');
}

/* ================= Settings ================= */
function loadSettings() {
    const container = document.getElementById('visited-list');

    container.innerHTML = `
        <div class="card">
            <h3>Settings</h3>
            <label><input type="checkbox"> Email Notifications</label><br>
            <label><input type="checkbox"> Public Profile</label><br>
            <label><input type="checkbox"> Dark Mode</label><br><br>
            <button onclick="alert('Settings saved (demo)')">Save</button>
        </div>
    `;
}
