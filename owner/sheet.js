import {t} from './i18n.js?v=10';
export const perPage=15;
const cols=6;
const xcell=i=>450+48*i+(i>=4?10:0);
const ycell=r=>174+r*59;
const xml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function signature(items){
 let h=2166136261;for(const c of items.map(d=>d.id+'='+d.name).join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);
 return (h&0x7fffff)|0x800000;
}
export function pages(dishes){return Array.from({length:Math.ceil(dishes.length/perPage)},(_,i)=>dishes.slice(i*perPage,(i+1)*perPage))}
export function sheet(items,page,total,title){
 const text=(x,y,s,size,bold=false)=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" font-size="'+size+'" font-weight="'+(bold?'700':'400')+'">'+xml(s)+'</text>';
 const rect=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>';
 const code=signature(items);
 let g=rect(0,0,800,1130,'white');
 for(const x of [36,764])for(const y of [36,1094])g+=rect(x-11,y-11,22,22,'black');
 for(let i=0;i<24;i++)if((code>>>i)&1)g+=rect(245+i*13,30,9,12,'black');
 g+=text(44,89,title+' / '+t('Precios'),32,true)+text(44,120,t('Una cifra por casilla. Escribe con tinta oscura. Deja en blanco lo que sigue igual.'),16);
 g+=text(44,158,t('Platillo'),17,true)+text(450,158,t('Dólares'),17,true)+text(xcell(4),158,t('Centavos'),17,true);
 items.forEach((d,r)=>{let y=ycell(r);g+=text(44,y+26,d.name,Math.min(21,Math.floor(610/Math.max(1,d.name.length))),true);
 g+=text(44,y+43,d.displayNumber ? '#'+d.displayNumber : d.number||'',13);
 for(let j=0;j<cols;j++)g+='<rect x="'+xcell(j)+'" y="'+y+'" width="42" height="43" fill="none" stroke="#a3a3a3" stroke-width="1.2"/>';
 g+=text(xcell(4)-12,y+35,'.',24,true)+rect(44,y+50,701,1,'#dddddd')});
 g+=text(64,1100,t('Hoja {page} de {total}   /   Fotografía la hoja completa con las cuatro marcas.',{page:page+1,total}),16);
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1130" role="img" aria-label="'+xml(t('Hoja de precios {page}',{page:page+1}))+'">'+g+'</svg>';
}
// Locate the four printed black squares. The encoded row signature rejects incorrect geometry or stale catalogs.
function markers(gray,w,h){
 const seen=new Uint8Array(w*h), queue=new Int32Array(w*h), found=[];
 const darkest=gray.reduce((a,b)=>Math.min(a,b),255), limit=Math.min(115,darkest+75);
 for(let k=0;k<gray.length;k++){if(seen[k]||gray[k]>limit)continue;
 let head=0,tail=1;queue[0]=k;seen[k]=1;let x0=w,x1=0,y0=h,y1=0,sx=0,sy=0;
 while(head<tail){const p=queue[head++],x=p%w,y=Math.floor(p/w);x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);sx+=x;sy+=y;
 for(const n of [x>0?p-1:-1,x<w-1?p+1:-1,p-w,p+w])if(n>=0&&n<gray.length&&!seen[n]&&gray[n]<=limit){seen[n]=1;queue[tail++]=n}}
 const a=x1-x0+1,b=y1-y0+1;if(Math.min(a,b)>=5&&Math.max(a,b)<Math.max(w,h)*.07&&a/b>.48&&a/b<2.1&&tail/(a*b)>.54)found.push({x:sx/tail,y:sy/tail,area:tail});
 }
 return found.sort((a,b)=>b.area-a.area).slice(0,55);
}
function projection(p){
 const [a,b,c,d]=p,dx=b.x-c.x,ex=d.x-c.x,dy=b.y-c.y,ey=d.y-c.y;
 const tx=a.x-b.x+c.x-d.x,ty=a.y-b.y+c.y-d.y,den=dx*ey-ex*dy;
 const g=(tx*ey-ex*ty)/den,h=(dx*ty-tx*dy)/den;
 return (x,y)=>{const u=(x-36)/728,v=(y-36)/1058,z=1+g*u+h*v;return [(a.x+(b.x-a.x+g*b.x)*u+(d.x-a.x+h*d.x)*v)/z,(a.y+(b.y-a.y+g*b.y)*u+(d.y-a.y+h*d.y)*v)/z]};
}
function align(gray,w,h,sets){
 const points=markers(gray,w,h), signatures=new Map(sets.map((s,i)=>[signature(s),i]));
 for(const base of points){
 const pool=points.filter(p=>p.area/base.area>.55&&p.area/base.area<1.85);
 if(pool.length<4)continue;
 const extremes=[p=>-p.x/w-p.y/h,p=>p.x/w-p.y/h,p=>p.x/w+p.y/h,p=>-p.x/w+p.y/h].map(f=>pool.reduce((a,b)=>f(a)>f(b)?a:b));
 if(new Set(extremes).size!==4)continue;
 for(let rot=0;rot<4;rot++){
 const proj=projection([...extremes.slice(rot),...extremes.slice(0,rot)]);
 const read=(x,y)=>{let [u,v]=proj(x,y);return gray[Math.round(v)*w+Math.round(u)]??255};
 let code=0;for(let j=0;j<24;j++){const x=249+j*13;if(read(x,36)+42<read(x,48))code|=1<<j}
 if(signatures.has(code))return {page:signatures.get(code),read};
 }
 }
 throw Error(t('No se reconoció la hoja. Usa el formato actual, incluye las cuatro marcas y evita sombras. También puedes editar los precios a mano.'));
}
let model;
async function weights(){if(!model){const r=await fetch(new URL('./digits.bin', import.meta.url));if(!r.ok)throw Error(t('No se pudo cargar el lector. Vuelve a intentar.'));model=new Float32Array(await r.arrayBuffer())}return model}
function classify(bits,m){
 let x0=32,y0=32,x1=-1,y1=-1,count=0;
 for(let i=0;i<1024;i++)if(bits[i]){const x=i%32,y=i>>5;x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);count++}
 if(count<4)return null;
 const w=x1-x0+1,h=y1-y0+1,scale=15/Math.max(w,h),nw=Math.max(1,Math.round(w*scale)),nh=Math.max(1,Math.round(h*scale)),ox=Math.floor((18-nw)/2),oy=Math.floor((18-nh)/2);
 const hidden=m.slice(31104,31200);
 for(let y=0;y<nh;y++)for(let x=0;x<nw;x++){
 let sum=0;for(let j=0;j<3;j++)for(let i=0;i<3;i++)sum+=bits[(y0+Math.floor((y+(j+.5)/3)*h/nh))*32+x0+Math.floor((x+(i+.5)/3)*w/nw)];
 if(!sum)continue;const off=((oy+y)*18+ox+x)*96;
 for(let k=0;k<96;k++)hidden[k]+=sum/9*m[off+k];
 }
 const logits=m.slice(32160,32170);
 for(let k=0;k<96;k++)if(hidden[k]>0)for(let j=0;j<10;j++)logits[j]+=hidden[k]*m[31200+k*10+j];
 const rank=Array.from(logits,(v,i)=>({v,i})).sort((a,b)=>b.v-a.v);
 return {digit:rank[0].i,weak:h<10||count<14||rank[0].v-rank[1].v<3.2};
}
export async function scan(file,sets){
 const bitmap=await createImageBitmap(file),scale=Math.min(1,1350/Math.max(bitmap.width,bitmap.height));
 const canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
 const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
 const {width:w,height:h}=canvas,rgba=ctx.getImageData(0,0,w,h).data;const gray=new Uint8Array(w*h);
 for(let i=0;i<gray.length;i++)gray[i]=(rgba[4*i]*.3+rgba[4*i+1]*.59+rgba[4*i+2]*.11)|0;
 const {page,read}=align(gray,w,h,sets),m=await weights(),changes=[];
 for(const [r,dish] of sets[page].entries()){
 const cells=[];for(let c=0;c<cols;c++){
 const left=xcell(c)+3,top=ycell(r)+3,raw=[];for(let y=0;y<32;y++)for(let x=0;x<32;x++)raw.push(read(left+(x+.5)*36/32,top+(y+.5)*37/32));
 const bright=raw.slice().sort((a,b)=>a-b)[850],bits=Uint8Array.from(raw,b=>b<bright-55?1:0);cells.push(classify(bits,m));
 }
 if(cells.every(c=>c===null))continue;
 const dollars=cells.slice(0,4).map(c=>c?.digit??' ').join('').trim();
 const cents=Number(dollars.replaceAll(' ','')||'0')*100+10*(cells[4]?.digit??0)+(cells[5]?.digit??0);
 const weak=cells.some(c=>c?.weak)||dollars.includes(' ')||(!cells[4]&&!!cells[5]);
 let sample='';
 if(weak){
   const strip=document.createElement('canvas');strip.width=292;strip.height=45;
   const brush=strip.getContext('2d'),buf=brush.createImageData(strip.width,strip.height);
   for(let y=0;y<strip.height;y++)for(let x=0;x<strip.width;x++){
     const k=4*(y*strip.width+x),v=read(xcell(0)+x,ycell(r)+y);
     buf.data[k]=buf.data[k+1]=buf.data[k+2]=v;buf.data[k+3]=255;
   }
   brush.putImageData(buf,0,0);sample=strip.toDataURL();
 }
 changes.push({id:dish.id,cents,weak,sample});
 }
 return {page,changes};
}
