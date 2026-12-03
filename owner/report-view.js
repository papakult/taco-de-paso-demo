import {language,t} from './i18n.js?v=20';
import {previewReport,savePreviewOrder} from './demo-store.js?v=12';
const cash=value=>new Intl.NumberFormat(language()==='es'?'es-US':language(),{style:'currency',currency:'USD'}).format(value/100);
const dateLA=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
let month=dateLA.format(new Date()).slice(0,7),source='sale',request;
function reportNumber(dish){
 if(dish.displayNumber)return '#'+dish.displayNumber;
 const legacy=/^(EJ|TD|FT)-(\d+)$/.exec(dish.number||'');
 if(!legacy)return dish.number||'';
 const offset={EJ:0,TD:24,FT:34}[legacy[1]];
 return '#'+(offset+Number(legacy[2]));
}
export function reportView(dishes,esc){
 const choices=dishes.map(d=>'<option value="'+esc(d.id)+'">'+esc(reportNumber(d)+' · '+d.name)+'</option>').join('');
 return ('<h1>'+t("Reporte mensual")+'</h1><div class="report-fields"><label>'+t("Mes")+' <input id="report-month" type="month" value="')+month+('"></label><label>'+t("Ver")+' <select id="report-source"><option value="sale">'+t("Ventas de prueba anotadas")+'</option><option value="demo" ')+(source==='demo'?'selected':'')+('>'+t("Pedidos de prueba")+'</option></select></label></div><section id="totals" aria-live="polite">'+t("Cargando…")+'</section><details class="add-dish"><summary>'+t("Anotar una venta de prueba")+'</summary><p>'+t("Prueba cómo se anota una venta de ventanilla. Se guarda con la fecha de hoy en Los Ángeles.")+'</p><form id="sale"><div id="sale-rows"><div class="sale-line"><label>'+t("Platillo")+' <select name="dish">')+choices+('</select></label><label>'+t("Cantidad")+' <input name="qty" type="number" min="1" max="99" value="1" required></label></div></div><button type="button" id="another-line">'+t("Agregar otro platillo")+'</button><button class="primary">'+t("Guardar venta")+'</button></form></details>');
}
export async function loadReport(esc){
 const target=document.querySelector('#totals');if(!target)return;
 month=document.querySelector('#report-month').value;source=document.querySelector('#report-source').value;
 if(!month){target.textContent=t('Elige un mes.');return}
 const params=new URLSearchParams({month,source}).toString();target.dataset.query=params;target.textContent=t('Cargando…');
 try{
 const data=previewReport(month,source);
 if(target.dataset.query!==params)return;
 const a=data.selected,b=data.previous;const delta=(n,render=String)=>(n>0?'+':'')+render(n);
 const metrics=[[t('Pedidos'),'orders',String],[t('Porciones'),'units',String],[t('Importe'),'cents',cash]];
 const ids=new Set([...a.dishes,...b.dishes].map(d=>d.id));
 const rows=[...ids].map(id=>{const x=a.dishes.find(d=>d.id===id),y=b.dishes.find(d=>d.id===id),d=x||y;return '<tr><td>'+esc(reportNumber(d))+'<br>'+esc(d.name)+'</td><td>'+(x?.orders||0)+'</td><td>'+(x?.units||0)+'</td><td>'+(y?.units||0)+'</td><td>'+delta((x?.units||0)-(y?.units||0))+'</td></tr>'}).join('');
 target.innerHTML='<p>'+esc(t('Comparado con {month}. Horario de Los Ángeles.',{month:data.prior}))+'</p><div class="metrics">'+metrics.map(([label,k,f])=>'<div><small>'+label+'</small><b>'+f(a[k])+'</b><small>'+delta(a[k]-b[k],f)+(' '+t("vs. mes anterior")+'</small></div>')).join('')+'</div>'+(rows?('<h2>'+t("Demanda por platillo")+'</h2><table class="demand"><thead><tr><th>'+t("Platillo")+'</th><th>'+t("Pedidos")+'</th><th>'+t("Porciones")+'</th><th>'+t("Porciones antes")+'</th><th>'+t("Cambio")+'</th></tr></thead><tbody>')+rows+'</tbody></table>':('<p>'+t("Aún no hay registros en estos dos meses.")+'</p>'));
 if(data.recent?.length)target.insertAdjacentHTML('beforeend','<section class="order-tickets"><h2>'+t('Pedidos recientes')+'</h2>'+data.recent.map(order=>'<article><h3>'+esc(order.id)+' · '+esc(order.day)+'</h3><ul>'+order.lines.map(line=>'<li>'+esc(line.qty)+' × '+esc(line.name)+(line.omit?.length?'<strong class="order-omissions">'+t('Sin: {ingredients}',{ingredients:esc(line.omit.join(', '))})+'</strong>':'')+'</li>').join('')+'</ul></article>').join('')+'</section>');
 }catch(e){if(target.dataset.query===params)target.textContent=t(e.message)||t('No se pudo cargar el reporte.')}
}
export async function saveSale(form,dishes){
 const items={};for(const row of form.querySelectorAll('.sale-line')){const id=row.querySelector('select').value;items[id]=(items[id]||0)+Number(row.querySelector('input').value)}
 const key=JSON.stringify(items);if(request?.key!==key)request={key,id:crypto.randomUUID()};
 const r=savePreviewOrder({dishes},{items,request:request.id},'sale');
 request=null;while(form.querySelectorAll('.sale-line').length>1)form.querySelector('.sale-line:last-child').remove();form.reset();
 await loadReport(s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'));return r.id;
}
