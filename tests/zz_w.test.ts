import { it } from 'vitest';
import { novoJogo, passo } from '@/game/historia/minigames/chamines';
it('w', ()=>{ for (const e of [0.3,0.35]) { let out=''; for(let s=1;s<=10;s++){ let j=novoJogo(s); (globalThis as any).x=0; for(let k=0;k<4000&&!j.fim;k++) j=passo(j,1,1/30); out+=j.fim[0]+j.vidas+' '; } console.log(e,out);} });
