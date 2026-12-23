/* =====================================================================
   PRICE PILL MARKERS
   One HTML marker per parking lot. A pill is visible only when:
     1. the lot passes the current filters, and
     2. the lot is not hidden inside a cluster at this zoom level.
   Pills shrink/fade out instead of disappearing abruptly.
   ===================================================================== */

import { maplibregl, unclusteredIds } from './map.js';
import { priceText, STATUS_TEXT, VEHICLES } from './data.js';

export function createPillLayer(map, { onSelect, onHover }) {
  const pills = new Map();       // id → { marker, anchor, pill, visible }
  let filteredIds = new Set();
  let rankById = new Map();      // nearest first, used to stagger the pop-in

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

  /** Called when the filtered list changes (filters, vehicle, destination). */
  function update(items, vehicle) {
    filteredIds = new Set(items.map((i) => i.id));
    rankById = new Map([...items].sort((a, b) => a.walkMeters - b.walkMeters).map((it, i) => [it.id, i]));
    items.forEach((item) => paint(ensurePill(item), item, vehicle));
    // Anything filtered out hides right away; the rest waits for cluster info
    pills.forEach((entry, id) => { if (!filteredIds.has(id)) hide(entry); });
    refresh();
  }

  /** Called after the map moves or the clustered source updates. */
  function refresh() {
    const singles = unclusteredIds(map);
    if (!singles) return;
    pills.forEach((entry, id) => {
      if (filteredIds.has(id) && singles.has(id)) show(entry, id);
      else hide(entry);
    });
  }

  function setHover(id) {
    pills.forEach((e, key) => {
      const on = key === id;
      e.pill.classList.toggle('is-hover', on);
      e.anchor.classList.toggle('is-raised', on);
    });
  }

  function setSelected(id) {
    pills.forEach((e, key) => {
      const on = key === id;
      e.pill.classList.toggle('is-selected', on);
      e.pill.setAttribute('aria-pressed', String(on));
      e.anchor.classList.toggle('is-top', on);
    });
  }

  map.on('moveend', refresh);
  map.on('zoomend', refresh);
  map.on('sourcedata', (e) => { if (e.sourceId === 'lots' && e.isSourceLoaded) refresh(); });

  return { update, refresh, setHover, setSelected };
}
