import {themeBoot,themeToggle,themeStyles,themeClient} from './theme.js';
import styles from './styles.js';
import {esc} from './view.js';

// How to add the read-only MCP server (worker/mcp.js) to Claude and other MCP clients.
const copy={
  sv:{title:'Anslut Claude',back:'Till nyheterna',heading:'Läs Daily Trophet i Claude',lead:'Lägg till Daily Trophet som MCP-anslutning, så kan Claude läsa dagens utgåva: rubriker, utdrag, ämnen och medieprofiler. Anslutningen kan bara läsa och kräver inget konto.',address:'Serveradress',copy:'Kopiera',copied:'Kopierad',
    appTitle:'Claude.ai och Claude-appen',app:['Öppna <a href="https://claude.ai/settings/connectors" target="_blank" rel="noopener noreferrer">claude.ai/settings/connectors</a> (Settings → Connectors).','Klicka på <b>Add custom connector</b>.','Skriv <b>Daily Trophet</b> som namn och klistra in serveradressen. Lämna Advanced settings tomma.','Klicka på <b>Add</b>. Daily Trophet visas i listan över anslutningar.','Fråga Claude om nyheterna i en ny chatt.'],
    team:'På Team- och Enterprise-konton lägger en administratör till anslutningen under Admin settings → Connectors.',
    codeTitle:'Claude Code',code:'Kör kommandot i terminalen:',codeCheck:'Skriv sedan <code>/mcp</code> i Claude Code. Daily Trophet ska stå som ansluten.',
    otherTitle:'Andra MCP-klienter',other:'Ange serveradressen som fjärrserver med transporten Streamable HTTP. Servern följer MCP 2026-07-28 och svarar även klienter med versionerna 2024-11-05 till 2025-11-25.',
    toolsTitle:'Vad Claude kan göra',tools:[['get_briefing','Läser dagens rubriker och utdrag för alla ämnen eller ett ämne.'],['search_news','Söker i rubriker, utdrag och mediernas namn.'],['get_story','Hämtar en artikel med medieprofil och andra mediers rapporter om samma händelse.'],['list_topics','Visar ämnena, antal artiklar och medierna i utgåvan.']],
    askTitle:'Prova att fråga',ask:['Vad skriver Daily Trophet om AI i dag?','Sök efter nyheter om Ukraina och jämför vad medierna skriver.','Vilka medier finns i dagens utgåva, och hur bedömer AllSides dem?'],
    noteTitle:'Bra att veta',notes:['Anslutningen läser bara den aktuella utgåvan och ändrar ingenting på sajten.','Utdragen är mediernas egen text. Daily Trophet har inte faktagranskat dem.','Claude får länken till varje originalartikel och kan hänvisa till den.','AllSides medieprofiler beskriver mediet, inte en enskild artikel.']},
  en:{title:'Connect Claude',back:'Back to the news',heading:'Read Daily Trophet in Claude',lead:'Add Daily Trophet as an MCP connector and Claude can read the current edition: headlines, excerpts, topics and media profiles. The connector can only read and needs no account.',address:'Server address',copy:'Copy',copied:'Copied',
    appTitle:'Claude.ai and the Claude apps',app:['Open <a href="https://claude.ai/settings/connectors" target="_blank" rel="noopener noreferrer">claude.ai/settings/connectors</a> (Settings → Connectors).','Click <b>Add custom connector</b>.','Enter <b>Daily Trophet</b> as the name and paste the server address. Leave Advanced settings empty.','Click <b>Add</b>. Daily Trophet appears in your list of connectors.','Ask Claude about the news in a new chat.'],
    team:'On Team and Enterprise plans an admin adds the connector under Admin settings → Connectors.',
    codeTitle:'Claude Code',code:'Run this command in a terminal:',codeCheck:'Then type <code>/mcp</code> in Claude Code. Daily Trophet should show as connected.',
    otherTitle:'Other MCP clients',other:'Add the server address as a remote server with the Streamable HTTP transport. The server follows MCP 2026-07-28 and also answers clients on versions 2024-11-05 to 2025-11-25.',
    toolsTitle:'What Claude can do',tools:[['get_briefing','Reads today’s headlines and excerpts for every topic or one topic.'],['search_news','Searches headlines, excerpts and publisher names.'],['get_story','Fetches one story with its media profile and other publishers’ reports of the same event.'],['list_topics','Lists the topics, story counts and the publishers in the edition.']],
    askTitle:'Try asking',ask:['What does Daily Trophet have on AI today?','Search for news about Ukraine and compare what the publishers report.','Which publishers are in today’s edition, and how does AllSides rate them?'],
    noteTitle:'Good to know',notes:['The connector reads the current edition only and changes nothing on the site.','Excerpts are the publishers’ own text. Daily Trophet has not fact-checked them.','Claude gets the link to every original article and can cite it.','AllSides media profiles describe the publisher, not a single article.']}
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
  const t=copy[l],endpoint=origin+'/mcp',command=`claude mcp add --transport http daily-trophet ${endpoint}`;
  const list=(items,tag='ul')=>`<${tag}>${items.map(i=>`<li>${i}</li>`).join('')}</${tag}>`;
  return `<!doctype html><html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t.title} — Daily Trophet</title><meta name="description" content="${esc(t.lead)}"><link rel="icon" href="/favicon.svg"><script>${themeBoot}</script><style>${styles}${themeStyles}</style></head><body class="site editorial connect-page" data-design="stillhet"><a class="skip" href="#connect">${t.heading}</a>`
    +`<header class="container masthead"><a class="brand" href="/?lang=${l}" aria-label="Daily Trophet"><span class="brand-mark" aria-hidden="true">dt</span>Daily Trophet<span class="brand-period">.</span></a><div class="utility"><a href="/?lang=${l}#briefing">← ${t.back}</a><div class="utility-tools">${themeToggle(l)}<div class="languages"><a href="/connect?lang=sv" lang="sv"${l==='sv'?' aria-current="true"':''}>Svenska</a><a href="/connect?lang=en" lang="en"${l==='en'?' aria-current="true"':''}>English</a></div></div></div></header>`
    +`<main class="container"><article id="connect" class="connect"><h1>${t.heading}</h1><p class="lead">${t.lead}</p>`
    +`<div class="mcp-address"><span class="mcp-label" id="mcp-label">${t.address}</span><code aria-labelledby="mcp-label">${esc(endpoint)}</code><button type="button" class="mcp-copy" data-copy="${esc(endpoint)}" data-done="${t.copied}" hidden>${t.copy}</button><span class="sr-only" role="status" data-copy-status></span></div>`
    +`<section><h2>${t.appTitle}</h2>${list(t.app,'ol')}<p>${t.team}</p></section>`
    +`<section><h2>${t.codeTitle}</h2><p>${t.code}</p><pre><code>${esc(command)}</code></pre><p>${t.codeCheck}</p></section>`
    +`<section><h2>${t.otherTitle}</h2><p>${t.other}</p></section>`
    +`<section><h2>${t.toolsTitle}</h2><dl class="mcp-tools">${t.tools.map(([name,text])=>`<dt><code>${name}</code></dt><dd>${text}</dd>`).join('')}</dl></section>`
    +`<section><h2>${t.askTitle}</h2>${list(t.ask.map(q=>`<q>${q}</q>`))}</section>`
    +`<section><h2>${t.noteTitle}</h2>${list(t.notes)}</section></article></main>`
    +`<footer><div class="container"><span class="footer-logo">Daily Trophet</span></div></footer><script>${themeClient}</script><script>${copyClient}</script></body></html>`;
}
