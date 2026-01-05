document.addEventListener('DOMContentLoaded', loadProfile);

let currentUser = {};

/* ================= Load Profile ================= */
async function loadProfile() {
    try {
        const res = await fetch('/api/me', {
            credentials: 'include',
            cache: 'no-store' // 🔥 force fresh Mongo read
        });

        if (!res.ok) {
            window.location.href = '/login';
            return;
        }

        currentUser = await res.json();
        displayProfile(currentUser);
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

/* ================= Edit Modal ================= */
const modal = document.getElementById('editModal');
const editBtn = document.getElementById('editProfileBtn');
const closeBtn = document.querySelector('.close');
const form = document.getElementById('editProfileForm');

editBtn.onclick = () => {
    form.fullname.value = currentUser.fullname || '';
    form.email.value = currentUser.email || '';
    form.age.value = currentUser.age || '';
    form.location.value = currentUser.location || '';
    form.bio.value = currentUser.bio || '';
    modal.style.display = 'block';
};

closeBtn.onclick = () => modal.style.display = 'none';
window.onclick = e => {
    if (e.target === modal) modal.style.display = 'none';
};

/* ================= Save Profile ================= */
form.onsubmit = async e => {
    e.preventDefault();

    const updatedData = {
        fullname: form.fullname.value.trim(),
        email: form.email.value.trim(),
        age: Number(form.age.value),
        location: form.location.value.trim(),
        bio: form.bio.value.trim()
    };

    try {
        const res = await fetch('/api/update-profile', {
            method: 'PUT',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedData)
        });

        if (!res.ok) {
            alert('Error updating profile');
            return;
        }

        // Update currentUser locally so UI reflects changes instantly
        currentUser = { ...currentUser, ...updatedData };
        displayProfile(currentUser);

        modal.style.display = 'none';
        alert('Profile updated successfully!');
    } catch (err) {
        console.error('Update error:', err);
        alert('Update failed');
    }
};
