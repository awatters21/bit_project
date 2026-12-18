import React, { useEffect, useMemo, useState } from 'react';

const nav = [['Discover', '#discover'], ['Map', '/map.html'], ['My saved places', '/savedpage.html']];
const fallback = [
  { name: 'Giant’s Causeway', location: 'County Antrim', category: 'nature', image: '/img/giants_causeway.jpg', description: 'Walk among the remarkable hexagonal stones along the Causeway Coast.' },
  { name: 'Mourne Mountains', location: 'County Down', category: 'adventure', image: '/img/mourne_mountains.jpg', description: 'Find mountain trails, quiet valleys and wide coastal views.' },
  { name: 'Titanic Quarter', location: 'Belfast', category: 'culture', image: '/img/titanic_quarter.jpg', description: 'Explore Belfast’s maritime history beside the River Lagan.' },
];

function App() {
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
      <nav className={menuOpen ? 'main-nav open' : 'main-nav'} aria-label="Main navigation">{nav.map(([label, href]) => <a key={label} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}<a className="nav-account" href="/landingpage.html">Sign in</a></nav>
    </header>
    <main>
      <section className="hero">
        <div className="hero-image" aria-hidden="true" />
        <div className="hero-content"><span className="eyebrow">YOUR ISLAND. YOUR ADVENTURE.</span><h1>Find your next<br/><em>great escape.</em></h1><p>Hidden trails, coastal wonders and local favourites — all across Northern Ireland.</p><a className="button button-light" href="#discover">Explore places <span aria-hidden="true">↗</span></a></div>
        <div className="hero-note"><span>54° 36′ N</span><span>Made for curious days</span></div>
      </section>
      <section className="discovery" id="discover">
        <div className="section-heading"><div><span className="eyebrow dark">GO A LITTLE FURTHER</span><h2>Places worth the journey</h2></div><a href="/results.html">View all places <span aria-hidden="true">→</span></a></div>
        <label className="search-box"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try ‘coast’, ‘Belfast’ or ‘walks’" aria-label="Search places by name, location or category"/><kbd>SEARCH</kbd></label>
        {status === 'loading' && <p className="notice" role="status">Finding places to explore…</p>}
        {status === 'error' && <p className="notice" role="status">Live places are unavailable right now. Here are a few ideas to get you started.</p>}
        {status === 'ready' && places.length === 0 && <p className="notice" role="status">No places have been added yet. Try again later.</p>}
        {visiblePlaces.length === 0 && status !== 'loading' && <p className="notice" role="status">No places match that search. Try another name or location.</p>}
        <div className="place-grid">{visiblePlaces.slice(0, 6).map((place, index) => <article className="place-card" key={place._id || place.name}>
          <a className="card-image" href={place._id ? `/place.html?id=${encodeURIComponent(place._id)}` : '/results.html'}><img src={place.image ? (place.image.startsWith('http') ? place.image : `/${place.image.replace(/^\//, '')}`) : fallback[index % fallback.length].image} alt="" loading="lazy"/><span className="card-arrow" aria-hidden="true">↗</span></a>
          <div className="card-meta"><span>{place.category || 'A NORTHERN IRELAND FIND'}</span>{place.rating ? <span>★ {place.rating}</span> : null}</div>
          <h3><a href={place._id ? `/place.html?id=${encodeURIComponent(place._id)}` : '/results.html'}>{place.name}</a></h3><p>{place.location}</p>
        </article>)}</div>
      </section>
      <section className="closing"><span className="eyebrow">TAKE THE SCENIC ROUTE</span><h2>There’s more just<br/>around the corner.</h2><a className="button button-dark" href="/map.html">Explore the map <span aria-hidden="true">↗</span></a></section>
    </main>
    <footer><a className="brand" href="/"><img src="/img/ExploreNI_logo.png" alt="ExploreNI"/></a><span>Find your own Northern Ireland.</span><span>© ExploreNI</span></footer>
  </div>;
}

export default App;
