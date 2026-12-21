import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { completeActivity, getActivityHistory, getRandomActivity, getRerollStatus, getSavedIds, getSavedPlaces, toggleSavedPlace } from './services/api.js';
const MapPage = lazy(() => import('./pages/MapPage.jsx'));
const PlacePage = lazy(() => import('./pages/PlacePage.jsx'));

const nav = [['Discover', '/discover'], ['Map', '/map'], ['Saved', '/saved'], ['Profile', '/profile']];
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
  const [savedIds, setSavedIds] = useState([]);
  const [signedInUser, setSignedInUser] = useState(undefined);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/places', { signal: controller.signal, credentials: 'same-origin' })
      .then((response) => { if (!response.ok) throw new Error('Could not load places'); return response.json(); })
      .then((items) => { setPlaces(Array.isArray(items) ? items : []); setStatus('ready'); })
      .catch((error) => { if (error.name !== 'AbortError') setStatus('error'); });
    return () => controller.abort();
  }, []);
  useEffect(() => { getSavedIds().then(setSavedIds).catch(() => setSavedIds([])); }, []);
  useEffect(() => {
    fetch('/api/me', { credentials: 'same-origin', cache: 'no-store' })
      .then((response) => response.ok ? response.json() : null)
      .then(setSignedInUser)
      .catch(() => setSignedInUser(null));
  }, []);

  async function toggleSaved(id) {
    const result = await toggleSavedPlace(id);
    setSavedIds((current) => result.saved ? [...new Set([...current, id])] : current.filter((savedId) => savedId !== id));
    return result;
  }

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
      <nav className={menuOpen ? 'main-nav open' : 'main-nav'} aria-label="Main navigation">{nav.map(([label, href]) => <a key={label} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}{signedInUser === undefined ? null : signedInUser ? <a className="nav-account" href="/logout?next=/">Sign out</a> : <a className="nav-account" href="/account">Sign in</a>}</nav>
    </header>
    {route === '/discover' ? <DiscoveryPage places={places} status={status} savedIds={savedIds} onToggleSaved={toggleSaved} /> : route === '/saved' ? <SavedPage savedIds={savedIds} onToggleSaved={toggleSaved} /> : route === '/profile' ? <ProfilePage /> : route === '/account' ? <AccountPage /> : route === '/map' ? <Suspense fallback={<main className="route-page"><p className="notice">Loading the interactive map…</p></main>}><MapPage places={places} status={status} savedIds={savedIds} onToggleSaved={toggleSaved} /></Suspense> : route.startsWith('/place/') ? <Suspense fallback={<main className="route-page"><p className="notice">Loading place details…</p></main>}><PlacePage onToggleSaved={toggleSaved} /></Suspense> : <main>
      <section className="hero">
        <div className="hero-image" aria-hidden="true" />
        <div className="hero-content"><span className="eyebrow">YOUR ISLAND. YOUR ADVENTURE.</span><h1>Find your next<br/><em>great escape.</em></h1><p>Hidden trails, coastal wonders and local favourites — all across Northern Ireland.</p><a className="button button-light" href="#discover">Explore places <span aria-hidden="true">↗</span></a></div>
        <div className="hero-note"><span>54° 36′ N</span><span>Made for curious days</span></div>
      </section>
      <AdventureGenerator />
      <section className="discovery" id="discover">
        <div className="section-heading"><div><span className="eyebrow dark">GO A LITTLE FURTHER</span><h2>Places worth the journey</h2></div><a href="/discover">View all places <span aria-hidden="true">→</span></a></div>
        <label className="search-box"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try ‘coast’, ‘Belfast’ or ‘walks’" aria-label="Search places by name, location or category"/><kbd>SEARCH</kbd></label>
        {status === 'loading' && <p className="notice" role="status">Finding places to explore…</p>}
        {status === 'error' && <p className="notice" role="status">Live places are unavailable right now. Here are a few ideas to get you started.</p>}
        {status === 'ready' && places.length === 0 && <p className="notice" role="status">No places have been added yet. Try again later.</p>}
        {visiblePlaces.length === 0 && status !== 'loading' && <p className="notice" role="status">No places match that search. Try another name or location.</p>}
        <div className="place-grid">{visiblePlaces.slice(0, 6).map((place, index) => <article className="place-card" key={place._id || place.name}>
          <a className="card-image" href={place._id ? `/place/${encodeURIComponent(place._id)}` : '/discover'}><img src={place.image ? (place.image.startsWith('http') ? place.image : `/${place.image.replace(/^\//, '')}`) : fallback[index % fallback.length].image} alt="" loading="lazy"/><span className="card-arrow" aria-hidden="true">↗</span></a>
          <div className="card-meta"><span>{place.category || 'A NORTHERN IRELAND FIND'}</span>{place.rating ? <span>★ {place.rating}</span> : null}</div>
          <div className="card-title-row"><div><h3><a href={place._id ? `/place/${encodeURIComponent(place._id)}` : '/discover'}>{place.name}</a></h3><p>{place.location}</p></div><SaveButton placeId={place._id} saved={savedIds.includes(String(place._id))} onToggle={toggleSaved} /></div>
        </article>)}</div>
      </section>
      <section className="closing"><span className="eyebrow">TAKE THE SCENIC ROUTE</span><h2>There’s more just<br/>around the corner.</h2><a className="button button-dark" href="/map">Explore the map <span aria-hidden="true">↗</span></a></section>
    </main>}
    <footer><a className="brand" href="/"><img src="/img/ExploreNI_logo.png" alt="ExploreNI"/></a><span>Find your own Northern Ireland.</span><span>© ExploreNI</span></footer>
  </div>;
}

function PlaceCards({ places, savedIds = [], onToggleSaved }) {
  if (!places.length) return <p className="notice">No places found yet.</p>;
  return <div className="place-grid">{places.map((place) => <article className="place-card" key={place._id}>
    <a className="card-image" href={`/place/${encodeURIComponent(place._id)}`}><img src={place.image ? (place.image.startsWith('http') ? place.image : `/${place.image.replace(/^\//, '')}`) : fallback[0].image} alt="" loading="lazy"/><span className="card-arrow" aria-hidden="true">↗</span></a>
    <div className="card-meta"><span>{place.category || 'ExploreNI'}</span>{place.rating ? <span>★ {place.rating}</span> : null}</div>
    <div className="card-title-row"><div><h3><a href={`/place/${encodeURIComponent(place._id)}`}>{place.name}</a></h3><p>{place.location}</p></div>{onToggleSaved && <SaveButton placeId={place._id} saved={savedIds.includes(String(place._id))} onToggle={onToggleSaved} />}</div>
  </article>)}</div>;
}

function DiscoveryPage({ places, status, savedIds, onToggleSaved }) {
  const params = new URLSearchParams(location.search);
  const [query, setQuery] = useState(params.get('search') || '');
  const category = params.get('category') || '';
  const filtered = places.filter((place) => `${place.name} ${place.location} ${place.category || ''}`.toLowerCase().includes(query.trim().toLowerCase()) && (!category || `${place.category || ''} ${place.name}`.toLowerCase().includes(category.toLowerCase())));
  return <main className="route-page"><div className="route-heading"><span className="eyebrow dark">DISCOVER NORTHERN IRELAND</span><h1>Find a place to begin.</h1><p>Explore coastlines, trails, culture and local favourites.</p></div>
    <label className="search-box"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by place, location or category" aria-label="Search places" /></label>
    {status === 'loading' ? <p className="notice" role="status">Loading places…</p> : status === 'error' ? <p className="notice" role="status">Places could not be loaded. Check the backend connection and try again.</p> : <PlaceCards places={filtered} savedIds={savedIds} onToggleSaved={onToggleSaved} />}
  </main>;
}

function SavedPage({ savedIds, onToggleSaved }) {
  const [places, setPlaces] = useState([]);
  const [state, setState] = useState('loading');
  useEffect(() => {
    fetch('/api/me', { credentials: 'same-origin' }).then(async (response) => {
      if (response.status === 401) { setState('signed-out'); return null; }
      if (!response.ok) throw new Error('Could not check session');
      return getSavedPlaces();
    }).then((items) => { if (items) { setPlaces(Array.isArray(items) ? items.filter(Boolean) : []); setState('ready'); } }).catch(() => setState('error'));
  }, []);
  async function toggleAndRemove(id) { const result = await onToggleSaved(id); if (!result.saved) setPlaces((current) => current.filter((place) => String(place._id) !== id)); return result; }
  return <main className="route-page"><div className="route-heading"><span className="eyebrow dark">YOUR COLLECTION</span><h1>Saved for later.</h1><p>Keep your favourite places close for the next day out.</p></div>
    {state === 'loading' ? <p className="notice">Loading your saved places…</p> : state === 'error' ? <p className="notice">We couldn’t load saved places. Please try again.</p> : state === 'signed-out' ? <div className="empty-state"><h2>Sign in to see your saved places.</h2><a className="button button-dark" href="/account">Sign in →</a></div> : places.length ? <PlaceCards places={places} savedIds={savedIds} onToggleSaved={toggleAndRemove} /> : <div className="empty-state"><h2>Your list is ready when you are.</h2><p>Save places you’d like to visit and they’ll appear here.</p><a className="button button-dark" href="/discover">Explore places →</a></div>}
  </main>;
}

function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [history, setHistory] = useState([]);
  const [state, setState] = useState('loading');
  useEffect(() => { fetch('/api/me', { credentials: 'same-origin' }).then(async (response) => {
    if (response.status === 401) { setState('signed-out'); return null; }
    if (!response.ok) throw new Error('Profile unavailable'); return response.json();
  }).then(async (data) => { if (data) { setProfile(data); const activityHistory = await getActivityHistory(); setHistory(activityHistory.completions || []); setState('ready'); } }).catch(() => setState('error')); }, []);
  if (state === 'loading') return <main className="route-page"><p className="notice">Loading your profile…</p></main>;
  if (state === 'signed-out') return <main className="route-page"><div className="empty-state"><h1>Welcome back.</h1><p>Sign in to view your profile, reviews and achievements.</p><a className="button button-dark" href="/account">Sign in →</a></div></main>;
  if (state === 'error') return <main className="route-page"><p className="notice">Your profile could not be loaded. Please try again.</p></main>;
  return <main className="route-page"><div className="route-heading"><span className="eyebrow dark">YOUR EXPLORENI</span><h1>Hello, {profile.fullname || profile.username}.</h1><p>{profile.location || 'Your next adventure starts here.'}</p></div><div className="profile-stats">{Object.entries(profile.stats || {}).map(([label, value]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div><section className="history-section"><div className="section-heading"><div><span className="eyebrow dark">YOUR JOURNEY</span><h2>Completed activities</h2></div></div>{history.length ? <div className="history-list">{history.map((item) => <article key={item.completionKey}><div><h3>{item.activityName}</h3><p>{item.location} · {new Date(item.completedAt).toLocaleDateString()}</p></div><strong>+{item.pointsAwarded} pts</strong></article>)}</div> : <p className="notice">Your completed adventures will appear here.</p>}</section><div className="profile-actions-links"><a className="button button-dark" href="/profilepage.html">Profile settings and community →</a><a className="signout-link" href="/logout?next=/">Sign out</a></div></main>;
}

function SaveButton({ placeId, saved, onToggle }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  if (!placeId || !onToggle) return null;
  async function handleClick() {
    setBusy(true); setMessage('');
    try { await onToggle(String(placeId)); setMessage(saved ? 'Removed from saved places' : 'Saved to your places'); }
    catch (error) { setMessage(error.status === 401 ? 'Sign in to save places' : 'Could not update saved place'); }
    finally { setBusy(false); }
  }
  return <div className="save-action"><button type="button" className={saved ? 'save-button saved' : 'save-button'} onClick={handleClick} disabled={busy} aria-label={saved ? 'Remove from saved places' : 'Save place'} aria-pressed={saved}>{busy ? '…' : saved ? '♥' : '♡'}</button>{message && <span role="status">{message}</span>}</div>;
}

function AdventureGenerator() {
  const [activity, setActivity] = useState(null);
  const [completionKey, setCompletionKey] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [points, setPoints] = useState(null);
  const [rerolls, setRerolls] = useState({ remaining: 3, resetsAt: null });
  const [countdown, setCountdown] = useState('');
  useEffect(() => {
    let active = true;
    getRerollStatus().then((status) => { if (active) setRerolls(status); }).catch(() => {});
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (!rerolls.resetsAt) return undefined;
    const refresh = () => {
      const seconds = Math.max(0, Math.floor((new Date(rerolls.resetsAt).getTime() - Date.now()) / 1000));
      if (seconds === 0) {
        setCountdown('Refreshing…');
        getRerollStatus().then(setRerolls).catch(() => {});
        return;
      }
      setCountdown(`${String(Math.floor(seconds / 3600)).padStart(2, '0')}:${String(Math.floor((seconds % 3600) / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`);
    };
    refresh();
    const timer = window.setInterval(refresh, 1000);
    return () => window.clearInterval(timer);
  }, [rerolls.resetsAt]);
  async function surpriseMe(isReroll = false) {
    if (isReroll && rerolls.remaining <= 0) return;
    setStatus('loading'); setMessage(''); setPoints(null);
    try { const next = await getRandomActivity(isReroll); setActivity(next); setRerolls({ remaining: next.rerollsRemaining, resetsAt: next.rerollsResetAt }); setCompletionKey(globalThis.crypto?.randomUUID?.() || `completion-${Date.now()}-${Math.random().toString(16).slice(2)}`); setStatus('ready'); }
    catch (error) { if (Number.isInteger(error.rerollsRemaining)) setRerolls({ remaining: error.rerollsRemaining, resetsAt: error.rerollsResetAt }); setStatus(error.status === 429 ? 'ready' : 'error'); setMessage(error.message); }
  }
  async function complete() {
    setStatus('completing'); setMessage('');
    try { const result = await completeActivity(activity._id, completionKey); setPoints(result.points); setStatus('completed'); setMessage(result.duplicate ? 'This adventure was already counted.' : `Adventure complete! You earned ${result.completion.pointsAwarded} points.`); }
    catch (error) { setStatus('ready'); setMessage(error.status === 401 ? 'Please sign in to record a completed activity.' : error.message); }
  }
  async function reroll() {
    await surpriseMe(true);
  }
  return <section className="adventure-section"><div className="adventure-copy"><span className="eyebrow">A LITTLE ADVENTURE, PICKED FOR YOU</span><h2>Discover your next adventure.</h2><p>Not sure where to go? We’ll find an activity from the ExploreNI collection.</p>{!activity && <button type="button" className="button button-light" onClick={() => surpriseMe(false)} disabled={status === 'loading' || status === 'completing'}>{status === 'loading' ? 'Finding an adventure…' : 'Surprise me! ↗'}</button>}<p className="reroll-status" role="status">{rerolls.remaining} of 3 rerolls remaining{countdown ? ` · refreshes in ${countdown}` : ''}</p></div>
    {activity && <article className="adventure-result"><a className="adventure-result-image" href={`/place/${encodeURIComponent(activity._id)}`} aria-label={`View ${activity.name}`}><img src={activity.image ? (activity.image.startsWith('http') ? activity.image : `/${activity.image.replace(/^\//, '')}`) : fallback[0].image} alt=""/></a><div className="adventure-result-copy"><span className="eyebrow dark">{activity.category || 'YOUR NEXT OUTING'}</span><h3><a href={`/place/${encodeURIComponent(activity._id)}`}>{activity.name}</a></h3><p>{activity.description || activity.ext_description || 'Discover this Northern Ireland activity.'}</p><dl><div><dt>Location</dt><dd>{activity.location}</dd></div>{activity.difficulty && <div><dt>Difficulty</dt><dd>{activity.difficulty}</dd></div>}{activity.duration && <div><dt>Duration</dt><dd>{activity.duration}</dd></div>}</dl><a className="adventure-detail-link" href={`/place/${encodeURIComponent(activity._id)}`}>View activity details →</a><div className="adventure-action-row"><button className="button button-dark" type="button" onClick={complete} disabled={status === 'completing' || status === 'completed'}>{status === 'completing' ? 'Recording…' : status === 'completed' ? 'Completed ✓' : 'I completed this activity'}</button><button className="adventure-reroll" type="button" onClick={reroll} disabled={status === 'loading' || status === 'completing' || rerolls.remaining <= 0}>{rerolls.remaining > 0 ? `Pick another · ${rerolls.remaining} left` : 'No rerolls left today'}</button></div>{points !== null && <strong className="points-result">Your total: {points} points</strong>}{message && <p role="status" className={status === 'error' ? 'form-error' : 'adventure-message'}>{message}</p>}</div></article>}
    {!activity && message && <p role="alert" className="adventure-error">{message}</p>}
  </section>;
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
