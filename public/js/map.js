import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

const map = new maplibregl.Map({
  container: 'map',
  style: 'https://demotiles.maplibre.org/style.json',
  center: [-6.9, 54.7],
  zoom: 8
});

map.addControl(new maplibregl.NavigationControl());

map.on('load', async () => {
  try {
    const response = await fetch('/api/places');
    const places = await response.json();

    places.forEach(place => {
      const [lng, lat] = place.geo.coordinates;

      new maplibregl.Marker()
        .setLngLat([lng, lat])
        .setPopup(
          new maplibregl.Popup().setHTML(`
            <h3>${place.name}</h3>
            <p>${place.description || ''}</p>
          `)
        )
        .addTo(map);
    });

  } catch (error) {
    console.error('Error loading places:', error);
  }
});