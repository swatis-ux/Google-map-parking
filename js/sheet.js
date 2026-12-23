/* =====================================================================
   BOTTOM SHEET (phones only)
   Three resting positions: peek, half, full. Drag the handle or a
   header; on release it snaps to the nearest position, helped by the
   flick speed. On desktop the panel is a fixed side panel instead.
   ===================================================================== */

import { isDesktop } from './ui.js';

const PEEK_PX = 128;            // handle + list header
const HALF_RATIO = 0.46;        // of the window height

export function initSheet(panel, { onSnap } = {}) {
  let snap = 'half';
  let dragging = null;          // { startY, startOffset, lastY, lastT, velocity }

  const height = () => panel.offsetHeight;
  const offsets = () => {
    const h = height();
    return {
      full: 0,
      half: Math.max(0, h - window.innerHeight * HALF_RATIO),
      peek: Math.max(0, h - PEEK_PX),
    };
  };

  function apply(offsetPx, animate) {
    panel.classList.toggle('is-animating', animate);
    panel.style.setProperty('--sheet-y', `${offsetPx}px`);
  }

  function setSnap(name, animate = true) {
    if (isDesktop()) return;
    snap = name;
    panel.dataset.snap = name;
    apply(offsets()[name], animate);
    if (animate) setTimeout(() => onSnap?.(name), 320);
    else onSnap?.(name);
  }

  function currentOffset() {
    const m = /translateY\(([-\d.]+)px\)/.exec(getComputedStyle(panel).transform) ||
              /matrix\(.*,\s*([-\d.]+)\)$/.exec(getComputedStyle(panel).transform);
    return m ? parseFloat(m[1]) : offsets()[snap];
  }

  panel.addEventListener('pointerdown', (e) => {
    if (isDesktop()) return;
    const zone = e.target.closest('.panel__handle, [data-drag]');
    if (!zone || e.target.closest('button:not(.panel__handle)') && !e.target.closest('.panel__handle')) return;
    dragging = { startY: e.clientY, startOffset: currentOffset(), lastY: e.clientY, lastT: performance.now(), velocity: 0, moved: false };
    panel.setPointerCapture(e.pointerId);
    apply(dragging.startOffset, false);
  });

  panel.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const now = performance.now();
    const dy = e.clientY - dragging.startY;
    if (Math.abs(dy) > 4) dragging.moved = true;
    dragging.velocity = (e.clientY - dragging.lastY) / Math.max(1, now - dragging.lastT); // px per ms
    dragging.lastY = e.clientY;
    dragging.lastT = now;
    const o = offsets();
    let next = dragging.startOffset + dy;
    // Rubber-band past the ends
    if (next < 0) next = next / 3;
    if (next > o.peek) next = o.peek + (next - o.peek) / 3;
    apply(next, false);
  });

  const end = () => {
    if (!dragging) return;
    const { velocity, moved } = dragging;
    const pos = currentOffset();
    dragging = null;
    if (!moved) {                               // a tap on the handle toggles peek ↔ half
      setSnap(snap === 'peek' ? 'half' : snap === 'half' ? 'peek' : 'half');
      return;
    }
    const o = offsets();
    const order = ['full', 'half', 'peek'];
    let target;
    if (Math.abs(velocity) > 0.5) {             // a flick moves one step in that direction
      const i = order.indexOf(nearest(pos, o));
      target = order[Math.min(2, Math.max(0, i + (velocity > 0 ? 1 : -1)))];
    } else {
      target = nearest(pos, o);
    }
    setSnap(target);
  };
  panel.addEventListener('pointerup', end);
  panel.addEventListener('pointercancel', end);

  window.addEventListener('resize', () => { if (!isDesktop()) setSnap(snap, false); });

  setSnap('half', false);
  return { setSnap, get snap() { return snap; } };
}

function nearest(pos, o) {
  return Object.entries(o).reduce((best, [k, v]) => (Math.abs(v - pos) < Math.abs(o[best] - pos) ? k : best), 'half');
}
