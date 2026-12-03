import { describe, expect, it } from 'vitest';
import { AFUNDA, AMANHECER, BEIRA, N, PULO, PULO_VAO, VIDAS, alagaEm, destino, frente, nevoaEm, novoJogo, passo, saltoLimpo, tipoEm, type Dir, type Jogo } from '@/game/historia/minigames/pedras';

const DT = 1 / 60;
const S = 0.1;
const DIRS: Dir[] = ['dir', 'cima', 'baixo', 'esq'];

/** Fica parado em (c, l) de t0 a t1 sem ser levado? */
function segura(j: Jogo, c: number, l: number, t0: number, t1: number) {
  for (let t = t0; t <= t1 + 1e-6; t += 0.02) if (alagaEm(j, c, l, t)) return false;
  return true;
}

/** O Helios pensando: procura (no tempo) o caminho que vai mais longe sem molhar, olhando as ondas que vêm. */
let PAUSA = 0;
function planejar(j: Jogo): Dir | null {
  type No = { c: number; l: number; k: number; s: number; primeiro: Dir | 'esperar' | null };
  const K = 36;
  const fila: No[] = [{ c: j.pos.c, l: j.pos.l, k: 0, s: Math.round(j.pisou / S), primeiro: null }];
  const visto = new Set<string>();
  let melhor: No = fila[0]!;
  let melhorNota = -Infinity;
  const nota = (n: No) => {
    const t = tipoEm(j, n.c, n.l);
    const firme = t === 'alta' || t === 'arco' || t === 'margem';
    return n.c * 10 + (firme ? 6 : 0) - n.k * 0.01;
  };
  while (fila.length) {
    const n = fila.shift()!;
    const chave = `${n.c},${n.l},${n.k},${tipoEm(j, n.c, n.l) === 'afunda' ? n.s : 0}`;
    if (visto.has(chave)) continue;
    visto.add(chave);
    if (nota(n) > melhorNota) {
      melhorNota = nota(n);
      melhor = n;
    }
    if (n.c >= N || n.k >= K) continue;
    const t = j.t + n.k * S;
    const aqui = tipoEm(j, n.c, n.l);
    // esperar
    if (segura(j, n.c, n.l, t, t + S) && !(aqui === 'afunda' && (n.s + 1) * S >= AFUNDA - 0.15)) fila.push({ c: n.c, l: n.l, k: n.k + 1, s: n.s + 1, primeiro: n.primeiro ?? 'esperar' });
    // pular
    for (const d of DIRS) {
      const dd = destino(j, { c: n.c, l: n.l }, d);
      if (dd && dd.vao && !saltoLimpo(j, t + PAUSA + 0.02)) continue;
      if (!dd || dd.cai) continue;
      const dur = dd.vao ? PULO_VAO : PULO * (dd.escorrega ? 1.8 : 1);
      if (dd.vao && !saltoLimpo(j, t + 0.02)) continue;
      const passos = Math.ceil((dur + PAUSA) / S + 0.01);
      const chega = t + passos * S;
      // tem que poder ficar lá pelo menos um pouquinho
      if (!segura(j, n.c, n.l, t, t + PAUSA)) continue;
      if (!segura(j, dd.para.c, dd.para.l, t + PAUSA + dur, chega + 0.05)) continue;
      fila.push({ c: dd.para.c, l: dd.para.l, k: n.k + passos, s: 0, primeiro: n.primeiro ?? d });
    }
  }
  return melhor.primeiro === 'esperar' ? null : melhor.primeiro;
}

/** Vai sempre em frente (desvia para cima ou para baixo quando não tem pedra na frente). */
function guloso(j: Jogo): Dir | null {
  if (j.pulo || j.caindo) return null;
  const d = destino(j, j.pos, 'dir');
  if (d && !d.cai) return 'dir';
  for (const v of ['cima', 'baixo'] as Dir[]) {
    const dv = destino(j, j.pos, v);
    if (dv && !dv.cai) return v;
  }
  return 'dir';
}

/** Reage à espuma: espera quando a onda está a 2 colunas, senão vai em frente (sem olhar a altura da pedra). */
function reage(j: Jogo): Dir | null {
  if (j.pulo || j.caindo) return null;
  const perto = j.ondas.some((o) => {
    const x = frente(o, j.t);
    return x > j.pos.c - 0.5 && x < j.pos.c + 2.5;
  });
  if (perto) return null;
  return guloso(j);
}

function rodar(semente: number, bot: (j: Jogo) => Dir | null) {
  let j = novoJogo(semente);
  for (let k = 0; k < 60 * (AMANHECER + 5) && !j.fim; k++) {
    const m = !j.pulo && !j.caindo ? bot(j) : null;
    j = passo(j, m, DT);
  }
  return j;
}


function rodarLog(semente: number, bot: (j: Jogo) => Dir | null) {
  let j = novoJogo(semente); const causas: string[] = [];
  for (let k = 0; k < 60 * (AMANHECER + 5) && !j.fim; k++) {
    const m = !j.pulo && !j.caindo ? bot(j) : null;
    const n = passo(j, m, DT);
    if (n.caindo && !j.caindo) causas.push(n.caindo.por + '@' + n.caindo.onde.c);
    j = n;
  }
  return `${j.fim}:${Math.round(j.t)}:c${j.pos.c}[${causas.join(',')}]`;
}
function atrasado(n: number) {
  let fila: { k: number; d: Dir | null }[] = []; let k = 0;
  return (j: Jogo) => { k++; fila.push({ k, d: planejar(j) }); fila = fila.filter((x) => k - x.k <= n); return fila.length && k - fila[0]!.k >= n ? fila.shift()!.d : null; };
}
it('stats', () => {
  for (const pz of [0.2, 0.35, 0.5]) { const r: string[] = []; const pl = (() => { let espera = 0; return (j: Jogo) => { PAUSA = pz; const d = planejar(j); if (d === null) { espera = 0; return null; } espera += DT; if (espera >= pz) { espera = 0; return d; } return null; }; })(); for (let s = 1; s <= 8; s++) r.push(rodarLog(s, pl)); console.log('pausa'+pz, r.join(' ')); }
  PAUSA = 0;

  for (const [nome, bot] of [['plan', planejar], ['gul', guloso], ['reage', reage]] as const) {
    const r: string[] = []; for (let s = 1; s <= 8; s++) r.push(rodarLog(s, bot)); console.log(nome, r.join(' '));
  }
});
