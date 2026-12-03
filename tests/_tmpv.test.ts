import { describe, expect, it } from 'vitest';
import { ANDA, ANDA_PANO, FIRME, FORTE, INCLINA, VELA, VIDAS, ZONA_GATO, bandeira, cordaAtual, gato, novoJogo, panoEm, passo, ventoEm, type Entrada, type Jogo } from '@/game/historia/minigames/varal';

const DT = 1 / 60;

/** Leva o corpo (pose) até `alvo`, segurando o lado certo (ou soltando quando já chegou). */
function rumo(pose: number, alvo: number): -1 | 0 | 1 {
  if (alvo > pose + 0.06) return 1;
  if (alvo < pose - 0.06) return -1;
  return Math.abs(alvo) > 0.5 ? (Math.sign(alvo) as -1 | 1) : 0;
}

/** O equilibrista atento: inclina contra a rajada um pouco antes de ela chegar, espera o lençol e o gato. */
function esperto(pre = true) {
  let fimUltima = -99;
  return (j: Jogo): Entrada => {
    if (j.caindo || j.noTelhado > 0) return { lado: 0, andar: false };
    const c = cordaAtual(j);
    const b = bandeira(j);
    if (b && b.falta < 0) fimUltima = j.tc + b.falta + b.dur;
    const pano = panoEm(c, j.x);
    const mult = pano ? VELA : 1;
    // rajada forte chegando (ou soprando): para e firma os pés
    const parar = !!b && b.forca >= FORTE && b.falta < 0.5;
    const firme = parar ? FIRME : 1;
    let alvo = -1.4 * j.th - 0.9 * j.w;
    if (pre && b && b.falta < 0.4) alvo += -b.lado * Math.min(1, (b.forca * mult * firme) / INCLINA);
    else if (!pre) alvo += (-ventoEm(j.rajadas, j.tc) * mult * firme) / INCLINA;
    alvo = Math.max(-1, Math.min(1, alvo));
    const lado = rumo(j.pose, alvo);
    let andar = Math.abs(j.th) < 0.5 && !parar;
    const prox = c.panos.find((p) => p.tipo === 'lencol' && p.x - p.w / 2 - 0.15 > j.x - 0.01);
    if (prox && !pano && prox.x - prox.w / 2 - 0.15 - j.x < 0.35) {
      const logoDepois = !b && j.tc - fimUltima < 1.2 && j.tc - fimUltima > 0.1;
      if (!logoDepois) andar = false;
    }
    if (c.gato && j.x < c.L - ZONA_GATO && c.L - ZONA_GATO - j.x < 0.35) {
      const g = gato(j);
      const tempo = (ZONA_GATO + 0.5) / ANDA + 0.3;
      if (!(g.fase === 'espera' && g.proximo - j.tc > tempo) && !(g.fase === 'bote' && g.p > 0.95)) andar = false;
    }
    return { lado, andar };
  };
}

/**
 * Gente de verdade: vê tudo com meio segundo de atraso (às vezes mais), segura o lado contra o vento
 * quando a bandeira está quase chegando, corrige quando pende e espera o lençol e o gato.
 */
function humano(semente: number) {
  const hist: Jogo[] = [];
  let x = semente * 7919 + 13;
  const acaso = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  let atraso = 30;
  let fimUltima = -99;
  let ultBote = -99;
  let ultCorda = -1;
  return (j: Jogo): Entrada => {
    hist.push(j);
    if (hist.length > 60) hist.shift();
    if (acaso() < 0.01) atraso = 30 + Math.floor(acaso() * 18); // às vezes se distrai
    const v = hist[Math.max(0, hist.length - 1 - atraso)]!;
    if (v.corda !== ultCorda) {
      ultCorda = v.corda;
      fimUltima = -99;
      ultBote = -99;
    }
    if (j.caindo || j.noTelhado > 0 || v.caindo || v.noTelhado > 0 || v.corda !== j.corda) return { lado: 0, andar: false };
    const c = cordaAtual(v);
    const b = bandeira(v);
    if (b && b.falta < 0) fimUltima = v.tc + b.falta + b.dur;
    const g = c.gato ? gato(v) : null;
    if (g?.fase === 'bote') ultBote = v.tc;
    // corrige quando vê que está pendendo; com a rajada quase chegando, já inclina contra ela
    const prev = v.th + v.w * 0.6; // vê para onde está indo (não só onde está)
    let lado: -1 | 0 | 1 = prev > 0.12 ? -1 : prev < -0.12 ? 1 : 0;
    if (b && b.falta < 0.9 && lado === 0) lado = -b.lado as -1 | 1;
    let andar = Math.abs(v.th) < 0.45 && !(b && b.forca >= FORTE && b.falta < 1.3);
    const prox = c.panos.find((p) => p.tipo === 'lencol' && p.x - p.w / 2 - 0.15 > v.x - 0.01);
    if (prox && !panoEm(c, v.x) && prox.x - prox.w / 2 - 0.15 - v.x < 0.5) {
      const logoDepois = !b && v.tc - fimUltima < 1.0;
      if (!logoDepois) andar = false;
    }
    if (c.gato && v.x < c.L - ZONA_GATO && c.L - ZONA_GATO - v.x < 0.5 && v.tc - ultBote > 0.4) andar = false;
    return { lado, andar };
  };
}

/** Só reage: inclina contra o lado para onde está pendendo, e anda sempre. */
const reage = (j: Jogo): Entrada => ({ lado: j.th > 0.04 ? -1 : j.th < -0.04 ? 1 : 0, andar: true });

function rodar(semente: number, bot: (j: Jogo) => Entrada, max = 300) {
  let j = novoJogo(semente);
  for (let k = 0; k < 60 * max && !j.fim; k++) j = passo(j, bot(j), DT);
  return j;
}

it('dbg', () => { for (const sd of [1,3,4,5]) { let j = novoJogo(sd); const b = humano(sd); const out: string[] = []; for (let k = 0; k < 60*120 && !j.fim; k++) { const e = b(j); const n = passo(j, e, DT); if (n.caindo && !j.caindo) out.push(`c${j.corda}x${j.x.toFixed(1)}${n.caindo.porGato ? 'G' : panoEm(cordaAtual(j), j.x) ? 'L' : ''}v${ventoEm(j.rajadas, j.tc).toFixed(1)}p${j.pose.toFixed(1)}`); j = n; } console.log('F', sd, out.join(' ')); } });
it('stats', () => {
  for (const [n, f] of [['esp', () => esperto()], ['nopre', () => esperto(false)], ['hum', (s: number) => humano(s)], ['reage', () => reage], ['anda', () => () => ({ lado: 0, andar: true })]] as const) {
    const r: string[] = [];
    for (let s = 1; s <= 12; s++) { const j = rodar(s, (f as any)(s)); r.push(`${j.fim?.[0]}${j.vidas}:${Math.round(j.t)}:c${j.corda}`); }
    console.log(n, r.join(' '));
  }
});
