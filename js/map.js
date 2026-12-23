/* =====================================================================
   MAP
   Creates the MapLibre map, the clustered parking source, the
   destination pin and the simulated "you are here" dot.
   ===================================================================== */

import * as maplibregl from 'https://unpkg.com/maplibre-gl@6.23.1/dist/maplibre-gl.mjs';
import { STYLE_URL, PALETTES, themeStyleJson, themeLiveMap } from './map-theme.js';
import { isDesktop, prefersReducedMotion } from './ui.js';

export { maplibregl };

/* Pills appear (and clusters break apart) from this zoom level up. */
export const CLUSTER_MAX_ZOOM = 15;

export async function createMap(container, { center, zoom, theme }) {
  const style = await fetch(STYLE_URL).then((r) => r.json());
  themeStyleJson(style, PALETTES[theme]);

  const map = new maplibregl.Map({
    container,
    style,
    center,
    zoom,
    minZoom: 11,
    maxZoom: 19,
    dragRotate: false,
    pitchWithRotate: false,
    touchPitch: false,
    attributionControl: { compact: true },
    fadeDuration: 200,
  });
  map.touchZoomRotate.disableRotation();

  await new Promise((resolve) => map.once('load', resolve));
  addParkingLayers(map, PALETTES[theme]);
  // Re-centre so the destination sits in the visible area (not under the panel)
  map.jumpTo({ center, zoom, padding: mapPadding() });
  return map;
}

/* ---------- Clustered parking source (zoomed-out view) ---------- */
function addParkingLayers(map, p) {
  map.addSource('lots', {
    type: 'geojson',
    data: { type: 'FeatureCollection', features: [] },
    cluster: true,
    clusterMaxZoom: CLUSTER_MAX_ZOOM,
    clusterRadius: 40,
  });

  map.addLayer({
    id: 'lot-clusters',
    type: 'circle',
    source: 'lots',
    filter: ['has', 'point_count'],
    paint: {
      'circle-color': p.cluster,
      'circle-radius': ['step', ['get', 'point_count'], 15, 4, 18, 8, 22],
      'circle-stroke-width': 3,
      'circle-stroke-color': p.clusterStroke,
      'circle-radius-transition': { duration: 300 },
    },
  });

  map.addLayer({
    id: 'lot-cluster-count',
    type: 'symbol',
    source: 'lots',
    filter: ['has', 'point_count'],
    layout: {
      'text-field': ['concat', 'P ', ['get', 'point_count_abbreviated']],
      'text-font': ['Noto Sans Bold'],
      'text-size': 12,
      'text-allow-overlap': true,
    },
    paint: { 'text-color': p.clusterText },
  });

  // Tap a cluster → zoom in until it splits apart
  map.on('click', 'lot-clusters', async (e) => {
    const feature = e.features[0];
    const zoom = await map.getSource('lots').getClusterExpansionZoom(feature.properties.cluster_id);
    map.easeTo({ center: feature.geometry.coordinates, zoom: Math.max(zoom, CLUSTER_MAX_ZOOM + 0.5), padding: mapPadding(), duration: 500 });
  });
  map.on('mouseenter', 'lot-clusters', () => { map.getCanvas().style.cursor = 'pointer'; });
  map.on('mouseleave', 'lot-clusters', () => { map.getCanvas().style.cursor = ''; });
}

/** Push the filtered lots into the clustered source. */
export function setParkingData(map, items) {
  map.getSource('lots').setData({
    type: 'FeatureCollection',
    features: items.map((it) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: it.lot.coords },
      properties: { id: it.id },
    })),
  });
}

/** IDs of lots currently drawn as single points (not inside a cluster). */
export function unclusteredIds(map) {
  if (!map.getSource('lots') || !map.isSourceLoaded('lots')) return null;
  const ids = new Set();
  map.querySourceFeatures('lots').forEach((f) => {
    if (!f.properties.cluster) ids.add(f.properties.id);
  });
  return ids;
}

/* ---------- Theme switching ---------- */
export function setMapTheme(map, theme) {
  const p = PALETTES[theme];
  themeLiveMap(map, p);
  map.setPaintProperty('lot-clusters', 'circle-color', p.cluster);
  map.setPaintProperty('lot-clusters', 'circle-stroke-color', p.clusterStroke);
  map.setPaintProperty('lot-cluster-count', 'text-color', p.clusterText);
}

/* ---------- Camera ---------- */
/** Keep the important part of the map clear of the panel / sheet / search bar. */
export function mapPadding() {
  if (isDesktop()) return { left: 408 + 24, top: 88, right: 72, bottom: 24 };
  const panel = document.getElementById('panel');
  const visible = panel ? panel.getBoundingClientRect().top : window.innerHeight * 0.5;
  return { left: 24, right: 72, top: 130, bottom: Math.max(24, window.innerHeight - visible + 16) };
}

export function flyTo(map, coords, zoom) {
  map.flyTo({
    center: coords,
    zoom: zoom ?? map.getZoom(),
    padding: mapPadding(),
    duration: prefersReducedMotion() ? 0 : 1200,
    curve: 1.3,
    essential: true,
  });
}

export function easeTo(map, coords, zoom) {
  map.easeTo({
    center: coords,
    zoom: zoom ?? map.getZoom(),
    padding: mapPadding(),
    duration: prefersReducedMotion() ? 0 : 600,
    easing: (t) => 1 - Math.pow(1 - t, 3),
  });
}

/* ---------- Destination pin ---------- */
let destMarker;
const PIN_SVG = `
  <svg class="dest-marker__pin" viewBox="0 0 27 40" aria-hidden="true">
    <path d="M13.5 0C6 0 0 5.9 0 13.2 0 23.1 13.5 40 13.5 40S27 23.1 27 13.2C27 5.9 21 0 13.5 0z"/>
    <circle cx="13.5" cy="13.5" r="5" fill="rgba(0,0,0,.35)"/>
  </svg>`;

export function setDestinationMarker(map, dest) {
  destMarker?.remove();
  destMarker = null;
  if (!dest || dest.id === 'me') return;     // "your location" uses the blue dot instead
  const el = document.createElement('div');
  el.className = 'dest-marker';
  el.innerHTML = `${PIN_SVG}<span class="dest-marker__label"></span>`;
  el.querySelector('.dest-marker__label').textContent = dest.name;
  destMarker = new maplibregl.Marker({ element: el, anchor: 'bottom-left', offset: [-13.5, 0] })
    .setLngLat(dest.coords)
    .addTo(map);
}

/* ---------- Simulated "you are here" ---------- */
let meMarker;
export function setMeMarker(map, coords) {
  meMarker?.remove();
  meMarker = null;
  if (!coords) return;
  const el = document.createElement('div');
  el.className = 'me-dot';
  el.setAttribute('aria-label', 'Your location (simulated)');
  meMarker = new maplibregl.Marker({ element: el }).setLngLat(coords).addTo(map);
}
