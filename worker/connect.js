import {themeBoot,themeToggle,themeStyles,themeClient} from './theme.js';
import styles from './styles.js';
import {esc,brandMark,languageLinks} from './view.js';

// How to add the MCP server (worker/mcp.js) to Claude, Codex and other MCP clients.
const copy={
  sv:{title:'Anslut Claude eller Codex',back:'Till nyheterna',heading:'Läs Daily Trophet i Claude eller Codex',lead:'Lägg till Daily Trophet som MCP-anslutning, så kan Claude eller Codex läsa dagens utgåva: rubriker, utdrag, ämnen och medieprofiler. Med knappen Fördjupa på en artikelsida kan din AI-assistent också skriva en fördjupning som bara du ser. Anslutningen kräver inget konto.',address:'Serveradress',copy:'Kopiera',copied:'Kopierad',
    appTitle:'Claude.ai och Claude-appen',app:['Öppna <a href="https://claude.ai/settings/connectors" target="_blank" rel="noopener noreferrer">claude.ai/settings/connectors</a> (Settings → Connectors).','Klicka på <b>Add custom connector</b>.','Skriv <b>Daily Trophet</b> som namn och klistra in serveradressen. Lämna Advanced settings tomma.','Klicka på <b>Add</b>. Daily Trophet visas i listan över anslutningar.','Fråga Claude om nyheterna i en ny chatt.'],
    team:'På Team- och Enterprise-konton lägger en administratör till anslutningen under Admin settings → Connectors.',
    codeTitle:'Claude Code',code:'Kör kommandot i terminalen:',codeCheck:'Skriv sedan <code>/mcp</code> i Claude Code. Daily Trophet ska stå som ansluten.',
    codexTitle:'Codex',codex:'Kör kommandot i terminalen:',codexCheck:'Kör sedan <code>codex mcp list</code>. Daily Trophet ska stå med status enabled. Starta Codex med <code>codex --search</code> när du vill göra en fördjupning, så kan Codex söka på webben.',
    otherTitle:'Andra MCP-klienter',other:'Ange serveradressen som fjärrserver med transporten Streamable HTTP. Servern följer MCP 2026-07-28 och svarar även klienter med versionerna 2024-11-05 till 2025-11-25.',
    toolsTitle:'Vad anslutningen kan göra',tools:[['get_briefing','Läser dagens rubriker och utdrag för alla ämnen eller ett ämne, eller bara det som är nytt sedan en viss tid.'],['search_news','Söker i rubriker, utdrag och mediernas namn.'],['get_story','Hämtar en artikel med medieprofil och andra mediers rapporter om samma händelse.'],['list_topics','Visar ämnena, antal artiklar och medierna i utgåvan.'],['search_archive','Söker i rubrikerna från de senaste 7 dagarnas utgåvor, även artiklar som har lämnat utgåvan.'],['save_deep_dive','Sparar en fördjupning som du har bett om med knappen Fördjupa på en artikelsida. Bara du ser den.']],
    promptsTitle:'Färdiga kommandon',prompts:'Anslutningen har tre färdiga kommandon. I Claude Code skriver du / och väljer kommandot; andra klienter visar dem på sitt eget sätt.',promptList:[['morning_brief','Morgonbrief med de nya artiklarna först. Välj ämne och språk om du vill; standard är svenska.'],['compare_coverage','Jämför hur medierna rapporterar om ett ämne, till exempel Ukraina.'],['deep_dive','Fördjupar en artikel med öppna källor. Klistra in artikelns länk.']],
    askTitle:'Prova att fråga',ask:['Vad skriver Daily Trophet om AI i dag?','Sök efter nyheter om Ukraina och jämför vad medierna skriver.','Vilka medier finns i dagens utgåva, och hur bedömer AllSides dem?'],
    noteTitle:'Bra att veta',notes:['Anslutningen läser den aktuella utgåvan och veckans rubriker. Det enda den sparar är en fördjupning du själv har bett om, och den syns bara för dig i 7 dagar.','Utdragen är mediernas egen text. Daily Trophet har inte faktagranskat dem.','Din AI-assistent får länken till varje originalartikel och kan hänvisa till den.','AllSides medieprofiler beskriver mediet, inte en enskild artikel.']},
  en:{title:'Connect Claude or Codex',back:'Back to the news',heading:'Read Daily Trophet in Claude or Codex',lead:'Add Daily Trophet as an MCP connector and Claude or Codex can read the current edition: headlines, excerpts, topics and media profiles. With the Deep dive button on a story page, your AI assistant can also write a deep dive that only you see. The connector needs no account.',address:'Server address',copy:'Copy',copied:'Copied',
    appTitle:'Claude.ai and the Claude apps',app:['Open <a href="https://claude.ai/settings/connectors" target="_blank" rel="noopener noreferrer">claude.ai/settings/connectors</a> (Settings → Connectors).','Click <b>Add custom connector</b>.','Enter <b>Daily Trophet</b> as the name and paste the server address. Leave Advanced settings empty.','Click <b>Add</b>. Daily Trophet appears in your list of connectors.','Ask Claude about the news in a new chat.'],
    team:'On Team and Enterprise plans an admin adds the connector under Admin settings → Connectors.',
    codeTitle:'Claude Code',code:'Run this command in a terminal:',codeCheck:'Then type <code>/mcp</code> in Claude Code. Daily Trophet should show as connected.',
    codexTitle:'Codex',codex:'Run this command in a terminal:',codexCheck:'Then run <code>codex mcp list</code>. Daily Trophet should show with the status enabled. Start Codex with <code>codex --search</code> when you want a deep dive, so Codex can search the web.',
    otherTitle:'Other MCP clients',other:'Add the server address as a remote server with the Streamable HTTP transport. The server follows MCP 2026-07-28 and also answers clients on versions 2024-11-05 to 2025-11-25.',
    toolsTitle:'What the connector can do',tools:[['get_briefing','Reads today’s headlines and excerpts for every topic or one topic, or only what is new since a given time.'],['search_news','Searches headlines, excerpts and publisher names.'],['get_story','Fetches one story with its media profile and other publishers’ reports of the same event.'],['list_topics','Lists the topics, story counts and the publishers in the edition.'],['search_archive','Searches the headlines of the last 7 days’ editions, including stories that have left the edition.'],['save_deep_dive','Saves a deep dive you asked for with the Deep dive button on a story page. Only you see it.']],
    promptsTitle:'Ready-made commands',prompts:'The connector has three ready-made commands. In Claude Code, type / and pick the command; other clients show them in their own way.',promptList:[['morning_brief','A morning brief with the new stories first. Pick a topic and language if you like; the default is Swedish.'],['compare_coverage','Compares how the publishers report on one subject, for example Ukraine.'],['deep_dive','Researches one story in open sources. Paste the story link.']],
    askTitle:'Try asking',ask:['What does Daily Trophet have on AI today?','Search for news about Ukraine and compare what the publishers report.','Which publishers are in today’s edition, and how does AllSides rate them?'],
    noteTitle:'Good to know',notes:['The connector reads the current edition and the week’s headlines. The only thing it saves is a deep dive you asked for yourself, and only you see it, for 7 days.','Excerpts are the publishers’ own text. Daily Trophet has not fact-checked them.','Your AI assistant gets the link to every original article and can cite it.','AllSides media profiles describe the publisher, not a single article.']}
};

const copyClient=String.raw`(() => {
  const button = document.querySelector('[data-copy]'), status = document.querySelector('[data-copy-status]');
  if (!button || !navigator.clipboard) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(button.dataset.copy); status.textContent = button.dataset.done; }
    catch (e) { console.warn('Copying the server address failed', e); }
  });
})();`;

export function connectPage(l,origin) {
  const t=copy[l],endpoint=origin+'/mcp',command=`claude mcp add --transport http daily-trophet ${endpoint}`,codex=`codex mcp add daily-trophet --url ${endpoint}`;
  const list=(items,tag='ul')=>`<${tag}>${items.map(i=>`<li>${i}</li>`).join('')}</${tag}>`;
  return `<!doctype html><html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t.title} — Daily Trophet</title><meta name="description" content="${esc(t.lead)}"><link rel="icon" href="/favicon.svg"><script>${themeBoot}</script><style>${styles}${themeStyles}</style></head><body class="site editorial connect-page" data-design="stillhet"><a class="skip" href="#connect">${t.heading}</a>`
    +`<header class="container masthead"><a class="brand" href="/?lang=${l}" aria-label="Daily Trophet">${brandMark}<span class="brand-name">Daily Trophet<span class="brand-period">.</span></span></a><div class="utility"><a href="/?lang=${l}#briefing">← ${t.back}</a><div class="utility-tools">${themeToggle(l)}${languageLinks(l,code=>'/connect?lang='+code)}</div></div></header><div class="container connect-nav"><nav class="article-nav"><a href="/?lang=${l}#briefing">← ${t.back}</a></nav></div>`
    +`<main class="container"><article id="connect" class="connect"><h1>${t.heading}</h1><p class="lead">${t.lead}</p>`
    +`<div class="mcp-address"><span class="mcp-label" id="mcp-label">${t.address}</span><code aria-labelledby="mcp-label">${esc(endpoint)}</code><button type="button" class="mcp-copy" data-copy="${esc(endpoint)}" data-done="${t.copied}" hidden>${t.copy}</button><span class="sr-only" role="status" data-copy-status></span></div>`
    +`<section><h2>${t.appTitle}</h2>${list(t.app,'ol')}<p>${t.team}</p></section>`
    +`<section><h2>${t.codeTitle}</h2><p>${t.code}</p><pre><code>${esc(command)}</code></pre><p>${t.codeCheck}</p></section>`
    +`<section><h2>${t.codexTitle}</h2><p>${t.codex}</p><pre><code>${esc(codex)}</code></pre><p>${t.codexCheck}</p></section>`
    +`<section><h2>${t.otherTitle}</h2><p>${t.other}</p></section>`
    +`<section><h2>${t.toolsTitle}</h2><dl class="mcp-tools">${t.tools.map(([name,text])=>`<dt><code>${name}</code></dt><dd>${text}</dd>`).join('')}</dl></section>`
    +`<section><h2>${t.promptsTitle}</h2><p>${t.prompts}</p><dl class="mcp-tools">${t.promptList.map(([name,text])=>`<dt><code>/mcp__daily-trophet__${name}</code></dt><dd>${text}</dd>`).join('')}</dl></section>`
    +`<section><h2>${t.askTitle}</h2>${list(t.ask.map(q=>`<q>${q}</q>`))}</section>`
    +`<section><h2>${t.noteTitle}</h2>${list(t.notes)}</section></article></main>`
    +`<footer><div class="container"><span class="footer-logo">Daily Trophet</span></div></footer><script>${themeClient}</script><script>${copyClient}</script></body></html>`;
}
