/* =====================================================================
   MAP THEME
   Re-colours the free OpenFreeMap "Liberty" base map so it reads like
   Google Maps. Edit the two palettes below to restyle the map — no
   other file needs to change.
   ===================================================================== */

export const STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';

export const PALETTES = {
  light: {
    land: '#f1f3f4',
    landuse: '#eaedf0',
    park: '#cdeccf',
    water: '#aadaff',
    building: '#e4e6e9',
    buildingOutline: '#d8dadd',
    roadMinor: '#ffffff',
    roadMinorCasing: '#dfe2e6',
    roadMajor: '#ffffff',
    roadMajorCasing: '#d2d7dd',
    highway: '#fde293',
    highwayCasing: '#efc350',
    rail: '#c6cacf',
    path: '#e2e5e8',
    boundary: '#b5babf',
    label: '#5f6368',
    labelHalo: '#ffffff',
    roadLabel: '#70757a',
    poiLabel: '#70757a',
    transitLabel: '#1967d2',
    waterLabel: '#4f86c6',
    cluster: '#1a73e8',
    clusterText: '#ffffff',
    radiusFillOpacity: 0.07,
    clusterStroke: '#ffffff',
  },
  dark: {
    land: '#1f2023',
    landuse: '#232528',
    park: '#1d3324',
    water: '#122436',
    building: '#2a2c30',
    buildingOutline: '#33363a',
    roadMinor: '#3a3d41',
    roadMinorCasing: '#2a2c2f',
    roadMajor: '#4a4e53',
    roadMajorCasing: '#2a2c2f',
    highway: '#6e5d2f',
    highwayCasing: '#4b4024',
    rail: '#45484c',
    path: '#33363a',
    boundary: '#5f6368',
    label: '#bdc1c6',
    labelHalo: '#1f2023',
    roadLabel: '#9aa0a6',
    poiLabel: '#9aa0a6',
    transitLabel: '#8ab4f8',
    waterLabel: '#6f9ac9',
    cluster: '#8ab4f8',
    clusterText: '#202124',
    radiusFillOpacity: 0.12,
    clusterStroke: '#202124',
  },
};

/* Layers we switch off: US road shields, decorative patterns, minor POIs. */
const HIDDEN = new Set([
  'natural_earth', 'road_area_pattern', 'park_outline', 'building-3d',
  'poi_r20', 'poi_r7',
  'highway-shield-non-us', 'highway-shield-us-interstate', 'road_shield_us',
]);

/** Which colour should a transportation line use? */
function roadColour(id, p) {
  const casing = id.includes('casing');
  if (id.includes('rail')) return p.rail;
  if (id.includes('path_pedestrian')) return casing ? p.roadMinorCasing : p.path;
  if (id.includes('motorway')) return casing ? p.highwayCasing : p.highway;
  if (id.includes('trunk_primary') || id.includes('secondary_tertiary')) return casing ? p.roadMajorCasing : p.roadMajor;
  return casing ? p.roadMinorCasing : p.roadMinor;
}

/**
 * For one style layer, work out the changes the palette needs.
 * Returns { visibility?, paint: {}, layout: {}, filter?, minzoom?, maxzoom? }
 */
export function layerOverrides(layer, p) {
  const { id, type } = layer;
  const sl = layer['source-layer'];
  const o = { paint: {}, layout: {} };

  if (HIDDEN.has(id)) { o.visibility = 'none'; return o; }

  if (type === 'background') o.paint['background-color'] = p.land;

  if (type === 'fill') {
    if (sl === 'water') o.paint['fill-color'] = p.water;
    else if (sl === 'park' || /wood|grass|pitch|cemetery|wetland/.test(id)) o.paint['fill-color'] = p.park;
    else if (sl === 'building') {
      o.paint['fill-color'] = p.building;
      o.paint['fill-outline-color'] = p.buildingOutline;
      o.maxzoom = 24;                     // keep flat buildings at every zoom (3D layer is hidden)
    } else if (id === 'landuse_residential') o.paint['fill-color'] = p.land;
    else o.paint['fill-color'] = p.landuse;
  }

  if (type === 'line') {
    if (sl === 'waterway') o.paint['line-color'] = p.water;
    else if (sl === 'transportation') o.paint['line-color'] = roadColour(id, p);
    else if (sl === 'boundary') o.paint['line-color'] = p.boundary;
    else if (sl === 'aeroway') o.paint['line-color'] = p.roadMinor;
  }

  if (type === 'symbol') {
    let colour = p.label;
    if (sl === 'transportation_name') colour = p.roadLabel;
    else if (sl === 'water_name' || sl === 'waterway') colour = p.waterLabel;
    else if (id === 'poi_transit') colour = p.transitLabel;
    else if (sl === 'poi') colour = p.poiLabel;
    o.paint['text-color'] = colour;
    o.paint['text-halo-color'] = p.labelHalo;
    o.paint['text-halo-width'] = 1.4;
    o.paint['text-halo-blur'] = 0;

    // Upright (not italic) labels, closer to Google's look
    const font = layer.layout && layer.layout['text-font'];
    if (Array.isArray(font) && font[0] === 'Noto Sans Italic') o.layout['text-font'] = ['Noto Sans Regular'];

    // OpenStreetMap's own parking icons would compete with our price pills
    if (id === 'poi_r1' && layer.filter && !JSON.stringify(layer.filter).includes('"parking"')) {
      o.filter = ['all', layer.filter, ['!=', ['get', 'class'], 'parking']];
    }
  }
  return o;
}

/** Apply the palette to a style JSON before the map is created (no colour flash). */
export function themeStyleJson(style, palette) {
  style.layers.forEach((layer) => {
    const o = layerOverrides(layer, palette);
    layer.layout = { ...(layer.layout || {}), ...o.layout };
    layer.paint = { ...(layer.paint || {}), ...o.paint };
    if (o.visibility) layer.layout.visibility = o.visibility;
    if (o.filter) layer.filter = o.filter;
    if (o.maxzoom) layer.maxzoom = o.maxzoom;
  });
  return style;
}

/** Re-colour a live map (used when switching light/dark). MapLibre cross-fades the colours. */
export function themeLiveMap(map, palette) {
  map.getStyle().layers.forEach((layer) => {
    if (layer.source === 'lots') return;   // our own layers are handled in map.js
    const o = layerOverrides(layer, palette);
    for (const [k, v] of Object.entries(o.paint)) map.setPaintProperty(layer.id, k, v);
  });
}
