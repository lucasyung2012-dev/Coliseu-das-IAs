import { it } from 'vitest';
import { PAREDES, RODA, luz, novoJogo, posLua } from '@/game/historia/minigames/rodasol';
const bis=(e:any,de:any,pa:any)=>{const a={x:de.x-e.x,y:de.y-e.y},b={x:pa.x-e.x,y:pa.y-e.y};const ma=Math.hypot(a.x,a.y),mb=Math.hypot(b.x,b.y);return Math.atan2(a.y/ma+b.y/mb,a.x/ma+b.x/mb);};
const D=Math.PI/180;
it('x',()=>{const j0=novoJogo(1);let o='';
 PAREDES[2]={x0:166,y0:86,x1:184,y1:180};
 const j={...j0,espelhos:[j0.espelhos[0],{...j0.espelhos[1],L:52}] as any};
 const s=0.45;const S=posLua(s);
  const e1={...j.espelhos[0],ang:bis(j.espelhos[0],S,j.espelhos[1])};const e2b={...j.espelhos[1],ang:bis(j.espelhos[1],j.espelhos[0],RODA)};
  for(let d=-8;d<=8;d+=1){const l=luz({...j,lua:s,nuvens:[],espelhos:[{...e1,ang:e1.ang+d*D},e2b]});o+=d+' '+l.trechos.map(t=>`(${t.ate.x.toFixed(0)},${t.ate.y.toFixed(0)})`).join(' ')+' '+l.fim.map(f=>f.onde).join(',')+'\n';}
console.log(o, e2b.ang/D);});
