/* Theme presets: swaps the brand palette (CSS variables) and remembers the choice.
   Loaded in <head> right after tw.js so the page paints in the saved theme. */
(function () {
  const THEMES = {
    cobalt:   { label: 'Cobalt',   swatch: '#2B47C4', p: ['238 242 255', '221 228 253', '187 201 250', '143 166 245', '95 127 236', '59 91 219', '43 71 196', '35 57 158', '28 46 124', '20 32 90'] },
    emerald:  { label: 'Emerald',  swatch: '#047857', p: ['236 253 245', '209 250 229', '167 243 208', '110 231 183', '52 211 153', '5 150 105', '4 120 87', '6 95 70', '6 78 59', '2 44 34'] },
    saffron:  { label: 'Saffron',  swatch: '#C2410C', p: ['255 244 236', '255 228 207', '254 199 158', '253 163 102', '249 124 53', '234 88 12', '194 65 12', '154 52 18', '124 45 18', '67 20 7'] },
    graphite: { label: 'Graphite', swatch: '#18181B', p: ['244 244 245', '228 228 231', '212 212 216', '161 161 170', '113 113 122', '63 63 70', '24 24 27', '9 9 11', '24 24 27', '24 24 27'] },
  };
  const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
  const KEY = 'dinepass.theme';

  function apply(name) {
    const t = THEMES[name] || THEMES.cobalt;
    const root = document.documentElement;
    STEPS.forEach((s, i) => root.style.setProperty('--b' + s, t.p[i]));
    root.dataset.palette = THEMES[name] ? name : 'cobalt';
  }
  let saved = 'cobalt';
  try { saved = localStorage.getItem(KEY) || 'cobalt'; } catch (e) {}
  apply(saved);

  /* read a brand color as a CSS color string, for canvas/SVG code */
  window.brandColor = (step = 600) => `rgb(${getComputedStyle(document.documentElement).getPropertyValue('--b' + step).trim()})`;

  document.addEventListener('DOMContentLoaded', () => {
    const wrap = document.createElement('div');
    /* admin pages keep their sidebar footer clear: button goes bottom-right there */
    wrap.className = 'fixed z-[85] bottom-4 ' + (document.getElementById('sidenav') ? 'right-4 flex flex-col items-end' : 'left-4');
    wrap.style.marginBottom = 'env(safe-area-inset-bottom, 0px)';
    wrap.innerHTML = `
      <div id="theme-pop" hidden class="mb-2 w-56 rounded-xl bg-white border border-line shadow-lift p-2">
        <p class="px-2 pt-1 pb-2 text-[11px] font-bold uppercase tracking-[.12em] text-ink-4">Try a theme</p>
        ${Object.entries(THEMES).map(([k, t]) => `
          <button type="button" data-theme-pick="${k}" class="w-full flex items-center gap-3 h-10 px-2 rounded-lg text-[13px] font-semibold text-ink-2 hover:bg-ground">
            <span class="w-5 h-5 rounded-full ring-2 ring-white shadow" style="background:${t.swatch}"></span>${t.label}
            <span class="ml-auto text-brand-600" data-tick="${k}"></span>
          </button>`).join('')}
      </div>
      <button type="button" id="theme-btn" aria-expanded="false" aria-controls="theme-pop" aria-label="Change theme" class="flex items-center gap-2 h-10 pl-2 pr-2 sm:pr-3 rounded-full bg-white border border-line shadow-lift text-[13px] font-semibold text-ink-2">
        <span class="w-6 h-6 rounded-full bg-brand-600"></span><span class="hidden sm:inline">Theme</span>
      </button>`;
    document.body.appendChild(wrap);
    const pop = wrap.querySelector('#theme-pop'), btn = wrap.querySelector('#theme-btn');
    const ticks = () => wrap.querySelectorAll('[data-tick]').forEach((el) => (el.textContent = el.dataset.tick === document.documentElement.dataset.palette ? '✓' : ''));
    ticks();
    btn.addEventListener('click', (e) => { e.stopPropagation(); pop.hidden = !pop.hidden; btn.setAttribute('aria-expanded', !pop.hidden); });
    document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
    wrap.querySelectorAll('[data-theme-pick]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.themePick;
      apply(k); try { localStorage.setItem(KEY, k); } catch (e) {}
      ticks();
      window.dispatchEvent(new Event('themechange'));
    }));
  });
})();
