/* =====================================================================
   PARKING DETAILS
   Everything a driver needs to decide: price per vehicle, how full it
   is (and how fresh that information is), walk, hours, rules,
   payment and facilities.
   ===================================================================== */

import { $, escapeHtml, icon, toast } from './ui.js';
import { FACILITIES, LOT_TYPES, OPERATOR_TYPES, PAYMENTS, VEHICLES, formatDistance, priceText } from './data.js';
import { statusHtml, sourceHtml } from './list.js';

const saved = new Set();

function priceCard(lot, vehicleKey, currentVehicle) {
  const v = VEHICLES[vehicleKey];
  const info = lot.vehicles[vehicleKey];
  if (!info) {
    return `<div class="price-card price-card--na">
      <span class="price-card__vehicle">${icon(v.icon)}${v.label}</span>
      <span class="price-card__price">—</span>
      <span class="price-card__daily">Not accepted here</span>
    </div>`;
  }
  const price = info.price_per_hour === 0
    ? '<span class="price-free">Free</span>'
    : `${priceText(info.price_per_hour)}<small>/hr</small>`;
  return `<div class="price-card ${vehicleKey === currentVehicle ? 'is-current' : ''}">
    <span class="price-card__vehicle">${icon(v.icon)}${v.label}</span>
    <span class="price-card__price">${price}</span>
    <span class="price-card__daily">${info.daily_max ? `Max ₹${info.daily_max} per day` : 'No daily cap'}</span>
  </div>`;
}

function availabilitySection(item) {
  const { lot, info, status } = item;
  if (status === 'unknown') {
    return `<div class="details__section">
      <p class="section-title">Availability</p>
      ${statusHtml(item)}
      <p class="meter-caption" style="margin-top:6px">This location doesn't share live data yet. ${info.capacity ? `About ${info.capacity} spaces in total.` : ''}</p>
    </div>`;
  }
  const pct = info.capacity ? Math.round((info.available / info.capacity) * 100) : 0;
  const fill = status === 'full' ? 'meter__fill--full' : status === 'filling' ? 'meter__fill--filling' : '';
  const sourceNote = lot.availability_source === 'estimated'
    ? 'Estimated from typical patterns for this time'
    : 'Live from the operator';
  return `<div class="details__section">
    <p class="section-title">Availability</p>
    ${statusHtml(item)}
    <div class="meter" role="meter" aria-valuemin="0" aria-valuemax="${info.capacity}" aria-valuenow="${info.available}" aria-label="Free spaces">
      <div class="meter__fill ${fill}" data-pct="${pct}"></div>
    </div>
    <div class="meter-caption"><span>${info.available} of ${info.capacity} free</span>${sourceHtml(lot)}</div>
    <p class="meter-caption" style="margin-top:4px">${sourceNote}${status === 'full' ? ' · Good to know for your next visit.' : ''}</p>
  </div>`;
}

function infoRow(iconName, label, value) {
  return `<div class="info-row">${icon(iconName)}<div><div class="info-row__label">${label}</div><div>${value}</div></div></div>`;
}

export function renderDetails(item, state, { onBack, onClose }) {
  const view = $('#view-details');
  if (!item) { view.innerHTML = ''; return; }
  const { lot } = item;
  const op = OPERATOR_TYPES[lot.operator_type];
  const type = LOT_TYPES[lot.lot_type];
  const isSaved = saved.has(lot.id);

  const facilities = lot.facilities.length
    ? `<div class="tag-list">${lot.facilities.map((f) => `<span class="tag">${icon(FACILITIES[f].icon)}${FACILITIES[f].label}</span>`).join('')}</div>`
    : '<p class="meter-caption">No listed facilities</p>';
  const payments = lot.payment.length
    ? lot.payment.map((p) => PAYMENTS[p].label).join(' · ')
    : 'No payment needed';

  view.innerHTML = `
    <div class="details__top" data-drag>
      <button class="icon-btn" data-action="back" aria-label="Back to results">${icon('arrow_back')}</button>
      <button class="icon-btn" data-action="close" aria-label="Close details">${icon('close')}</button>
    </div>

    <div class="details__hero">
      <h2 class="details__title">${escapeHtml(lot.name)}</h2>
      <p class="details__sub">
        <span>${type.label}</span><span aria-hidden="true">·</span>
        <span class="op-badge">${icon(op.icon)}${op.label}${lot.operator ? ' · ' + escapeHtml(lot.operator) : ''}</span>
      </p>
      <div class="details__status">${statusHtml(item)} ${sourceHtml(lot)}</div>
    </div>

    <div class="details__actions">
      <button class="btn btn--filled" data-action="directions">${icon('directions')}Directions</button>
      <button class="btn btn--outlined ${isSaved ? 'is-on' : ''}" data-action="save" aria-pressed="${isSaved}">${icon('bookmark')}${isSaved ? 'Saved' : 'Save'}</button>
      <button class="btn btn--outlined" data-action="share">${icon('share')}Share</button>
    </div>

    <div class="details__section">
      <p class="section-title">Price</p>
      <div class="price-grid">
        ${priceCard(lot, 'car', state.vehicle)}
        ${priceCard(lot, 'two_wheeler', state.vehicle)}
      </div>
    </div>

    ${availabilitySection(item)}

    <div class="details__section">
      ${infoRow('directions_walk', `Walk to ${escapeHtml(state.destination.name)}`, `${item.walkMin} min · ${formatDistance(item.walkMeters)}`)}
      ${infoRow('schedule', 'Hours', escapeHtml(lot.hours))}
      ${lot.time_limit ? infoRow('timer', 'Time limit', escapeHtml(lot.time_limit)) : ''}
      ${lot.height_limit_m ? infoRow('height', 'Height limit', `${lot.height_limit_m} m`) : ''}
      ${infoRow('payments', 'Payment', payments)}
      ${infoRow(lot.booking ? 'event_available' : 'storefront', 'Booking', lot.booking ? 'Can be booked ahead' : 'Pay on arrival')}
      ${infoRow('location_on', 'Address', escapeHtml(lot.address))}
      ${lot.note ? infoRow('info', 'Note', escapeHtml(lot.note)) : ''}
    </div>

    <div class="details__section">
      <p class="section-title">Facilities</p>
      ${facilities}
    </div>

    <p class="details__foot">${lot.osm
      ? `Location from <a href="${escapeHtml(lot.osm)}" target="_blank" rel="noopener">OpenStreetMap</a>. Prices, availability and facilities are sample data for a student concept prototype.`
      : 'Sample data for a student concept prototype. Prices and availability are not real.'}</p>
  `;

  // Animate the availability meter from 0 to its value
  const fillEl = view.querySelector('.meter__fill');
  if (fillEl) requestAnimationFrame(() => requestAnimationFrame(() => { fillEl.style.width = `${fillEl.dataset.pct}%`; }));

  view.querySelector('[data-action="back"]').addEventListener('click', onBack);
  view.querySelector('[data-action="close"]').addEventListener('click', onClose);
  view.querySelector('[data-action="directions"]').addEventListener('click', () =>
    toast('Directions to the parking entrance are planned for iteration 2.'));
  view.querySelector('[data-action="save"]').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const on = !saved.has(lot.id);
    on ? saved.add(lot.id) : saved.delete(lot.id);
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', String(on));
    btn.innerHTML = `${icon('bookmark')}${on ? 'Saved' : 'Save'}`;
    toast(on ? 'Saved to your places (prototype)' : 'Removed from saved');
  });
  view.querySelector('[data-action="share"]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(`${lot.name} — ${location.href}`); toast('Link copied'); }
    catch { toast('Sharing is not available here'); }
  });
}
