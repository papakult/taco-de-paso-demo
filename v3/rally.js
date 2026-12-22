'use strict';
(()=>{
const $=id=>document.getElementById(id),q=new URLSearchParams(location.search);
const lang=['es','ru','en'].includes(q.get('lang'))?q.get('lang'):'es',t=(es,en,ru)=>({es,en,ru})[lang];
document.documentElement.lang=$('locale').value=lang;
$('locale').onchange=e=>{q.set('lang',e.target.value);location.search=q};
$('return').href='./?lang='+lang+(q.has('listing')?'&listing='+encodeURIComponent(q.get('listing')):'');
$('return').textContent=t('‹ Menú','‹ Menu','‹ Меню');
const names=[t('Pintura','Paint','Кузов'),t('Diseño','Pattern','Узор'),t('Emblema','Emblem','Знак')];
const values=[[t('Mango','Mango','Манго'),t('Menta','Mint','Мята'),t('Rosa','Pink','Розовый'),t('Azul','Blue','Синий'),t('Rojo','Red','Красный'),t('Crema','Cream','Кремовый')],
['Mandala','Neon','Pastel','Galaxy','Pirate',t('Clásico','Classic','Классика')],
[t('Sol','Sun','Солнце'),t('Cactus','Cactus','Кактус'),t('Chile','Chili','Чили'),t('Estrella','Star','Звезда'),'Sir Purple',t('Sin logo','No mark','Без лого')]];
const colors=['#ffb111','#42c59b','#fe8da8','#596bf6','#e63a3a','#fff3cd'];
const key='rally3',custom=/^[0-5]{3}$/.test(q.get('design'))?q.get('design'):null;
let garage=[],best=0;
try{const d=JSON.parse(localStorage.getItem('fts3:'+ key));best=Number(d.best)||0;garage=d.garage.filter(o=>/^[0-5]{3}$/.test(o.code)&&typeof o.sign==='string').slice(0,6)}catch{}
function save(){try{localStorage.setItem('fts3:'+ key,JSON.stringify({garage,best}))}catch{$('result').textContent=t('No se guardó','Storage unavailable','Не удалось сохранить')}}
const model=(v,sign)=>({size:18,body:colors[v[0]],accent:['#e23839','#ff53a0','#85649c','#ae83e5','#ec5035','#28675c'][v[1]],rim:'#e95447',awning:'#ffe28d',sign:sign||'LA LUNA',mark:+v[2],skin:(+v[1]+1)%6,intensity:85,cuisine:'STREET FOOD'});
const random=()=>Array.from({length:3},()=>Math.floor(Math.random()*6));
let free=false,level=1,score=0,tries=0,won=false,picks=[0,1,4],target,started;
const title=()=>free?$('sign').value.trim():['LA LUNA','SOL & MAR','LA FIESTA'][level-1];
function art(){
 for(const im of document.querySelectorAll('.opts .sample')){
  const v=picks.slice(),i=+im.parentElement.dataset.i;
  if(v.some(n=>n===undefined))continue;
  v[i]=+im.parentElement.dataset.j;
  im.src=truckImage(model(v,title()),'LA LUNA',false,i===1?'pattern':'mark');
 }
  $('art').src=truckImage(model(picks,title()),'LA LUNA') }
function remember(){
 const code=picks.join(''),sign=title()||'LA LUNA';
 garage=[{code,sign},...garage.filter(g=>g.code!==code||g.sign!==sign)].slice(0,6);save();records()
}
function records(){
 $('record').textContent=t('Récord','Best','Рекорд')+' '+best+' / 900  ·  '+t('Garaje local','Local garage','Гараж на устройстве');
 $('garage').replaceChildren(...garage.map(g=>{const b=document.createElement('button'),im=new Image();im.alt=g.sign;im.src=truckImage(model(g.code,g.sign),g.sign,false);b.append(im);b.onclick=()=>{picks=Array.from(g.code,Number);$('sign').value=g.sign;start(true)};return b}))
}
function start(isFree=false,reset=false){
 if(reset){level=1;score=0}
 free=isFree;won=false;tries=0;started=Date.now();target=level===1&&custom?Array.from(custom,Number):random();
 if(!free)picks=target.map(v=>(v+1+Math.floor(Math.random()*5))%6);
 $('task').textContent=free?t('Tu propio estilo','Your own style','Свой дизайн'):t('Arma este truck','Match this brief','Задание от Сэра Пёрпла');
 $('brief').textContent=free?t('Solo para jugar. No se publica ni se cobra.','Play for free. No charges or publishing.','Бесплатная игра. Без покупок и публикации.'):target.map((v,i)=>names[i]+' · '+values[i][v]).join(' / ');
 $('shop').hidden=!free;$('free').setAttribute('aria-pressed',free);$('race').setAttribute('aria-pressed',!free);
 $('stage').textContent=free?'Studio':level+' / 3 · '+score;
 $('result').textContent=free?'':t('3 rondas. Cada intento extra resta 20 puntos.','3 rounds. Lose 20 for each retry.','3 раунда. Повторная попытка стоит 20 очков.');
 $('go').textContent=free?t('Guardar en mi garaje','Save to garage','Сохранить в гараж'):t('Revisar mi truck','Check my truck','Проверить мой трак');
 $('choices').innerHTML=values.map((v,i)=>'<div class="group"><b>'+names[i]+'</b><div class="opts">'+v.map((name,j)=>'<button data-i="'+i+'" data-j="'+j+'" aria-pressed="'+(picks[i]===j)+'">'+(!i?'<i style="background:'+colors[j]+'"></i>':(i===2&&j===5?'':'<img class="sample" alt="">'))+name+'</button>').join('')+'</div></div>').join('');
 art();records()
}
$('choices').onclick=e=>{
 const b=e.target.closest('button');if(!b||won)return;
 picks[+b.dataset.i]=+b.dataset.j;
 for(const el of b.parentElement.children)el.setAttribute('aria-pressed',el===b);
 $('result').textContent='';art()
};
$('go').onclick=()=>{
 if(free){$('result').textContent=t('Guardado aquí','Saved here','Сохранено на устройстве');return remember()}
 if(won){if(level===3)return start(false,true);level++;return start()}
 const wrong=names.filter((_,i)=>picks[i]!==target[i]);
 if(wrong.length){tries++;$('result').textContent=t('Cambia','Change','Исправьте')+' · '+wrong.join(', ');return}
 const points=Math.max(100,300-tries*20-Math.floor((Date.now()-started)/1000/3)*5);
 score+=points;won=true;best=Math.max(score,best);
 $('stage').textContent=level+' / 3 · '+score;
 $('result').textContent=t('¡Listo!','Nice match!','Получилось!')+' +'+points+' · '+score+' / 900';
 $('go').textContent=level===3?t('Otra partida','Play again','Сыграть еще'):t('Siguiente ronda','Next round','Следующий раунд');
 remember();for(const b of $('choices').querySelectorAll('button'))b.disabled=true;
};
$('sign').oninput=art;
$('race').textContent=t('Jugar','Play','Игра');$('free').textContent=t('Crear libre','Free design','Свободный стиль');
$('shop').firstElementChild.textContent=t('Nombre','Name','Название');
$('restart').textContent=t('Reiniciar','Reset','Сначала');
$('share').textContent=t('Reta a un amigo','Challenge a friend','Вызвать друга');
$('restart').onclick=()=>{picks=[0,1,4];$('sign').value='LA LUNA';start(free,true)};
$('race').onclick=()=>{if(free)start(false,true)};$('free').onclick=()=>{if(!free)start(true)};
$('share').onclick=async()=>{let u=new URL(location.href);u.searchParams.set('design',picks.join(''));try{if(navigator.share)await navigator.share({title:'Truck Studio',url:u.href});else{await navigator.clipboard.writeText(u.href);$('result').textContent=t('Enlace copiado','Link copied','Ссылка скопирована')}}catch(e){if(e.name!=='AbortError')$('result').textContent=u.href}};
start()
})();
