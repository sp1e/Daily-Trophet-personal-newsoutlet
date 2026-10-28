// Topic emblems: line drawings beside the page title. Topic drawings play once, end within
// 4.5 s and rest on their final frame, which is also the static frame shown with reduced
// motion. The overview globe keeps turning, so it sits in a pause button (WCAG 2.2.2).
// Colours come from the theme tokens.
const svg=(width,body,kind='',height=80)=>`<svg class="emblem${kind?' emblem-'+kind:''}" data-emblem viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" preserveAspectRatio="xMinYMax meet" aria-hidden="true" focusable="false">${body}</svg>`;
const ring=(cx,cy,r)=>`M${cx-r} ${cy}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`;
const ellipse=(rx,ry)=>`M${-rx} 0A${rx} ${ry} 0 1 0 ${rx} 0A${rx} ${ry} 0 1 0 ${-rx} 0`;
// t = start in seconds, d = duration in seconds.
const line=(d,tone,t,dur)=>`<path class="em-draw em-${tone}" pathLength="1" d="${d}" style="--t:${t}s;--d:${dur}s"/>`;
const pulse=(d,t,dur)=>`<path class="em-pulse" pathLength="1" d="${d}" style="--t:${t}s;--d:${dur}s"/>`;
const node=(x,y,r,t,tone='ink')=>`<g class="em-pop" style="--t:${t}s"><path class="em-node em-${tone}" d="${ring(x,y,r)}"/></g>`;
const dot=(x,y,r,t)=>`<circle class="em-dot em-pop" cx="${x}" cy="${y}" r="${r}" style="--t:${t}s"/>`;
const ping=(x,y,r,t)=>`<circle class="em-ping" cx="${x}" cy="${y}" r="${r}" style="--t:${t}s"/>`;
// A dot on an ellipse: x follows a cosine and y a sine, so the dot never leaves the orbit.
const orbiter=(a,b,t,dur,turns,r=2.4)=>`<g class="em-ex" style="--a:${a}px;--t:${t}s;--d:${dur}s;--n:${turns}"><g class="em-ey" style="--b:${b}px"><circle class="em-dot em-pop" r="${r}" style="--t:${(t-.2).toFixed(2)}s"/></g></g>`;

const overview=()=>{
  const R=46,turn=16; // turn: seconds for one rotation
  // Twelve meridians, 30° apart. Each is the eastern half of a circle scaled by -cos(longitude):
  // it crosses the near side, then the far side at low opacity. A negative delay sets its longitude,
  // and the inline pose is the reduced-motion frame.
  const meridians=Array.from({length:12},(_,i)=>{
    const phase=i/12,scale=-Math.cos(2*Math.PI*phase);
    return `<path class="em-mer" d="M0 ${-R}A${R} ${R} 0 0 1 0 ${R}" style="animation-delay:${(-phase*turn).toFixed(2)}s;transform:scaleX(${scale.toFixed(3)});opacity:${phase<.5?1:.28}"/>`;
  }).join('');
  const parallels=[[-60,'faint'],[-30,'faint'],[0,'soft'],[30,'faint'],[60,'faint']].map(([lat,tone],i)=>{
    const y=R*Math.sin(lat*Math.PI/180),w=R*Math.cos(lat*Math.PI/180);
    return line(`M${(-w).toFixed(2)} ${y.toFixed(2)}H${w.toFixed(2)}`,tone,.3+i*.06,.6);
  }).join('');
  return svg(168,`<g transform="translate(80 60) rotate(-23.4)">${line(ring(0,0,R),'ink',0,1.1)}${parallels}`
    +line(`M0 ${-R-8}V${-R}M0 ${R}V${R+8}`,'soft',.8,.4)
    +`<g class="em-fade" style="--t:.6s;--d:.8s;--turn:${turn}s">${meridians}</g></g>`
    +`<g transform="translate(80 60) rotate(-12)">${line(ellipse(70,15),'faint',.9,.9)}<g class="em-orbit" style="--d:7s;--t:1.3s">${orbiter(70,15,1.3,7,'infinite',2.8)}</g></g>`,'globe',120);
};

const technology=()=>{
  const traces=['M14 12H112L130 30H168','M9 40H168','M14 68H104L122 50H168'];
  return svg(240,traces.map((d,i)=>line(d,'ink',i*.1,.9)).join('')
    +line('M43 26H86','faint',.3,.6)+line('M55 56H92','faint',.35,.6)
    +[[14,12],[9,40],[14,68]].map(([x,y],i)=>node(x,y,3,.05+i*.1)).join('')
    +node(40,26,2.2,.3,'soft')+node(52,56,2.2,.35,'soft')
    +line('M179 22H209A3 3 0 0 1 212 25V55A3 3 0 0 1 209 58H179A3 3 0 0 1 176 55V25A3 3 0 0 1 179 22Z','ink',.5,.8)
    +line('M168 30H176M168 40H176M168 50H176M212 30H220M212 50H220','soft',.9,.5)
    +line('M186 14V22M194 14V22M202 14V22M186 58V66M194 58V66M202 58V66','soft',1,.5)
    +`<rect class="em-die" x="187" y="33" width="14" height="14" rx="1.5" style="--t:2.4s"/>`
    +traces.map((d,i)=>pulse(d,1.3+i*.15,.95)).join('')
    +line('M212 40H232','ink',1.1,.3)+node(235,40,3,1.2)+pulse('M212 40H232',2.75,.4)+dot(235,40,1.6,3.1));
};

const science=()=>{
  const wave='M6 40q10 -24 20 0t20 0t20 0t20 0t20 0t20 0';
  const ticks=Array.from({length:13},(_,i)=>`M${6+i*10} ${i%4===0?66:70}V74`).join('');
  const orbits=[0,60,-60].map((angle,i)=>`<g transform="translate(184 40) rotate(${angle})">${line(ellipse(40,12),'soft',.7+i*.15,.8)}${orbiter(40,12,1.5+i*.12,[1,1.15,1.3][i],2)}</g>`).join('');
  return svg(240,line(wave,'ink',0,1.3)+`<path class="em-fade em-faint" d="${ticks}" style="--t:.5s;--d:.6s"/>`+pulse(wave,1.1,1.1)
    +orbits+dot(184,40,4.5,.9)+ping(184,40,4.5,3.6));
};

const history=()=>{
  const body='M174 30V36C165 39 163 48 166 56C169 64 175 70 178 73C181 70 187 64 190 56C193 48 191 39 182 36V30';
  const pebbles=[[30,42],[80,59],[116,26],[58,73],[226,58],[220,26]].map(([x,y])=>`<path class="em-soft" d="M${x-3.5} ${y}a3.5 2.2 0 1 0 7 0a3.5 2.2 0 1 0 -7 0"/>`).join('');
  const strata=[['M0 18C40 14 100 22 150 18','M206 18C220 16 232 19 240 18','ink'],['M0 34C40 30 90 38 150 33','M206 34C220 32 230 35 240 34','soft'],
    ['M0 50C50 54 100 46 150 50','M206 51C222 53 232 49 240 50','soft'],['M0 66C40 63 100 69 150 65','M206 66C220 64 232 67 240 66','faint']];
  return svg(240,strata.map(([left,right,tone],i)=>line(left,tone,i*.12,.8)+line(right,tone,.25+i*.12,.4)).join('')
    +line('M150 18V76H206V18','ink',.5,.9)+`<g class="em-fade" style="--t:.9s;--d:.5s">${pebbles}</g>`
    +`<g transform="rotate(-24 178 52)"><path class="em-tint" d="${body}Z" style="--t:2.3s"/>${line(body,'acc',1.2,1.2)}${line('M173 30H183','acc',1.2,.3)}${line('M174 33C168 33 167 38 169 41M182 33C188 33 189 38 187 41','acc',2,.5)}</g>`
    +[[168,24],[177,19],[186,24]].map(([x,y],i)=>`<circle class="em-dust" cx="${x}" cy="${y}" r="1.3" style="--t:${2.3+i*.15}s"/>`).join(''));
};

const ai=()=>{
  const layers=[[16,[22,40,58]],[84,[12,30,50,68]],[152,[12,30,50,68]],[222,[31,49]]];
  const edges=layers.slice(1).map(([x,ys],i)=>{const [px,pys]=layers[i];return pys.flatMap(py=>ys.map(y=>line(`M${px} ${py}L${x} ${y}`,'faint',.15+i*.2,.6))).join('');}).join('');
  const route=['M16 40L84 30','M84 30L152 50','M152 50L222 31'];
  const waves=[1.25,2.45].map(start=>route.map((d,i)=>pulse(d,start+i*.22+.05,.3)).join('')).join('');
  const nodes=layers.map(([x,ys],i)=>ys.map(y=>`<g class="em-pop" style="--t:${.1+i*.18}s"><path class="em-node em-ink em-flash" d="${ring(x,y,4)}" style="--t:${1.25+i*.22}s"/></g>`).join('')).join('');
  return svg(240,edges+waves+nodes+dot(222,31,2,4.1));
};

const geopolitics=()=>{
  const meridians=[24,72,120,168,216].map((x,i)=>line(`M${x} 4Q${x+(x-120)*.14} 40 ${x} 76`,'faint',i*.06,.7)).join('');
  const parallels=[20,40,60].map((y,i)=>line(`M4 ${y}H236`,'faint',.1+i*.08,.7)).join('');
  const arcs=[['M34 30Q92 -4 150 22',1.7,.9],['M98 58Q154 24 206 50',1.95,.9],['M34 30Q56 60 98 58',2.2,.7],['M150 22Q196 14 206 50',2.7,.6]];
  return svg(240,meridians+parallels+arcs.map(([d],i)=>line(d,'soft',.9+i*.12,.8)).join('')+arcs.map(([d,t,dur])=>pulse(d,t,dur)).join('')
    +[[34,30],[98,58],[150,22],[206,50]].map(([x,y],i)=>node(x,y,3.2,.6+i*.08)).join('')
    +ping(150,22,3.2,2.55)+ping(98,58,3.2,2.85)+ping(206,50,3.2,3.25)+dot(150,22,1.6,2.6));
};

const conflict=()=>{
  const front='M128 3C121 18 135 30 127 42C119 54 133 66 125 78';
  const contours=[['M10 50C6 34 24 16 50 14C68 13 80 21 96 19C112 17 120 32 113 45C107 56 112 66 95 69C77 72 63 64 45 68C27 72 13 63 10 50Z','soft'],
    ['M26 46C24 33 40 25 57 25C70 25 78 30 89 30C99 31 101 41 95 47C89 53 92 59 79 60C67 61 59 56 47 58C36 59 27 55 26 46Z','soft'],
    ['M44 42C44 35 53 32 61 33C69 34 75 37 74 42C73 47 67 49 59 48C51 48 44 47 44 42Z','faint'],
    ['M142 40C138 25 154 10 177 9C192 8 202 14 216 14C231 15 237 29 231 40C226 50 228 58 212 61C196 64 184 57 169 59C153 61 145 52 142 40Z','soft'],
    ['M157 37C155 28 166 21 181 20C192 19 198 24 207 25C217 26 219 35 213 41C208 47 200 49 189 48C178 47 172 49 165 46C160 44 158 41 157 37Z','soft'],
    ['M175 33C175 28 182 26 189 26C196 27 199 30 197 34C195 38 190 39 184 38C179 38 175 37 175 33Z','faint']];
  const valleys=line('M0 77C40 73 80 79 118 75','faint',.5,.7)+line('M136 74C170 71 204 77 240 72','faint',.62,.7);
  return svg(240,contours.map(([d,tone],i)=>line(d,tone,(i%3)*.25+(i>2?.12:0),1)).join('')+valleys
    +`<defs><mask id="em-front" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="80"><path class="em-draw em-mask" pathLength="1" d="${front}" style="--t:1.2s;--d:1.1s"/></mask></defs>`
    +`<path class="em-ink em-dash" d="${front}" mask="url(#em-front)"/>`+dot(127,42,2.6,2.3)+ping(127,42,2.6,2.4)+ping(127,42,2.6,3.4));
};

const cyber=()=>{
  const traces=[['M8 56H58L70 44H100',.2],['M140 56H172L184 68H232',.35],['M18 20H68L82 34H100',.5],['M140 44H188L202 28H230',.65]];
  return svg(240,traces.map(([d,t])=>line(d,'faint',t,.7)).join('')+[[8,56],[232,68],[18,20],[230,28]].map(([x,y],i)=>node(x,y,3,.6+i*.1)).join('')
    +line('M100 36H140V74H100Z','ink',.9,.9)+line('M108 36V26A12 12 0 0 1 132 26V36','ink',1.3,.6)
    +line(ring(120,51,4),'soft',1.8,.4)+line('M120 55V64','soft',2,.3)
    +traces.map(([d],i)=>pulse(d,2.3+i*.2,.6)).join('')+dot(120,51,1.6,3.4));
};

const space=()=>{
  const stars=[[20,14],[48,62],[92,10],[206,12],[228,52],[176,70]].map(([x,y],i)=>dot(x,y,1.3,.2+i*.12)).join('');
  return svg(240,stars+line(ring(130,40,20),'ink',.4,1)+line('M117 32C121 27 127 25 134 26','faint',1.3,.4)
    +`<g transform="translate(130 40) rotate(-14)">${line(ellipse(42,9),'soft',.9,.9)}<g class="em-orbit" style="--d:2.4s;--t:1.6s">${orbiter(42,9,1.6,2.4,1)}</g></g>`
    +ping(206,12,1.3,2.6));
};

const health=()=>{
  const ecg='M4 46H72L82 46L90 26L100 64L110 14L120 56L126 46H236';
  return svg(240,line('M4 76H236','faint',0,.8)+line(ecg,'ink',.3,1.6)+pulse(ecg,2.1,1.2)
    +line('M188 16H198V6H208V16H218V26H208V36H198V26H188Z','soft',1.2,.9)+dot(110,14,1.8,1.9)+ping(110,14,2,3.3));
};

const climate=()=>{
  const rise='M8 58C40 56 70 54 96 48C122 42 146 32 170 24';
  return svg(240,line('M0 64H240','faint',0,.8)+line('M0 72C20 68 40 76 60 72C80 68 100 76 120 72','soft',.2,.8)+line('M120 72C140 68 160 76 180 72C200 68 220 76 240 72','soft',.35,.8)
    +line(ring(206,22,10),'soft',.4,.8)+line(rise,'ink',.8,1.4)+pulse(rise,2.3,1)
    +node(96,48,3.2,1.5)+node(170,24,3.2,2.1)+ping(170,24,3.2,3.2)+dot(170,24,1.6,3.3));
};

// Sweden from Natural Earth 1:50m (public domain), sinusoidal projection on 15°E, simplified to 0.4 units.
// The coast draws first, then the cities light up from Malmö to Kiruna and a pulse runs between them.
const swedenCoast='M5 85.8L5.3 86.8L6.1 86.7L6.9 83.7L6.5 81.3L7.6 79L10 77.1L10.5 74.2L9.5 69.7L11.2 69.3L11.9 66.9L9.2 63.8L10 59.2L9.4 56.7L9.9 53.4L9.2 51L10 48.5L12.3 45.2L13.8 44.6L16.5 45.1L16.9 44.4L17 41.4L15.5 40.4L18.5 34.5L18.7 27.8L20.4 27.5L21.8 26.3L21.6 24.8L24.7 20.2L24 16.5L24.8 16.1L25.7 13.3L27.3 11.6L29.2 12.8L29.9 10.8L29.7 8.2L30.3 7.9L35.2 9.6L36 8.6L35.1 8L36 5.5L35.2 4.1L36.7 4L41.2 8.2L43.9 9.5L46.8 12.8L46.8 16.9L47.7 17.2L47.7 19.6L49.2 22.2L48.9 26.8L50.9 30.4L49.3 30.2L47.5 31L46.1 29.9L45.5 30.5L45 30L44.8 32.1L43.7 32.7L43.6 33.6L42.6 33.7L42.9 34.9L42.1 34.4L42.9 36L41.6 38.6L42.7 40.8L43.1 42.1L41.7 43.8L41 46.3L38.1 48.4L37.5 49.6L36.2 49.5L35.1 51.4L33.6 51.9L32.5 53.4L33.3 53.5L33.1 54.2L32.1 55.1L31.1 54.3L31.7 56.6L30.2 57.9L29.2 57.8L30.3 59.7L29.4 62.7L29.8 64.1L28.7 63.8L28.5 65L29.2 72.2L30.5 72.7L30.9 73.5L32.1 73.1L36 77.7L36.6 79.9L32.6 83.2L33.3 83.5L35.1 82.9L35.3 83.4L34.5 83.7L34 85.2L28.7 88.9L25.4 89.1L27.9 89.5L28.5 90.3L27.3 90.7L27.9 92.5L27 95.8L27.5 98.4L26.8 100.3L27 101.9L24.4 109.3L18.9 109.6L19.1 110.4L18.2 110.2L16.6 112L17.2 114.5L16.4 115.6L14.7 115.3L12.4 116L10.4 115.5L10.9 112.7L8.8 108.3L10.2 108.5L9.6 107.1L10.6 107L10.7 105.6L8.7 103.2L7.3 98.8L6.9 99L6.6 96.9L6 96.6L5.9 94.5L4.9 93.3L4.9 91.5L4.1 91.3L4 86.2L4.2 85.5L5 85.8Z';
const swedenIslands='M38 95.6L36.9 96.7L37.5 99.2L35.7 101.1L35.1 102.6L34.3 103.1L34.5 102.4L34 97.9L35.7 95.7L36.8 95.6L37.2 95L38 95.6ZM27.2 108.3L26.7 108.7L26.6 108.1L26.6 106L29.1 99.9L29.6 99.9L27.2 108.3Z';
const sweden=()=>{
  const cities=[[11,113.9],[7,96.7],[33,83.4],[29,58.4],[39.2,46.6],[36.4,13.6]]; // Malmö, Göteborg, Stockholm, Sundsvall, Umeå, Kiruna
  const route='M'+cities.map(([x,y])=>`${x} ${y}`).join('L');
  return svg(100,[12.5,45.2,77.9,110.6].map((y,i)=>line(`M0 ${y}H100`,'faint',i*.08,.7)).join('')+line('M42.2 0V124','faint',.3,.8)
    +`<g transform="translate(22 0)"><path class="em-tint" d="${swedenCoast}${swedenIslands}" style="--t:2.1s"/>`
    +line(swedenCoast,'ink',.2,2)+line(swedenIslands,'soft',1.5,.6)
    +line(route,'faint',2,.8)+cities.map(([x,y],i)=>node(x,y,2.4,2.2+i*.1)).join('')
    +pulse(route,2.8,1.2)+ping(33,83.4,2.4,3.3)+dot(33,83.4,1.3,3.4)+'</g>','map',124);
};

const art=()=>svg(240,line('M0 4H240','faint',0,.8)+line('M0 76H240','faint',.1,.8)
  +line('M6 12H106V66H6Z','ink',.2,.9)+line('M12 18H100V60H12Z','faint',.45,.8)+line('M44 12L56 5L68 12','soft',.9,.4)
  +line('M12 50C30 40 44 47 58 43C72 39 86 45 100 41','soft',1.1,.8)+line('M12 56C34 50 62 58 100 52','faint',1.25,.7)
  +dot(78,29,6.5,1.8)+ping(78,29,6.5,2.3)
  +line('M124 14H166V62H124Z','ink',.35,.8)+line('M135 14L145 6L155 14','soft',1,.4)
  +line(ring(145,30,8),'soft',1.4,.7)+line('M130 55L160 37','ink',1.6,.5)+line('M134 44H142V52H134Z','faint',1.75,.4)
  +line('M192 52H228V76H192Z','ink',.5,.8)+line(ring(210,40,12),'soft',1.3,.9)+line('M203 34A8 8 0 0 1 211 31','faint',2.2,.4));

// Keys follow the stable topic IDs in view.js; 'all' is the overview.
const drawings={all:overview,Technology:technology,Science:science,'History & Archaeology':history,AI:ai,Geopolitics:geopolitics,'War reports':conflict,Art:art,Cybersecurity:cyber,Space:space,Health:health,Climate:climate,Sweden:sweden};
// The globe turns without end, so readers can pause it.
export const emblem=(topic,l='sv')=>topic==='all'
  ?`<button type="button" class="emblem-toggle" data-emblem-toggle aria-pressed="false" aria-label="${l==='sv'?'Pausa animationen':'Pause animation'}">${overview()}</button>`
  :drawings[topic]?.()||'';

export const emblemStyles=`
.emblem{display:block;width:100%;max-width:300px;height:clamp(60px,6.2vw,84px);margin-bottom:4px;overflow:visible;fill:none;stroke-linecap:round;stroke-linejoin:round;--sw:1.5;--ease:cubic-bezier(.16,1,.3,1)}
.emblem path,.emblem circle,.emblem rect{stroke-width:var(--sw)}
.em-ink{stroke:var(--ink)}.em-soft{stroke:var(--soft)}.em-faint{stroke:var(--line)}.em-acc{stroke:var(--accent)}
.em-node{fill:var(--bg)}.em-dot,.em-die{fill:var(--accent);stroke:none}.em-dash{stroke-dasharray:5 4}.emblem .em-mask{stroke:#fff;stroke-width:10}
.em-tint{fill:var(--accent);fill-opacity:.12;stroke:none;animation:em-fade .6s ease var(--t,0s) both}
.em-draw{stroke-dasharray:1;stroke-dashoffset:0;animation:em-draw var(--d,.9s) var(--ease) var(--t,0s) both}
.em-fade{animation:em-fade var(--d,.5s) ease var(--t,0s) both}
.em-pop{transform-box:fill-box;transform-origin:center;animation:em-pop .45s var(--ease) var(--t,0s) both}
.em-pulse{stroke:var(--accent);stroke-width:calc(var(--sw) * 1.9);stroke-dasharray:.1 1.5;stroke-dashoffset:-1.12;animation:em-pulse var(--d,.9s) cubic-bezier(.45,0,.25,1) var(--t,0s) both}
.em-ping{fill:none;stroke:var(--accent);opacity:0;transform-box:fill-box;transform-origin:center;vector-effect:non-scaling-stroke;animation:em-ping 1s var(--ease) var(--t,0s) both}
.em-die{animation:em-blink .9s ease var(--t,0s) both}
.em-flash{animation:em-flash 1.2s ease var(--t,0s) 2 both}
.em-dust{fill:var(--soft);opacity:0;animation:em-dust 1.2s ease-out var(--t,0s) both}
.emblem .em-mer{stroke:var(--soft);stroke-width:1;vector-effect:non-scaling-stroke;transform-box:view-box;transform-origin:0 0;animation:em-mer var(--turn) linear infinite}
.em-orbit{animation:em-behind var(--d) linear var(--t) infinite both}
.emblem-toggle{display:block;justify-self:start;padding:0;border:0;border-radius:50%;background:none;color:inherit;cursor:pointer}
.emblem-toggle:focus-visible{outline:2px solid var(--accent);outline-offset:4px}
.emblem-toggle[aria-pressed="true"] .emblem *{animation-play-state:paused}
.em-ex{transform:translateX(calc(var(--a) * -1));animation:em-ex var(--d) linear var(--t) var(--n) both}
.em-ey{animation:em-ey var(--d) linear var(--t) var(--n) both}
@keyframes em-draw{from{stroke-dashoffset:1}}
@keyframes em-fade{from{opacity:0}}
@keyframes em-pop{from{opacity:0;transform:scale(.2)}}
@keyframes em-pulse{from{stroke-dashoffset:.11}to{stroke-dashoffset:-1.11}}
@keyframes em-ping{0%{opacity:0;transform:scale(1)}12%{opacity:.85}100%{opacity:0;transform:scale(3.2)}}
@keyframes em-blink{0%{opacity:0}35%{opacity:1}55%{opacity:.35}100%{opacity:1}}
@keyframes em-flash{0%,48%,100%{fill:var(--bg)}14%{fill:var(--accent)}}
@keyframes em-dust{0%{opacity:0;transform:translateY(4px)}30%{opacity:.9}100%{opacity:0;transform:translateY(-9px)}}
@keyframes em-mer{0%{transform:scaleX(-1);opacity:1;animation-timing-function:cubic-bezier(.37,0,.63,1)}50%{transform:scaleX(1);opacity:1}50.01%{transform:scaleX(1);opacity:.28;animation-timing-function:cubic-bezier(.37,0,.63,1)}100%{transform:scaleX(-1);opacity:.28}}
@keyframes em-behind{0%,44%,100%{opacity:1}52%,94%{opacity:.25}}
@keyframes em-ex{0%,100%{transform:translateX(calc(var(--a) * -1));animation-timing-function:cubic-bezier(.37,0,.63,1)}50%{transform:translateX(var(--a));animation-timing-function:cubic-bezier(.37,0,.63,1)}}
@keyframes em-ey{0%,50%{transform:translateY(0);animation-timing-function:cubic-bezier(.61,1,.88,1)}25%{transform:translateY(var(--b));animation-timing-function:cubic-bezier(.12,0,.39,0)}75%{transform:translateY(calc(var(--b) * -1));animation-timing-function:cubic-bezier(.12,0,.39,0)}100%{transform:translateY(0)}}
.emblem-globe{width:auto;max-width:none;height:clamp(108px,10.4vw,150px);aspect-ratio:168/120}
.emblem-map{width:auto;max-width:none;height:clamp(112px,10.8vw,156px);aspect-ratio:100/124}
@media(max-width:700px){.emblem{height:46px;--sw:2.1}.emblem-globe{height:86px;--sw:1.8}.emblem-map{height:96px;--sw:1.6}}
@media(max-width:370px){.emblem-globe{height:80px}}
@media(prefers-reduced-motion:reduce){.emblem *{animation:none!important}.emblem{animation:em-fade .6s ease both}}
`;
