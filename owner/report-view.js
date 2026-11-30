import {previewReport,savePreviewOrder} from './demo-store.js';
const fmt=new Intl.NumberFormat('es-US',{style:'currency',currency:'USD'});
const cash=v=>fmt.format(v/100);
const dateLA=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
let month=dateLA.format(new Date()).slice(0,7),source='sale',request;
export function reportView(dishes,esc){
 const choices=dishes.map(d=>'<option value="'+esc(d.id)+'">'+esc(d.number+' · '+d.name)+'</option>').join('');
 return '<h1>Reporte mensual</h1><div class="report-fields"><label>Mes <input id="report-month" type="month" value="'+month+'"></label><label>Ver <select id="report-source"><option value="sale">Ventas de prueba anotadas</option><option value="demo" '+(source==='demo'?'selected':'')+'>Pedidos de prueba</option></select></label></div><section id="totals" aria-live="polite">Cargando…</section><details class="add-dish"><summary>Anotar una venta de prueba</summary><p>Prueba cómo se anota una venta de ventanilla. Se guarda con la fecha de hoy en Los Ángeles.</p><form id="sale"><div id="sale-rows"><div class="sale-line"><label>Platillo <select name="dish">'+choices+'</select></label><label>Cantidad <input name="qty" type="number" min="1" max="99" value="1" required></label></div></div><button type="button" id="another-line">Agregar otro platillo</button><button class="primary">Guardar venta</button></form></details>';
}
export async function loadReport(esc){
 const target=document.querySelector('#totals');if(!target)return;
 month=document.querySelector('#report-month').value;source=document.querySelector('#report-source').value;
 if(!month){target.textContent='Elige un mes.';return}
 const params=new URLSearchParams({month,source}).toString();target.dataset.query=params;target.textContent='Cargando…';
 try{
 const data=previewReport(month,source);
 if(target.dataset.query!==params)return;
 const a=data.selected,b=data.previous;const delta=(n,render=String)=>(n>0?'+':'')+render(n);
 const metrics=[['Pedidos','orders',String],['Porciones','units',String],['Importe','cents',cash]];
 const ids=new Set([...a.dishes,...b.dishes].map(d=>d.id));
 const rows=[...ids].map(id=>{const x=a.dishes.find(d=>d.id===id),y=b.dishes.find(d=>d.id===id),d=x||y;return '<tr><td>'+esc(d.number)+'<br>'+esc(d.name)+'</td><td>'+(x?.orders||0)+'</td><td>'+(x?.units||0)+'</td><td>'+(y?.units||0)+'</td><td>'+delta((x?.units||0)-(y?.units||0))+'</td></tr>'}).join('');
 target.innerHTML='<p>Comparado con '+esc(data.prior)+'. Horario de Los Ángeles.</p><div class="metrics">'+metrics.map(([label,k,f])=>'<div><small>'+label+'</small><b>'+f(a[k])+'</b><small>'+delta(a[k]-b[k],f)+' vs. mes anterior</small></div>').join('')+'</div>'+(rows?'<h2>Demanda por platillo</h2><table class="demand"><thead><tr><th>Platillo</th><th>Pedidos</th><th>Porciones</th><th>Porciones antes</th><th>Cambio</th></tr></thead><tbody>'+rows+'</tbody></table>':'<p>Aún no hay registros en estos dos meses.</p>');
 }catch(e){if(target.dataset.query===params)target.textContent=e.message||'No se pudo cargar el reporte.'}
}
export async function saveSale(form,dishes){
 const items={};for(const row of form.querySelectorAll('.sale-line')){const id=row.querySelector('select').value;items[id]=(items[id]||0)+Number(row.querySelector('input').value)}
 const key=JSON.stringify(items);if(request?.key!==key)request={key,id:crypto.randomUUID()};
 const r=savePreviewOrder({dishes},{items,request:request.id},'sale');
 request=null;while(form.querySelectorAll('.sale-line').length>1)form.querySelector('.sale-line:last-child').remove();form.reset();
 await loadReport(s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'));return r.id;
}
