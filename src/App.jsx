import React, { useEffect, useMemo, useState } from 'react';

const nav = [['Discover', '/discover'], ['Map', '/map.html'], ['Saved', '/saved'], ['Profile', '/profile']];
const fallback = [
  { name: 'Giant’s Causeway', location: 'County Antrim', category: 'nature', image: '/img/giants_causeway.jpg', description: 'Walk among the remarkable hexagonal stones along the Causeway Coast.' },
  { name: 'Mourne Mountains', location: 'County Down', category: 'adventure', image: '/img/mourne_mountains.jpg', description: 'Find mountain trails, quiet valleys and wide coastal views.' },
  { name: 'Titanic Quarter', location: 'Belfast', category: 'culture', image: '/img/titanic_quarter.jpg', description: 'Explore Belfast’s maritime history beside the River Lagan.' },
];

function App() {
  const route = window.location.pathname;
  const [places, setPlaces] = useState([]);
  const [status, setStatus] = useState('loading');
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/places', { signal: controller.signal, credentials: 'same-origin' })
      .then((response) => { if (!response.ok) throw new Error('Could not load places'); return response.json(); })
      .then((items) => { setPlaces(Array.isArray(items) ? items : []); setStatus('ready'); })
      .catch((error) => { if (error.name !== 'AbortError') setStatus('error'); });
    return () => controller.abort();
  }, []);

  const visiblePlaces = useMemo(() => {
    const source = places.length ? places : fallback;
    const term = query.trim().toLowerCase();
    if (!term) return source;
    return source.filter((place) => `${place.name} ${place.location} ${place.category || ''}`.toLowerCase().includes(term));
  }, [places, query]);

  return <div className="app-shell">
    <header className="site-header">
      <a className="brand" href="/" aria-label="ExploreNI home"><img src="/img/ExploreNI_logo.png" alt="ExploreNI" /></a>
      <button className="menu-button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span/><span/><span/></button>
      <nav className={menuOpen ? 'main-nav open' : 'main-nav'} aria-label="Main navigation">{nav.map(([label, href]) => <a key={label} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}<a className="nav-account" href="/account">Sign in</a></nav>
    </header>
    {route === '/discover' ? <DiscoveryPage places={places} status={status} /> : route === '/saved' ? <SavedPage /> : route === '/profile' ? <ProfilePage /> : route === '/account' ? <AccountPage /> : <main>
      <section className="hero">
        <div className="hero-image" aria-hidden="true" />
        <div className="hero-content"><span className="eyebrow">YOUR ISLAND. YOUR ADVENTURE.</span><h1>Find your next<br/><em>great escape.</em></h1><p>Hidden trails, coastal wonders and local favourites — all across Northern Ireland.</p><a className="button button-light" href="#discover">Explore places <span aria-hidden="true">↗</span></a></div>
        <div className="hero-note"><span>54° 36′ N</span><span>Made for curious days</span></div>
      </section>
      <section className="discovery" id="discover">
        <div className="section-heading"><div><span className="eyebrow dark">GO A LITTLE FURTHER</span><h2>Places worth the journey</h2></div><a href="/discover">View all places <span aria-hidden="true">→</span></a></div>
        <label className="search-box"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try ‘coast’, ‘Belfast’ or ‘walks’" aria-label="Search places by name, location or category"/><kbd>SEARCH</kbd></label>
        {status === 'loading' && <p className="notice" role="status">Finding places to explore…</p>}
        {status === 'error' && <p className="notice" role="status">Live places are unavailable right now. Here are a few ideas to get you started.</p>}
        {status === 'ready' && places.length === 0 && <p className="notice" role="status">No places have been added yet. Try again later.</p>}
        {visiblePlaces.length === 0 && status !== 'loading' && <p className="notice" role="status">No places match that search. Try another name or location.</p>}
        <div className="place-grid">{visiblePlaces.slice(0, 6).map((place, index) => <article className="place-card" key={place._id || place.name}>
          <a className="card-image" href={place._id ? `/place.html?id=${encodeURIComponent(place._id)}` : '/discover'}><img src={place.image ? (place.image.startsWith('http') ? place.image : `/${place.image.replace(/^\//, '')}`) : fallback[index % fallback.length].image} alt="" loading="lazy"/><span className="card-arrow" aria-hidden="true">↗</span></a>
          <div className="card-meta"><span>{place.category || 'A NORTHERN IRELAND FIND'}</span>{place.rating ? <span>★ {place.rating}</span> : null}</div>
          <h3><a href={place._id ? `/place.html?id=${encodeURIComponent(place._id)}` : '/discover'}>{place.name}</a></h3><p>{place.location}</p>
        </article>)}</div>
      </section>
      <section className="closing"><span className="eyebrow">TAKE THE SCENIC ROUTE</span><h2>There’s more just<br/>around the corner.</h2><a className="button button-dark" href="/map.html">Explore the map <span aria-hidden="true">↗</span></a></section>
    </main>}
    <footer><a className="brand" href="/"><img src="/img/ExploreNI_logo.png" alt="ExploreNI"/></a><span>Find your own Northern Ireland.</span><span>© ExploreNI</span></footer>
  </div>;
}

function PlaceCards({ places }) {
  if (!places.length) return <p className="notice">No places found yet.</p>;
  return <div className="place-grid">{places.map((place) => <article className="place-card" key={place._id}>
    <a className="card-image" href={`/place.html?id=${encodeURIComponent(place._id)}`}><img src={place.image ? (place.image.startsWith('http') ? place.image : `/${place.image.replace(/^\//, '')}`) : fallback[0].image} alt="" loading="lazy"/><span className="card-arrow" aria-hidden="true">↗</span></a>
    <div className="card-meta"><span>{place.category || 'ExploreNI'}</span>{place.rating ? <span>★ {place.rating}</span> : null}</div>
    <h3><a href={`/place.html?id=${encodeURIComponent(place._id)}`}>{place.name}</a></h3><p>{place.location}</p>
  </article>)}</div>;
}

function DiscoveryPage({ places, status }) {
  const params = new URLSearchParams(location.search);
  const [query, setQuery] = useState(params.get('search') || '');
  const category = params.get('category') || '';
  const filtered = places.filter((place) => `${place.name} ${place.location} ${place.category || ''}`.toLowerCase().includes(query.trim().toLowerCase()) && (!category || `${place.category || ''} ${place.name}`.toLowerCase().includes(category.toLowerCase())));
  return <main className="route-page"><div className="route-heading"><span className="eyebrow dark">DISCOVER NORTHERN IRELAND</span><h1>Find a place to begin.</h1><p>Explore coastlines, trails, culture and local favourites.</p></div>
    <label className="search-box"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by place, location or category" aria-label="Search places" /></label>
    {status === 'loading' ? <p className="notice" role="status">Loading places…</p> : status === 'error' ? <p className="notice" role="status">Places could not be loaded. Check the backend connection and try again.</p> : <PlaceCards places={filtered} />}
  </main>;
}

function SavedPage() {
  const [places, setPlaces] = useState([]);
  const [state, setState] = useState('loading');
  useEffect(() => {
    fetch('/api/me', { credentials: 'same-origin' }).then(async (response) => {
      if (response.status === 401) { setState('signed-out'); return null; }
      if (!response.ok) throw new Error('Could not check session');
      const savedResponse = await fetch('/api/saved', { credentials: 'same-origin' });
      if (!savedResponse.ok) throw new Error('Could not load saved places');
      return savedResponse.json();
    }).then((items) => { if (items) { setPlaces(Array.isArray(items) ? items.filter(Boolean) : []); setState('ready'); } }).catch(() => setState('error'));
  }, []);
  return <main className="route-page"><div className="route-heading"><span className="eyebrow dark">YOUR COLLECTION</span><h1>Saved for later.</h1><p>Keep your favourite places close for the next day out.</p></div>
    {state === 'loading' ? <p className="notice">Loading your saved places…</p> : state === 'error' ? <p className="notice">We couldn’t load saved places. Please try again.</p> : state === 'signed-out' ? <div className="empty-state"><h2>Sign in to see your saved places.</h2><a className="button button-dark" href="/account">Sign in →</a></div> : places.length ? <PlaceCards places={places} /> : <div className="empty-state"><h2>Your list is ready when you are.</h2><p>Save places you’d like to visit and they’ll appear here.</p><a className="button button-dark" href="/discover">Explore places →</a></div>}
  </main>;
}

function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [state, setState] = useState('loading');
  useEffect(() => { fetch('/api/me', { credentials: 'same-origin' }).then(async (response) => {
    if (response.status === 401) { setState('signed-out'); return null; }
    if (!response.ok) throw new Error('Profile unavailable'); return response.json();
  }).then((data) => { if (data) { setProfile(data); setState('ready'); } }).catch(() => setState('error')); }, []);
  if (state === 'loading') return <main className="route-page"><p className="notice">Loading your profile…</p></main>;
  if (state === 'signed-out') return <main className="route-page"><div className="empty-state"><h1>Welcome back.</h1><p>Sign in to view your profile, reviews and achievements.</p><a className="button button-dark" href="/account">Sign in →</a></div></main>;
  if (state === 'error') return <main className="route-page"><p className="notice">Your profile could not be loaded. Please try again.</p></main>;
  return <main className="route-page"><div className="route-heading"><span className="eyebrow dark">YOUR EXPLORENI</span><h1>Hello, {profile.fullname || profile.username}.</h1><p>{profile.location || 'Your next adventure starts here.'}</p></div><div className="profile-stats">{Object.entries(profile.stats || {}).map(([label, value]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div><a className="button button-dark" href="/profilepage.html">Open full profile & social features →</a><a className="signout-link" href="/logout?next=/">Sign out</a></main>;
}

function AccountPage() {
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault(); setError('');
    const form = event.currentTarget;
    try {
      const response = await fetch(`${mode === 'login' ? '/login' : '/signup'}?next=/`, { method: 'POST', body: new URLSearchParams(new FormData(form)), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, credentials: 'same-origin' });
      if (response.redirected) { window.location.assign('/'); return; }
      setError((await response.text()) || 'Could not complete that request.');
    } catch { setError('Could not reach ExploreNI. Check that the backend is running.'); }
  }
  return <main className="account-page"><section className="account-card"><span className="eyebrow dark">EXPLORENI ACCOUNT</span><h1>{mode === 'login' ? 'Welcome back.' : 'Start exploring.'}</h1><p>{mode === 'login' ? 'Sign in to save places and plan your next adventure.' : 'Create an account to save places and connect with friends.'}</p>
    <form onSubmit={submit} className="account-form"><label>Username<input name="username" minLength="3" autoComplete="username" required /></label>{mode === 'signup' && <><label>Email<input name="email" type="email" autoComplete="email" required /></label><label>Age<input name="age" type="number" min="16" required /></label><label>Location<input name="location" autoComplete="address-level2" /></label></>}<label>Password<input name="password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={mode === 'signup' ? 8 : undefined} required /></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-dark account-submit" type="submit">{mode === 'login' ? 'Sign in' : 'Create account'} →</button></form>
    <p className="account-switch">{mode === 'login' ? 'New to ExploreNI?' : 'Already have an account?'} <button type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button></p>
  </section></main>;
}

export default App;
