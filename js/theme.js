/* =====================================================================
   LIGHT / DARK THEME
   Cycles Auto → Light → Dark. "Auto" follows the device setting.
   The choice is remembered in localStorage.
   ===================================================================== */

import { $, toast } from './ui.js';

const ORDER = ['auto', 'light', 'dark'];
const ICONS = { auto: 'brightness_auto', light: 'light_mode', dark: 'dark_mode' };
const LABELS = { auto: 'Auto (device setting)', light: 'Light', dark: 'Dark' };
const media = window.matchMedia('(prefers-color-scheme: dark)');

export function currentTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function initTheme({ onChange }) {
  let pref = localStorage.getItem('sp-theme') || 'auto';
  const btn = $('#btn-theme');

  function apply(announce) {
    const resolved = pref === 'dark' || (pref === 'auto' && media.matches) ? 'dark' : 'light';
    const changed = document.documentElement.dataset.theme !== resolved;
    document.documentElement.dataset.theme = resolved;
    btn.querySelector('.material-symbols-rounded').textContent = ICONS[pref];
    btn.setAttribute('aria-label', `Theme: ${LABELS[pref]}`);
    btn.title = `Theme: ${LABELS[pref]}`;
    if (changed) onChange(resolved);
    if (announce) toast(`Theme: ${LABELS[pref]}`);
  }

  btn.addEventListener('click', () => {
    pref = ORDER[(ORDER.indexOf(pref) + 1) % ORDER.length];
    localStorage.setItem('sp-theme', pref);
    apply(true);
  });
  media.addEventListener('change', () => { if (pref === 'auto') apply(false); });
  apply(false);
}
