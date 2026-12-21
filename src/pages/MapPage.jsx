import React, { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';

export default function MapPage({ places = [], status = 'loading', savedIds = [], onToggleSaved }) {
  const mapElement = useRef(null);
  const map = useRef(null);
  const markerRefs = useRef([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [styleUrl, setStyleUrl] = useState('https://tiles.openfreemap.org/styles/positron');
  const [mapError, setMapError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    fetch('/api/map-config').then((response) => response.ok ? response.json() : Promise.reject(new Error('Map settings unavailable')))
      .then((config) => setStyleUrl(config.styleUrl || 'https://tiles.openfreemap.org/styles/positron'))
      .catch(() => setMapError('Using the public MapLibre demo style.'));
  }, []);

  useEffect(() => {
    if (!mapElement.current || map.current) return;
    try {
      map.current = new maplibregl.Map({ container: mapElement.current, style: styleUrl, center: [-6.5, 54.6], zoom: 7, attributionControl: true });
      map.current.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
      map.current.addControl(new maplibregl.FullscreenControl(), 'top-right');
      map.current.on('error', () => setMapError('Map tiles could not be loaded. Check your connection or map style URL.'));
    } catch {
      setMapError('Your browser could not start the interactive map.');
    }
    return () => { map.current?.remove(); map.current = null; };
  }, [styleUrl]);

  const visiblePlaces = useMemo(() => {
    const term = query.trim().toLowerCase();
    return places.filter((place) => `${place.name} ${place.location} ${place.category || ''}`.toLowerCase().includes(term));
  }, [places, query]);

  useEffect(() => {
    if (!map.current || status !== 'ready') return;
    markerRefs.current.forEach((marker) => marker.remove());
    markerRefs.current = [];
    places.filter((place) => Array.isArray(place.geo?.coordinates) && place.geo.coordinates.length === 2).forEach((place) => {
      const element = document.createElement('button');
      element.type = 'button'; element.className = 'exploreni-map-marker'; element.setAttribute('aria-label', `View ${place.name}`);
      element.dataset.search = `${place.name} ${place.location} ${place.category || ''}`.toLowerCase();
      const marker = new maplibregl.Marker({ element }).setLngLat(place.geo.coordinates).addTo(map.current);
      element.addEventListener('click', () => { setSelected(place); map.current?.flyTo({ center: place.geo.coordinates, zoom: 13, essential: true }); });
      markerRefs.current.push(marker);
    });
    if (markerRefs.current.length) map.current.fitBounds([[-8.25, 54.0], [-5.35, 55.35]], { padding: 38, duration: 0 });
  }, [places, status]);

  useEffect(() => {
    const term = query.trim().toLowerCase();
    markerRefs.current.forEach((marker) => { marker.getElement().hidden = Boolean(term) && !marker.getElement().dataset.search.includes(term); });
  }, [query, places]);

  useEffect(() => {
    const resize = () => map.current?.resize();
    window.addEventListener('resize', resize);
    const observer = mapElement.current && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (observer && mapElement.current) observer.observe(mapElement.current);
    return () => { window.removeEventListener('resize', resize); observer?.disconnect(); };
  }, []);

  function selectPlace(place) {
    setSelected(place);
    if (place.geo?.coordinates) map.current?.flyTo({ center: place.geo.coordinates, zoom: 13, essential: true });
  }

  async function saveSelected() {
    try {
      const result = await onToggleSaved?.(String(selected._id));
      setSaveMessage(result?.saved ? 'Saved to your places.' : 'Removed from saved places.');
    } catch (error) {
      setSaveMessage(error.status === 401 ? 'Sign in to save places.' : 'Could not update saved place.');
    }
  }

  return <main className="map-page"><div className="map-page-heading"><div><span className="eyebrow dark">FIND YOUR WAY OUT THERE</span><h1>Explore the map.</h1><p>Search Northern Ireland and choose a place to see where your next day out could take you.</p></div><label className="map-search"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search a place or location" aria-label="Search map places" /></label></div>
    <div className="map-explorer"><section className="map-list" aria-label="Map places"><div className="map-list-heading"><strong>{visiblePlaces.length}</strong><span>places to explore</span></div>{status === 'loading' ? <p className="notice">Loading places…</p> : status === 'error' ? <p className="notice">Places could not be loaded from the backend.</p> : visiblePlaces.map((place) => <button className={selected?._id === place._id ? 'map-list-item selected' : 'map-list-item'} key={place._id} onClick={() => selectPlace(place)} type="button"><span>{place.category || 'EXPLORENI'}</span><strong>{place.name}</strong><small>{place.location}</small></button>)}</section>
      <div className="map-canvas-wrap"><div ref={mapElement} className="map-canvas" role="application" aria-label="Interactive map of Northern Ireland" />{mapError && <p className="map-status" role="status">{mapError}</p>}{selected && <aside className="map-preview"><button type="button" className="map-preview-close" onClick={() => { setSelected(null); setSaveMessage(''); }} aria-label="Close place preview">×</button><img src={selected.image ? (selected.image.startsWith('http') ? selected.image : `/${selected.image.replace(/^\//, '')}`) : '/img/giants_causeway.jpg'} alt=""/><div><span className="eyebrow dark">{selected.category || 'NORTHERN IRELAND'}</span><h2>{selected.name}</h2><p>{selected.location}</p><div className="map-preview-actions"><a className="button button-dark" href={`/place/${encodeURIComponent(selected._id)}`}>View place →</a><button type="button" onClick={saveSelected}>{savedIds.includes(String(selected._id)) ? '♥ Saved' : '♡ Save place'}</button></div>{saveMessage && <p className="map-save-message" role="status">{saveMessage}</p>}</div></aside>}</div></div>
    <p className="map-attribution">MapLibre GL JS · Map tiles and style supplied by the configured style provider.</p>
  </main>;
}
