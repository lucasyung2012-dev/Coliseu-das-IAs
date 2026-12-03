import { describe, expect, it } from 'vitest';
import { COMECO, MARCAS, PRECISA, RODA, luaCoberta, luz, novoJogo, passo, posLua, type Entrada, type Jogo } from '@/game/historia/minigames/rodasol';

const DT = 1 / 30;
const GRAU = Math.PI / 180;
const ang = (x: number, y: number) => Math.atan2(y, x);
/** A face que manda a luz de `de` para `para`, num espelho em (x, y): a bissetriz das duas direções. */
function bissetriz(e: { x: number; y: number }, de: { x: number; y: number }, para: { x: number; y: number }) {
  const a = { x: de.x - e.x, y: de.y - e.y };
  const b = { x: para.x - e.x, y: para.y - e.y };
  const ma = Math.hypot(a.x, a.y);
  const mb = Math.hypot(b.x, b.y);
  return ang(a.x / ma + b.x / mb, a.y / ma + b.y / mb);
}
/** O espelho pega luar agora? (testa com ele virado para a lua) */
function pegaLuar(j: Jogo, i: 0 | 1) {
  const S = posLua(j.lua);
  const e = j.espelhos[i];
  const virado = { ...e, ang: ang(S.x - e.x, S.y - e.y) };
  const esp = [...j.espelhos] as Jogo['espelhos'];
  esp[i] = virado;
  return luz({ ...j, espelhos: esp, nuvens: [] }).luar.find((s) => s.espelho === i)!.ok;
}

/** Quem pensa: se o espelho do pilar pega luar, manda direto na roda; senão, usa o do chão e dá a volta. */
function esperto(j: Jogo, k: number): Entrada {
  const S = posLua(j.lua);
  const [e1, e2] = j.espelhos;
  if (pegaLuar(j, 1)) return { mirar: { espelho: 1, ang: bissetriz(e2, S, RODA) } };
  if (k % 2) return { mirar: { espelho: 1, ang: bissetriz(e2, e1, RODA) } };
  return { mirar: { espelho: 0, ang: bissetriz(e1, S, e2) } };
}
/** Só usa o espelho do pilar, direto na roda (nunca dá a volta). */
function soPilar(j: Jogo): Entrada {
  return { mirar: { espelho: 1, ang: bissetriz(j.espelhos[1], posLua(j.lua), RODA) } };
}
/** Só dá a volta (nunca usa o do pilar direto). */
function soVolta(j: Jogo, k: number): Entrada {
  const [e1, e2] = j.espelhos;
  if (k % 2) return { mirar: { espelho: 1, ang: bissetriz(e2, e1, RODA) } };
  return { mirar: { espelho: 0, ang: bissetriz(e1, posLua(j.lua), e2) } };
}

/**
 * Gente: vê o jogo com meio segundo de atraso; só mexe quando vê a luz fora da roda (ou o raio
 * apagadinho fora dela, na nuvem); cada mexida leva ~0,5 s e erra até `erro` graus para cada lado.
 * Na volta, acerta primeiro o espelho de cima e depois acompanha o do chão.
 */
function humano(seed: number, erroGraus = 3) {
  let x = (seed * 7919) % 2147483647 || 1;
  const r = () => ((x = (x * 16807) % 2147483647) / 2147483647);
  const hist: Jogo[] = [];
  let prox = 0;
  return (jAgora: Jogo): Entrada => {
    hist.push(jAgora);
    if (jAgora.t < prox) return {};
    prox = jAgora.t + 0.4 + r() * 0.25;
    const j = hist[Math.max(0, hist.length - 1 - Math.round(0.5 / DT))]!;
    const ok = luaCoberta(j, j.t) ? luz(j, true).roda : j.acesa;
    if (ok) return {};
    const S = posLua(j.lua);
    const [e1, e2] = j.espelhos;
    const erro = () => (r() * 2 - 1) * erroGraus * GRAU;
    if (pegaLuar(j, 1)) return { mirar: { espelho: 1, ang: bissetriz(e2, S, RODA) + erro() } };
    // a volta: o de cima primeiro (se ainda não está mandando do chão para a roda), depois o do chão
    const d2 = e2.ang - bissetriz(e2, e1, RODA);
    if (Math.abs(Math.atan2(Math.sin(d2), Math.cos(d2))) > 4 * GRAU) return { mirar: { espelho: 1, ang: bissetriz(e2, e1, RODA) + erro() } };
    return { mirar: { espelho: 0, ang: bissetriz(e1, S, e2) + erro() } };
  };
}

function rodar(semente: number, bot: (j: Jogo, k: number) => Entrada, desde?: { parte: 0 | 1 | 2; comporta: number }) {
  let j = novoJogo(semente, desde);
  for (let k = 0; k < 200 / DT && !j.fim; k++) j = passo(j, bot(j, k), DT);
  return j;
}
/** Até `vezes` tentativas, cada uma voltando do ponto de volta da parte em que perdeu. */
function tentativas(semente: number, criaBot: (s: number) => (j: Jogo, k: number) => Entrada, vezes = 3) {
  let desde: { parte: 0 | 1 | 2; comporta: number } | undefined;
  let tempo = 0;
  for (let v = 1; v <= vezes; v++) {
    const j = rodar(semente * 31 + v, criaBot(semente * 31 + v), desde);
    tempo += j.t;
    if (j.fim === 'ganhou') return { v, tempo };
    desde = j.inicio.parte === j.falhou ? j.inicio : { parte: j.falhou!, comporta: MARCAS[j.falhou! - 1] ?? 0 };
  }
  return { v: 0, tempo };
}


it('stats',()=>{for(const e of [2,3,4,5,6]){let p=0,a=0,ts:number[]=[];for(let s=1;s<=40;s++){const r=tentativas(s,(q)=>humano(q,e));if(r.v===1)p++;if(r.v)a++;ts.push(r.tempo);}ts.sort((x,y)=>x-y);console.log('err',e,'first',p,'/40 within3',a,'medT',ts[20]!.toFixed(0));}
let ts:number[]=[];for(let s=1;s<=10;s++)ts.push(rodar(s,esperto).t);console.log('esperto',ts.map(x=>x.toFixed(0)).join(' '));});
