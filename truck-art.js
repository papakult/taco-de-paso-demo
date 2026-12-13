'use strict';
// The studio and the three guest views use the same parametric illustration.
function truckImage(model,place,scene=true,detail=''){
 const xml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const size=model.size,b=model.body,a=model.accent,y=model.awning,r=model.rim;
 const radius=32*(model.zoom||100)/100;
 const logo=model.logo?`<g clip-path="url(#round)"><circle r="32" fill="#fff"/><image href="${xml(model.logo)}" x="${-radius+(model.dx||0)*.4}" y="${-radius+(model.dy||0)*.4}" width="${2*radius}" height="${2*radius}" preserveAspectRatio="xMidYMid slice"/></g><circle r="32" fill="none"/>`:'';
 const sign=(model.sign||place).trim().slice(0,26).toUpperCase();
 const title=(x,y,t,width,fs,fill='#211635')=>`<text x="${x}" y="${y}" text-anchor="middle" stroke="none" font-family="Arial, sans-serif" font-size="${Math.min(fs,width/(Math.max(t.length,1)*.68))}" letter-spacing=".7" font-weight="900" fill="${fill}">${xml(t)}</text>`;
 const sun=repeat(10,i=>`<ellipse transform="rotate(${36*i})" cy="-18" rx="6" ry="13" fill="${i%2?'#ffcf42':a}" stroke="#402444" stroke-width="1.4"/>`)+'<circle r="11" fill="#fff9c6"/><circle r="6" fill="#f6603d"/>';
 const sticker=[
  sun,
  '<path fill="#42a581" d="M-10 28V9Q-34 9-32-10V-18Q-26-26-20-18V-8Q-20-3-10-4V-26Q0-38 9-26V4Q20 4 20-5V-12Q26-20 32-12V-3Q32 16 9 16V28Z"/><path stroke="white" d="M0-19V21"/><circle fill="#fc6580" cy="-29" r="6"/>',
  '<path d="M-29 18Q-10 14 5-20Q28-21 24 0Q11 31-29 18Z" fill="#f34339"/><path d="M7-15Q11-27 26-24L32-33M15-20L29-12" stroke="#238352" stroke-width="7"/><path d="M7 0L15-9" stroke="white"/>',
  '<path fill="#ffcf41" d="M0-32L10-10 34-8 16 7 21 31 0 18-21 31-16 7-34-8-10-10Z"/>'
  ,`<circle r="34" fill="white"/><image href="${truckMascot}" x="-32" y="-32" width="64" height="64" clip-path="url(#round)"/>`,''
 ][model.mark];
 const motifs=[
  `<path d="M0 25L25 0 50 25 25 50Z" fill="none" stroke="${a}" stroke-width="6"/><path fill="#fff7cf" d="M16 25L25 16 34 25 25 34Z"/>`,
  `<g transform="translate(25 25) scale(.78)">${sun}</g>`,
  `<path d="M-1 12L12 25 25 12 37 25 51 12M-1 30L12 43 25 30 37 43 51 30" stroke="#5cfcff" stroke-width="5" fill="none"/>`,
  '<circle cx="12" cy="12" r="12" fill="#efa7c9"/><circle cx="36" cy="36" r="11" fill="#abdead"/>',
  '<path d="M25 4L29 20 47 25 29 29 25 46 21 29 3 25 21 20Z" fill="#fff7c9"/><circle cx="4" cy="5" r="3" fill="#91caff"/>',
  '<path d="M8 38L42 8M8 8L42 38" stroke="#fff7dd" stroke-width="6"/><circle cx="25" cy="20" r="13" fill="#fff7dd"/><path stroke="#2e233b" stroke-width="6" d="M17 20h5m5 0h5"/>'
 ];
 const defs=`<defs>
 <pattern id="print" width="50" height="50" patternUnits="userSpaceOnUse">${motifs[model.skin]}</pattern>
 <clipPath id="round"><circle r="32"/></clipPath></defs>`;
 const symbol=detail==='mark'?`<g transform="translate(40 40)" stroke="#221b33" stroke-width="3" stroke-linejoin="round">${sticker}</g>`:detail==='pattern'?`<rect width="80" height="80" fill="${b}"/><rect width="80" height="80" fill="url(#print)"/>`:'';
 const uri=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 if(symbol)return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">${defs}${symbol}</svg>`);
 // Keep both axles, the cab and mirrors rigid. Only extend the serving bay.
 const delta={14:-162,16:-84,18:0,20:94,24:266}[size]||0;

 const cab='M890 195L1057 182L1075 230L1042 226L1027 234L1031 246L1055 248L1068 265L1056 285V458Q1059 482 1084 474L1085 484L1094 497L1107 496L1116 482L1111 470L1133 465Q1150 460 1145 438L1097 286L1096 259L1160 458L1156 595L1148 601H1058L1032 619L982 690L969 762L900 757Z M904 318Q904 289 930 287L1017 281Q1040 279 1040 304L1040 459Q1040 486 1014 486H927Q903 485 903 457Z M1010 505H1040V551H1010Z';
 const panel='M80 571L882 562V748L294 738C274 609 134 586 102 729L80 727Z';
 const tint=(d,color,opacity=1)=>`<path d="${d}" fill-rule="evenodd" fill="${color}" opacity="${opacity}" style="mix-blend-mode:multiply"/>`;
 const stripe=(d,color)=>`<path d="${d}" fill="${color}" style="mix-blend-mode:color"/><path d="${d}" fill="${color}" opacity=".58"/>`;
 const shade=`M49 316L211 257L252 254L93 313V341Q74 375 49 346Z M140 311L295 251L337 247L186 307V331Q165 370 140 339Z M233 305L381 243L424 239L282 301V326Q258 366 233 332Z M331 298L471 236L516 233L385 293V319Q359 362 331 324Z M435 290L560 229L605 225L487 286V310Q461 356 435 321Z M537 282L650 222L695 218L586 278V303Q563 345 537 312Z M632 275L740 215L783 212L676 272V300Q654 340 632 306Z M721 268L827 208L855 206L765 265V294Q745 333 721 301Z`;
 const rig=`<g id="coach" style="isolation:isolate">
 <image href="${truckBase}" width="1536" height="1024"/>
 ${tint(panel,b)}${tint(cab,b,.96)}
 ${tint('M96 246Q100 213 149 208L980 122Q1035 117 1060 172Z M1082 183L1342 228L1359 271L1090 230Z M1173 467L1431 476L1502 527L1272 530Z M1163 477L1265 539V726L1232 724Q1193 614 1072 626L1056 608L1155 608L1163 596Z M1215 597a19 16 0 1 0 38 0a19 16 0 1 0 -38 0 M1215 675a19 16 0 1 0 38 0a19 16 0 1 0 -38 0 M82 549L84 366L97 358L144 425V518H122V548Z',b,.9)}
 <path d="${panel}" fill="url(#print)" opacity="${model.intensity*.008}"/>
 ${stripe('M292 752L882 763L885 798L970 801V822L294 805Z M87 734H104V792H87Z M1221 738H1257L1253 807L1236 806Z',a)}
 ${stripe(shade,y)}
 <g fill="none" stroke="${r}" stroke-width="17" opacity=".85"><ellipse cx="195" cy="782" rx="55" ry="70"/><ellipse cx="1110" cy="797" rx="82" ry="86"/></g></g>`;
 const L=1536+delta,sc=Math.min(1.085,1580/L),px=(2080-L*sc)/2;
 const slice=(x,width,dx,out)=>`<svg x="${dx}" y="0" width="${out}" height="1024" viewBox="${x} 0 ${width} 1024" preserveAspectRatio="none" overflow="hidden"><use href="#coach"/></svg>`;
 const width=550+delta,cx=301+width/2;
 const badge=(x,y,scale,img)=>`<g transform="translate(${x} ${y}) scale(${scale})" stroke="#231733" stroke-width="2.5" stroke-linejoin="round">${img}</g>`;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1248" height="624" viewBox="0 0 2080 1040">
 ${defs}<defs>${rig}<radialGradient id="shadow"><stop stop-color="#160e21" stop-opacity=".96"/><stop offset=".72" stop-color="#261218" stop-opacity=".77"/><stop offset="1" stop-color="#20162c" stop-opacity="0"/></radialGradient></defs>
 ${scene?`<image href="${truckBackdrop}" width="2080" height="1040" preserveAspectRatio="xMidYMid slice"/>`:''}
 <g transform="translate(${px} ${985-934*sc}) scale(${sc})">
 <ellipse cx="${L/2}" cy="856" rx="${L*.565}" ry="103" fill="url(#shadow)"/>
 ${slice(0,302,0,302)}${slice(300,546,300,546+delta)}${slice(844,692,844+delta,692)}
 <rect x="301" y="580" width="${width}" height="144" rx="28" fill="#fff4d9" stroke="#211629" stroke-width="7"/>
 <rect x="312" y="591" width="${width-22}" height="122" rx="18" fill="none" stroke="${a}" stroke-width="4"/>
 ${title(cx,model.cuisine?653:675,sign,width-50,73)}${title(cx,696,model.cuisine,width-66,34)}
 ${badge(953+delta,563,1.53,model.side&&logo||sticker)}
 ${badge(189,602,.88,!model.side&&logo||sticker)}
 </g></svg>`;

 return uri(svg);
}
window.truckImage=truckImage;
