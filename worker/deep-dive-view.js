// The deep-dive section on a story page. The reader's own AI assistant writes the text over MCP
// (save_deep_dive in mcp.js); the browser keeps the reader key and shows the text as plain text.
import {keepDays} from './deep-dive.js';
import {chatOpenButton} from './chat.js';

const copy={
  sv:{title:'Fördjupning',intro:`Låt din egen AI-assistent söka i öppna källor och skriva en genomgång av nyheten med källhänvisningar. Den använder ditt eget abonnemang. Texten sparas här i ${keepDays} dagar och syns bara för dig.`,
    start:'Fördjupa med Claude',copyTask:'Kopiera uppdraget',other:'Använder du Codex eller Claude Code? Kopiera uppdraget och klistra in det där. Starta Codex med <code>codex --search</code> så att den kan söka på webben.',
    needs:'Kräver att Daily Trophet är anslutet i din AI-assistent.',connect:'Så ansluter du',mine:'Mina fördjupningar',taskLabel:'Uppdraget till din AI-assistent',
    waiting:'Väntar på fördjupningen. Den visas här när din AI-assistent har sparat den, oftast inom några minuter.',copied:'Uppdraget är kopierat. Klistra in det i Codex, Claude Code eller Claude.',copyFailed:'Kopieringen fungerade inte. Markera uppdraget nedan och kopiera det själv.',
    failed:'Fördjupningen kunde inte förberedas. Försök igen om en stund.',stopped:'Ingen fördjupning har kommit än. Den visas här när du laddar om sidan efter att din AI-assistent har sparat den.',
    written:'Skriven av din AI-assistent från öppna källor',saved:'sparad',unchecked:'Daily Trophet har inte granskat texten. Kontrollera källorna.',sources:'Källor',remove:'Ta bort fördjupningen',removed:'Fördjupningen är borttagen.',removeFailed:'Fördjupningen kunde inte tas bort. Försök igen.',
    device:'Läs dina fördjupningar på en annan enhet',deviceText:'Fördjupningarna hör till en läsarnyckel som bara finns i den här webbläsaren. Kopiera nyckeln och klistra in den på den andra enheten. Den som har nyckeln kan läsa dina fördjupningar, så dela den inte.',
    copyKey:'Kopiera nyckeln',keyCopied:'Nyckeln är kopierad.',keyLabel:'Nyckel från en annan enhet',useKey:'Använd nyckeln',keyUsed:'Nyckeln används nu i den här webbläsaren.',badKey:'Nyckeln ska börja med rk_ och ha 46 tecken.',
    noscript:'Fördjupningen kräver JavaScript.',
    task:(url,ticket)=>`Fördjupa en nyhet åt mig med Daily Trophet-anslutningen (MCP).\n\n1. Hämta artikeln med verktyget get_story, url: ${url}\n2. Sök på webben efter öppna källor om samma händelse och läs dem.\n3. Skriv en fördjupning på svenska, 300–800 ord. Hänvisa till källorna med [1], [2] och så vidare efter varje påstående, och skriv ut vad som är obekräftat. Återge eller rekonstruera aldrig text bakom en betalvägg.\n4. Spara texten med verktyget save_deep_dive, ticket: ${ticket}, url: ${url}`},
  en:{title:'Deep dive',intro:`Let your own AI assistant search open sources and write an account of the story with citations. It uses your own subscription. The text is kept here for ${keepDays} days and only you can see it.`,
    start:'Deep dive with Claude',copyTask:'Copy the task',other:'Using Codex or Claude Code? Copy the task and paste it there. Start Codex with <code>codex --search</code> so it can search the web.',
    needs:'Daily Trophet must be connected in your AI assistant.',connect:'How to connect',mine:'My deep dives',taskLabel:'The task for your AI assistant',
    waiting:'Waiting for the deep dive. It appears here once your AI assistant has saved it, usually within a few minutes.',copied:'The task is copied. Paste it into Codex, Claude Code or Claude.',copyFailed:'Copying did not work. Select the task below and copy it yourself.',
    failed:'The deep dive could not be prepared. Try again in a moment.',stopped:'No deep dive has arrived yet. It appears here when you reload the page after your AI assistant has saved it.',
    written:'Written by your AI assistant from open sources',saved:'saved',unchecked:'Daily Trophet has not reviewed this text. Check the sources.',sources:'Sources',remove:'Delete the deep dive',removed:'The deep dive is deleted.',removeFailed:'The deep dive could not be deleted. Try again.',
    device:'Read your deep dives on another device',deviceText:'Your deep dives belong to a reader key that only exists in this browser. Copy the key and paste it on the other device. Anyone with the key can read your deep dives, so do not share it.',
    copyKey:'Copy the key',keyCopied:'The key is copied.',keyLabel:'Key from another device',useKey:'Use the key',keyUsed:'This browser now uses the key.',badKey:'The key starts with rk_ and has 46 characters.',
    noscript:'The deep dive needs JavaScript.',
    task:(url,ticket)=>`Write a deep dive on a news story for me with the Daily Trophet connector (MCP).\n\n1. Fetch the story with the get_story tool, url: ${url}\n2. Search the web for open sources about the same event and read them.\n3. Write a deep dive in English, 300–800 words. Cite the sources with [1], [2] and so on after each claim, and say what is unconfirmed. Never reproduce or reconstruct text behind a paywall.\n4. Save it with the save_deep_dive tool, ticket: ${ticket}, url: ${url}`}
};

// Static markup; the client fills in the result and shows the controls when JavaScript runs.
export function deepDiveSection(l) {
  const t=copy[l];
  return `<section class="open-summary deep-dive" id="deep-dive" aria-labelledby="deep-dive-title"><h2 id="deep-dive-title">${t.title}</h2><p class="deep-dive-intro">${t.intro}</p>`
    +`<div class="deep-dive-result" id="deep-dive-result" hidden></div>`
    +`<div class="deep-dive-actions" id="deep-dive-actions" hidden>${chatOpenButton(l)}<a id="deep-dive-start" href="https://claude.ai/new" target="_blank" rel="noopener noreferrer">${t.start} ↗</a><button type="button" id="deep-dive-copy">${t.copyTask}</button></div>`
    +`<p class="summary-status" id="deep-dive-status" role="status"></p>`
    +`<div class="deep-dive-task" id="deep-dive-task" hidden><p class="summary-caption" id="deep-dive-task-label">${t.taskLabel}</p><pre aria-labelledby="deep-dive-task-label" tabindex="0"></pre></div>`
    +`<p class="summary-caption deep-dive-other" id="deep-dive-other" hidden>${t.other}</p>`
    +`<p class="summary-caption">${t.needs} <a href="/connect?lang=${l}">${t.connect}</a> · <a href="/mine?lang=${l}">${t.mine}</a></p>`
    +`<details class="deep-dive-device" id="deep-dive-device" hidden><summary>${t.device}</summary><p>${t.deviceText}</p><button type="button" id="deep-dive-copy-key" hidden>${t.copyKey}</button><form id="deep-dive-key-form"><label for="deep-dive-key">${t.keyLabel}</label><input id="deep-dive-key" autocomplete="off" spellcheck="false" maxlength="60"><button type="submit">${t.useKey}</button></form><p class="summary-status" id="deep-dive-key-status" role="status"></p></details>`
    +`<noscript><p class="summary-status">${t.noscript}</p></noscript></section>`;
}
// The task is sent in two parts around the ticket, which only the browser knows.
export function deepDiveState(l,url) {
  const t=copy[l];
  return {lang:l,url,copy:Object.fromEntries(Object.entries(t).filter(([,v])=>typeof v==='string')),task:t.task(url,'').split('')};
}

// Runs on the story page. The reader key lives in localStorage (wb_reader_v1) and only goes to this site, in a header.
export const deepDiveClient=String.raw`(() => {
  const config = JSON.parse(document.getElementById('deep-dive-state').textContent), t = config.copy, l = config.lang;
  const $ = id => document.getElementById(id);
  const status = $('deep-dive-status'), result = $('deep-dive-result'), start = $('deep-dive-start');
  const keyName = 'wb_reader_v1', keyPattern = /^rk_[A-Za-z0-9_-]{43}$/;
  let memoryKey = null, ticket = null, registered = null, polling = null, deadline = 0;
  const random = bytes => { const a = crypto.getRandomValues(new Uint8Array(bytes)); return btoa(String.fromCharCode(...a)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); };
  // memoryKey covers both a blocked read and a write that failed (full storage), so this page keeps one key.
  function storedKey() { try { const k = localStorage.getItem(keyName); return k && keyPattern.test(k) ? k : memoryKey; } catch (_) { return memoryKey; } }
  function readerKey() {
    let key = storedKey();
    if (key) return key;
    key = 'rk_' + random(32);
    memoryKey = key; // Used for this page when storage is blocked.
    try { localStorage.setItem(keyName, key); } catch (_) {}
    return key;
  }
  const api = (method, path, key, body) => fetch(path, { method, credentials: 'same-origin', cache: 'no-store', headers: { 'X-Reader-Key': key, ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body), keepalive: true } : {}), signal: AbortSignal.timeout(10000) });
  const element = (tag, cls, content) => { const e = document.createElement(tag); if (cls) e.className = cls; if (content) e.textContent = content; return e; };
  const safeLink = (url, label) => { try { const u = new URL(url); if (u.protocol !== 'https:' || u.username || u.password) return null; const a = element('a', '', label); a.href = u.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; } catch (_) { return null; } };

  // Plain text only: [n] markers become links to the numbered source, everything else stays text.
  function paragraph(text, count) {
    const p = element('p');
    for (const part of text.split(/(\[\d{1,2}\])/)) {
      const n = /^\[(\d{1,2})\]$/.exec(part);
      if (n && Number(n[1]) >= 1 && Number(n[1]) <= count) { const a = element('a', 'deep-dive-cite', part); a.href = '#deep-dive-source-' + n[1]; p.append(a); }
      else if (part) p.append(part);
    }
    return p;
  }
  function render(entry) {
    const sources = Array.isArray(entry.sources) ? entry.sources : [];
    const saved = new Date(entry.savedAt), when = Number.isFinite(saved.getTime()) ? ' · ' + t.saved + ' ' + saved.toLocaleString(l === 'sv' ? 'sv-SE' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '';
    const body = element('div', 'deep-dive-text');
    for (const block of String(entry.text || '').split(/\n\s*\n/)) if (block.trim()) body.append(paragraph(block.trim(), sources.length));
    const list = element('ol', 'summary-citations deep-dive-sources');
    // The host name comes from the address itself, so a label cannot pass one site off as another.
    sources.forEach((s, i) => { const li = element('li'); li.id = 'deep-dive-source-' + (i + 1); let host = ''; try { host = ' (' + new URL(s.url).hostname + ')'; } catch (_) {} const label = s.publisher + ': ' + s.title + host; const link = safeLink(s.url, label + ' ↗'); li.append(link || label); list.append(li); });
    const remove = element('button', 'deep-dive-remove', t.remove); remove.type = 'button'; remove.addEventListener('click', removeEntry);
    result.replaceChildren(element('p', 'deep-dive-label', t.written + when), element('h3', '', String(entry.title || '')), body, element('p', 'deep-dive-label', t.unchecked), element('h4', '', t.sources), list, remove);
    result.hidden = false;
  }
  async function fetchEntry() {
    const key = storedKey();
    if (!key) return false;
    try {
      const response = await api('GET', '/api/deep-dive?' + new URLSearchParams({ url: config.url }), key);
      if (!response.ok) return false;
      const { entry } = await response.json();
      if (!entry) { result.hidden = true; result.replaceChildren(); return false; }
      render(entry);
      return true;
    } catch (_) { return false; }
  }
  async function removeEntry(event) {
    const button = event.currentTarget, key = storedKey();
    if (!key) return;
    button.disabled = true;
    try { const response = await api('DELETE', '/api/deep-dive?' + new URLSearchParams({ url: config.url }), key); if (!response.ok) throw Error(); result.hidden = true; result.replaceChildren(); status.textContent = t.removed; }
    catch (_) { button.disabled = false; status.textContent = t.removeFailed; }
  }
  function stopPolling(message) { clearInterval(polling); polling = null; status.textContent = message; }
  async function poll() {
    if (document.visibilityState === 'hidden') return;
    if (await fetchEntry()) { ticket = null; return stopPolling(''); } // A ticket works once; the next click makes a new one.
    if (Date.now() > deadline) stopPolling(t.stopped);
  }
  function waitForEntry() { deadline = Date.now() + 20 * 60000; status.textContent = t.waiting; if (!polling) polling = setInterval(poll, 15000); }

  // One ticket per page view. It is made at once, so the link opens synchronously; the site learns it in the background.
  // show is false when the chat borrows the ticket: the task then goes to Claude, not into the box on the page.
  function prepare(show = true) {
    const key = readerKey();
    if (!ticket) {
      ticket = 'dt_' + random(16);
      const task = config.task.join(ticket);
      start.href = 'https://claude.ai/new?' + new URLSearchParams({ q: task });
      $('deep-dive-task').querySelector('pre').textContent = task;
      registered = api('POST', '/api/deep-dive/ticket', key, { ticket, url: config.url, lang: l }).then(r => { if (!r.ok) throw Error(r.status); }).catch(() => { ticket = null; status.textContent = t.failed; throw Error('ticket'); });
    }
    if (show) $('deep-dive-task').hidden = false;
    refreshDevice();
    return registered;
  }
  const open = event => { if (event.type === 'auxclick' && event.button !== 1) return; prepare().then(waitForEntry, () => {}); };
  start.addEventListener('click', open);
  start.addEventListener('auxclick', open);
  // "Open in new tab" from the context menu and dragging the link use start.href without a click: give it a ticket first.
  const ready = () => { prepare().then(waitForEntry, () => {}); };
  start.addEventListener('contextmenu', ready);
  start.addEventListener('dragstart', ready);
  $('deep-dive-copy').addEventListener('click', async () => {
    // Copy inside the click itself: Safari refuses clipboard writes after a network wait.
    const pending = prepare(), task = $('deep-dive-task').querySelector('pre').textContent;
    let copied = false;
    try { await navigator.clipboard.writeText(task); copied = true; } catch (_) {}
    try { await pending; } catch (_) { return; }
    status.textContent = copied ? t.copied : t.copyFailed;
    if (copied) setTimeout(waitForEntry, 4000);
  });

  // Moving the reader key between devices is the whole account.
  const keyStatus = $('deep-dive-key-status'), copyKey = $('deep-dive-copy-key');
  function refreshDevice() { copyKey.hidden = !storedKey() || !navigator.clipboard; }
  copyKey.addEventListener('click', async () => { try { await navigator.clipboard.writeText(storedKey()); keyStatus.textContent = t.keyCopied; } catch (_) {} });
  $('deep-dive-key-form').addEventListener('submit', event => {
    event.preventDefault();
    const value = $('deep-dive-key').value.trim();
    if (!keyPattern.test(value)) { keyStatus.textContent = t.badKey; return; }
    memoryKey = value; ticket = null;
    try { localStorage.setItem(keyName, value); } catch (_) {}
    $('deep-dive-key').value = ''; keyStatus.textContent = t.keyUsed; refreshDevice(); fetchEntry();
  });
  document.addEventListener('visibilitychange', () => { if (polling && document.visibilityState === 'visible') poll(); });
  $('deep-dive-actions').hidden = false; $('deep-dive-other').hidden = false; $('deep-dive-device').hidden = false;
  // The chat panel (worker/chat.js) borrows the ticket for its own deep dive and asks for the saved text when Claude is done.
  window.dailyTrophetDeepDive = {
    task: () => prepare(false).then(() => $('deep-dive-task').querySelector('pre').textContent),
    check: async () => { const found = await fetchEntry(); if (found) { ticket = null; stopPolling(''); } return found; }
  };
  refreshDevice(); fetchEntry();
})();`;
