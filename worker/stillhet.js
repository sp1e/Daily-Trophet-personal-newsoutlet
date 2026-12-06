export default `
:root{color-scheme:light;--bg:#f7f8f7;--surface:#fff;--ink:#191b1b;--soft:#545a5a;--summary:#414a46;--accent:#144d38;--line:#c9cecd;--muted:#e8ece9;--focus:#006cce;--on-accent:#fff;--notice-bg:#e8ece9;--selection:#c8dfd1;--verified:#144d38;--sans:'Manrope',sans-serif}
*{box-sizing:border-box}html{scroll-behavior:smooth;scrollbar-color:var(--line) var(--bg)}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.7 var(--sans);-webkit-font-smoothing:antialiased}a{color:inherit;text-decoration:none;text-underline-offset:4px}a:hover{text-decoration:underline}button,input,select{font:inherit}button{cursor:pointer}input{caret-color:var(--accent)}a,button,summary,select{touch-action:manipulation}button:disabled{cursor:wait;color:var(--soft);background:var(--muted)}:focus-visible{outline:2px solid var(--focus);outline-offset:4px}[hidden]{display:none!important}::selection{background:var(--selection);color:var(--ink)}h1,h2,h3{font-family:var(--sans);font-weight:600;letter-spacing:-.035em;text-wrap:balance;overflow-wrap:anywhere}p{overflow-wrap:anywhere}.container{max-width:1440px;margin-inline:auto;padding-inline:52px}.skip{position:absolute;top:-120px;left:20px;z-index:5;padding:12px 18px;background:var(--surface);border:1px solid var(--ink)}.skip:focus{top:12px}.sr-only{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.masthead{display:flex;align-items:center;justify-content:space-between;gap:32px;min-height:112px}.brand{display:inline-flex;align-items:center;gap:12px;white-space:nowrap;font-size:23px;font-weight:500;letter-spacing:-.025em}.brand:hover{text-decoration:none}.brand-mark{display:block;flex:none;width:42px;height:42px;color:var(--ink)}.brand-mark .bm-mer{transform-box:view-box;transform-origin:0 0;vector-effect:non-scaling-stroke;animation:bm-mer 16s linear infinite}.brand-mark .bm-ex{transform:translateX(-19px);animation:bm-ex 7s linear infinite}.brand-mark .bm-ey{animation:bm-ey 7s linear infinite}.brand-mark .bm-orbit{animation:bm-behind 7s linear infinite}@keyframes bm-mer{0%{transform:scaleX(-1);opacity:1;animation-timing-function:cubic-bezier(.37,0,.63,1)}50%{transform:scaleX(1);opacity:1}50.01%{transform:scaleX(1);opacity:.3;animation-timing-function:cubic-bezier(.37,0,.63,1)}100%{transform:scaleX(-1);opacity:.3}}@keyframes bm-ex{0%,100%{transform:translateX(-19px);animation-timing-function:cubic-bezier(.37,0,.63,1)}50%{transform:translateX(19px);animation-timing-function:cubic-bezier(.37,0,.63,1)}}@keyframes bm-ey{0%,50%{transform:translateY(0);animation-timing-function:cubic-bezier(.61,1,.88,1)}25%{transform:translateY(5.5px);animation-timing-function:cubic-bezier(.12,0,.39,0)}75%{transform:translateY(-5.5px);animation-timing-function:cubic-bezier(.12,0,.39,0)}100%{transform:translateY(0)}}@keyframes bm-behind{0%,44%,100%{opacity:1}52%,94%{opacity:.25}}[data-motion="paused"] .brand-mark *,[data-motion="paused"] .emblem-globe *{animation-play-state:paused!important}@media(prefers-reduced-motion:reduce){.brand-mark *{animation:none!important}}.brand-period{color:var(--accent)}.brand-name{position:relative;padding-bottom:2px}.brand-name:after{content:'';position:absolute;left:1px;right:-2px;bottom:-5px;height:10px;background:var(--accent);-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 12' preserveAspectRatio='none'%3E%3Cpath d='M0 10.6C50 6.4 120 3.6 200 .6C128 7.4 60 11.4 0 10.6Z'/%3E%3C/svg%3E") 0 0/100% 100% no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 12' preserveAspectRatio='none'%3E%3Cpath d='M0 10.6C50 6.4 120 3.6 200 .6C128 7.4 60 11.4 0 10.6Z'/%3E%3C/svg%3E") 0 0/100% 100% no-repeat;clip-path:inset(0 0 0 0);animation:brand-line .9s cubic-bezier(.16,1,.3,1) .35s both}.brand:hover .brand-name:after{animation:brand-redraw .7s cubic-bezier(.16,1,.3,1) both}@keyframes brand-line{from{clip-path:inset(0 100% 0 0)}}@keyframes brand-redraw{from{clip-path:inset(0 100% 0 0)}}@media(prefers-reduced-motion:reduce){.brand-name:after{animation:none!important}}[data-reduce="motion"] .brand-name:after{animation:none!important}.utility{display:flex;align-items:center;justify-content:space-between;gap:28px;color:var(--soft);font-size:12px}.utility-tools{display:flex;align-items:center;gap:28px}.languages{display:flex;gap:16px}.languages a{display:inline-flex;align-items:center;min-height:44px;font-size:12px}.utility>a{display:inline-flex;align-items:center;min-height:44px}.languages a[aria-current=true]{font-weight:700;color:var(--ink);text-decoration:underline;text-decoration-color:var(--accent)}
.briefing-layout{display:grid;grid-template-columns:195px minmax(0,1fr);gap:66px;padding-top:45px}.sidebar{min-width:0}.nav{display:flex;flex-direction:column;gap:3px}.nav a{display:flex;align-items:center;min-height:44px;gap:8px;padding:8px 10px;color:var(--soft);font-size:13px;border-radius:4px}.nav a.active{background:var(--accent);color:var(--on-accent);font-weight:600}.nav a:hover{text-decoration:none;background:var(--muted);color:var(--ink)}.nav a.active:hover{background:var(--accent);color:var(--on-accent)}.nav .count{margin-left:auto;font-size:11px;font-variant-numeric:tabular-nums}.unread-dot{display:inline-block;width:5px;height:5px;flex-shrink:0;border-radius:50%;background:currentColor}.filters{display:grid;gap:8px;margin-top:34px;padding-top:26px;border-top:1px solid var(--line);font-size:12px}.filters label{color:var(--soft);margin-top:10px}.filters input,.filters select{width:100%;min-width:0;min-height:44px;border:1px solid var(--line);border-radius:4px;background:var(--surface);color:var(--ink);padding:9px 10px;font-size:12px}.filters input::placeholder{color:var(--soft);opacity:1}.filters button{min-height:44px;margin-top:6px;border:1px solid var(--line);border-radius:4px;background:transparent;color:var(--ink)}.filters button:hover{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}.filter-help{font-size:12px;color:var(--soft)}summary{cursor:pointer}.filter-help summary{min-height:44px;display:flex;align-items:center}.filter-help p{margin-top:0}.briefing-main{min-width:0}.section-title{margin:0 0 32px}.section-title h1{font-size:clamp(48px,5.5vw,76px);line-height:1.04;margin:0 0 32px;max-width:18ch;letter-spacing:-.04em}.edition-meta{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 24px;border-block:1px solid var(--line);padding-block:14px;color:var(--soft);font-size:12px;font-variant-numeric:tabular-nums}.timezone{margin-left:7px}
.editorial-grid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:48px;margin-top:34px}.article,.column{min-width:0}.article h2,.article h3{margin:0 0 14px;line-height:1.2}.article h2{font-size:clamp(32px,3.1vw,43px);line-height:1.13}.article h3{font-size:24px}.article h2 a:hover,.article h3 a:hover{color:var(--accent);text-decoration:none}.story-context{display:flex;flex-wrap:wrap;gap:6px 14px;color:var(--accent);font-size:12px;margin:0 0 16px}.story-context span+span{color:var(--soft)}.article p.summary{font-size:15px;line-height:1.8;color:var(--summary);margin:0 0 18px;max-width:70ch}.lead p.summary{font-size:16px}.meta{display:flex;flex-wrap:wrap;gap:5px 12px;color:var(--soft);font-size:12px;font-variant-numeric:tabular-nums}.source{color:var(--ink);font-weight:650}.read{display:inline-flex;align-items:center;min-height:44px;margin-top:4px;font-size:12px;color:var(--accent);font-weight:600}.compare-link{margin-left:16px}.article .access{font-size:12px;color:var(--soft);margin:5px 0}.column>.article+.article{border-top:1px solid var(--line);margin-top:26px;padding-top:26px}.lower-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:30px 48px;margin-top:34px;padding-top:30px;border-top:1px solid var(--line)}.lower-grid .article{padding-bottom:20px;border-bottom:1px solid var(--line)}
.profile{margin-top:8px}.profile>summary{display:flex;align-items:center;width:fit-content;max-width:100%;min-height:44px;list-style:none;color:var(--soft);font-size:12px}.profile>summary::-webkit-details-marker{display:none}.profile>summary:after,.filter-help summary:after,.notes summary:after{content:'+';margin-left:8px;color:var(--soft)}.profile[open]>summary:after,.filter-help[open] summary:after,.notes details[open] summary:after{content:'−'}.bias{display:inline-block;padding:3px 7px;border-radius:3px;font-size:12px;line-height:1.6;background:var(--muted);color:var(--soft)}.profile-body{padding:15px 17px;background:var(--muted);color:var(--soft);font-size:13px;border-radius:4px}.profile-body strong{color:var(--ink)}.profile-body p{margin:8px 0}.profile-body a,.notes a{color:var(--accent);text-decoration:underline}
.breaking{border-bottom:1px solid var(--line);padding-bottom:22px;margin:0 0 30px}.breaking-head h2{font-size:13px;letter-spacing:0;color:var(--accent);margin:0 0 12px;display:flex;align-items:center;gap:8px}.breaking-head h2:before{content:'';width:6px;height:6px;border-radius:50%;background:var(--accent)}.breaking-stories{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px}.breaking-item h3{font-size:16px;line-height:1.45;letter-spacing:-.02em;margin:0 0 8px}.breaking-note,.breaking-empty{font-size:12px;color:var(--soft);margin:10px 0 0}.section{margin-top:54px;scroll-margin-top:24px}.section-head{display:flex;align-items:baseline;gap:18px;border-top:1px solid var(--line);padding-top:24px;margin-bottom:8px}.section-head h2{font-size:28px;margin:0}.section-head .count{margin-left:auto;color:var(--soft);font-size:12px;white-space:nowrap}.cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:48px}.cards .article{padding:25px 0;border-bottom:1px solid var(--line)}.more{margin-top:10px}.more>summary{display:inline-flex;align-items:center;gap:10px;min-height:44px;color:var(--accent);font-size:13px;list-style:none}.more>summary:after{content:'+';font-size:20px}.more>summary::-webkit-details-marker{display:none}.more[open]>summary:after{content:'−'}.more[open] .more-label,.more:not([open]) .fewer-label{display:none}.empty-results{padding:24px;background:var(--muted);border-radius:4px}.notes{margin-top:48px;border-top:1px solid var(--line);padding:20px 0;font-size:13px;color:var(--soft)}.notes summary{display:flex;align-items:center;justify-content:space-between;min-height:44px;color:var(--ink)}.notes p{max-width:75ch;margin:10px 0 18px}.legend{display:flex;flex-wrap:wrap;gap:6px}.source-links{display:flex;flex-wrap:wrap;gap:8px 24px;padding-bottom:30px;color:var(--soft);font-size:12px}.source-links a{display:inline-flex;align-items:center;min-height:44px}footer{border-top:1px solid var(--line);padding:24px 0;color:var(--soft);font-size:12px}footer .container{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}.footer-logo{color:var(--ink)}.stale,.edition-update{padding:14px 18px;margin-bottom:24px;background:var(--notice-bg);color:var(--ink);font-size:13px;border-radius:4px}.edition-update a{text-decoration:underline}
.article-nav{display:flex;justify-content:space-between;gap:20px;border-block:1px solid var(--line);padding-block:9px;font-size:13px}.article-nav a{display:inline-flex;align-items:center;min-height:44px}.article-layout{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(280px,1fr);gap:72px;padding:48px 0 72px}.article-reader{min-width:0}.article-reader h1{font-size:clamp(36px,4.2vw,58px);line-height:1.12;margin:0 0 22px}.article-reader .summary{font-size:20px;line-height:1.85;color:var(--summary);margin:28px 0;max-width:70ch}.article-actions{display:flex;flex-wrap:wrap;gap:12px;margin:24px 0 44px}.article-actions a,.article-actions button,.comparison-tools button,.request-summary{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:10px 16px;border:1px solid var(--line);border-radius:4px;background:transparent;color:var(--ink);font-size:13px}.article-actions .original-link{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}.comparison-panel{min-width:0;padding-left:30px;border-left:1px solid var(--line);scroll-margin-top:24px}.comparison-panel h2,.open-summary h2{font-size:27px;line-height:1.25;margin:0 0 14px}.comparison-status,.comparison-help,.summary-status{font-size:13px;color:var(--soft);line-height:1.8}.comparison-status{min-height:48px}.comparison-list{list-style:none;margin:22px 0;padding:0}.comparison-source{padding:22px 0;border-top:1px solid var(--line)}.comparison-source h3{font-size:21px;line-height:1.35;margin:10px 0 14px}.comparison-source .verification,.comparison-source .access-note{font-size:12px;color:var(--soft)}.comparison-source .verified{color:var(--verified)}.comparison-bias{margin:8px 0}.comparison-tools{display:flex;gap:16px;align-items:center;flex-wrap:wrap;font-size:13px}.comparison-tools>a{min-height:44px;display:inline-flex;align-items:center}.comparison-help{margin-top:24px}.comparison-help summary{display:flex;align-items:center;min-height:44px}.open-summary{border-top:1px solid var(--line);padding:30px 0;scroll-margin-top:24px}.open-summary-text{font-size:18px;line-height:1.9;white-space:pre-line;max-width:70ch}.summary-citations{font-size:13px;padding-left:20px;line-height:1.9}.summary-citations a{color:var(--accent);text-decoration:underline}.deep-dive-intro{font-size:15px;line-height:1.7;max-width:62ch;margin:0 0 6px}.deep-dive-actions{display:flex;flex-wrap:wrap;gap:12px;margin:18px 0 6px}.deep-dive-actions a,.deep-dive-actions button,.deep-dive-remove,.deep-dive-device button{display:inline-flex;align-items:center;justify-content:center;min-height:46px;margin:0;padding:10px 16px;border:1px solid var(--line);border-radius:4px;background:transparent;color:var(--ink);font-size:13px}.deep-dive-actions .deep-dive-start{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}.deep-dive-result{margin:22px 0 28px;padding-top:22px;border-top:1px dashed var(--line)}.deep-dive-label{font-size:12px;color:var(--soft);margin:0 0 8px}.deep-dive-result h3{font-size:23px;line-height:1.3;margin:0 0 14px}.deep-dive-result h4{font-size:13px;margin:22px 0 6px}.deep-dive-text p{font-size:18px;line-height:1.9;max-width:70ch;margin:0 0 1em;white-space:pre-line}.deep-dive-cite{color:var(--accent);font-size:13px;text-decoration:none;padding-inline:1px}.deep-dive-cite:hover{text-decoration:underline}.deep-dive-sources{margin-bottom:18px}.deep-dive-task pre{margin:0 0 14px;padding:14px 16px;max-width:70ch;background:var(--muted);border-radius:4px;font-size:13px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere}.deep-dive-device{font-size:13px;margin-top:14px}.deep-dive-device summary{display:flex;align-items:center;min-height:44px;color:var(--soft)}.deep-dive-device p{max-width:62ch;line-height:1.7}.deep-dive-device form{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-top:12px}.deep-dive-device label{flex-basis:100%}.deep-dive-device input{flex:1 1 220px;min-width:0;min-height:44px;padding:8px 10px;border:1px solid var(--line);border-radius:4px;background:var(--surface);color:var(--ink);font-family:ui-monospace,Consolas,monospace;font-size:13px}.summary-caption,.article-edition{font-size:12px;color:var(--soft)}.summary-caption a{white-space:nowrap}
@media(max-width:1100px){.container{padding-inline:30px}.briefing-layout{grid-template-columns:175px minmax(0,1fr);gap:35px}.editorial-grid,.lower-grid,.cards{gap:28px}.masthead{gap:20px}.utility{gap:18px}.utility-tools{gap:18px}.utility>span{max-width:140px}.article-layout{gap:36px}.comparison-panel{padding-left:24px}}
@media(max-width:850px){.article-layout{grid-template-columns:minmax(0,1fr)}.article-reader{max-width:75ch}.comparison-panel{border-left:0;border-top:1px solid var(--line);padding:28px 0 0}.comparison-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px}.utility>span{display:none}.editorial-grid{grid-template-columns:minmax(0,1fr)}.column{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px;border-top:1px solid var(--line);padding-top:28px}.column>.article+.article{padding:0;margin:0;border:0}}
@media(max-width:700px){.container{padding-inline:22px}.masthead{flex-wrap:wrap;gap:4px 12px;padding-block:12px;min-height:0}.brand{font-size:20px}.brand-mark{width:36px;height:36px}.utility{margin-left:auto}.utility-tools{gap:4px}.languages{gap:0}.briefing-layout{display:block;padding-top:15px}.nav{flex-direction:row;flex-wrap:nowrap;gap:4px}.nav a{padding:8px 10px}.nav .unread-dot{width:4px;height:4px}.filters{grid-template-columns:minmax(0,1fr) auto;margin:20px 0 32px;padding-top:18px;gap:8px 12px}.filters label{grid-column:1/-1;margin:0}.filters input{grid-column:1/-1}.filters input,.filters select{font-size:16px}.filters button{margin:0;padding-inline:16px}.filter-help{grid-column:1/-1}.section-title h1{font-size:54px;margin-bottom:24px}.section-title{margin-bottom:26px}.edition-meta{font-size:12px}.editorial-grid,.lower-grid,.column,.cards{grid-template-columns:minmax(0,1fr);gap:26px}.column>.article+.article{padding-top:26px;border-top:1px solid var(--line)}.article h2{font-size:35px}.article h3{font-size:25px}.article p.summary,.lead p.summary{font-size:16px;line-height:1.7}.lower-grid{margin-top:28px;padding-top:26px}.lower-grid .article{padding-bottom:26px}.section{margin-top:38px}.section-head{gap:10px;flex-wrap:wrap}.section-head h2{font-size:26px}.section-head .count{font-size:12px}.cards{gap:0}.breaking-stories{grid-template-columns:minmax(0,1fr);gap:20px}.breaking-item h3{font-size:17px}.article-layout{padding-top:28px;gap:20px}.article-reader h1{font-size:36px}.article-reader .summary{font-size:19px;line-height:1.85}.article-nav{flex-wrap:wrap;gap:0 16px}.comparison-list{grid-template-columns:minmax(0,1fr);gap:0}.open-summary-text{font-size:17px}.deep-dive-text p{font-size:17px}.reader-page .utility>a{display:none}}
@media(max-width:370px){.container{padding-inline:16px}.section-title h1{font-size:48px}.brand{font-size:19px}.brand-mark{width:34px;height:34px}.masthead{gap:4px 8px}.utility-tools{gap:2px}.article h2{font-size:32px}.article-reader h1{font-size:33px}}
.filter-disclosure{margin-top:28px;border-top:1px solid var(--line);padding-top:12px}.filter-disclosure>summary{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;color:var(--accent);font-size:13px;list-style:none}.filter-disclosure>summary::-webkit-details-marker{display:none}.filter-disclosure>summary:after{content:'+';font-size:18px}.filter-disclosure[open]>summary:after{content:'−'}.filter-disclosure .filters{margin-top:0;border-top:0;padding-top:6px}.filter-disclosure>summary:hover{text-decoration:underline;text-underline-offset:4px}
@media(max-width:700px){.filter-disclosure{margin:18px 0 30px;padding-top:6px}.filter-disclosure .filters{margin-bottom:12px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}

/* Phone: a one-line header and a topic strip that stays at the top while reading. Desktop keeps the topic column. */
.lang-short,.strip-search{display:none}
.breaking-disclosure>.breaking-head{display:flex;align-items:center;list-style:none}
.breaking-disclosure>.breaking-head::-webkit-details-marker{display:none}
.breaking-disclosure>.breaking-head:after{content:'−';margin-left:auto;color:var(--accent)}
.breaking-disclosure:not([open])>.breaking-head:after{content:'+'}
.breaking-disclosure>.breaking-head h2{margin:0}
.breaking-disclosure>.breaking-head{min-height:44px;margin-bottom:0}
.breaking-disclosure[open]>.breaking-head{margin-bottom:12px}
@media(max-width:700px){
 .lang-long{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
 .lang-short{display:inline}
 .languages a{justify-content:center;min-width:40px;font-size:13px}
 .sidebar{display:contents}
 .topics-strip{position:sticky;top:0;z-index:4;display:flex;align-items:center;gap:2px;margin-inline:-22px;padding:6px 12px 6px 22px;background:var(--bg);border-block:1px solid var(--line)}
 .topics-strip .nav{position:relative;flex:1;min-width:0;scroll-padding-inline:32px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 28px),transparent)}
 .topics-strip .nav::-webkit-scrollbar{display:none}
 .topics-strip .nav::after{content:'';flex:none;width:20px}
 .topics-strip .nav a{flex:none;white-space:nowrap}
 .topics-strip .nav a:focus-visible{outline-offset:-2px}
 .nav a,.strip-search{-webkit-tap-highlight-color:transparent}
 .nav a:active,.strip-search:active{background:var(--muted);color:var(--ink)}
 .nav a.active:active{background:var(--accent);color:var(--on-accent)}
 .strip-search{display:inline-flex;align-items:center;justify-content:center;flex:none;width:44px;height:44px;border-radius:4px;color:var(--accent)}
 .strip-search:hover{text-decoration:none;background:var(--muted)}
 .filter-disclosure{margin:0 0 22px;padding-top:0;border-top:0}
 .story-context,.meta,.article .access,.read,.profile>summary,.bias,.breaking-note,.breaking-empty,.filter-help,.comparison-source .verification,.comparison-source .access-note{font-size:13px}
 .media-credit,.reader-media figcaption{font-size:12px}
 .section-title h1{font-size:40px;line-height:1.08;margin-bottom:20px}
 .section-title{margin-bottom:14px}
 .breaking{padding-bottom:8px;margin-bottom:22px}
 .editorial-grid{margin-top:22px}
}
@media(max-width:370px){.topics-strip{margin-inline:-16px;padding:6px 6px 6px 16px}.brand-mark{margin-right:-4px}.languages a{min-width:36px}}

/* Page title with its topic drawing (worker/emblems.js). */
.title-row{display:grid;grid-template-columns:minmax(0,auto) minmax(112px,1fr);align-items:end;column-gap:clamp(20px,3.2vw,48px);margin:0 0 32px}
.section-title .title-row h1{margin:0}
.story-type{color:var(--soft)}
.topic-section{margin-top:34px}.topic-section .editorial-grid{margin-top:0}

/* Publisher images: a large lead picture, wide pictures in the lower grid and thumbnails beside headlines elsewhere. */
.story-figure{margin:0 0 20px}
.story-media{display:block;overflow:hidden;aspect-ratio:16/9;border-radius:4px;background:var(--muted)}
.story-media:hover{text-decoration:none}
.story-media img,.reader-media img{display:block;width:100%;height:100%;object-fit:cover}
.lead .story-media{aspect-ratio:3/2}
.media-credit,.reader-media figcaption{margin-top:8px;font-size:11px;line-height:1.5;color:var(--soft)}
/* The headline is its own formatting context, so every line keeps the width beside the thumbnail. */
.column .has-media,.cards .has-media{display:flow-root}
.column .has-media>.story-figure,.cards .has-media>.story-figure{float:right;width:128px;margin:5px 0 12px 22px}
.column .has-media>h3,.cards .has-media>h3{display:flow-root}
.column .has-media .story-media,.cards .has-media .story-media{aspect-ratio:4/3}
.reader-media{margin:28px 0 0}
.reader-media img{height:auto;max-height:560px;border-radius:4px;background:var(--muted)}
:root[data-theme="dark"] .story-media img,:root[data-theme="dark"] .reader-media img{filter:brightness(.88)}
@media(max-width:700px){
 .title-row{grid-template-columns:minmax(0,auto) minmax(84px,1fr);column-gap:16px;margin-bottom:20px}
 .topic-section{margin-top:26px}
 .lower-grid .has-media{display:flow-root}
 .column .has-media>.story-figure,.cards .has-media>.story-figure,.lower-grid .has-media>.story-figure{float:right;width:96px;margin:5px 0 10px 16px}
 .lower-grid .has-media>h3{display:flow-root}
 .lower-grid .has-media .story-media{aspect-ratio:4/3}
 .reader-media{margin-top:22px}
}

/* Topic navigation stays in reach on long pages. Topic links land below the page header on desktop and below the topic strip on phones. */
.nav a,.filters button{transition:background-color .15s ease,color .15s ease,border-color .15s ease}
@media(min-width:701px){
 .sidebar{position:sticky;top:0;align-self:start;max-height:100vh;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;padding:20px 6px;margin:-20px -6px 0}
 #briefing{scroll-margin-top:200px}
}
@media(max-width:700px){#briefing{scroll-margin-top:68px}#search{scroll-margin-top:64px}}

/* Connect page: how to add the MCP server to Claude. */
.connect{max-width:760px;padding:48px 0 72px}
.connect h1{font-size:clamp(36px,4.2vw,58px);line-height:1.12;margin:0 0 22px}
.connect .lead{font-size:20px;line-height:1.85;color:var(--summary);margin:0 0 30px;max-width:62ch}
.connect section{border-top:1px solid var(--line);padding:30px 0 14px}
.connect h2{display:block;font-size:27px;line-height:1.25;letter-spacing:-.035em;color:var(--ink);margin:0 0 14px}
.connect p,.connect li,.connect dd{font-size:16px;line-height:1.8;max-width:70ch}
.connect ol,.connect ul{padding-left:1.3em;margin:0 0 16px}.connect li{margin:0 0 6px}.connect li::marker{color:var(--soft)}
.connect a{text-decoration:underline;text-decoration-color:var(--accent);text-underline-offset:3px}
.connect code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.9em}
.connect pre{margin:0 0 14px;padding:14px 16px;background:var(--muted);border-radius:4px;white-space:pre-wrap;overflow-wrap:anywhere}
.connect-pick{margin:0 0 6px}.connect-pick-buttons{display:flex;flex-wrap:wrap;gap:8px}
.connect-pick button{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;min-height:54px;margin:0;padding:8px 16px;border:1px solid var(--line);border-radius:4px;background:transparent;color:var(--ink);font-size:14px;line-height:1.35;text-align:left}
.connect-pick button span{font-size:12px;color:var(--soft)}
.connect-pick button:hover{background:var(--muted)}
.connect-pick button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}.connect-pick button[aria-pressed="true"] span{color:inherit}
.connect .connect-note{font-size:13px;line-height:1.6;color:var(--soft);margin:0 0 8px}
.connect .connect-steps{list-style:none;padding:0;margin:8px 0 0}
.connect .connect-steps>li{position:relative;counter-increment:step;margin:0;padding:0 0 22px 56px}
.connect-steps{counter-reset:step}
.connect-steps>li:before{content:counter(step);position:absolute;left:0;top:0;display:grid;place-items:center;width:36px;height:36px;border:1px solid var(--accent);border-radius:50%;color:var(--accent);font-size:15px;font-weight:650;line-height:1}
.connect-steps>li:not(:last-child):after{content:'';position:absolute;left:18px;top:44px;bottom:8px;width:1px;background:var(--line)}
.connect-steps h3{font-size:19px;line-height:36px;letter-spacing:-.02em;margin:0 0 4px}
.connect-steps p{margin:0 0 12px}
.connect-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px 12px;margin:6px 0 12px}
.connect-row code{min-width:0;padding:11px 14px;background:var(--muted);border-radius:4px;font-size:15px;overflow-wrap:anywhere}
.connect a.connect-go{display:inline-flex;align-items:center;min-height:46px;padding:10px 18px;border:1px solid var(--line);border-radius:4px;font-size:14px;text-decoration:none}
.connect a.connect-go:hover,.connect a.connect-go.primary{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
.connect a.connect-go.primary:hover{text-decoration:underline}
.connect .connect-asks{list-style:none;padding:0;margin:0}.connect .connect-asks li{margin:0}.connect-asks a{display:inline-flex;align-items:center;min-height:44px}
.connect-more{border-top:1px solid var(--line)}.connect-more>summary{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:64px;list-style:none;font-size:19px;font-weight:600;letter-spacing:-.02em;cursor:pointer}.connect-more>summary::-webkit-details-marker{display:none}.connect-more>summary:after{content:'+';font-size:20px;font-weight:400;color:var(--soft)}.connect-more[open]>summary:after{content:'−'}.connect-more[open]{padding-bottom:14px}
.mcp-copy{min-height:44px;margin:0;padding:10px 16px;border:1px solid var(--line);border-radius:4px;background:transparent;color:var(--ink);font:inherit;font-size:13px;cursor:pointer}.mcp-copy:hover{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
footer a{display:inline-flex;align-items:center;min-height:44px;margin-block:-12px;text-decoration:underline;text-decoration-color:var(--line);text-underline-offset:3px}footer a:hover{text-decoration-color:var(--accent)}
.mcp-tools{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:8px 22px;margin:0 0 16px}
.mcp-tools dt{font-weight:650;padding-top:2px}.mcp-tools dd{margin:0}
.connect-nav{display:none}
@media(max-width:700px){.connect-page .utility>a{display:none}.connect-nav{display:block}.connect{padding:28px 0 56px}.connect h1{font-size:36px}.connect .lead{font-size:19px}.connect h2{font-size:24px}.mcp-tools{grid-template-columns:minmax(0,1fr);gap:2px}.mcp-tools dd{margin-bottom:12px}}
@media(max-width:370px){.connect h1{font-size:33px}}

/* Moving between topics slides the selected topic to its new place. */
@media(prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}
.nav a.active{view-transition-name:topic-pill}
::view-transition-group(topic-pill){animation-duration:.34s;animation-timing-function:cubic-bezier(.16,1,.3,1)}
::view-transition-old(root),::view-transition-new(root){animation-duration:.18s}
/* New since the previous edition or the reader's last visit, and the publisher spread per topic. */
.story-context .new-badge{color:var(--accent);font-weight:700;border:1px solid currentColor;border-radius:999px;padding:0 7px;line-height:18px}
.new-note{color:var(--accent);font-weight:600}
.source-mix{font-size:13px;color:var(--soft);margin:0 0 14px}
.section-title .source-mix{margin:12px 0 0}
/* My deep dives: one row per saved deep dive, opened in place. */
.connect .mine-list{list-style:none;padding:0;margin:8px 0 24px}
.connect .mine-entry{border-top:1px solid var(--line);padding:16px 0 10px;margin:0}
.mine-entry summary{cursor:pointer}
.mine-title{font-weight:700;font-size:18px;line-height:1.45;color:var(--ink)}
.mine-meta{display:block;font-size:13px;line-height:1.6;color:var(--soft);margin-top:4px}
.mine-body{padding:12px 0 4px}
.connect .mine-links{font-size:14px;margin:6px 0 0}
/* This week: the archive list under a search form. */
.week-search{max-width:640px;margin:0 0 10px}
.week-count{font-size:14px;color:var(--soft);margin:0 0 6px}
.connect .week-list{list-style:none;padding:0;margin:0 0 8px}
.connect .week-list li{margin:0;padding:10px 0;border-top:1px solid var(--line);line-height:1.55}
.week-meta{display:block;font-size:13px;color:var(--soft);margin-top:2px}
.week h2::first-letter{text-transform:uppercase}
`;
