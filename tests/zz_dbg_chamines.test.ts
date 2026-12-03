import { it } from 'vitest';
import { novoJogo, passo, escondido, VIDAS, type Jogo } from '@/game/historia/minigames/chamines';
const DT=1/30; type Lado=-1|0|1;
function esperto(j: Jogo): Lado {
  let melhor=-Infinity, escolha:Lado=0; const o:Lado[]=[1,0,-1];
  for(const a of o)for(const b of o)for(const c of o)for(const d of o){ let s=j, ruim=0;
    for(const l of [a,b,c,d]) for(let k=0;k<9&&!s.fim;k++){ s=passo(s,l,DT); if(s.exposto>0) ruim++; }
    const nota=s.x*3-(VIDAS-s.vidas)*1000-ruim*5+(s.fim==='ganhou'?1e4:0)+(escondido(s)?2:0);
    if(nota>melhor){melhor=nota;escolha=a;} }
  return escolha;
}
it('dbg', () => {
  for (let s=1;s<=8;s++){
    let j=novoJogo(s); let l:Lado=0;
    for(let k=0;k<3000&&!j.fim;k++){ if(k%9==0) l=esperto(j); j=passo(j,l,DT); }
    console.log('seed',s,j.fim,j.t.toFixed(1),j.vidas,'fimX',j.fimX.toFixed(1));
  }
});
