/* =====================================================================
   PRICE PILL MARKERS
   One HTML marker per parking lot near the view. A pill is visible only when:
     1. the lot passes the current filters, and
     2. the lot is not hidden inside a cluster at this zoom level.
   Lots outside the chosen radius are drawn faded (.is-outside).
   Pills shrink/fade out instead of disappearing abruptly.
   ===================================================================== */

import { maplibregl, unclusteredIds } from './map.js';
import { priceText, STATUS_TEXT, VEHICLES } from './data.js';

export function createPillLayer(map, { onSelect, onHover }) {
  const pills = new Map();       // id → { marker, anchor, pill, visible }  (only lots near the view)
  let itemsById = new Map();     // every lot that passes the filters
  let currentVehicle = 'car';
  let rankById = new Map();      // nearest first, used to stagger the pop-in
  let hoverId = null;
  let selectedId = null;

  function ensurePill(item) {
    if (pills.has(item.id)) return pills.get(item.id);
    const anchor = document.createElement('div');
    anchor.className = 'pill-anchor';
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'pill is-hidden';
    pill.dataset.id = item.id;
    anchor.appendChild(pill);

    pill.addEventListener('click', (e) => { e.stopPropagation(); onSelect(item.id); });
    pill.addEventListener('mouseenter', () => onHover(item.id));
    pill.addEventListener('mouseleave', () => onHover(null));
    pill.addEventListener('animationend', () => pill.classList.remove('is-entering'));

    const marker = new maplibregl.Marker({ element: anchor, anchor: 'bottom' })
      .setLngLat(item.lot.coords)
      .addTo(map);
    const entry = { marker, anchor, pill, visible: false };
    pills.set(item.id, entry);
    return entry;
  }

  function paint(entry, item, vehicle) {
    const { pill } = entry;
    const status = item.status;
    pill.classList.toggle('is-available', status === 'available');
    pill.classList.toggle('is-filling', status === 'filling');
    pill.classList.toggle('is-full', status === 'full');
    pill.classList.toggle('is-unknown', status === 'unknown');
    pill.classList.toggle('is-free', item.isFree);
    pill.classList.toggle('is-outside', !item.inRange);
    const price = item.isFree ? 'Free' : `${priceText(item.price)}<small>/hr</small>`;
    pill.innerHTML =
      `<span class="p-glyph" aria-hidden="true">P</span>` +
      `<span class="pill__price">${price}</span>` +
      `<span class="pill__dot" aria-hidden="true"></span>` +
      `<span class="pill__full">Full</span>`;
    const priceLabel = item.isFree ? 'free' : `${item.price} rupees per hour`;
    pill.setAttribute('aria-label',
      `${item.lot.name}, ${priceLabel} for ${VEHICLES[vehicle].label.toLowerCase()}, ${STATUS_TEXT[status](item.info.available)}`);
  }

  function show(entry, id) {
    if (entry.visible) return;
    entry.visible = true;
    const { pill } = entry;
    pill.classList.remove('is-hidden');
    pill.style.setProperty('--delay', `${Math.min((rankById.get(id) ?? 0) * 28, 420)}ms`);
    pill.classList.remove('is-entering');
    void pill.offsetWidth;            // restart the pop-in animation
    pill.classList.add('is-entering');
    pill.tabIndex = 0;
  }

  function hide(entry) {
    if (!entry.visible) return;
    entry.visible = false;
    entry.pill.classList.remove('is-entering');
    entry.pill.classList.add('is-hidden');
    entry.pill.tabIndex = -1;
  }

  /** Called when the filtered list changes (filters, vehicle, destination, radius). */
  function update(items, vehicle) {
    itemsById = new Map(items.map((i) => [i.id, i]));
    currentVehicle = vehicle;
    rankById = new Map([...items].sort((a, b) => a.walkMeters - b.walkMeters).map((it, i) => [it.id, i]));
    // Repaint pills that already exist; anything filtered out hides right away
    pills.forEach((entry, id) => {
      const item = itemsById.get(id);
      if (item) paint(entry, item, vehicle);
      else hide(entry);
    });
    refresh();
  }

  /**
   * Called after the map moves or the clustered source updates.
   * Pills are only created for lots drawn as single points near the view,
   * so a city-wide dataset stays fast. Pills that leave are removed.
   */
  function refresh() {
    const singles = unclusteredIds(map);
    if (!singles) return;
    singles.forEach((id) => {
      const item = itemsById.get(id);
      if (!item) return;
      const isNew = !pills.has(id);
      const entry = ensurePill(item);
      if (isNew) {
        paint(entry, item, currentVehicle);
        applyHoverSelected(entry, id);
      }
      show(entry, id);
    });
    pills.forEach((entry, id) => {
      if (singles.has(id) && itemsById.has(id)) return;
      hide(entry);
      clearTimeout(entry.removeTimer);
      entry.removeTimer = setTimeout(() => {
        if (entry.visible || id === selectedId) return;
        entry.marker.remove();
        pills.delete(id);
      }, 400);
    });
  }

  function applyHoverSelected(e, id) {
    e.pill.classList.toggle('is-hover', id === hoverId);
    e.anchor.classList.toggle('is-raised', id === hoverId);
    e.pill.classList.toggle('is-selected', id === selectedId);
    e.pill.setAttribute('aria-pressed', String(id === selectedId));
    e.anchor.classList.toggle('is-top', id === selectedId);
  }

  function setHover(id) {
    hoverId = id;
    pills.forEach(applyHoverSelected);
  }

  function setSelected(id) {
    selectedId = id;
    pills.forEach(applyHoverSelected);
  }

  map.on('moveend', refresh);
  map.on('zoomend', refresh);
  map.on('sourcedata', (e) => { if (e.sourceId === 'lots' && e.isSourceLoaded) refresh(); });

  return { update, refresh, setHover, setSelected };
}
