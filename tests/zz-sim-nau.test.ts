import { it } from 'vitest';
import { barcoDoHeroi, estadoDoBarco, novoJogo, passo, pousaria, type Entrada, type Jogo } from '@/game/historia/minigames/naumaquia';
const DT = 1 / 30;
const nada: Entrada = { andar: 0, dentro: false, fora: false };
function quandoDa(j: Jogo, andar: number, para: number): number {
  let s = j;
  for (let n = 0; n < 36; n++) { if (pousaria(s, para)) return n; s = passo(s, { ...nada, andar }, DT); if (s.anel !== j.anel || s.fim) return Infinity; }
  return Infinity;
}
function humano(sem: number) {
  let r = sem * 31 + 7; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  let j = novoJogo(sem); let pend: { at: number; e: Entrada } | null = null; let viuAviso = -1;
  for (let n = 0; n < 30 * 180 && !j.fim; n++) {
    let e = nada;
    if (pend && j.t >= pend.at) { e = pend.e; pend = null; }
    else if (!pend && !j.pulo) {
      const meu = barcoDoHeroi(j);
      const avisa = meu && estadoDoBarco(meu, j.t) !== 'boia';
      if (avisa && viuAviso < 0) viuAviso = j.t; if (!avisa) viuAviso = -1;
      const notou = avisa && j.t - viuAviso > 0.5;
      // antecipa: decide que dá para pular (com um erro de tempo de até 0,2 s para os dois lados)
      const erro = (rnd() - 0.5) * 0.7;
      if (pousaria(j, j.anel + 1, 6, 1.6)) pend = { at: j.t + Math.max(0, erro), e: { ...nada, dentro: true } };
      else if (notou && pousaria(j, j.anel - 1, 6, 0.8)) pend = { at: j.t + Math.max(0, erro), e: { ...nada, fora: true } };
      else {
        const opcoes = [0, -1, 1].map((a) => ({ a, n: quandoDa(j, a, j.anel + 1) }));
        if (notou) opcoes.push(...[0, -1, 1].map((a) => ({ a, n: quandoDa(j, a, j.anel - 1) + 2 })));
        opcoes.sort((x, y) => x.n - y.n);
        e = { ...nada, andar: opcoes[0]!.n < Infinity ? opcoes[0]!.a : 0 };
      }
    }
    j = passo(j, e, DT);
  }
  return j;
}
it('sim', () => {
  let w = 0; let tt = 0; let rw = 0;
  for (let s = 1; s <= 100; s++) { const j = humano(s); if (j.fim === 'chegou') { w++; tt += j.t; } }
  for (let s = 1; s <= 100; s++) { let r = s * 3 + 1; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647); let j = novoJogo(s); for (let n = 0; n < 30 * 180 && !j.fim; n++) j = passo(j, { andar: 0, dentro: rnd() < 0.02, fora: false }, DT); if (j.fim === 'chegou') rw++; }
  console.log('human', w, 'tempo medio', (tt / Math.max(1, w)).toFixed(1), 'aleatorio', rw);
});
