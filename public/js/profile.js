document.addEventListener('DOMContentLoaded', loadProfile);

async function loadProfile() {
    try {
        const response = await fetch('/api/me', {
            credentials: 'include' // ensures session cookie is sent
        });

        if (response.status === 401) {
            window.location.href = '/login';
            return;
        }

        const user = await response.json();
        populateProfile(user);

    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

function populateProfile(user) {
    // Profile header
    document.getElementById('name').textContent = user.username || '—';
    document.getElementById('location').textContent = user.location || '—';
    document.getElementById('bio').textContent = user.bio || '—';
    document.getElementById('member').textContent =
        user.memberSince ? `Member since ${new Date(user.memberSince).toLocaleDateString()}` : '—';

    // Extra info
    document.getElementById('ageDisplay').textContent = user.age || '—';
    document.getElementById('emailDisplay').textContent = user.email || '—';

    // Stats
    document.getElementById('completed').textContent = user.stats?.completed || 0;
    document.getElementById('saved').textContent = user.stats?.saved || 0;
    document.getElementById('reviews').textContent = user.stats?.reviews || 0;
    document.getElementById('points').textContent = user.stats?.points || 0;

    // Recently viewed
    const visitedList = document.getElementById('visited-list');
    visitedList.innerHTML = '';

    if (!user.recentlyViewed || user.recentlyViewed.length === 0) {
        visitedList.innerHTML = '<p>No recently viewed activities.</p>';
        return;
    }

    user.recentlyViewed.forEach(place => {
        const card = document.createElement('div');
        card.className = 'visited-card';

        card.innerHTML = `
            <img src="${place.image}" alt="${place.name}">
            <div class="visited-info">
                <h3>${place.name}</h3>
                <p>${place.location}</p>
            </div>
            <span class="visited-badge">Visited</span>
        `;

        visitedList.appendChild(card);
    });
}
