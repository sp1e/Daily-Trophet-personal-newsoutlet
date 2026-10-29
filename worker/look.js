// Reader customisation: colour, background tone, text size, pictures and motion.
// Choices live in wb_look_v1 in this browser only; the boot script applies them before styles paint on every page.
// Day and night stay with the theme toggle (wb_theme_v1); the panel only offers them as a second way in.

// Accent pairs: [day, night]. Each day colour reaches at least 7:1 on every day background and each night colour
// at least 7:1 on every night background (scripts/check-look.mjs).
export const palettes={skog:['#144d38','#b9e1ca'],hav:['#164a73','#b5d4ef'],plommon:['#5b2a5e','#e3c4e5'],tegel:['#8a3418','#f2c3ae'],grafit:['#2e3438','#d3d9dc'],ockra:['#5e4500','#ecd59a']};
export const tones={neutral:['#f7f8f7','#141817'],varm:['#f8f5ef','#1a1714'],kontrast:['#ffffff','#000000']};
const names={sv:{skog:'Skog',hav:'Hav',plommon:'Plommon',tegel:'Tegel',grafit:'Grafit',ockra:'Ockra',neutral:'Neutral',varm:'Varm',kontrast:'Hög kontrast'},
  en:{skog:'Forest',hav:'Sea',plommon:'Plum',tegel:'Brick',grafit:'Graphite',ockra:'Ochre',neutral:'Neutral',varm:'Warm',kontrast:'High contrast'}};

// Runs inside themeBoot. A custom colour is darkened (day) or lightened (night) until it reaches 7:1 on the background.
export const lookBoot=String.raw`
(() => {
  const root = document.documentElement, palettes = ${JSON.stringify(palettes)}, tones = ${JSON.stringify(tones)};
  let look = {};
  try { look = JSON.parse(localStorage.getItem('wb_look_v1') || '{}') || {}; } catch (_) { look = {}; }
  if (typeof look !== 'object') look = {};
  const hex = /^#[0-9a-f]{6}$/i;
  const rgb = h => h.match(/\w\w/g).map(v => parseInt(v, 16));
  const lum = c => { const [r, g, b] = c.map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const toHex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  function readable(colour, background) {
    const bg = rgb(background), target = lum(bg) > .5 ? 0 : 255;
    let c = rgb(colour);
    for (let step = 0; step < 40 && ratio(c, bg) < 7; step++) c = c.map(v => v + (target - v) * .08);
    return c;
  }
  function apply() {
    const dark = root.dataset.theme === 'dark', set = (k, v) => { if (v) root.dataset[k] = v; else delete root.dataset[k]; };
    set('palette', look.palette === 'egen' && hex.test(look.custom || '') ? 'egen' : palettes[look.palette] && look.palette !== 'skog' ? look.palette : '');
    set('tone', tones[look.tone] && look.tone !== 'neutral' ? look.tone : '');
    set('text', look.text === 'l' || look.text === 'xl' ? look.text : '');
    set('images', look.images === 'off' ? 'off' : '');
    set('reduce', look.motion === 'off' ? 'motion' : '');
    if (!root.style) return;
    if (root.dataset.palette === 'egen') {
      const accent = readable(look.custom, tones[root.dataset.tone || 'neutral'][dark ? 1 : 0]);
      root.style.setProperty('--accent', toHex(accent));
      root.style.setProperty('--on-accent', ratio(accent, [255, 255, 255]) >= 4.5 ? '#fff' : '#111');
    } else { root.style.removeProperty('--accent'); root.style.removeProperty('--on-accent'); }
  }
  window.wbLook = { get: () => look, set(next) { look = next; try { localStorage.setItem('wb_look_v1', JSON.stringify(look)); } catch (_) {} apply(); } };
  apply();
  if (typeof MutationObserver === 'function') new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('storage', event => { if (event.key === 'wb_look_v1' || event.key === null) { try { look = JSON.parse(localStorage.getItem('wb_look_v1') || '{}') || {}; } catch (_) { look = {}; } apply(); } });
})();`;

const radio=(group,value,label,aria='',size='')=>`<label class="look-option"${size?` style="--fs:${size}"`:''}><input type="radio" name="${group}" value="${value}"${aria?` aria-label="${aria}"`:''}><span>${label}</span></label>`;
const set=(legend,body,kind='')=>`<fieldset class="look-set${kind?' look-'+kind:''}"><legend>${legend}</legend><div class="look-choices">${body}</div></fieldset>`;

// My topics is a cookie (wb_topics, read by topicPrefs in view.js) so the server draws the topic list and overview in the reader's order.
// topics: [{id,name,hidden}] in that order.
function topicSet(l,topics) {
  const sv=l==='sv';
  if(!topics.length)return '';
  const move=(dir,name)=>`<button type="button" class="look-move" data-move="${dir}" aria-label="${sv?(dir<0?'Flytta upp ':'Flytta ned '):(dir<0?'Move up ':'Move down ')}${name}">${dir<0?'↑':'↓'}</button>`;
  return `<fieldset class="look-set look-topics"><legend>${sv?'Mina ämnen':'My topics'}</legend><p class="look-hint">${sv?'Bocka ur ämnen du vill dölja och flytta upp dem du läser mest. Ett dolt ämne går fortfarande att öppna via en länk.':'Untick topics to hide them and move up the ones you read most. A hidden topic still opens from a link.'}</p>`
    +`<ol class="look-topic-list">${topics.map(t=>`<li data-topic-id="${t.id}"><label><input type="checkbox" name="topic" value="${t.id}"${t.hidden?'':' checked'}><span>${t.name}</span></label>${move(-1,t.name)}${move(1,t.name)}</li>`).join('')}</ol>`
    +`<div class="look-foot"><button type="button" class="look-reset" data-topics-save>${sv?'Spara ämnen':'Save topics'}</button><span role="status" data-topics-status></span></div></fieldset>`;
}

export function lookPanel(l,topics=[]) {
  const sv=l==='sv',n=names[l];
  return `<details class="filter-disclosure look-disclosure" id="anpassa"><summary>${sv?'Anpassa utseendet':'Customise the look'}</summary><form class="look" data-look hidden>`
    +set(sv?'Läge':'Mode',radio('mode','system','System')+radio('mode','light',sv?'Dag':'Day')+radio('mode','dark',sv?'Natt':'Night'))
    +set(sv?'Färg':'Colour',Object.entries(palettes).map(([k,[day,night]])=>`<label class="look-swatch" title="${n[k]}" style="--day:${day};--night:${night}"><input type="radio" name="palette" value="${k}" aria-label="${n[k]}"><span></span></label>`).join('')
      +`<label class="look-swatch look-custom" title="${sv?'Egen färg':'Own colour'}"><input type="radio" name="palette" value="egen" aria-label="${sv?'Egen färg':'Own colour'}"><span></span><input type="color" name="custom" value="#2a6f97" aria-label="${sv?'Välj egen färg':'Pick your own colour'}"></label>`,'colours')
    +set(sv?'Bakgrund':'Background',Object.keys(tones).map(k=>radio('tone',k,n[k])).join(''))
    +set(sv?'Textstorlek':'Text size',radio('text','m','Aa','Normal','13px')+radio('text','l','Aa',sv?'Större':'Larger','15px')+radio('text','xl','Aa',sv?'Störst':'Largest','17px'))
    +set(sv?'Bilder':'Pictures',radio('images','on',sv?'Visa':'Show')+radio('images','off',sv?'Dölj':'Hide'))
    +set(sv?'Animationer':'Animations',radio('motion','on',sv?'På':'On')+radio('motion','off',sv?'Av':'Off'))
    +topicSet(l,topics)
    +`<div class="look-foot"><button type="reset" class="look-reset">${sv?'Återställ':'Reset'}</button><span>${sv?'Sparas bara i den här webbläsaren.':'Kept in this browser only.'}</span></div></form></details>`;
}

export const lookClient=String.raw`(() => {
  const form = document.querySelector('[data-look]'), root = document.documentElement;
  if (!form || !window.wbLook) return;
  form.hidden = false;
  const field = name => form.elements[name];
  function mode() { try { const v = localStorage.getItem('wb_theme_v1'); return v === 'dark' || v === 'light' ? v : 'system'; } catch (_) { return 'system'; } }
  function show() {
    const look = window.wbLook.get();
    field('mode').value = mode();
    field('palette').value = look.palette === 'egen' && look.custom ? 'egen' : look.palette || 'skog';
    if (/^#[0-9a-f]{6}$/i.test(look.custom || '')) field('custom').value = look.custom;
    field('tone').value = look.tone || 'neutral';
    field('text').value = look.text || 'm';
    field('images').value = look.images || 'on';
    field('motion').value = look.motion || 'on';
  }
  function save() {
    const palette = field('palette').value;
    window.wbLook.set({ palette, custom: field('custom').value, tone: field('tone').value, text: field('text').value, images: field('images').value, motion: field('motion').value });
  }
  form.addEventListener('change', event => {
    if (event.target.name === 'topic') return;
    if (event.target.name === 'mode') {
      try { if (event.target.value === 'system') localStorage.removeItem('wb_theme_v1'); else localStorage.setItem('wb_theme_v1', event.target.value); } catch (_) {}
      if (event.target.value !== 'system') root.dataset.theme = event.target.value;
      window.dispatchEvent(new StorageEvent('storage', { key: 'wb_theme_v1' }));
      return;
    }
    if (event.target.name === 'custom') field('palette').value = 'egen';
    save();
  });
  form.addEventListener('input', event => { if (event.target.name === 'custom') { field('palette').value = 'egen'; save(); } });
  form.addEventListener('reset', event => {
    event.preventDefault();
    try { localStorage.removeItem('wb_theme_v1'); } catch (_) {}
    window.wbLook.set({});
    window.dispatchEvent(new StorageEvent('storage', { key: 'wb_theme_v1' }));
    show();
    if (/(?:^|;\s*)wb_topics=/.test(document.cookie)) saveTopics(true);
  });
  // My topics: the list order and the ticks become the wb_topics cookie, and the page reloads so the server draws the new order.
  const list = form.querySelector('.look-topic-list'), topicStatus = form.querySelector('[data-topics-status]');
  function saveTopics(reset) {
    const items = list ? Array.from(list.children) : [];
    const order = items.map(li => li.dataset.topicId), hidden = items.filter(li => !li.querySelector('input').checked).map(li => li.dataset.topicId);
    if (!reset && items.length && hidden.length === items.length) { topicStatus.textContent = root.lang === 'en' ? 'At least one topic must stay visible.' : 'Minst ett ämne måste synas.'; return; }
    const value = reset ? '' : order.join('.') + '_' + hidden.join('.');
    document.cookie = 'wb_topics=' + value + '; Path=/; SameSite=Lax; Secure; Max-Age=' + (value ? 31536000 : 0);
    history.replaceState(null, '', location.pathname + location.search + '#anpassa');
    location.reload();
  }
  if (list) {
    list.addEventListener('click', event => {
      const button = event.target.closest('[data-move]');
      if (!button) return;
      const li = button.closest('li'), up = button.dataset.move === '-1';
      const other = up ? li.previousElementSibling : li.nextElementSibling;
      if (!other) return;
      if (up) list.insertBefore(li, other); else list.insertBefore(other, li);
      button.focus();
    });
    form.querySelector('[data-topics-save]').addEventListener('click', () => saveTopics(false));
  }
  // The "change under Customise" link and the reload after saving open the panel.
  const disclosure = form.closest('details');
  const openPanel = () => { if (location.hash === '#anpassa' && disclosure) disclosure.open = true; };
  window.addEventListener('hashchange', openPanel);
  document.querySelectorAll('[data-open-look]').forEach(a => a.addEventListener('click', () => { if (disclosure) disclosure.open = true; }));
  openPanel();
  document.querySelector('[data-theme-toggle]')?.addEventListener('click', () => setTimeout(show));
  window.addEventListener('storage', event => { if (event.key === 'wb_look_v1' || event.key === null) show(); });
  show();
})();`;

const pal=Object.entries(palettes).filter(([k])=>k!=='skog');
export const lookStyles=`
${pal.map(([k,[day]])=>`:root:not([data-theme="dark"])[data-palette="${k}"]{--accent:${day};--verified:${day}}`).join('')}
${pal.map(([k,[,night]])=>`:root[data-theme="dark"][data-palette="${k}"]{--accent:${night};--verified:${night}}`).join('')}
:root:not([data-theme="dark"])[data-tone="varm"]{--bg:#f8f5ef;--surface:#fffdf9;--line:#d6cfc3;--muted:#ece6db;--notice-bg:#ece6db;--selection:#e3d6bf}
:root[data-theme="dark"][data-tone="varm"]{--bg:#1a1714;--surface:#24201b;--ink:#f3efe9;--soft:#b9b1a6;--summary:#d6cfc5;--line:#554c42;--muted:#322b24;--notice-bg:#322b24;--selection:#4a3f33}
:root:not([data-theme="dark"])[data-tone="kontrast"]{--bg:#fff;--surface:#fff;--ink:#000;--soft:#2f3434;--summary:#1d2220;--line:#767c7b;--muted:#eceeed;--notice-bg:#eceeed}
:root[data-theme="dark"][data-tone="kontrast"]{--bg:#000;--surface:#0d0f0e;--ink:#fff;--soft:#d3dad6;--summary:#e8ece9;--line:#7f8a84;--muted:#1d2420;--notice-bg:#1d2420}
:root[data-palette]{--verified:var(--accent);--selection:color-mix(in srgb,var(--accent) 26%,var(--bg));--muted:color-mix(in srgb,var(--accent) 9%,var(--bg));--notice-bg:var(--muted)}
:root[data-theme="dark"][data-palette]:not([data-palette="egen"]){--on-accent:color-mix(in srgb,var(--accent) 16%,#000);--muted:color-mix(in srgb,var(--accent) 13%,var(--bg))}
[data-text="l"] main{zoom:1.1}[data-text="xl"] main{zoom:1.22}
[data-images="off"] .story-figure,[data-images="off"] .reader-media{display:none}
[data-reduce="motion"] *{animation:none!important;transition:none!important}[data-reduce="motion"]{scroll-behavior:auto}
.look-disclosure{margin-top:12px}
@media(max-width:700px){.filter-disclosure:has(+.look-disclosure){margin-bottom:0}.look-disclosure{margin-top:0}}
.look{display:grid;gap:16px;padding:10px 0 4px}
.look-set{margin:0;padding:0;border:0;min-width:0}.look-set legend{padding:0;margin-bottom:7px;color:var(--soft);font-size:12px}
.look-choices{display:flex;flex-wrap:wrap;gap:6px}
.look-option{position:relative;display:inline-flex}.look-option input,.look-swatch input[type=radio]{position:absolute;inset:0;margin:0;opacity:0;cursor:pointer}
.look-option span{display:inline-flex;align-items:center;min-height:36px;padding:0 12px;border:1px solid var(--line);border-radius:999px;color:var(--ink);font-size:var(--fs,12px);font-weight:500;line-height:1}
.look-option input:checked+span{border-color:var(--accent);background:var(--accent);color:var(--on-accent)}
.look-option input:focus-visible+span,.look-swatch input:focus-visible+span{outline:2px solid var(--focus);outline-offset:2px}
.look-swatch{position:relative;display:inline-grid;place-items:center;width:40px;height:40px}
.look-swatch span{width:28px;height:28px;border-radius:50%;background:var(--day);box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}
[data-theme="dark"] .look-swatch span{background:var(--night)}
.look-swatch input:checked+span{box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--ink)}
.look-custom span{background:conic-gradient(#d0503c,#d8b23a,#4f9a5a,#3a7fc0,#8a55b8,#d0503c)!important}
.look-custom input[type=color]{position:absolute;right:-4px;bottom:-4px;width:24px;height:24px;padding:0;border:2px solid var(--bg);border-radius:50%;background:var(--surface);cursor:pointer;overflow:hidden}
.look-custom input[type=color]::-webkit-color-swatch-wrapper{padding:0}.look-custom input[type=color]::-webkit-color-swatch{border:0;border-radius:50%}
.look-foot{display:flex;align-items:center;flex-wrap:wrap;gap:6px 14px;color:var(--soft);font-size:12px}
.look-hint{margin:0 0 8px;color:var(--soft);font-size:12px;line-height:1.45}
.look-topic-list{display:grid;gap:0;margin:0 0 10px;padding:0;list-style:none}
.look-topic-list li{display:flex;align-items:center;gap:4px;min-height:44px;padding-left:4px;border-bottom:1px solid var(--line)}
.look-topic-list label{display:flex;align-items:center;gap:10px;flex:1;min-height:44px;color:var(--ink);font-size:13px;cursor:pointer}
.look-topic-list input{width:18px;height:18px;margin:0;accent-color:var(--accent)}
.look-topic-list input:not(:checked)+span{color:var(--soft);text-decoration:line-through}
.look-move{width:40px;height:40px;border:1px solid transparent;border-radius:50%;background:transparent;color:var(--ink);font:inherit;font-size:15px;cursor:pointer}.look-move:hover{border-color:var(--line)}
.look-topic-list li:first-child [data-move="-1"],.look-topic-list li:last-child [data-move="1"]{visibility:hidden}
.hidden-topics{margin:8px 0 0;color:var(--soft);font-size:13px}
.look-reset{min-height:36px;padding:0 12px;border:1px solid var(--line);border-radius:999px;background:transparent;color:var(--ink);font:inherit;cursor:pointer}.look-reset:hover{border-color:var(--ink)}
`;
