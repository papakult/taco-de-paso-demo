const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
(async()=>{
 const menu=await readLiveMenu();if(menu.preview)document.querySelector('#return-menu').href='./?preview=1';if(menu.syncNotice)throw Error(menu.syncNotice);
 const pages=[];for(let i=0;i<menu.dishes.length;i+=2){
 const content=menu.dishes.slice(i,i+2).map(d=>'<section>'+(d.photo?'<img src="'+safe(d.photo)+'" alt="">':'')+'<small>'+safe(d.number||'')+'</small><h2>'+safe(d.name)+' <b>$'+(d.price/100).toFixed(2)+'</b></h2><p>'+safe(d.description)+'</p></section>').join('');
 pages.push('<article class="page"><h1>'+safe(menu.name)+'</h1><div class="pair">'+content+'</div><footer>'+safe(menu.location)+' · '+(i/2+1)+'</footer></article>')}
 document.querySelector('main').innerHTML=pages.join('');await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));
 const b=document.querySelector('#print');b.disabled=false;b.onclick=()=>window.print();
})().catch(e=>document.querySelector('main').textContent=e.message);
