/* =====================================================================
   DESTINATION SEARCH
   A small local list (data/destinations.json) with type-ahead.
   No live geocoding, so the demo always works.
   ===================================================================== */

import { $, $$, escapeHtml, icon } from './ui.js';

export function initSearch({ destinations, simulatedLocation, onChoose, onClear }) {
  const input = $('#search-input');
  const list = $('#search-results');
  const clearBtn = $('#search-clear');
  let options = [];
  let active = -1;

  const me = { id: 'me', name: 'Your location', subtitle: simulatedLocation.subtitle, icon: 'my_location', coords: simulatedLocation.coords };

  function highlight(text, q) {
    const safe = escapeHtml(text);
    if (!q) return safe;
    const i = text.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0) return safe;
    return escapeHtml(text.slice(0, i)) + '<mark>' + escapeHtml(text.slice(i, i + q.length)) + '</mark>' + escapeHtml(text.slice(i + q.length));
  }

  function render() {
    const q = input.value.trim();
    const matches = destinations.filter((d) =>
      !q || d.name.toLowerCase().includes(q.toLowerCase()) || d.subtitle.toLowerCase().includes(q.toLowerCase()));
    options = q ? matches : [me, ...matches];
    active = -1;
    list.innerHTML = options.length
      ? options.map((d, i) => `
          <li role="option" id="sr-${i}" data-i="${i}" aria-selected="false">
            <span class="sr-icon ${d.id === 'me' ? 'sr-icon--me' : ''}">${icon(d.icon || 'location_on')}</span>
            <span><span class="sr-title">${highlight(d.name, q)}</span><br><span class="sr-sub">${escapeHtml(d.subtitle)}</span></span>
          </li>`).join('')
      : `<li aria-disabled="true"><span class="sr-icon">${icon('search_off')}</span><span class="sr-sub">No matching places in this prototype</span></li>`;
    open();
  }

  function open() { list.hidden = false; input.setAttribute('aria-expanded', 'true'); }
  function close() { list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); }

  function setActive(i) {
    active = i;
    $$('li', list).forEach((li, idx) => {
      const on = idx === i;
      li.classList.toggle('is-active', on);
      li.setAttribute('aria-selected', String(on));
    });
    if (i >= 0) input.setAttribute('aria-activedescendant', `sr-${i}`);
  }

  function choose(i) {
    const d = options[i];
    if (!d) return;
    input.value = d.name;
    clearBtn.hidden = false;
    close();
    input.blur();
    onChoose(d);
  }

  input.addEventListener('focus', () => { input.select(); render(); });
  input.addEventListener('input', () => { clearBtn.hidden = !input.value; render(); });
  input.addEventListener('blur', () => setTimeout(close, 120));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(Math.min(active + 1, options.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(active - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(active >= 0 ? active : 0); }
    else if (e.key === 'Escape') { close(); input.blur(); }
  });
  // pointerdown (not click) so the choice lands before the input blurs
  list.addEventListener('pointerdown', (e) => {
    const li = e.target.closest('li[data-i]');
    if (!li) return;
    e.preventDefault();
    choose(Number(li.dataset.i));
  });

  clearBtn.addEventListener('click', () => {
    input.value = '';
    clearBtn.hidden = true;
    onClear();
  });

  return {
    me,
    /** Show a destination's name in the box (e.g. after "my location"). */
    show(dest, { clearable = true } = {}) {
      input.value = dest ? dest.name : '';
      clearBtn.hidden = !clearable || !dest;
    },
  };
}
