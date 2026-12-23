/* =====================================================================
   RESULTS LIST
   Cards are price-led: the price is the largest number on the card.
   Government / private is a small, low-emphasis badge.
   ===================================================================== */

import { $, $$, escapeHtml, icon, tickNumber } from './ui.js';
import { FACILITIES, LOT_TYPES, OPERATOR_TYPES, RADII, STATUS_TEXT, formatDistance, isDefaultFilters, priceText, radiusText, sourceText } from './data.js';

export function statusHtml(item) {
  return `<span class="status status--${item.status}"><span class="status__dot" aria-hidden="true"></span>${STATUS_TEXT[item.status](item.info.available)}</span>`;
}

export function sourceHtml(lot) {
  const text = sourceText(lot);
  if (!text) return '';
  const dot = lot.availability_source === 'live' ? '<span class="live-dot" aria-hidden="true"></span>' : icon('insights', 'src-icon');
  return `<span class="source">${dot}${text}</span>`;
}

function cardHtml(item, destName) {
  const { lot } = item;
  const op = OPERATOR_TYPES[lot.operator_type];
  const type = LOT_TYPES[lot.lot_type];
  const price = item.isFree
    ? `<span class="price-free">Free</span>`
    : `${priceText(item.price)}<small>/hr</small>`;
  const daily = item.info.daily_max ? `<span class="daily">Max ₹${item.info.daily_max}/day</span>` : '';
  const facilities = lot.facilities
    .map((f) => `<span title="${FACILITIES[f].label}">${icon(FACILITIES[f].icon)}<span class="sr-only">${FACILITIES[f].label}</span></span>`)
    .join('');

  return `
    <span class="result__name">${escapeHtml(lot.name)}</span>
    <span class="result__price">${price}${daily}</span>
    <span class="result__meta">${statusHtml(item)} ${sourceHtml(lot)}</span>
    <span class="result__meta">
      <span class="m-item">${icon('directions_walk')}${item.walkMin} min · ${formatDistance(item.walkMeters)}</span>
      <span class="m-item">${icon(type.icon)}${type.label}</span>
      <span class="op-badge" title="${op.label}${lot.operator ? ' · ' + escapeHtml(lot.operator) : ''}">${icon(op.icon)}${op.short}</span>
    </span>
    ${facilities ? `<span class="result__facilities">${facilities}</span>` : ''}
    <span class="sr-only">to ${escapeHtml(destName)}</span>`;
}

export function renderList(items, state, { onSelect, onHover, animate = true }) {
  const ul = $('#results');
  ul.innerHTML = '';
  items.forEach((item, i) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'result' + (item.status === 'full' ? ' is-full' : '');
    btn.dataset.id = item.id;
    btn.innerHTML = cardHtml(item, state.destination.name);
    if (animate) {
      btn.classList.add('is-entering');
      btn.style.setProperty('--delay', `${Math.min(i * 35, 350)}ms`);
      btn.addEventListener('animationend', () => btn.classList.remove('is-entering'), { once: true });
    }
    btn.addEventListener('click', () => onSelect(item.id));
    btn.addEventListener('mouseenter', () => onHover(item.id));
    btn.addEventListener('mouseleave', () => onHover(null));
    btn.addEventListener('focus', () => onHover(item.id));
    btn.addEventListener('blur', () => onHover(null));
    li.appendChild(btn);
    ul.appendChild(li);
  });

  $('#dest-name').textContent = state.destination.name;
  tickNumber($('#result-count'), items.length);
  $('#result-noun').textContent = items.length === 1 ? 'spot' : 'spots';
  $('#result-radius').textContent = `within ${radiusText(state.radius)}`;
  renderEmpty(items.length === 0, state);
}

/* Empty state: offer a wider radius first, then clearing filters */
function renderEmpty(isEmpty, state) {
  $('#empty').hidden = !isEmpty;
  if (!isEmpty) return;
  const r = radiusText(state.radius);
  const wider = RADII.find((m) => m > state.radius);
  const filtered = !isDefaultFilters(state.filters);
  $('#empty-title').textContent = filtered ? `Nothing within ${r} matches these filters` : `No parking found within ${r}`;
  $('#empty-text').textContent =
    wider && filtered ? 'Try a wider radius or remove a filter.'
    : wider ? 'Try a wider radius.'
    : filtered ? 'Try removing a filter.'
    : 'Parking data is sparse here. Try another destination.';
  $('#empty-widen').hidden = !wider;
  if (wider) $('#empty-widen').textContent = `Show within ${radiusText(wider)}`;
  $('#empty-clear').hidden = !filtered;
}

/** Skeleton cards shown briefly while results "load" for a new destination. */
export function renderSkeleton(count = 4) {
  $('#results').innerHTML = Array.from({ length: count }, () =>
    '<li class="skeleton" aria-hidden="true"><span></span><span></span><span></span></li>').join('');
  $('#empty').hidden = true;
}

export function setListHover(id) {
  $$('.result').forEach((el) => el.classList.toggle('is-hover', el.dataset.id === id));
}

export function setListSelected(id, { scroll = false } = {}) {
  $$('.result').forEach((el) => {
    const on = el.dataset.id === id;
    el.classList.toggle('is-selected', on);
    if (on && scroll) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
}
