import { it } from 'vitest';
import { PAREDES, RODA, luz, novoJogo, posLua } from '@/game/historia/minigames/rodasol';
const bis=(e:any,de:any,pa:any)=>{const a={x:de.x-e.x,y:de.y-e.y},b={x:pa.x-e.x,y:pa.y-e.y};const ma=Math.hypot(a.x,a.y),mb=Math.hypot(b.x,b.y);return Math.atan2(a.y/ma+b.y/mb,a.x/ma+b.x/mb);};
const D=Math.PI/180;
it('x',()=>{const j0=novoJogo(1);let o='';
for(const gx of [74,96,110,120])for(const L of [40,48])for(const py of [80,86]){
 const dx=gx-74;
 PAREDES[0]={x0:26+dx,y0:96,x1:72+dx,y1:104};PAREDES[1]={x0:26+dx,y0:104,x1:34+dx,y1:180};
 PAREDES[2]={x0:166,y0:py,x1:184,y1:180};
 const j={...j0,espelhos:[{...j0.espelhos[0],x:gx},{...j0.espelhos[1],L}] as any};
 let pil='',tolmin=99,tolp=99;
 for(let s=0.04;s<1;s+=0.02){const S=posLua(s);const e2={...j.espelhos[1],ang:bis(j.espelhos[1],S,RODA)};
  let np=0;for(let d=-10;d<=10;d+=0.5)if(luz({...j,lua:s,nuvens:[],espelhos:[j.espelhos[0],{...e2,ang:e2.ang+d*D}]}).roda)np++;
  const e1={...j.espelhos[0],ang:bis(j.espelhos[0],S,j.espelhos[1])};const e2b={...j.espelhos[1],ang:bis(j.espelhos[1],j.espelhos[0],RODA)};
  let n=0;for(let d=-10;d<=10;d+=0.5)if(luz({...j,lua:s,nuvens:[],espelhos:[{...e1,ang:e1.ang+d*D},e2b]}).roda)n++;
  pil+=np?(n?'B':'P'):(n?'v':'.');if(s>0.34&&s<0.54)tolmin=Math.min(tolmin,n/2);if(np)tolp=Math.min(tolp,np/2);}
 o+=`g${gx} L${L} pil${py} ${pil} tolVolta${tolmin} tolP${tolp}\n`;}
console.log(o);});
