/* =====================================================================
   FILTER CHIPS + MENUS
   Vehicle toggle, Price, Hide full, Facilities, Operator, Sort.
   Chips only change state; app.js redraws everything from state.
   ===================================================================== */

import { $, $$, icon } from './ui.js';
import { state, setState, setFilters } from './state.js';
import { DEFAULT_FILTERS, FACILITIES, RADII, SORTS, isDefaultFilters, radiusText } from './data.js';

/* ---------- Menu definitions (edit options here) ---------- */
const MENUS = {
  radius: {
    title: 'Show parking within',
    kind: 'radio',
    options: RADII.map((m) => ({ value: String(m), label: radiusText(m) })),
    get: () => String(state.radius),
    set: (v) => setState({ radius: Number(v) }),
  },
  price: {
    title: 'Maximum price per hour',
    kind: 'radio',
    options: [
      { value: 'any', label: 'Any price' },
      { value: 'free', label: 'Free only' },
      { value: '20', label: 'Up to ₹20' },
      { value: '50', label: 'Up to ₹50' },
      { value: '100', label: 'Up to ₹100' },
    ],
    get: () => state.filters.price,
    set: (v) => setFilters({ price: v }),
  },
  facilities: {
    title: 'Must have',
    kind: 'check',
    options: Object.entries(FACILITIES).map(([value, f]) => ({ value, label: f.label, icon: f.icon })),
    get: () => state.filters.facilities,
    set: (v) => {
      const list = state.filters.facilities.includes(v)
        ? state.filters.facilities.filter((x) => x !== v)
        : [...state.filters.facilities, v];
      setFilters({ facilities: list });
    },
  },
  operator: {
    title: 'Operated by',
    kind: 'radio',
    options: [
      { value: 'any', label: 'Any operator' },
      { value: 'government', label: 'Government', icon: 'account_balance' },
      { value: 'private', label: 'Private', icon: 'business' },
    ],
    get: () => state.filters.operator,
    set: (v) => setFilters({ operator: v }),
  },
  sort: {
    title: 'Sort by',
    kind: 'radio',
    options: Object.entries(SORTS).map(([value, s]) => ({ value, label: s.label })),
    get: () => state.sort,
    set: (v) => setState({ sort: v }),
  },
};

let openKey = null;
let openChip = null;

function isChecked(def, value) {
  const current = def.get();
  return Array.isArray(current) ? current.includes(value) : current === value;
}

function renderMenu(key) {
  const def = MENUS[key];
  const menu = $('#menu');
  const mark = (on) => def.kind === 'radio'
    ? (on ? 'radio_button_checked' : 'radio_button_unchecked')
    : (on ? 'check_box' : 'check_box_outline_blank');
  menu.innerHTML = `<p class="menu__title">${def.title}</p>` + def.options.map((o) => {
    const on = isChecked(def, o.value);
    return `<button class="menu__item" role="${def.kind === 'radio' ? 'menuitemradio' : 'menuitemcheckbox'}"
              aria-checked="${on}" data-value="${o.value}">
              ${o.icon ? icon(o.icon, 'mi-icon') : ''}
              <span class="mi-label">${o.label}</span>
              ${icon(mark(on), 'mi-mark')}
            </button>`;
  }).join('');
}

function positionMenu(chip) {
  const menu = $('#menu');
  const r = chip.getBoundingClientRect();
  const width = menu.offsetWidth;
  const left = Math.min(Math.max(8, r.left), window.innerWidth - width - 8);
  menu.style.left = `${left}px`;
  menu.style.top = `${r.bottom + 6}px`;
}

function openMenu(key, chip) {
  if (openKey === key) { closeMenu(); return; }
  closeMenu();
  openKey = key;
  openChip = chip;
  renderMenu(key);
  const menu = $('#menu');
  menu.hidden = false;
  positionMenu(chip);
  chip.setAttribute('aria-expanded', 'true');
  menu.querySelector('.menu__item')?.focus({ preventScroll: true });
}

export function closeMenu({ restoreFocus = false } = {}) {
  if (!openKey) return;
  $('#menu').hidden = true;
  openChip?.setAttribute('aria-expanded', 'false');
  if (restoreFocus) openChip?.focus({ preventScroll: true });
  openKey = null;
  openChip = null;
}

/* ---------- Chip labels reflect the current filter ---------- */
function syncChips() {
  const f = state.filters;

  $$('.segmented__btn').forEach((b) => {
    const on = b.dataset.vehicle === state.vehicle;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-checked', String(on));
  });

  const setChip = (key, active, label) => {
    const chip = $(`.chip[data-menu="${key}"], .chip[data-toggle="${key}"]`);
    if (!chip) return;
    chip.classList.toggle('is-active', active);
    if (chip.dataset.toggle) chip.setAttribute('aria-pressed', String(active));
    chip.querySelector('.chip__label').textContent = label;
  };

  const priceLabel = { any: 'Price', free: 'Free only' }[f.price] ?? `Up to ₹${f.price}/hr`;
  setChip('price', f.price !== 'any', priceLabel);
  setChip('hideFull', f.hideFull, 'Hide full');
  const facLabel = f.facilities.length === 0 ? 'Facilities'
    : f.facilities.length === 1 ? FACILITIES[f.facilities[0]].label
    : `${f.facilities.length} facilities`;
  setChip('facilities', f.facilities.length > 0, facLabel);
  setChip('operator', f.operator !== 'any', { any: 'Operator', government: 'Government', private: 'Private' }[f.operator]);

  $('#radius-label').textContent = `Within ${radiusText(state.radius)}`;
  $('#sort-label').textContent = SORTS[state.sort].label;
  $('#chip-clear').hidden = isDefaultFilters(f);

  if (openKey) renderMenu(openKey);
}

export function clearFilters() {
  setState({ filters: { ...DEFAULT_FILTERS, facilities: [] } });
}

export function initFilters() {
  $$('.segmented__btn').forEach((b) =>
    b.addEventListener('click', () => setState({ vehicle: b.dataset.vehicle })));

  $$('.chip[data-menu]').forEach((chip) =>
    chip.addEventListener('click', (e) => { e.stopPropagation(); openMenu(chip.dataset.menu, chip); }));

  $('.chip[data-toggle="hideFull"]').addEventListener('click', () => setFilters({ hideFull: !state.filters.hideFull }));
  $('#chip-clear').addEventListener('click', clearFilters);
  $('#empty-clear').addEventListener('click', clearFilters);
  $('#empty-widen').addEventListener('click', () => {
    const wider = RADII.find((m) => m > state.radius);
    if (wider) setState({ radius: wider });
  });

  const menu = $('#menu');
  menu.addEventListener('click', (e) => {
    const item = e.target.closest('.menu__item');
    if (!item || !openKey) return;
    const def = MENUS[openKey];
    def.set(item.dataset.value);
    if (def.kind === 'radio') closeMenu({ restoreFocus: true });
    else menu.querySelector(`[data-value="${item.dataset.value}"]`)?.focus({ preventScroll: true });
  });

  // Keyboard: arrows move through items, Esc closes
  menu.addEventListener('keydown', (e) => {
    const items = $$('.menu__item', menu);
    const i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    if (e.key === 'Escape') closeMenu({ restoreFocus: true });
  });

  document.addEventListener('pointerdown', (e) => {
    if (openKey && !e.target.closest('#menu') && !e.target.closest('.chip[data-menu]')) closeMenu();
  });
  window.addEventListener('resize', closeMenu);
  $('#chips').addEventListener('scroll', closeMenu, { passive: true });

  syncChips();
  return { sync: syncChips };
}
