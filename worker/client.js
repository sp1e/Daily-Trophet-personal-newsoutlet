import {themeClient} from './theme.js';
import {lookClient} from './look.js';
// Browser-local read receipts; reading an original article link is the explicit trigger.
const readClient = String.raw`(() => {
  const state = JSON.parse(document.getElementById('brief-state').textContent);
  const key = 'wb_read_v1';
  // Stories drawn on this page stay readable after a newer edition replaces state.stories.
  const rendered = new Set(state.stories.map(s => s.url));
  let read = {};
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '{}');
      if (saved && typeof saved === 'object' && !Array.isArray(saved)) read = saved;
    } catch (_) { /* The page still works when browser storage is restricted. */ }
  }
  function refresh() {
    document.querySelectorAll('[data-unread-category]').forEach(link => {
      const category = link.dataset.unreadCategory;
      const count = state.stories.filter(s => (category === 'all' || s.category === category) && !Object.hasOwn(read, s.url)).length;
      link.querySelector('[data-unread-dot]').hidden = count === 0;
      link.querySelector('[data-unread-text]').textContent = count ? (state.lang === 'sv' ? ', ' + count + ' olästa artiklar' : ', ' + count + ' unread stories') : '';
    });
    document.querySelectorAll('[data-story-url]').forEach(article => {
      article.dataset.read = Object.hasOwn(read, article.dataset.storyUrl) ? 'true' : 'false';
    });
  }
  function opened(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const link = event.target.closest('a[data-read-story]');
    if (!link) return;
    const url = link.dataset.readStory;
    if (!rendered.has(url) && !state.stories.some(s => s.url === url)) return;
    load(); // Merge receipts from other tabs before writing.
    read[url] = Date.now();
    const entries = Object.entries(read).filter(([url,time]) => typeof time === 'number').sort((a,b) => b[1]-a[1]).slice(0,5000);
    read = Object.fromEntries(entries);
    try { localStorage.setItem(key, JSON.stringify(read)); } catch (_) {}
    refresh();
  }
  function expireBreaking() {
    const items = Array.from(document.querySelectorAll('[data-breaking-until]'));
    items.forEach(item => { item.hidden = Date.parse(item.dataset.breakingUntil) <= Date.now(); });
    // The box is only rendered with marked stories; it goes away when the last one expires.
    if (items.length && items.every(item => item.hidden)) {
      const box = document.querySelector('.breaking');
      if (box) box.remove();
    }
  }
  let lastPoll = 0;
  async function checkEdition() {
    expireBreaking();
    if (document.visibilityState === 'hidden' || Date.now() - lastPoll < 60000) return;
    lastPoll = Date.now();
    try {
      const response = await fetch('/api/briefing', { credentials:'same-origin', cache:'no-store' });
      if (!response.ok) return;
      const data = await response.json();
      if (!Array.isArray(data.stories) || data.updatedAt === state.updatedAt) return;
      state.stories = data.stories.map(s => ({url:s.url,category:s.category}));
      refresh();
      document.getElementById('edition-update').hidden = false;
    } catch (_) { /* Retry on the next interval without interrupting reading. */ }
  }
  load();
  if(state.activeStory){read[state.activeStory]=Date.now();try{localStorage.setItem(key,JSON.stringify(read));}catch(_) {}}
  refresh(); expireBreaking();
  setInterval(checkEdition, 300000);
  document.addEventListener('visibilitychange', checkEdition);
  document.addEventListener('click', opened);
  document.addEventListener('auxclick', opened);
  window.addEventListener('storage', event => { if (event.key === key || event.key === null) { read={}; load(); refresh(); } });
  window.addEventListener('pageshow', () => { read={}; load(); refresh(); });
})();`;

// "New" marks follow the reader's previous visit when the browser remembers one; otherwise they show
// what entered this edition. The baseline stays fixed for the browser session, so moving between topics keeps the marks.
export const visitClient = String.raw`(() => {
  const state = JSON.parse(document.getElementById('brief-state').textContent);
  const key = 'wb_visit_v1';
  let since;
  try {
    since = sessionStorage.getItem(key);
    if (!since) { since = localStorage.getItem(key) || 'none'; sessionStorage.setItem(key, since); }
    localStorage.setItem(key, new Date().toISOString());
  } catch (_) { return; /* Without storage the edition's own marks stay. */ }
  const after = Date.parse(since);
  if (!Number.isFinite(after)) return;
  const fresh = new Set(state.stories.filter(s => s.firstSeen && Date.parse(s.firstSeen) > after).map(s => s.url));
  const shown = new Set();
  document.querySelectorAll('[data-new-badge]').forEach(badge => {
    const url = badge.closest('[data-story-url]').dataset.storyUrl;
    badge.hidden = !fresh.has(url);
    if (!badge.hidden) shown.add(url);
  });
  const note = document.getElementById('new-note');
  if (!note) return;
  note.hidden = !shown.size;
  note.textContent = shown.size ? ' · ' + shown.size + (state.lang === 'sv' ? ' nya sedan ditt senaste besök' : ' new since your last visit') : '';
})();`;

export const mobileDisclosures = String.raw`(() => {
  const sections = document.querySelectorAll('[data-mobile-disclosure]');
  if (!sections.length || !window.matchMedia) return;
  const mobile = window.matchMedia('(max-width: 700px)');
  const apply = () => { sections.forEach(section => { section.open = !mobile.matches; }); };
  apply();
  mobile.addEventListener('change', apply);
})();`;
// On a phone the topic strip scrolls sideways: show the current topic and let the search button open the filters.
export const topicStrip = String.raw`(() => {
  const strip = document.querySelector('.topics-strip');
  if (!strip) return;
  const nav = strip.querySelector('.nav'), active = nav && nav.querySelector('a.active');
  if (active && nav.scrollWidth > nav.clientWidth) nav.scrollLeft += active.getBoundingClientRect().left - nav.getBoundingClientRect().left - 8;
  // Browsers leave a half-visible link where it is on focus; keep a focused topic clear of the faded edge.
  if (nav) nav.addEventListener('focusin', event => {
    const link = event.target.closest('a');
    if (!link) return;
    const box = nav.getBoundingClientRect(), item = link.getBoundingClientRect();
    if (item.right > box.right - 32) nav.scrollLeft += item.right - box.right + 32;
    else if (item.left < box.left) nav.scrollLeft -= box.left - item.left + 8;
  });
  const button = strip.querySelector('.strip-search'), filters = document.getElementById('search'), input = document.getElementById('news-search');
  if (!button || !filters) return;
  button.addEventListener('click', event => {
    event.preventDefault();
    filters.open = true;
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    filters.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    if (input) input.focus({ preventScroll: true });
  });
})();`;
// Hide a publisher image that fails to load instead of leaving an empty frame.
export const mediaClient = String.raw`(() => {
  const drop = img => {
    const figure = img.closest('.story-figure, .reader-media');
    if (!figure) return;
    const story = figure.closest('.has-media');
    if (story) story.classList.remove('has-media');
    figure.remove();
  };
  document.addEventListener('error', event => { const target = event.target; if (target && target.tagName === 'IMG') drop(target); }, true);
  document.querySelectorAll('.story-figure img, .reader-media img').forEach(img => { if (img.loading !== 'lazy' && img.complete && img.naturalWidth === 0) drop(img); });
})();`;

// Pointing at a finished topic drawing plays it again.
export const emblemReplay = String.raw`(() => {
  const toggle = document.querySelector('[data-emblem-toggle]');
  // The pause button stops both globes; the choice is kept in wb_motion_v1 where storage allows.
  if (toggle) {
    const root = document.documentElement;
    if (root.dataset.motion === 'paused') toggle.setAttribute('aria-pressed', 'true');
    toggle.addEventListener('click', () => {
      const paused = toggle.getAttribute('aria-pressed') !== 'true';
      toggle.setAttribute('aria-pressed', String(paused));
      if (paused) root.dataset.motion = 'paused'; else delete root.dataset.motion;
      try { localStorage.setItem('wb_motion_v1', paused ? 'paused' : 'running'); } catch (_) {}
    });
  }
  const art = document.querySelector('[data-emblem]');
  if (!art || !art.getAnimations) return;
  art.addEventListener('pointerenter', () => {
    const animations = art.getAnimations({ subtree: true });
    if (!animations.length || animations.some(a => a.playState === 'running')) return;
    animations.forEach(a => { a.cancel(); a.play(); });
  });
})();`;
export default themeClient + "\n" + readClient + "\n" + mobileDisclosures + "\n" + topicStrip + "\n" + mediaClient + "\n" + emblemReplay + "\n" + lookClient;
