// The chat panel on a story page. It slides in from the right and talks to the reader's own Claude Code
// through the local bridge (scripts/claude-bridge.mjs) on 127.0.0.1. The site itself never calls a model.
export const bridgeAddress='http://127.0.0.1:8771';
// The page the bridge allows without --origin (defaultOrigins in scripts/claude-bridge.mjs).
export const siteOrigin='https://nyheter.sp1e.se';

const copy={
  sv:{open:'Fördjupa i chatten',tab:'Öppna chatten med Claude',connect:'Koppla Claude',linked:'Claude är kopplad',mcp:'Vill du hellre använda Claude.ai eller Codex?',mcpLink:'Anslut via MCP',title:'Chatt med din Claude',close:'Stäng chatten',
    intro:'Claude Code på den här datorn svarar, med ditt eget abonnemang. Claude får söka på webben och använda Daily Trophets verktyg, inget annat på datorn.',
    unchecked:'Daily Trophet har inte granskat svaren. Kontrollera källorna.',
    dive:'Fördjupa nyheten',label:'Fråga om nyheten',send:'Skicka',stop:'Avbryt',you:'Du',claude:'Claude',
    checking:'Letar efter Claude på den här datorn…',connected:'Ansluten till Claude på den här datorn.',
    setupTitle:'Starta bryggan till Claude',setupText:'Chatten når Claude Code genom ett litet program på din dator. Du behöver Node.js och vara inloggad i Claude Code.',
    step1:'Hämta programmet:',download:'claude-bridge.mjs',step2:'Öppna en terminal i mappen där filen hamnade och kör:',
    step3:'Låt terminalen stå öppen och tryck på Försök igen. Frågar webbläsaren om sidan får nå enheter i det lokala nätverket: tillåt det.',
    retry:'Försök igen',copyCommand:'Kopiera',copied:'Kopierat',selected:'Markerad',
    thinking:'Claude arbetar…',search:'Söker på webben…',fetch:'Läser en källa…',story:'Hämtar artikeln…',save:'Sparar fördjupningen…',other:'Använder Daily Trophet…',
    saved:'Fördjupningen är sparad.',show:'Visa den på sidan',diveFailed:'Fördjupningen kunde inte förberedas. Försök igen om en stund.',
    busy:'Claude arbetar redan med en annan fråga. Vänta tills den är klar.',lost:'Anslutningen till Claude bröts. Kontrollera att bryggan körs och försök igen.',
    noClaude:'Bryggan hittar inte Claude Code. Installera Claude Code, logga in och starta bryggan igen.',restarted:'Bryggan har startats om, så samtalet börjar om. Skicka frågan igen.',
    timeout:'Claude svarade inte inom 10 minuter. Försök igen.',failed:'Claude kunde inte svara.',stopped:'Avbrutet.',
    login:'Claude Code är inte inloggat. Kör claude i en terminal, logga in och försök igen.',said:'Claude Code svarade:',
    hint:'Fråga om nyheten eller klistra in en bild (Ctrl+V)',image:'Inklistrad bild',removeImage:'Ta bort bilden',tooMany:'Högst fyra bilder per fråga.',
    imageFailed:'Bilden kunde inte läsas. Prova en skärmbild i PNG eller JPEG.',imageRefused:'Bryggan tog inte emot bilden. Använd PNG, JPEG, GIF eller WebP.',
    tooLarge:'Frågan är för stor. Ta bort en bild och försök igen.',oldBridge:'Din brygga är en äldre version som inte tar emot bilder. Hämta claude-bridge.mjs igen och starta om den.'},
  en:{open:'Deep dive in the chat',tab:'Open the chat with Claude',connect:'Connect Claude',linked:'Claude is connected',mcp:'Rather use Claude.ai or Codex?',mcpLink:'Connect over MCP',title:'Chat with your Claude',close:'Close the chat',
    intro:'Claude Code on this computer answers, with your own subscription. Claude may search the web and use Daily Trophet’s tools, nothing else on the computer.',
    unchecked:'Daily Trophet has not reviewed the answers. Check the sources.',
    dive:'Deep dive on this story',label:'Ask about the story',send:'Send',stop:'Stop',you:'You',claude:'Claude',
    checking:'Looking for Claude on this computer…',connected:'Connected to Claude on this computer.',
    setupTitle:'Start the bridge to Claude',setupText:'The chat reaches Claude Code through a small program on your computer. You need Node.js and to be signed in to Claude Code.',
    step1:'Download the program:',download:'claude-bridge.mjs',step2:'Open a terminal in the folder where the file landed and run:',
    step3:'Leave the terminal open and press Try again. If the browser asks whether the page may reach devices on the local network, allow it.',
    retry:'Try again',copyCommand:'Copy',copied:'Copied',selected:'Selected',
    thinking:'Claude is working…',search:'Searching the web…',fetch:'Reading a source…',story:'Fetching the story…',save:'Saving the deep dive…',other:'Using Daily Trophet…',
    saved:'The deep dive is saved.',show:'Show it on the page',diveFailed:'The deep dive could not be prepared. Try again in a moment.',
    busy:'Claude is already working on another question. Wait until it is done.',lost:'The connection to Claude was lost. Check that the bridge is running and try again.',
    noClaude:'The bridge cannot find Claude Code. Install Claude Code, sign in and start the bridge again.',restarted:'The bridge was restarted, so the conversation starts over. Send the question again.',
    timeout:'Claude did not answer within 10 minutes. Try again.',failed:'Claude could not answer.',stopped:'Stopped.',
    login:'Claude Code is not signed in. Run claude in a terminal, sign in and try again.',said:'Claude Code said:',
    hint:'Ask about the story or paste an image (Ctrl+V)',image:'Pasted image',removeImage:'Remove the image',tooMany:'At most four images per question.',
    imageFailed:'The image could not be read. Try a screenshot in PNG or JPEG.',imageRefused:'The bridge did not accept the image. Use PNG, JPEG, GIF or WebP.',
    tooLarge:'The question is too large. Remove an image and try again.',oldBridge:'Your bridge is an older version that does not take images. Download claude-bridge.mjs again and restart it.'}
};

// The button inside the deep-dive section. Hidden until the client runs.
export const chatOpenButton=l=>`<button type="button" class="deep-dive-start" id="chat-open" aria-controls="chat-panel" aria-expanded="false" hidden>${copy[l].open}</button>`;

const chatIcon='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12.5a7.5 7.5 0 0 1-11.1 6.6L4 20l1-4.4A7.5 7.5 0 1 1 20 12.5Z"/><path d="M9 11h6M9 14h4"/></svg>';

// The sidebar button on the front page: opens the panel, which shows the setup steps or that Claude is connected.
export const chatConnectButton=l=>`<button type="button" class="chat-connect" id="chat-connect" aria-controls="chat-panel" aria-expanded="false" hidden><span class="chat-connect-dot" aria-hidden="true"></span><span class="chat-connect-label" data-connect="${copy[l].connect}" data-linked="${copy[l].linked}">${copy[l].connect}</span></button>`;

// Static markup; the client shows the launchers and fills the log.
export function chatPanel(l) {
  const t=copy[l];
  return `<button type="button" class="chat-tab" id="chat-tab" aria-controls="chat-panel" aria-expanded="false" aria-label="${t.tab}" title="${t.tab}" hidden>${chatIcon}</button>`
    +`<aside class="chat-panel" id="chat-panel" aria-labelledby="chat-title" hidden><div class="chat-head"><h2 id="chat-title">${t.title}</h2><button type="button" class="chat-close" id="chat-close" aria-label="${t.close}">×</button></div>`
    +`<div class="chat-body" id="chat-body"><p class="chat-intro">${t.intro} ${t.unchecked}</p>`
    +`<div class="chat-setup" id="chat-setup" hidden><h3>${t.setupTitle}</h3><p>${t.setupText}</p><ol><li>${t.step1} <a href="/claude-bridge.mjs" download="claude-bridge.mjs">${t.download}</a></li><li>${t.step2}<div class="chat-command"><code id="chat-command">node claude-bridge.mjs</code><button type="button" id="chat-copy">${t.copyCommand}</button></div></li><li>${t.step3}</li></ol><button type="button" id="chat-retry">${t.retry}</button><p class="chat-mcp">${t.mcp} <a href="/connect?lang=${l}">${t.mcpLink}</a></p></div>`
    +`<div class="chat-log" id="chat-log" role="log" aria-live="polite"></div></div>`
    +`<p class="chat-activity" id="chat-activity" role="status"></p>`
    +`<div class="chat-foot" id="chat-foot" hidden><button type="button" class="chat-dive" id="chat-dive">${t.dive}</button><ul class="chat-images" id="chat-images" aria-label="${t.image}" hidden></ul><form class="chat-form" id="chat-form"><label class="sr-only" for="chat-input">${t.label}</label><textarea id="chat-input" rows="2" maxlength="6000" placeholder="${t.hint}"></textarea><button type="submit" id="chat-send">${t.send}</button><button type="button" id="chat-stop" hidden>${t.stop}</button></form></div></aside>`;
}
export const chatState=(l,url)=>({lang:l,url:url||null,bridge:bridgeAddress,site:siteOrigin,copy:copy[l]});
const safeJSON=value=>JSON.stringify(value).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
// Everything a page needs for the chat. On a story page it goes after the deep-dive client; url is null elsewhere.
export const chatBlock=(l,url)=>chatPanel(l)+`<script type="application/json" id="chat-state">${safeJSON(chatState(l,url))}</script><script>${chatClient}</script>`;

export const chatStyles=`
.chat-tab{position:fixed;right:max(20px,env(safe-area-inset-right));bottom:max(20px,env(safe-area-inset-bottom));z-index:20;display:grid;place-items:center;width:56px;height:56px;padding:0;border:0;border-radius:50%;background:var(--accent);color:var(--on-accent);box-shadow:0 10px 24px -12px rgba(0,0,0,.55)}
.chat-tab:hover{filter:brightness(1.12)}
body.chat-open .chat-tab{display:none}
.chat-connect{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;margin:0 0 14px;padding:8px 10px;border:1px solid var(--line);border-radius:4px;background:transparent;color:var(--ink);font-size:13px;text-align:left}
.chat-connect:hover{background:var(--muted)}
.chat-connect-dot{flex:none;width:8px;height:8px;border-radius:50%;border:1.5px solid var(--soft)}
.chat-connect.linked .chat-connect-dot{background:var(--accent);border-color:var(--accent)}
@media(max-width:700px){.chat-connect{display:none}}
.chat-mcp{margin:12px 0 0;font-size:12px;color:var(--soft)}
.chat-panel{position:fixed;inset:0 0 0 auto;z-index:30;display:flex;flex-direction:column;width:min(440px,100vw);background:var(--surface);border-left:1px solid var(--line);box-shadow:-18px 0 40px -28px rgba(0,0,0,.45);transform:translateX(100%);transition:transform .22s cubic-bezier(.2,.7,.2,1)}
.chat-panel.open{transform:none}
body{transition:padding-right .22s cubic-bezier(.2,.7,.2,1)}
@media(min-width:1100px){body.chat-open{padding-right:440px}}
@media(prefers-reduced-motion:reduce){.chat-panel,body{transition:none}}
.chat-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 8px 10px 18px;border-bottom:1px solid var(--line)}
.chat-head h2{font-size:17px;line-height:1.3;margin:0;letter-spacing:-.02em}
.chat-close{min-width:44px;min-height:44px;border:0;border-radius:4px;background:transparent;color:var(--ink);font-size:24px;line-height:1}
.chat-close:hover{background:var(--muted)}
.chat-body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:16px 18px 6px}
.chat-intro{font-size:12px;line-height:1.7;color:var(--soft);margin:0 0 16px}
.chat-setup{margin:0 0 16px;padding:14px 16px;background:var(--muted);border-radius:4px;font-size:13px;line-height:1.7}
.chat-setup h3{font-size:15px;margin:0 0 6px;letter-spacing:-.01em}
.chat-setup p{margin:0 0 8px}
.chat-setup ol{margin:0 0 12px;padding-left:20px}
.chat-setup li{margin-bottom:8px}
.chat-setup a{color:var(--accent);text-decoration:underline}
.chat-command{display:flex;align-items:center;gap:8px;margin-top:6px}
.chat-command code{flex:1;min-width:0;padding:9px 10px;background:var(--surface);border-radius:4px;font-family:ui-monospace,Consolas,monospace;font-size:12px;overflow-wrap:anywhere}
.chat-setup button,.chat-form button,.chat-dive{min-height:46px;padding:10px 16px;border:1px solid var(--line);border-radius:4px;background:transparent;color:var(--ink);font-size:13px}
.chat-message{margin:0 0 16px}
.chat-who{font-size:11px;font-weight:650;color:var(--soft);margin:0 0 3px}
.chat-text{font-size:14px;line-height:1.7;margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
.chat-you .chat-text{padding:8px 12px;background:var(--muted);border-radius:4px}
.chat-note{font-size:12px;color:var(--soft);margin:0 0 16px}
.chat-note a,.chat-text a{color:var(--accent);text-decoration:underline;overflow-wrap:anywhere}
.chat-activity{min-height:24px;margin:0;padding:0 18px;font-size:12px;color:var(--accent)}
.chat-foot{padding:10px 18px 16px;border-top:1px solid var(--line)}
.chat-dive{width:100%;margin-bottom:10px;background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
.chat-images{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px;padding:0;list-style:none}
.chat-images li{position:relative}
.chat-images img,.chat-shots img{display:block;width:72px;height:72px;object-fit:cover;border:1px solid var(--line);border-radius:4px;background:var(--muted)}
.chat-images button{position:absolute;top:-8px;right:-8px;display:grid;place-items:center;width:26px;height:26px;padding:0;border:1px solid var(--line);border-radius:50%;background:var(--surface);color:var(--ink);font-size:16px;line-height:1}
.chat-shots{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 0}
.chat-shots img{width:auto;max-width:100%;height:auto;max-height:160px;object-fit:contain}
.chat-form{display:flex;align-items:flex-end;gap:8px}
.chat-form textarea{flex:1;min-width:0;min-height:46px;max-height:180px;resize:vertical;padding:10px;border:1px solid var(--line);border-radius:4px;background:var(--bg);color:var(--ink);font:inherit;font-size:14px;line-height:1.5}
.chat-form textarea::placeholder{color:var(--soft);opacity:1}
`;

// Runs on every page; on a story page after the deep-dive client, which lends it the ticket and the result (window.dailyTrophetDeepDive).
// Claude's answer as text nodes and links, never HTML. Markdown links [label](https://…) and bare https addresses
// become links; a Markdown link also shows its host, so a label cannot pass one site off as another.
export const chatLinks=String.raw`function fillAnswer(target, text) {
  const pattern = /\[([^\]\n]{1,300})\]\((https:\/\/[^\s()]{1,2000})\)|https:\/\/[^\s<>"'()\[\]]{1,2000}/g;
  const link = (href, label) => { try { const u = new URL(href); if (u.protocol !== 'https:' || u.username || u.password) return null; const a = document.createElement('a'); a.href = u.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = label === undefined ? href : label + ' (' + u.hostname + ')'; return a; } catch (_) { return null; } };
  target.replaceChildren();
  let at = 0;
  for (const m of text.matchAll(pattern)) {
    let href = m[2] || m[0], tail = '';
    // A bare address that ends a sentence keeps the full stop outside the link.
    if (!m[2]) { const end = /[.,;:!?]+$/.exec(href); if (end) { tail = end[0]; href = href.slice(0, -tail.length); } }
    if (m.index > at) target.append(text.slice(at, m.index));
    target.append(link(href, m[2] ? m[1] : undefined) || m[0].slice(0, m[0].length - tail.length));
    if (tail) target.append(tail);
    at = m.index + m[0].length;
  }
  if (at < text.length) target.append(text.slice(at));
}`;

export const chatClient=String.raw`(() => {
  ${chatLinks}
  const config = JSON.parse(document.getElementById('chat-state').textContent), t = config.copy, l = config.lang, bridge = config.bridge;
  const $ = id => document.getElementById(id);
  const panel = $('chat-panel'), log = $('chat-log'), body = $('chat-body'), foot = $('chat-foot'), form = $('chat-form'), input = $('chat-input');
  const setup = $('chat-setup'), activity = $('chat-activity'), send = $('chat-send'), stop = $('chat-stop'), dive = $('chat-dive');
  const openers = [$('chat-open'), $('chat-tab'), $('chat-connect')].filter(Boolean), deepDive = () => window.dailyTrophetDeepDive;
  let session = null, running = null, opener = null, hiding = null, showing = null, version = 0, pictures = [];
  const strip = $('chat-images');
  const element = (tag, cls, content) => { const e = document.createElement(tag); if (cls) e.className = cls; if (content) e.textContent = content; return e; };
  const toEnd = () => { body.scrollTop = body.scrollHeight; };
  // While an answer streams in, the log follows it only if the reader has not scrolled up to read.
  const atEnd = () => body.scrollHeight - body.scrollTop - body.clientHeight < 48;
  // Claude's words are shown as plain text, never parsed as HTML.
  function message(who, text, follow, pics) {
    const item = element('div', 'chat-message chat-' + who), words = element('p', 'chat-text', text);
    item.append(element('p', 'chat-who', who === 'you' ? t.you : t.claude), words);
    if (pics && pics.length) { words.hidden = !text; const shots = element('div', 'chat-shots'); pics.forEach(p => { const img = element('img'); img.src = p.url; img.alt = t.image; shots.append(img); }); item.append(shots); }
    log.append(item); if (follow !== false) toEnd(); return words;
  }

  // Pasted images (Ctrl+V): drawn again at most 1568 px on the long side, the size Claude reads without scaling,
  // and sent as PNG, or as JPEG when the PNG is large. Shown as thumbnails until the question is sent.
  function drawStrip() {
    strip.replaceChildren(...pictures.map((picture, at) => {
      const item = element('li'), img = element('img'), remove = element('button', '', '×');
      img.src = picture.url; img.alt = t.image;
      remove.type = 'button'; remove.setAttribute('aria-label', t.removeImage);
      remove.addEventListener('click', () => { pictures = pictures.filter((_, i) => i !== at); drawStrip(); input.focus(); });
      item.append(img, remove); return item;
    }));
    strip.hidden = !pictures.length;
  }
  const blobOf = (canvas, type, quality) => new Promise(done => canvas.toBlob(done, type, quality));
  const dataUrl = blob => new Promise((done, fail) => { const reader = new FileReader(); reader.onload = () => done(reader.result); reader.onerror = () => fail(reader.error); reader.readAsDataURL(blob); });
  async function addImage(file) {
    if (pictures.length >= 4) { note(t.tooMany); return; }
    try {
      const bitmap = await createImageBitmap(file), scale = Math.min(1, 1568 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas'), context = canvas.getContext('2d');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale)); canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close();
      let blob = await blobOf(canvas, 'image/png');
      if (!blob || blob.size > 1500000) { context.globalCompositeOperation = 'destination-over'; context.fillStyle = '#fff'; context.fillRect(0, 0, canvas.width, canvas.height); blob = await blobOf(canvas, 'image/jpeg', 0.9); }
      if (!blob) throw Error('the browser could not encode the image');
      const url = await dataUrl(blob);
      pictures.push({ type: blob.type, data: url.slice(url.indexOf(',') + 1), url }); drawStrip();
    } catch (e) { console.warn('Daily Trophet chat: could not read the pasted image', e.message); note(t.imageFailed); }
  }
  // The bridge only allows the published site unless it was started with --origin, so elsewhere the command says so.
  if (location.origin !== config.site) $('chat-command').textContent += ' --origin ' + location.origin;
  function note(text, link) { const p = element('p', 'chat-note', text); if (link) { const a = element('a', '', link); a.href = '#deep-dive'; p.append(' ', a); } log.append(p); toEnd(); }

  async function connect() {
    activity.textContent = t.checking;
    let found = false;
    try { const r = await fetch(bridge + '/health', { cache: 'no-store', signal: AbortSignal.timeout(2500) }); const info = r.ok ? await r.json() : {}; found = info.name === 'daily-trophet-bridge'; version = Number(info.version) || 1; } catch (e) { console.info('Daily Trophet chat: no bridge answered at ' + bridge, e.message); }
    setup.hidden = found; foot.hidden = !found; remember(found);
    activity.textContent = found && !log.children.length ? t.connected : '';
    return found;
  }
  // The sidebar button shows the last known state. Nothing calls 127.0.0.1 before the reader opens the chat,
  // so a browser never asks for local network access on a plain page view.
  const connectButton = $('chat-connect');
  function mark(found) { if (!connectButton) return; const label = connectButton.querySelector('.chat-connect-label'); connectButton.classList.toggle('linked', found); label.textContent = found ? label.dataset.linked : label.dataset.connect; }
  function remember(found) { try { localStorage.setItem('wb_bridge_v1', found ? '1' : '0'); } catch (e) { console.warn('Daily Trophet chat: could not store the bridge state', e.message); } mark(found); }
  try { mark(localStorage.getItem('wb_bridge_v1') === '1'); } catch (e) { console.warn('Daily Trophet chat: could not read the bridge state', e.message); }
  function busy(on) { send.hidden = on; stop.hidden = !on; dive.disabled = on; input.disabled = on; }
  const problems = { busy: t.busy, 'claude-not-found': t.noClaude, 'unknown-session': t.restarted, timeout: t.timeout, stopped: t.stopped, 'too-large': t.tooLarge, image: t.imageRefused };

  // One turn: the answer streams in as lines of JSON (start, session, text, tool, done).
  async function ask(text, shown, pics = []) {
    if (running) return;
    message('you', shown || text, true, pics);
    let answer = null, written = ''; // Made when the first words arrive, so the log shows no empty answer while Claude searches.
    running = new AbortController(); busy(true); activity.textContent = t.thinking;
    let saving = false, done = null, problem = '';
    try {
      const response = await fetch(bridge + '/chat', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: text, lang: l, ...(config.url ? { story: config.url } : {}), ...(session ? { session } : {}), ...(pics.length ? { images: pics.map(p => ({ type: p.type, data: p.data })) } : {}) }), signal: running.signal });
      if (!response.ok) { const refused = await response.json().catch(() => ({})); throw Object.assign(Error('refused'), { code: refused.error || 'failed' }); }
      const reader = response.body.getReader(), decoder = new TextDecoder();
      let buffer = '';
      for (;;) {
        const part = await reader.read();
        if (part.done) break;
        buffer += decoder.decode(part.value, { stream: true });
        let at;
        while ((at = buffer.indexOf('\n')) >= 0) {
          const line = buffer.slice(0, at); buffer = buffer.slice(at + 1);
          let event; try { event = JSON.parse(line); } catch (_) { continue; }
          if (event.type === 'text') { const follow = atEnd(); if (!answer) answer = message('claude', '', false); written += event.text; fillAnswer(answer, written); activity.textContent = ''; if (follow) toEnd(); }
          else if (event.type === 'session') session = event.session;
          else if (event.type === 'tool') { activity.textContent = t[event.kind] || t.other; if (event.kind === 'save') saving = true; }
          else if (event.type === 'done') done = event;
        }
      }
      if (!done) throw Object.assign(Error('cut'), { code: 'lost' });
      if (done.session) session = done.session;
      if (!done.ok) throw Object.assign(Error('failed'), { code: done.error || 'failed', detail: typeof done.detail === 'string' ? done.detail : '' });
    } catch (e) {
      if (e.code === 'unknown-session') session = null;
      problem = e.name === 'AbortError' ? t.stopped : problems[e.code] || (e.code === 'failed' || e.code === 'claude-failed' ? t.failed : t.lost);
      // Claude Code's own error, shown as text: a lapsed login gets the step that fixes it.
      if (e.detail && problem === t.failed && !/^exit -?\d+$/.test(e.detail)) problem = /\/login|log ?in|sign ?in|api key|authenticat|unauthori[sz]ed/i.test(e.detail) ? t.login : t.failed + ' ' + t.said + ' ' + e.detail;
      if (!e.code && e.name !== 'AbortError') connect();
    } finally { running = null; busy(false); activity.textContent = ''; }
    if (problem) note(problem);
    if (saving && deepDive() && await deepDive().check()) note(t.saved, t.show);
    input.focus();
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const text = input.value.trim(), pics = pictures;
    if ((!text && !pics.length) || running) return;
    // A bridge from before images would drop them, so the reader is asked to update it first and keeps the images.
    if (pics.length && version < 2) { note(t.oldBridge); return; }
    input.value = ''; pictures = []; drawStrip(); ask(text, '', pics);
  });
  input.addEventListener('paste', async event => {
    const files = [...(event.clipboardData ? event.clipboardData.items : [])].filter(item => item.kind === 'file' && item.type.startsWith('image/')).map(item => item.getAsFile()).filter(Boolean);
    if (!files.length) return;
    // A screenshot carries no text; a copy from a web page may carry both, and the text is pasted as usual.
    if (!event.clipboardData.types.includes('text/plain')) event.preventDefault();
    for (const file of files) await addImage(file);
  });
  input.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); form.requestSubmit(); } });
  stop.addEventListener('click', () => { if (running) running.abort(); });
  // The deep-dive task carries a one-time ticket, so the log shows a short label instead of the task itself.
  dive.addEventListener('click', async () => {
    if (running || !deepDive()) return;
    let task;
    try { task = await deepDive().task(); } catch (_) { note(t.diveFailed); return; }
    ask(task, t.dive);
  });
  $('chat-retry').addEventListener('click', () => { connect().then(found => { if (found) input.focus(); }); });
  $('chat-copy').addEventListener('click', async event => {
    const button = event.currentTarget, code = $('chat-command');
    let label = t.copied;
    try { await navigator.clipboard.writeText(code.textContent); } catch (_) { const range = document.createRange(); range.selectNodeContents(code); const picked = getSelection(); picked.removeAllRanges(); picked.addRange(range); label = t.selected; }
    button.textContent = label; setTimeout(() => { button.textContent = t.copyCommand; }, 2500);
  });

  function open(from) {
    opener = from; clearTimeout(hiding); clearTimeout(showing);
    panel.hidden = false; document.body.classList.add('chat-open');
    openers.forEach(b => b.setAttribute('aria-expanded', 'true'));
    showing = setTimeout(() => panel.classList.add('open'), 20);
    connect().then(found => { (found ? input : $('chat-retry')).focus(); });
  }
  function close() {
    clearTimeout(showing); panel.classList.remove('open'); document.body.classList.remove('chat-open');
    openers.forEach(b => b.setAttribute('aria-expanded', 'false'));
    hiding = setTimeout(() => { panel.hidden = true; }, 260);
    if (opener) opener.focus();
  }
  dive.hidden = !config.url || !deepDive();
  openers.forEach(b => { b.hidden = false; b.addEventListener('click', () => open(b)); });
  $('chat-close').addEventListener('click', close);
  panel.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
})();`;
