/* =====================================================================
   APP — wires everything together
   1. Load data  2. Create the map  3. Set up UI pieces
   4. Whenever state changes, redraw what changed.
   ===================================================================== */

import { $, isDesktop, toast } from './ui.js';
import { state, setState, subscribe } from './state.js';
import { loadData, deriveItems } from './data.js';
import { createMap, setParkingData, setMapTheme, flyTo, easeTo, setDestinationMarker, setMeMarker, setRadiusCircle, fitRadius } from './map.js';
import { createPillLayer } from './markers.js';
import { renderList, renderSkeleton, setListHover, setListSelected } from './list.js';
import { renderDetails } from './details.js';
import { initFilters, closeMenu } from './filters.js';
import { initSearch } from './search.js';
import { initSheet } from './sheet.js';
import { initTheme, currentTheme } from './theme.js';

const SELECT_ZOOM = 16.6;
const DEST_ZOOM = 16;        // ≥ CLUSTER_MAX_ZOOM + 1, so every lot shows as a price pill

async function main() {
  /* ---------- 1. Data ---------- */
  const { lots, destinations, simulatedLocation } = await loadData();
  const defaultDest = destinations[0];
  state.destination = defaultDest;

  /* ---------- 2. Map ---------- */
  renderSkeleton();
  const map = await createMap('map', {
    center: defaultDest.coords,
    zoom: DEST_ZOOM,
    theme: currentTheme(),
  });
  setDestinationMarker(map, defaultDest);

  /* ---------- 3. UI pieces ---------- */
  const sheet = initSheet($('#panel'));
  const filters = initFilters();
  const pills = createPillLayer(map, {
    onSelect: (id) => selectLot(id),
    onHover: (id) => setState({ hoveredId: id }),
  });

  const search = initSearch({
    destinations,
    simulatedLocation,
    onChoose: (dest) => chooseDestination(dest),
    onClear: () => chooseDestination(defaultDest, { clearable: false }),
  });

  initTheme({ onChange: (theme) => setMapTheme(map, theme) });

  /* ---------- Actions ---------- */
  let items = [];
  const itemById = (id) => items.find((i) => i.id === id);

  function selectLot(id) {
    const item = itemById(id);
    if (!item) return;
    closeMenu();
    setState({ selectedId: id, view: 'details' });
    if (!isDesktop()) sheet.setSnap('half');
    // Let the sheet settle before framing the lot above it
    setTimeout(() => easeTo(map, item.lot.coords, Math.max(map.getZoom(), SELECT_ZOOM)), isDesktop() ? 0 : 120);
  }

  function backToList() {
    setState({ view: 'list' });
    requestAnimationFrame(() => setListSelected(state.selectedId, { scroll: true }));
  }

  function closeDetails() {
    setState({ view: 'list', selectedId: null });
  }

  let loadingTimer;
  function chooseDestination(dest, { clearable = true } = {}) {
    search.show(dest.id === defaultDest.id && !clearable ? null : dest, { clearable });
    setMeMarker(map, dest.id === 'me' ? dest.coords : null);
    $('#btn-locate').classList.toggle('is-active', dest.id === 'me');
    setDestinationMarker(map, dest);
    flyTo(map, dest.coords, DEST_ZOOM);
    if (!isDesktop()) sheet.setSnap('half');

    // Brief skeleton so the change of results is noticeable (sample data loads instantly)
    clearTimeout(loadingTimer);
    renderSkeleton();
    loadingTimer = setTimeout(() => setState({ destination: dest, selectedId: null, view: 'list' }), 450);
  }

  /* ---------- 4. Redraw on state change ---------- */
  let lastKey = '';
  function render(s, prev = {}) {
    const key = JSON.stringify([s.destination.id, s.vehicle, s.filters, s.sort, s.radius]);
    const dataChanged = key !== lastKey;

    if (dataChanged) {
      lastKey = key;
      const derived = deriveItems(lots, s);
      items = derived.all;                 // map: every matching lot in Delhi
      setParkingData(map, items);
      setRadiusCircle(map, s.destination.coords, s.radius);
      pills.update(items, s.vehicle);
      // Changing the radius frames the whole circle so the change is visible
      if (prev.radius && s.radius !== prev.radius) fitRadius(map, s.destination.coords, s.radius);
      renderList(derived.inRange, s, {     // list: only lots within the radius
        onSelect: selectLot,
        onHover: (id) => setState({ hoveredId: id }),
      });
      filters.sync();
      // A filter may remove the selected lot
      if (s.selectedId && !itemById(s.selectedId)) {
        setState({ selectedId: null, view: 'list' });
        return;
      }
    }

    if (dataChanged || s.selectedId !== prev.selectedId || s.view !== prev.view || s.vehicle !== prev.vehicle) {
      renderDetails(s.view === 'details' ? itemById(s.selectedId) : null, s, { onBack: backToList, onClose: closeDetails });
      $('#view-list').classList.toggle('is-active', s.view === 'list');
      $('#view-details').classList.toggle('is-active', s.view === 'details');
      if (s.view === 'details' && prev.view !== 'details') $('#view-details').scrollTop = 0;
    }

    pills.setSelected(s.selectedId);
    setListSelected(s.selectedId);
    pills.setHover(s.hoveredId);
    setListHover(s.hoveredId);
  }

  subscribe(render);
  render(state);

  /* ---------- Map + global interactions ---------- */
  map.on('click', (e) => {
    if (e.originalEvent.target.closest?.('.pill-anchor')) return;
    if (map.queryRenderedFeatures(e.point, { layers: ['lot-clusters'] }).length) return;
    if (state.selectedId) closeDetails();
  });

  $('#btn-zoom-in').addEventListener('click', () => map.zoomIn({ duration: 250 }));
  $('#btn-zoom-out').addEventListener('click', () => map.zoomOut({ duration: 250 }));

  $('#btn-locate').addEventListener('click', () => {
    if (state.destination.id === 'me') { flyTo(map, search.me.coords, DEST_ZOOM); return; }
    chooseDestination(search.me);
    toast('Using a simulated location near Rajiv Chowk');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.target.closest('input, #menu')) return;
    if (state.view === 'details') backToList();
  });
}

main().catch((err) => {
  console.error(err);
  toast('Something went wrong loading the prototype. Is it running from a local server?');
});
