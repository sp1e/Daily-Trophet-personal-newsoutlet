import {themeBoot,themeToggle,themeStyles,themeClient} from './theme.js';
import styles from './styles.js';
import {chatBlock,chatStyles} from './chat.js';
import {esc,brandMark,languageLinks,categories,category,topicIds} from './view.js';
import {archiveDays,stockholmDay,searchArchive} from './archive.js';

// The last week's headlines from the archive index (worker/archive.js), searchable without JavaScript.
const showLimit=300;
const copy={
  sv:{title:'Veckans nyheter',back:'Till nyheterna',lead:`Rubrikerna från de senaste ${archiveDays} dagarnas utgåvor, också artiklar som har lämnat den aktuella utgåvan. Rubriken på en nyhet som finns kvar i utgåvan leder till artikelsidan, de andra till originalartikeln. Fördjupa öppnar en sida där Claude kan skriva en fördjupning åt dig.`,
    search:'Sök i veckans rubriker',placeholder:'Ord i rubriken eller mediets namn',button:'Sök',topic:'Ämne',all:'Alla ämnen',
    count:(n,m)=>`${n} artiklar från ${m} medier`,hits:(n,q)=>`${n} ${n===1?'träff':'träffar'} för ”${q}”`,none:'Inga artiklar matchar sökningen.',
    empty:'Arkivet är tomt än. Det fylls på vid varje uppdatering, kl. 07, 12 och 20.',failed:'Arkivet kunde inte läsas just nu. Försök igen om en stund.',cap:n=>`Visar de ${n} senaste. Sök eller välj ett ämne för att hitta fler.`},
  en:{title:'This week',back:'Back to the news',lead:`Headlines from the editions of the last ${archiveDays} days, including stories that have left the current edition. A story still in the edition links to its story page, the others to the original article. Deep dive opens a page where Claude can write a deep dive for you.`,
    search:'Search this week’s headlines',placeholder:'Words in the headline or the publisher name',button:'Search',topic:'Topic',all:'All topics',
    count:(n,m)=>`${n} stories from ${m} publishers`,hits:(n,q)=>`${n} ${n===1?'match':'matches'} for “${q}”`,none:'No stories match the search.',
    empty:'The archive is empty so far. It grows with every update, at 07:00, 12:00 and 20:00.',failed:'The archive cannot be read right now. Try again in a moment.',cap:n=>`Showing the ${n} most recent. Search or pick a topic to find more.`}
};

// rows is null when the archive could not be read.
export function weekPage(rows,current,l,query='',topic=null) {
  const t=copy[l],locale=l==='sv'?'sv-SE':'en-GB',inEdition=new Set(current.stories.map(s=>s.url)),q=query.trim();
  const found=rows?searchArchive(rows,q,topic):[],shown=found.slice(0,showLimit),days=new Map();
  for(const r of shown){const day=stockholmDay(Date.parse(r.firstSeen));days.set(day,[...(days.get(day)||[]),r]);}
  const dayName=day=>new Date(day+'T12:00:00Z').toLocaleDateString(locale,{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
  const time=r=>new Date(r.firstSeen).toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Stockholm'});
  const item=r=>{
    const page=inEdition.has(r.url),href=page?'/article?'+new URLSearchParams({url:r.url,lang:l}):/^https:\/\//i.test(r.url)?r.url:null;
    const title=href?`<a href="${esc(href)}"${page?'':' rel="noopener noreferrer"'}>${esc(r.title)}</a>`:esc(r.title);
    const dive=page?'':` · <a href="${esc('/article?'+new URLSearchParams({url:r.url,lang:l})+'#deep-dive')}">${l==='sv'?'Fördjupa':'Deep dive'}</a>`;
    return `<li>${title}<span class="week-meta">${esc(r.source)} · ${esc(category(r.category,l)||r.category)} · ${time(r)}${dive}</span></li>`;
  };
  const list=rows===null?`<p>${t.failed}</p>`:!rows.length?`<p>${t.empty}</p>`:!found.length?`<p>${t.none}</p>`
    :[...days].map(([day,items])=>`<section><h2>${esc(dayName(day))}</h2><ol class="week-list">${items.map(item).join('')}</ol></section>`).join('')+(found.length>showLimit?`<p class="summary-caption">${t.cap(showLimit)}</p>`:'');
  const summary=rows&&rows.length?(q?t.hits(found.length,esc(q)):t.count(found.length,new Set(found.map(r=>r.source)).size)):'';
  const form=`<form class="filters week-search" role="search" method="get" action="/week"><input type="hidden" name="lang" value="${l}"><label for="week-q">${t.search}</label><input id="week-q" name="q" type="search" maxlength="100" value="${esc(query)}" placeholder="${t.placeholder}"><label for="week-topic">${t.topic}</label><select id="week-topic" name="topic"><option value="">${t.all}</option>${categories.map(c=>`<option value="${topicIds[c]}"${c===topic?' selected':''}>${esc(category(c,l))}</option>`).join('')}</select><button type="submit">${t.button}</button></form>`;
  const self=code=>'/week?'+new URLSearchParams({lang:code,...(q?{q}:{}),...(topic?{topic:String(topicIds[topic])}:{})});
  return `<!doctype html><html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t.title} — Daily Trophet</title><meta name="description" content="${esc(t.lead)}"><link rel="icon" href="/favicon.svg"><script>${themeBoot}</script><style>${styles}${themeStyles}${chatStyles}</style></head><body class="site editorial connect-page week-page" data-design="stillhet"><a class="skip" href="#week">${t.title}</a>`
    +`<header class="container masthead"><a class="brand" href="/?lang=${l}" aria-label="Daily Trophet">${brandMark}<span class="brand-name">Daily Trophet<span class="brand-period">.</span></span></a><div class="utility"><a href="/?lang=${l}#briefing">← ${t.back}</a><div class="utility-tools">${themeToggle(l)}${languageLinks(l,self)}</div></div></header><div class="container connect-nav"><nav class="article-nav"><a href="/?lang=${l}#briefing">← ${t.back}</a></nav></div>`
    +`<main class="container"><article id="week" class="connect week"><h1>${t.title}</h1><p class="lead">${t.lead}</p>${form}<p class="week-count" role="status">${summary}</p>${list}</article></main>`
    +`<footer><div class="container"><span class="footer-logo">Daily Trophet</span><a href="/connect?lang=${l}">${l==='sv'?'Anslut Claude eller Codex (MCP)':'Connect Claude or Codex (MCP)'}</a></div></footer><script>${themeClient}</script>${chatBlock(l,null)}</body></html>`;
}
