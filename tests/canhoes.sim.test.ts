import { it } from 'vitest';
import { CARGA, LARGURA, MIOLO, X_MAX, X_MIN, alcance, forcaDa, novoJogo, passo, voo, type Entrada, type Jogo } from '@/game/historia/minigames/canhoes';
function rng(s:number){let a=s;return()=>{a=(a*1103515245+12345)%2147483648;return a/2147483648;};}
function humano(seed:number, erro:number){
  const r=rng(seed); let alvoErr=0; let velErr=0; let viuBala=new Map<number,number>();
  return (j:Jogo):Entrada=>{
    // reage às balas 0.5s depois da faísca
    const perigo=j.balas.some(b=>b.de!=='nos' && j.t-b.t0>0.5);
    if(perigo) return {fogo:false,abaixar:true};
    if(j.carga===null){ alvoErr=(r()*2-1)*erro; velErr=(r()*2-1)*0.3; return {fogo:true,abaixar:false}; }
    const f=forcaDa(j.carga);
    const bom=j.navios.some(n=>{ if(n.afundando) return false;
      const onde = n.parado ? n.x : n.x+n.vx*voo(f)*(1+velErr);
      return onde>X_MIN&&onde<X_MAX&&Math.abs(onde-(alcance(f)+alvoErr))<LARGURA[n.tam]*0.15;});
    return {fogo:!bom && j.carga<CARGA*6,abaixar:false};
  };
}
function fixo(force:number, duck:boolean){
  return (j:Jogo):Entrada=>{
    if(duck && j.balas.some(b=>b.de!=='nos' && j.t-b.t0>0.5)) return {fogo:false,abaixar:true};
    if(j.carga===null) return {fogo:true,abaixar:false};
    return {fogo:forcaDa(j.carga)<force && j.carga<CARGA,abaixar:false};
  };
}
function run(bot:(j:Jogo)=>Entrada, s:number){let j=novoJogo(s);for(let k=0;k<60*400&&!j.fim;k++)j=passo(j,bot(j),1/60);return j;}
it('sim',()=>{
  for(const e of [0,2,4,6]){let w=0,tt=0,mun=0;for(let s=1;s<=40;s++){const j=run(humano(s,e),s);if(j.fim==='ganhou'){w++;tt+=j.t;mun+=j.municao;}}console.log('humano err',e,'wins',w,'/40 t',(tt/w).toFixed(1),'mun',(mun/w).toFixed(1));}
  for(const d of [true,false]) for(const f of [0.3,0.5,0.7,0.9]){let w=0;const c:Record<string,number>={};for(let s=1;s<=40;s++){const j=run(fixo(f,d),s);if(j.fim==='ganhou')w++;c[String(j.causa)]=(c[String(j.causa)]||0)+1;}console.log('fixo',f,d,w,JSON.stringify(c));}
});
