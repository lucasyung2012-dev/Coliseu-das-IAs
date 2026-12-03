import { it } from 'vitest';
import { novoJogo, passo, escondido, sombra, naSombra, VEL, type Jogo } from '@/game/historia/minigames/chamines';
const DT=1/30; type Lado=-1|0|1;
function rand(s:number){ let x=s; return ()=>{ x=(x*16807)%2147483647; return x/2147483647; }; }
// gente: vê o jogo de 0,5 s atrás; anda de sombra em sombra; só sai da sombra quando a luz já passou/está longe
function humano(seed:number){
  const r=rand(seed*7+3); const hist:Jogo[]=[]; let modo:'espera'|'vai'='espera'; let alvo=0;
  return (jAgora:Jogo):Lado=>{
    hist.push(jAgora); const j=hist.length>15?hist[hist.length-16]!:hist[0]!; // 0.5 s atrás
    const x=jAgora.x; // a própria posição ele sabe
    const f=j.feixe; const dist=f.x-x; const vindo=(f.alvo-f.x)*Math.sign(-dist)>0 && f.pausa<=0;
    const somb=(xx:number)=>naSombra(jAgora,xx,jAgora.t);
    // próxima sombra à frente (centro do trecho)
    const proxima=()=>{ let best=Infinity; for(const c of jAgora.chamines){ const [a,b]=sombra(c,jAgora.t+1); const m=Math.max(a+0.4,Math.min(b-0.4,(a+b)/2)); if(m>x+0.6&&m<best) best=m;} return Math.min(best, jAgora.fimX+0.5); };
    if(modo==='espera'){
      if(!somb(x)){ // fora da sombra parado: procura a mais perto
        let best=x+99; for(const c of jAgora.chamines){ const [a,b]=sombra(c,jAgora.t); const m=(a+b)/2; if(Math.abs(m-x)<Math.abs(best-x)) best=m; }
        return best>x?1:-1;
      }
      // dentro da sombra: anda junto com ela se ela escapar
      const [a,b]=(()=>{ for(const c of jAgora.chamines){ const s=sombra(c,jAgora.t); if(x>=s[0]&&x<=s[1]) return s;} return [x,x]; })();
      const p0=proxima(); const tChega=(p0-x)/VEL+0.3; const meia=1.3; const caminhoLivre=!(f.x+meia>x && f.x-meia<p0-0.4 && !(f.x-meia>p0-1.2)); const tLuz=f.pausa>0? f.pausa/3+Math.max(0,Math.abs(dist)-meia)/5 : (vindo? Math.max(0,Math.abs(dist)-meia)/Math.max(1,f.vel) : 9); const longe=caminhoLivre && tChega<tLuz;
      const p=proxima();
      if(longe && r()>0.05){ modo='vai'; alvo=p; return 1; }
      if(x-a<0.45) return 1; if(b-x<0.45) return -1;
      return 0;
    }
    // indo para a próxima sombra
    if(somb(x) && x>=alvo-0.3){ modo='espera'; return 0; }
    if(Math.abs(dist)<3 && vindo){ // luz chegando: corre para a sombra mais perto
      let best=x+99; for(const c of jAgora.chamines){ const [a,b]=sombra(c,jAgora.t); const m=Math.max(a+0.4,Math.min(b-0.4,x)); if(Math.abs(m-x)<Math.abs(best-x)) best=m; }
      if(Math.abs(best-x)<0.1){ modo='espera'; return 0;} return best>x?1:-1;
    }
    return 1;
  };
}
it('h', ()=>{ let w=0; for(let s=1;s<=12;s++){ let j=novoJogo(s); const b=humano(s); for(let k=0;k<3000&&!j.fim;k++) j=passo(j,b(j),DT); if(j.fim==='ganhou')w++; console.log('seed',s,j.fim,j.t.toFixed(1),j.vidas,j.motivo,(j.x/j.fimX).toFixed(2)); } console.log('wins',w); });
it('trace', ()=>{ let j=novoJogo(1); const b=humano(1); let line=''; for(let k=0;k<2400&&!j.fim;k++){ const l=b(j); j=passo(j,l,DT); if(k%30==0) line+=`${j.t.toFixed(0)}:${j.x.toFixed(1)}${l>0?'>':l<0?'<':'.'}${escondido(j)?'S':'L'}f${j.feixe.x.toFixed(1)}p${j.feixe.pausa.toFixed(1)} `; } console.log(line); });
