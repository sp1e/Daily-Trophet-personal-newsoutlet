import {themeBoot,themeToggle,themeStyles,themeClient} from './theme.js';
import styles from './styles.js';
import {chatBlock,chatStyles} from './chat.js';
import {esc,brandMark,languageLinks} from './view.js';
import {keepDays} from './deep-dive.js';

// The reader's own deep dives (worker/deep-dive.js), listed with the reader key in this browser.
// The page itself holds no reader data; the client fetches the list and renders it as text.
const copy={
  sv:{title:'Mina fördjupningar',back:'Till nyheterna',lead:`Fördjupningarna som din AI-assistent har sparat åt dig de senaste ${keepDays} dagarna. De hör till läsarnyckeln i den här webbläsaren och syns bara för dig.`,
    loading:'Hämtar dina fördjupningar…',empty:'Du har inga sparade fördjupningar. Öppna en artikel och tryck på Fördjupa med Claude.',failed:'Fördjupningarna kunde inte hämtas. Ladda om sidan om en stund.',
    deepDive:'Fördjupning',saved:'sparad',story:'Artikeln på Daily Trophet',original:'Originalartikeln',gone:'Fördjupningen finns inte längre.',failedOne:'Fördjupningen kunde inte hämtas. Öppna den igen om en stund.',
    unchecked:'Daily Trophet har inte granskat texten. Kontrollera källorna.',sources:'Källor',remove:'Ta bort',removeFailed:'Fördjupningen kunde inte tas bort. Försök igen.',
    device:'Fördjupningar från en annan enhet syns här när du har flyttat läsarnyckeln. Det gör du på en artikelsida under Fördjupning.',noscript:'Listan kräver JavaScript.'},
  en:{title:'My deep dives',back:'Back to the news',lead:`The deep dives your AI assistant has saved for you in the last ${keepDays} days. They belong to the reader key in this browser and only you can see them.`,
    loading:'Fetching your deep dives…',empty:'You have no saved deep dives. Open a story and press Deep dive with Claude.',failed:'Your deep dives could not be fetched. Reload the page in a moment.',
    deepDive:'Deep dive',saved:'saved',story:'The story on Daily Trophet',original:'The original article',gone:'This deep dive no longer exists.',failedOne:'The deep dive could not be fetched. Open it again in a moment.',
    unchecked:'Daily Trophet has not reviewed this text. Check the sources.',sources:'Sources',remove:'Delete',removeFailed:'The deep dive could not be deleted. Try again.',
    device:'Deep dives from another device appear here once you have moved the reader key. You do that on a story page, under Deep dive.',noscript:'The list needs JavaScript.'}
};

export function minePage(l) {
  const t=copy[l],state=JSON.stringify({lang:l,copy:t}).replace(/</g,'\\u003c');
  return `<!doctype html><html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t.title} — Daily Trophet</title><meta name="robots" content="noindex"><link rel="icon" href="/favicon.svg"><script>${themeBoot}</script><style>${styles}${themeStyles}${chatStyles}</style></head><body class="site editorial connect-page mine-page" data-design="stillhet"><a class="skip" href="#mine">${t.title}</a>`
    +`<header class="container masthead"><a class="brand" href="/?lang=${l}" aria-label="Daily Trophet">${brandMark}<span class="brand-name">Daily Trophet<span class="brand-period">.</span></span></a><div class="utility"><a href="/?lang=${l}#briefing">← ${t.back}</a><div class="utility-tools">${themeToggle(l)}${languageLinks(l,code=>'/mine?lang='+code)}</div></div></header><div class="container connect-nav"><nav class="article-nav"><a href="/?lang=${l}#briefing">← ${t.back}</a></nav></div>`
    +`<main class="container"><article id="mine" class="connect"><h1>${t.title}</h1><p class="lead">${esc(t.lead)}</p>`
    +`<p class="summary-status" id="mine-status" role="status"></p><ol class="mine-list" id="mine-list" hidden></ol><p class="summary-caption">${esc(t.device)}</p>`
    +`<noscript><p class="summary-status">${t.noscript}</p></noscript></article></main>`
    +`<footer><div class="container"><span class="footer-logo">Daily Trophet</span><a href="/connect?lang=${l}">${l==='sv'?'Anslut Claude eller Codex (MCP)':'Connect Claude or Codex (MCP)'}</a></div></footer>`
    +`<script type="application/json" id="mine-state">${state}</script><script>${themeClient}</script><script>${mineClient}</script>${chatBlock(l,null)}</body></html>`;
}

// Lists the reader's deep dives and loads one text when the reader opens it. Stored text is only ever set as text.
export const mineClient=String.raw`(() => {
  const config = JSON.parse(document.getElementById('mine-state').textContent), t = config.copy, l = config.lang;
  const list = document.getElementById('mine-list'), status = document.getElementById('mine-status');
  const keyPattern = /^rk_[A-Za-z0-9_-]{43}$/;
  let key = null;
  try { key = localStorage.getItem('wb_reader_v1'); } catch (_) {}
  const api = (method, path) => fetch(path, { method, credentials: 'same-origin', cache: 'no-store', headers: { 'X-Reader-Key': key }, signal: AbortSignal.timeout(10000) });
  const element = (tag, cls, content) => { const e = document.createElement(tag); if (cls) e.className = cls; if (content) e.textContent = content; return e; };
  const safeLink = (url, label) => { try { const u = new URL(url); if (u.protocol !== 'https:' || u.username || u.password) return null; const a = element('a', '', label); a.href = u.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; } catch (_) { return null; } };
  const when = value => { const d = new Date(value); return Number.isFinite(d.getTime()) ? d.toLocaleString(l === 'sv' ? 'sv-SE' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : ''; };
  const note = text => element('p', 'summary-status', text);

  // [n] markers become links to the numbered source of this entry; everything else stays text.
  function paragraph(text, count, prefix) {
    const p = element('p');
    for (const part of text.split(/(\[\d{1,2}\])/)) {
      const n = /^\[(\d{1,2})\]$/.exec(part);
      if (n && Number(n[1]) >= 1 && Number(n[1]) <= count) { const a = element('a', 'deep-dive-cite', part); a.href = '#' + prefix + n[1]; p.append(a); }
      else if (part) p.append(part);
    }
    return p;
  }
  async function load(entry, body, prefix, item) {
    body.dataset.loaded = '1';
    body.replaceChildren(note(t.loading));
    try {
      const response = await api('GET', '/api/deep-dive?' + new URLSearchParams({ url: entry.url }));
      if (!response.ok) throw Error(response.status);
      const full = (await response.json()).entry;
      if (!full) { body.replaceChildren(note(t.gone)); return; }
      const sources = Array.isArray(full.sources) ? full.sources : [], text = element('div', 'deep-dive-text'), cited = element('ol', 'summary-citations deep-dive-sources');
      for (const block of String(full.text || '').split(/\n\s*\n/)) if (block.trim()) text.append(paragraph(block.trim(), sources.length, prefix));
      // The host name comes from the address itself, so a label cannot pass one site off as another.
      sources.forEach((s, i) => { const li = element('li'); li.id = prefix + (i + 1); let host = ''; try { host = ' (' + new URL(s.url).hostname + ')'; } catch (_) {} const label = s.publisher + ': ' + s.title + host; li.append(safeLink(s.url, label + ' ↗') || label); cited.append(li); });
      const remove = element('button', 'deep-dive-remove', t.remove); remove.type = 'button';
      remove.addEventListener('click', async () => {
        remove.disabled = true;
        try { const r = await api('DELETE', '/api/deep-dive?' + new URLSearchParams({ url: entry.url })); if (!r.ok) throw Error(r.status); item.remove(); if (!list.children.length) { list.hidden = true; status.textContent = t.empty; } }
        catch (_) { remove.disabled = false; body.append(note(t.removeFailed)); }
      });
      body.replaceChildren(element('h3', '', String(full.title || '')), text, element('p', 'deep-dive-label', t.unchecked), element('h4', '', t.sources), cited, remove);
    } catch (_) { delete body.dataset.loaded; body.replaceChildren(note(t.failedOne)); }
  }
  function render(entries) {
    if (!entries.length) { status.textContent = t.empty; return; }
    list.replaceChildren(...entries.map((entry, index) => {
      const item = element('li', 'mine-entry'), details = element('details'), summary = element('summary'), body = element('div', 'mine-body');
      const story = entry.story && entry.story.title ? entry.story : null;
      const meta = [story && story.source, story ? t.deepDive + ': ' + entry.title : '', t.saved + ' ' + when(entry.savedAt)].filter(Boolean).join(' · ');
      summary.append(element('span', 'mine-title', story ? story.title : String(entry.title || '')), element('span', 'mine-meta', meta));
      details.append(summary, body);
      details.addEventListener('toggle', () => { if (details.open && !body.dataset.loaded) load(entry, body, 'mine-' + index + '-source-', item); });
      // The story page only exists while the story is in the current edition; after that the original article is the link.
      const links = element('p', 'mine-links'), page = element('a', '', t.story);
      page.href = '/article?' + new URLSearchParams({ url: entry.url, lang: l }) + '#deep-dive';
      const original = entry.inEdition ? page : safeLink(entry.url, t.original + ' ↗');
      if (original) links.append(original);
      item.append(details, links);
      return item;
    }));
    list.hidden = false;
    status.textContent = '';
  }
  if (!key || !keyPattern.test(key)) { status.textContent = t.empty; return; }
  status.textContent = t.loading;
  api('GET', '/api/deep-dive/list')
    .then(r => { if (!r.ok) throw Error(r.status); return r.json(); })
    .then(body => render(Array.isArray(body.entries) ? body.entries : []))
    .catch(() => { status.textContent = t.failed; });
})();`;
