/* =====================================================================
   STATE — the single source of truth
   Every interaction calls setState(). Everything that listens
   (map, markers, list, details) redraws from the same state,
   so the map and the list can never disagree.
   ===================================================================== */

import { DEFAULT_FILTERS, DEFAULT_RADIUS } from './data.js';

export const state = {
  destination: null,      // { id, name, subtitle, coords:[lng,lat] }
  vehicle: 'car',         // 'car' | 'two_wheeler'
  radius: DEFAULT_RADIUS, // metres around the destination shown in the list

  filters: { ...DEFAULT_FILTERS, facilities: [] },
  sort: 'distance',       // key of SORTS in data.js
  selectedId: null,       // parking lot shown in details
  hoveredId: null,        // lot under the pointer (map or list)
  view: 'list',           // 'list' | 'details'
};

const listeners = new Set();

export function setState(patch) {
  const prev = { ...state };
  Object.assign(state, patch);
  listeners.forEach((fn) => fn(state, prev));
}

export function setFilters(patch) {
  setState({ filters: { ...state.filters, ...patch } });
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
