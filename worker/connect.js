import {themeBoot,themeToggle,themeStyles,themeClient} from './theme.js';
import styles from './styles.js';
import {chatBlock,chatStyles} from './chat.js';
import {esc,brandMark,languageLinks} from './view.js';

// How to add the MCP server (worker/mcp.js) to Claude, Codex and other MCP clients.
// The reader picks one client and gets three steps with a button for each. The last step opens a new chat in the
// reader's own Claude with a question filled in (claude.ai/new?q=), the same hand-over the deep-dive button uses.
// Without scripts every client's steps show under its own heading.
const copy={
  sv:{title:'Anslut Claude eller Codex',back:'Till nyheterna',heading:'Läs Daily Trophet i Claude eller Codex',description:'Lägg till Daily Trophet som MCP-anslutning, så kan Claude eller Codex läsa dagens utgåva: rubriker, utdrag, ämnen och medieprofiler. Med knappen Fördjupa på en artikelsida kan din AI-assistent också skriva en fördjupning som bara du ser. Anslutningen kräver inget konto.',
    lead:'Tre steg, inget konto. Sedan kan din AI-assistent läsa dagens utgåva: rubriker, utdrag, ämnen och medieprofiler.',
    pick:'Var använder du din AI-assistent?',clients:{claude:['Claude','webben, datorn och mobilen'],'claude-code':['Claude Code','terminalen'],codex:['Codex','terminalen'],other:['Annan klient','MCP']},
    address:'Serveradress',copy:'Kopiera',copied:'Kopierad',selected:'Markerad',copyFailed:'Kopieringen nekades. Texten är markerad: tryck Ctrl+C, eller ⌘C på Mac.',copyAddress:'Kopiera serveradressen',copyCommand:'Kopiera kommandot',
    appTitle:'Claude på webben, datorn och mobilen',
    app:[['Kopiera serveradressen',''],
      ['Lägg till den i Claude','Öppna inställningarna för anslutningar och klicka på <b>Add custom connector</b>. Skriv <b>Daily Trophet</b> som namn, klistra in adressen och klicka på <b>Add</b>. Lämna Advanced settings tomma.'],
      ['Ställ din första fråga','Knappen öppnar en ny chatt i Claude med frågan ifylld. Du trycker på skicka.']],
    open:'Öppna Claudes anslutningar',askButton:'Fråga Claude om dagens nyheter',more:'Eller prova:',
    team:'På Team- och Enterprise-konton lägger en administratör till anslutningen under Admin settings → Connectors.',
    answerWith:'(Svara med Daily Trophet-anslutningen.)',
    codeTitle:'Claude Code',
    code:[['Kör kommandot i terminalen',''],['Kontrollera anslutningen','Skriv <code>/mcp</code> i Claude Code. Daily Trophet ska stå som ansluten.'],['Ställ din första fråga','Fråga med egna ord, eller skriv <code>/</code> och välj ett färdigt kommando, till exempel <code>/mcp__daily-trophet__morning_brief</code>.']],
    codexTitle:'Codex',
    codex:[['Kör kommandot i terminalen',''],['Kontrollera anslutningen','Kör <code>codex mcp list</code>. Daily Trophet ska stå med status enabled.'],['Ställ din första fråga','Fråga om nyheterna med egna ord. Starta Codex med <code>codex --search</code> när du vill göra en fördjupning, så kan Codex söka på webben.']],
    otherTitle:'Andra MCP-klienter',other:'Ange serveradressen som fjärrserver med transporten Streamable HTTP. Servern följer MCP 2026-07-28 och svarar även klienter med versionerna 2024-11-05 till 2025-11-25.',
    toolsTitle:'Vad anslutningen kan göra',tools:[['get_briefing','Läser dagens rubriker och utdrag för alla ämnen eller ett ämne, eller bara det som är nytt sedan en viss tid.'],['search_news','Söker i rubriker, utdrag och mediernas namn.'],['get_story','Hämtar en artikel med medieprofil och andra mediers rapporter om samma händelse.'],['list_topics','Visar ämnena, antal artiklar och medierna i utgåvan.'],['search_archive','Söker i rubrikerna från de senaste 7 dagarnas utgåvor, även artiklar som har lämnat utgåvan.'],['save_deep_dive','Sparar en fördjupning som du har bett om med knappen Fördjupa på en artikelsida. Bara du ser den.']],
    promptsTitle:'Färdiga kommandon',prompts:'Anslutningen har tre färdiga kommandon. I Claude Code skriver du / och väljer kommandot; andra klienter visar dem på sitt eget sätt.',promptList:[['morning_brief','Morgonbrief med de nya artiklarna först. Välj ämne och språk om du vill; standard är svenska.'],['compare_coverage','Jämför hur medierna rapporterar om ett ämne, till exempel Ukraina.'],['deep_dive','Fördjupar en artikel med öppna källor. Klistra in artikelns länk.']],
    ask:['Vad skriver Daily Trophet om AI i dag?','Sök efter nyheter om Ukraina och jämför vad medierna skriver.','Vilka medier finns i dagens utgåva, och hur bedömer AllSides dem?'],
    noteTitle:'Bra att veta',notes:['Anslutningen läser den aktuella utgåvan och veckans rubriker. Det enda den sparar är en fördjupning du själv har bett om, och den syns bara för dig i 7 dagar.','Utdragen är mediernas egen text. Daily Trophet har inte faktagranskat dem.','Din AI-assistent får länken till varje originalartikel och kan hänvisa till den.','AllSides medieprofiler beskriver mediet, inte en enskild artikel.']},
  en:{title:'Connect Claude or Codex',back:'Back to the news',heading:'Read Daily Trophet in Claude or Codex',description:'Add Daily Trophet as an MCP connector and Claude or Codex can read the current edition: headlines, excerpts, topics and media profiles. With the Deep dive button on a story page, your AI assistant can also write a deep dive that only you see. The connector needs no account.',
    lead:'Three steps, no account. Then your AI assistant can read the current edition: headlines, excerpts, topics and media profiles.',
    pick:'Where do you use your AI assistant?',clients:{claude:['Claude','web, desktop and mobile'],'claude-code':['Claude Code','terminal'],codex:['Codex','terminal'],other:['Other client','MCP']},
    address:'Server address',copy:'Copy',copied:'Copied',selected:'Selected',copyFailed:'Copying was blocked. The text is selected: press Ctrl+C, or ⌘C on a Mac.',copyAddress:'Copy the server address',copyCommand:'Copy the command',
    appTitle:'Claude on the web, desktop and mobile',
    app:[['Copy the server address',''],
      ['Add it in Claude','Open the connector settings and click <b>Add custom connector</b>. Enter <b>Daily Trophet</b> as the name, paste the address and click <b>Add</b>. Leave Advanced settings empty.'],
      ['Ask your first question','The button opens a new chat in Claude with the question filled in. You press send.']],
    open:'Open Claude’s connectors',askButton:'Ask Claude about today’s news',more:'Or try:',
    team:'On Team and Enterprise plans an admin adds the connector under Admin settings → Connectors.',
    answerWith:'(Answer with the Daily Trophet connector.)',
    codeTitle:'Claude Code',
    code:[['Run the command in a terminal',''],['Check the connection','Type <code>/mcp</code> in Claude Code. Daily Trophet should show as connected.'],['Ask your first question','Ask in your own words, or type <code>/</code> and pick a ready-made command, for example <code>/mcp__daily-trophet__morning_brief</code>.']],
    codexTitle:'Codex',
    codex:[['Run the command in a terminal',''],['Check the connection','Run <code>codex mcp list</code>. Daily Trophet should show with the status enabled.'],['Ask your first question','Ask about the news in your own words. Start Codex with <code>codex --search</code> when you want a deep dive, so Codex can search the web.']],
    otherTitle:'Other MCP clients',other:'Add the server address as a remote server with the Streamable HTTP transport. The server follows MCP 2026-07-28 and also answers clients on versions 2024-11-05 to 2025-11-25.',
    toolsTitle:'What the connector can do',tools:[['get_briefing','Reads today’s headlines and excerpts for every topic or one topic, or only what is new since a given time.'],['search_news','Searches headlines, excerpts and publisher names.'],['get_story','Fetches one story with its media profile and other publishers’ reports of the same event.'],['list_topics','Lists the topics, story counts and the publishers in the edition.'],['search_archive','Searches the headlines of the last 7 days’ editions, including stories that have left the edition.'],['save_deep_dive','Saves a deep dive you asked for with the Deep dive button on a story page. Only you see it.']],
    promptsTitle:'Ready-made commands',prompts:'The connector has three ready-made commands. In Claude Code, type / and pick the command; other clients show them in their own way.',promptList:[['morning_brief','A morning brief with the new stories first. Pick a topic and language if you like; the default is Swedish.'],['compare_coverage','Compares how the publishers report on one subject, for example Ukraine.'],['deep_dive','Researches one story in open sources. Paste the story link.']],
    ask:['What does Daily Trophet have on AI today?','Search for news about Ukraine and compare what the publishers report.','Which publishers are in today’s edition, and how does AllSides rate them?'],
    noteTitle:'Good to know',notes:['The connector reads the current edition and the week’s headlines. The only thing it saves is a deep dive you asked for yourself, and only you see it, for 7 days.','Excerpts are the publishers’ own text. Daily Trophet has not fact-checked them.','Your AI assistant gets the link to every original article and can cite it.','AllSides media profiles describe the publisher, not a single article.']}
};

// A new chat in the reader's Claude with the question filled in; the reader presses send.
export const askClaude=(question,l)=>'https://claude.ai/new?q='+encodeURIComponent(`${question}\n\n${copy[l].answerWith}`);

// Copy buttons, and the client picker: it shows one client's steps and remembers the choice on this device.
const connectClient=String.raw`(() => {
  const status = document.querySelector('[data-copy-status]');
  if (navigator.clipboard) document.querySelectorAll('[data-copy]').forEach(button => {
    const label = button.textContent;
    button.hidden = false;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        button.textContent = button.dataset.done; status.textContent = button.dataset.done;
        setTimeout(() => { button.textContent = label; status.textContent = ''; }, 2000);
      } catch (e) {
        // The browser refused the clipboard: select the text, so the reader can copy it by hand.
        console.warn('Copying failed', e);
        const code = button.parentElement.querySelector('code');
        if (code) getSelection().selectAllChildren(code);
        // Say so, on the button and to screen readers, since a selection alone is easy to miss.
        button.textContent = button.dataset.selected; status.textContent = button.dataset.fail;
        setTimeout(() => { button.textContent = label; status.textContent = ''; }, 4000);
      }
    });
  });
  const picker = document.querySelector('[data-pick]'), panels = [...document.querySelectorAll('[data-client]')];
  if (!picker || !panels.length) return;
  const known = id => panels.some(p => p.dataset.client === id);
  const show = id => {
    panels.forEach(p => { p.hidden = p.dataset.client !== id; });
    picker.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.show === id)));
  };
  let saved = null;
  try { saved = localStorage.getItem('wb_client_v1'); } catch (_) {}
  const linked = location.hash.slice(1);
  show(known(linked) ? linked : known(saved) ? saved : 'claude');
  picker.hidden = false;
  picker.addEventListener('click', event => {
    const button = event.target.closest('button[data-show]');
    if (!button) return;
    show(button.dataset.show);
    try { localStorage.setItem('wb_client_v1', button.dataset.show); } catch (_) {}
  });
})();`;

export function connectPage(l,origin) {
  const t=copy[l],endpoint=origin+'/mcp',command=`claude mcp add --transport http daily-trophet ${endpoint}`,codex=`codex mcp add daily-trophet --url ${endpoint}`;
  const list=(items,tag='ul')=>`<${tag}>${items.map(i=>`<li>${i}</li>`).join('')}</${tag}>`;
  const copyRow=(value,name)=>`<div class="connect-row"><code>${esc(value)}</code><button type="button" class="mcp-copy" data-copy="${esc(value)}" data-done="${t.copied}" data-selected="${t.selected}" data-fail="${t.copyFailed}" aria-label="${name}" hidden>${t.copy}</button></div>`;
  const out=(href,label,primary)=>`<a class="connect-go${primary?' primary':''}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
  // Each step is a heading, a sentence and the thing to press.
  const steps=(items,extras)=>`<ol class="connect-steps">${items.map(([title,text],i)=>`<li><h3>${title}</h3>${text?`<p>${text}</p>`:''}${extras[i]||''}</li>`).join('')}</ol>`;
  const panel=(id,title,body)=>`<section id="${id}" data-client="${id}"><h2>${title}</h2>${body}</section>`;
  const others=`<p class="connect-note">${t.more}</p><ul class="connect-asks">${t.ask.slice(1).map(q=>`<li><a href="${esc(askClaude(q,l))}" target="_blank" rel="noopener noreferrer">${q} ↗</a></li>`).join('')}</ul>`;
  return `<!doctype html><html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t.title} — Daily Trophet</title><meta name="description" content="${esc(t.description)}"><link rel="icon" href="/favicon.svg"><script>${themeBoot}</script><style>${styles}${themeStyles}${chatStyles}</style></head><body class="site editorial connect-page" data-design="stillhet"><a class="skip" href="#connect">${t.heading}</a>`
    +`<header class="container masthead"><a class="brand" href="/?lang=${l}" aria-label="Daily Trophet">${brandMark}<span class="brand-name">Daily Trophet<span class="brand-period">.</span></span></a><div class="utility"><a href="/?lang=${l}#briefing">← ${t.back}</a><div class="utility-tools">${themeToggle(l)}${languageLinks(l,code=>'/connect?lang='+code)}</div></div></header><div class="container connect-nav"><nav class="article-nav"><a href="/?lang=${l}#briefing">← ${t.back}</a></nav></div>`
    +`<main class="container"><article id="connect" class="connect"><h1>${t.heading}</h1><p class="lead">${t.lead}</p>`
    +`<div class="connect-pick" data-pick role="group" aria-labelledby="connect-pick-label" hidden><p class="connect-note" id="connect-pick-label">${t.pick}</p><div class="connect-pick-buttons">${Object.entries(t.clients).map(([id,[name,where]])=>`<button type="button" data-show="${id}" aria-pressed="false"><b>${name}</b><span>${where}</span></button>`).join('')}</div></div>`
    +panel('claude',t.appTitle,steps(t.app,[copyRow(endpoint,t.copyAddress),`<p>${out('https://claude.ai/settings/connectors',t.open)}</p><p class="connect-note">${t.team}</p>`,`<p>${out(askClaude(t.ask[0],l),t.askButton,true)}</p>${others}`]))
    +panel('claude-code',t.codeTitle,steps(t.code,[copyRow(command,t.copyCommand)]))
    +panel('codex',t.codexTitle,steps(t.codex,[copyRow(codex,t.copyCommand)]))
    +panel('other',t.otherTitle,`<p>${t.other}</p><p class="connect-note" id="mcp-label">${t.address}</p>${copyRow(endpoint,t.copyAddress)}`)
    +`<span class="sr-only" role="status" data-copy-status></span>`
    +`<details class="connect-more"><summary>${t.toolsTitle}</summary><dl class="mcp-tools">${t.tools.map(([name,text])=>`<dt><code>${name}</code></dt><dd>${text}</dd>`).join('')}</dl></details>`
    +`<details class="connect-more"><summary>${t.promptsTitle}</summary><p>${t.prompts}</p><dl class="mcp-tools">${t.promptList.map(([name,text])=>`<dt><code>/mcp__daily-trophet__${name}</code></dt><dd>${text}</dd>`).join('')}</dl></details>`
    +`<section><h2>${t.noteTitle}</h2>${list(t.notes)}</section></article></main>`
    +`<footer><div class="container"><span class="footer-logo">Daily Trophet</span></div></footer><script>${themeClient}</script><script>${connectClient}</script>${chatBlock(l,null)}</body></html>`;
}
