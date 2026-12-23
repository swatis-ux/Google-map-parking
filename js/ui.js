/* =====================================================================
   SMALL UI HELPERS
   ===================================================================== */

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export const icon = (name, extra = '') =>
  `<span class="material-symbols-rounded ${extra}" aria-hidden="true">${name}</span>`;

export const isDesktop = () => window.matchMedia('(min-width: 768px)').matches;
export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Toast ---------- */
let toastTimer;
export function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2800);
}

/* ---------- Number tick (result count) ---------- */
export function tickNumber(el, value) {
  if (el.textContent === String(value)) return;
  el.classList.remove('is-ticking');
  void el.offsetWidth;                       // restart the animation
  el.classList.add('is-ticking');
  setTimeout(() => { el.textContent = value; }, 120);
}
