import {lookBoot,lookStyles} from './look.js';

// Apply the preference before styles paint; storage is optional.
export const themeBoot = String.raw`(() => {
  let saved;
  try { saved = localStorage.getItem('wb_theme_v1'); } catch (_) {}
  const dark = saved === 'dark' || (saved !== 'light' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  try { if (localStorage.getItem('wb_motion_v1') === 'paused') document.documentElement.dataset.motion = 'paused'; } catch (_) {}
})();` + lookBoot;

export function themeToggle(language) {
  const sv = language === 'sv';
  return `<button class="theme-toggle" type="button" data-theme-toggle hidden aria-pressed="false" aria-label="${sv ? 'Aktivera nattläge' : 'Enable night mode'}"><svg class="theme-moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 13A8.5 8.5 0 0 1 11 3.5 8.5 8.5 0 1 0 20.5 13Z"/></svg><svg class="theme-sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg><span data-theme-label>${sv ? 'Nattläge' : 'Night mode'}</span></button>`;
}

export const themeClient = String.raw`(() => {
  const key = 'wb_theme_v1', root = document.documentElement;
  const button = document.querySelector('[data-theme-toggle]');
  if (!button) return;
  const sv = root.lang === 'sv';
  const system = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  let preference = null;
  function readPreference() {
    try { const value = localStorage.getItem(key); return value === 'dark' || value === 'light' ? value : null; } catch (_) { return null; }
  }
  function apply() {
    const dark = preference ? preference === 'dark' : !!system?.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    button.setAttribute('aria-pressed', String(dark));
    const label = dark ? (sv ? 'Dagläge' : 'Day mode') : (sv ? 'Nattläge' : 'Night mode');
    button.querySelector('[data-theme-label]').textContent = label;
    button.setAttribute('aria-label', sv ? 'Aktivera ' + label.toLowerCase() : 'Enable ' + label.toLowerCase());
    button.hidden = false;
  }
  preference = readPreference();
  apply();
  button.addEventListener('click', () => {
    preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(key, preference); } catch (_) {}
    apply();
  });
  system?.addEventListener('change', () => { if (!preference) apply(); });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) { preference = readPreference(); apply(); }
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) { preference = readPreference() || preference; apply(); }
  });
})();`;

export const themeStyles = `
:root[data-theme="dark"]{color-scheme:dark;--bg:#141817;--surface:#202622;--ink:#f0f2ee;--soft:#abb7b0;--summary:#cdd5cf;--accent:#b9e1ca;--line:#4b5750;--muted:#2b3830;--focus:#9bcaff;--on-accent:#10251c;--notice-bg:#2b3830;--selection:#385346;--verified:#b9e1ca}
.theme-toggle{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:0 2px;border:0;background:transparent;color:var(--soft);font-size:12px;white-space:nowrap}
.theme-toggle:hover{color:var(--ink)}.theme-toggle svg{flex-shrink:0}.theme-sun{display:none}
[data-theme="dark"] .theme-moon{display:none}[data-theme="dark"] .theme-sun{display:block}
@media(max-width:700px){.theme-toggle{min-width:44px}.theme-toggle [data-theme-label]{display:none}}
` + lookStyles;
