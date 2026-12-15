'use strict';
function clubText(es,en,ru){return ({es,en,ru})[lang]||es}
async function showClub(data){
 const box=document.getElementById('tacoClub'),x=clubText;
 if(!box)return;
 try{
  const d=data||await api('/club');
  if(!box.isConnected)return;
  const points=d.visits+d.reviews+2*d.places;
  const level=points>=20?3:points>=10?2:points>=4?1:0;
  const names=x(['Curioso','Catador','Explorador','Chef del barrio'],['Curious','Taster','Explorer','Neighborhood chef'],['Новичок','Дегустатор','Исследователь','Шеф района']);
  const chip=(kind,no,yes)=>{const m=d.marks[kind];return '<button type="button" data-mark-club="'+kind+'" aria-pressed="'+!!m?.mine+'">'+(m?.mine?yes:no)+' · '+(m?.n||0)+'</button>'};
  const stars=d.votes?'★ '+d.stars+' / 5 · '+d.votes+' '+x('reseñas','reviews','оценок'):x('Sin reseñas todavía','No reviews yet','Оценок пока нет');
  box.innerHTML='<div class="club-row">'+(user.owner?'<b>'+x('Seguidores','Followers','Подписчики')+' '+(d.marks.follow?.n||0)+' · ♥ '+(d.marks.heart?.n||0)+'</b>':chip('heart','♡ '+x('Me gusta','Like','Нравится'),'♥ '+x('Me gusta','Liked','Нравится'))+chip('follow',x('Seguir','Follow','Подписаться'),x('Siguiendo','Following','Вы подписаны')))+'</div><small>'+stars+' · '+x('Degustaciones verificadas','Verified tastings','Проверенные дегустации')+'</small>'+
   (user.owner?'':'<details><summary><img class="evo evo'+level+'" src="./sir-purple.png" alt="Sir Purple">'+names[level]+' · '+points+' XP · '+x('Mis trucks','My trucks','Мои точки')+' ('+d.following.length+')</summary>'+
    '<progress max="20" value="'+Math.min(20,points)+'"></progress><p>'+x('Visita +1, reseña +1, lugar nuevo +2.','Visit +1, review +1, new place +2.','Визит +1, отзыв +1, новое место +2.')+' '+(level<3?names[level+1]+' · '+[4,10,20][level]+' XP':'')+'</p>'+
    d.following.map(r=>'<a class="club-news" href="?lang='+lang+(r.place==='el-jefe'?'':'&listing='+encodeURIComponent(r.place))+'"><b>'+esc(r.name)+'</b><br>'+esc(r.news||x('Ver chat','View chat','Открыть чат'))+'</a>').join('')+'</details>');
  box.onclick=async e=>{
   const b=e.target.closest('[data-mark-club]');if(!b||box.inert)return;
   box.inert=true;
   try{const r=await api('/club',{kind:b.dataset.markClub,on:b.getAttribute('aria-pressed')!=='true'});if(box.isConnected)await showClub(r)}
   catch(err){box.textContent=x('Vuelve a abrir el chat.','Reopen the chat.','Откройте чат заново.')}finally{box.inert=false}
  };
 }catch(err){box.textContent=x('Vuelve a abrir el chat.','Reopen the chat.','Откройте чат заново.')}
}
function postReaction(p,feed){
 if(['sample-tastings','business'].includes(feed))return '';
 return user.owner?'<span> ♥ '+p.hearts+'</span>':'<button type="button" class="heart-post" data-heart="'+p.id+'" aria-pressed="'+!!p.liked+'" aria-label="'+clubText('Me gusta','Like','Нравится')+'">'+(p.liked?'♥ ':'♡ ')+p.hearts+'</button>';
}
