'use strict';
// The studio and the three guest views use the same parametric illustration.
function truckImage(model,place,scene=true){
 const xml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const size=model.size,w=238+size*12,b=model.body,a=model.accent,y=model.awning,r=model.rim;
 const logo=model.logo?`<image href="${xml(model.logo)}" x="-32" y="-32" width="64" height="64" clip-path="url(#round)" preserveAspectRatio="xMidYMid slice"/>`:'';
 const sign=(model.sign||place).trim().slice(0,26).toUpperCase();
 const title=(x,y,t,width,fs,fill='#211635')=>`<text x="${x}" y="${y}" text-anchor="middle" stroke="none" font-family="Arial, sans-serif" font-size="${Math.min(fs,width/(Math.max(t.length,1)*.68))}" letter-spacing=".7" font-weight="900" fill="${fill}">${xml(t)}</text>`;
 const sun=repeat(10,i=>`<ellipse transform="rotate(${36*i})" cy="-18" rx="6" ry="13" fill="${i%2?'#ffcf42':a}" stroke="#402444" stroke-width="1.4"/>`)+'<circle r="11" fill="#fff9c6"/><circle r="6" fill="#f6603d"/>';
 const sticker=[
  sun,
  '<path fill="#42a581" d="M-10 28V9Q-34 9-32-10V-18Q-26-26-20-18V-8Q-20-3-10-4V-26Q0-38 9-26V4Q20 4 20-5V-12Q26-20 32-12V-3Q32 16 9 16V28Z"/><path stroke="white" d="M0-19V21"/><circle fill="#fc6580" cy="-29" r="6"/>',
  '<path d="M-29 18Q-10 14 5-20Q28-21 24 0Q11 31-29 18Z" fill="#f34339"/><path d="M7-15Q11-27 26-24L32-33M15-20L29-12" stroke="#238352" stroke-width="7"/><path d="M7 0L15-9" stroke="white"/>',
  '<path fill="#ffcf41" d="M0-32L10-10 34-8 16 7 21 31 0 18-21 31-16 7-34-8-10-10Z"/>'
 ][model.mark];
 const motifs=[
  `<path d="M0 25L25 0 50 25 25 50Z" fill="none" stroke="${a}" stroke-width="6"/><path fill="#fff7cf" d="M16 25L25 16 34 25 25 34Z"/>`,
  `<g transform="translate(25 25) scale(.78)">${sun}</g>`,
  `<path d="M-1 12L12 25 25 12 37 25 51 12M-1 30L12 43 25 30 37 43 51 30" stroke="#5cfcff" stroke-width="5" fill="none"/>`,
  '<circle cx="12" cy="12" r="12" fill="#efa7c9"/><circle cx="36" cy="36" r="11" fill="#abdead"/>',
  '<path d="M25 4L29 20 47 25 29 29 25 46 21 29 3 25 21 20Z" fill="#fff7c9"/><circle cx="4" cy="5" r="3" fill="#91caff"/>',
  '<path d="M8 38L42 8M8 8L42 38" stroke="#fff7dd" stroke-width="6"/><circle cx="25" cy="20" r="13" fill="#fff7dd"/><path stroke="#2e233b" stroke-width="6" d="M17 20h5m5 0h5"/>'
 ];
 const wheel=x=>`<g transform="translate(${x} 252)"><circle cx="8" r="44" fill="#100d20"/><circle r="42" fill="#2a2536"/><circle r="34" fill="none" stroke="#565067" stroke-dasharray="2 4"/><circle r="27" fill="${r}"/><circle r="20" fill="url(#chrome)"/>${repeat(6,i=>`<circle cx="14" transform="rotate(${60*i})" r="3.5" fill="#231e30" stroke="none"/>`)}<circle r="8" fill="${a}"/></g>`;
 const palm=`<g fill="#b36b79"><path d="M-4 0Q-24-110 14-199Q-11-115 9 0Z"/><g transform="translate(14 -198)">${repeat(9,i=>`<path transform="rotate(${40*i})" d="M0 0Q32-34 70 7L43-1 46 6 24-2 31 4Z"/>`)}</g></g>`;
 const windowWidth=w-142, n=Math.round(windowWidth/26);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="980" height="484" viewBox="0 0 850 420">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#efdbf8"/><stop offset="1" stop-color="#fff2bf"/></linearGradient>
 <linearGradient id="glass" x2=".7" y2=".9"><stop stop-color="#22243d"/><stop offset=".49" stop-color="#465471"/><stop offset=".5" stop-color="#697b8f"/><stop offset=".68" stop-color="#39475c"/><stop offset="1" stop-color="#16233a"/></linearGradient>
 <linearGradient id="chrome" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".45" stop-color="#d6e5eb"/><stop offset=".48" stop-color="#86869a"/><stop offset="1" stop-color="#dee6e7"/></linearGradient>
 <linearGradient id="shine" x2=".1" y2="1"><stop stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#130720" stop-opacity=".17"/></linearGradient>
 <pattern id="print" width="50" height="50" patternUnits="userSpaceOnUse">${motifs[model.skin]}</pattern>
 <clipPath id="round"><circle r="32"/></clipPath></defs>
 ${scene?`<path fill="url(#sky)" d="M0 0H850V420H0Z"/><circle cx="673" cy="131" r="102" fill="#fff5cd"/>
 <path d="M0 152L85 201 223 162 497 250 668 185 850 120V380H0" fill="#eab9b5"/>
 <path d="M0 245L181 210 329 247 645 261 850 182V354H0" fill="#ce939f"/>
 <g opacity=".83"><g transform="translate(49 337) scale(1.22)">${palm}</g><g transform="translate(777 319) scale(.78)">${palm}</g><g transform="translate(825 316)">${palm}</g></g>
 <path fill="#ffdfb3" d="M0 302H850V420H0Z"/><path fill="#fff2d1" d="M0 346L850 327V333L0 352Z"/>`:''}
 <g transform="translate(${(850-w-184)/2} 88)" stroke-linejoin="round" stroke-linecap="round" stroke="#221b33" stroke-width="3.6">
 <ellipse cx="${w/2+88}" cy="278" rx="${w/2+128}" ry="25" stroke="none" fill="#321538" opacity=".23"/>
 <g transform="skewY(-3)">
 <rect x="42" y="220" width="${w+91}" height="48" rx="12" fill="#211a30"/>
 <rect x="18" y="22" width="${w}" height="232" rx="10" fill="${b}"/>
 <rect x="20" y="25" width="${w-3}" height="222" rx="9" fill="url(#print)" opacity="${model.intensity/100}" stroke="none"/>
 <rect x="19" y="24" width="${w}" height="225" rx="10" fill="url(#shine)" stroke="none"/>
 <path fill="${a}" d="M18 226h${w}v29H18Z"/>
 <path fill="url(#chrome)" d="M18 24L69 7H${w+105}L${w+18} 24Z"/>
 <rect x="58" y="0" width="84" height="19" rx="5" fill="url(#chrome)"/><path d="M65 7h69m-69 6h69" stroke-width="2"/>
 <rect x="38" y="57" width="${windowWidth+8}" height="107" rx="3" fill="url(#chrome)"/>
 <rect x="45" y="63" width="${windowWidth-6}" height="90" fill="url(#glass)"/>
 <path d="M52 133H${windowWidth+34}" stroke="#c9a587"/>
 ${repeat(4,i=>`<g transform="translate(${61+i*22} 135)"><path fill="${['#ed5941','#ffca33','#fdf0bd','#de6247'][i]}" d="M0 14V-7L4-14V-21H9V-14L14-7V14Z" stroke-width="1.8"/></g>`)}
 <path d="M${windowWidth-8} 141h37l-8 10h-22Z" fill="#f7d998"/>
 <rect x="31" y="153" width="${windowWidth+23}" height="10" rx="3" fill="url(#chrome)"/>
 <path d="M39 65l-31 30 33 51m${windowWidth} -81-29 30 28 49" fill="none"/>
 <g transform="translate(33 49)">${repeat(n,i=>`<path transform="translate(${i*(windowWidth+18)/n} 0)" d="M0 0h${(windowWidth+18)/n}l-24 37v9q-12 14-${(windowWidth+18)/n} 0v-9Z" fill="${i%2?'#fff2ce':y}" stroke-width="1.8"/>`)}</g>
 <path fill="${b}" d="M${w-79} 49h90v185h-90Z"/>
 <path d="M${w-68} 61h62v76h-62Z" fill="url(#glass)"/><path d="M${w-36} 60v77M${w-68} 155h16" stroke-width="5"/>
 <path fill="${b}" d="M${w+18} 24l87-17 37 102 34 15 6 116-164 15Z"/>
 <path fill="#160a29" opacity=".13" stroke="none" d="M${w+18} 24l87-17 37 102 34 15 6 116-164 15Z"/>
 <path d="M${w+26} 46l78-14 27 76-105 12Z" fill="url(#glass)"/><path d="M${w+69} 40l12 74" stroke-width="6"/>
 <path d="M${w+20} 133l156-9M${w+51} 189h89" stroke-width="3"/>
 <rect x="${w+51}" y="148" width="92" height="54" rx="8" fill="url(#chrome)"/>
 ${repeat(5,i=>`<path d="M${w+60} ${158+i*8}h74" stroke-width="4"/>`)}
 ${[34,160].map(x=>`<circle cx="${w+x}" cy="175" r="12" fill="#ffdf6a"/><circle cx="${w+x-2}" cy="172" r="6" fill="white" stroke="none"/>`).join('')}
 <path fill="${a}" d="M${w+18} 222l169-11v31l-169 13Z"/>
 <path d="M${w+32} 230l137-9" stroke="#fff" stroke-width="5" opacity=".6"/>
 <path d="M${w+33} 112l-28 2" /><rect x="${w-2}" y="78" width="16" height="42" rx="5" fill="#2d263a"/>
 ${wheel(93)}${wheel(w-43)}
 <g transform="translate(${w-36} 194) scale(.75)">${sticker}</g>
 <g transform="translate(67 191)">${logo||sticker}</g>
 <rect x="111" y="169" width="${w-212}" height="58" rx="14" fill="#fff5da"/>
 ${title(w/2+5,199,sign,w-228,28)}${title(w/2+5,217,model.cuisine,w-237,14)}
 </g></g></svg>`;
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
