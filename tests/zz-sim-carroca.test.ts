import { it } from 'vitest';
import { faixaDaCarroca, novoJogo, passo, puxao, FAIXAS, todosObstaculos, trancoAvisando, type Entrada, type Jogo } from '@/game/historia/minigames/carroca';
const DT = 1 / 30;
function correrBem(j: Jogo): number {
  const obs = todosObstaculos(j);
  const livre = (f: number) => !obs.some((o) => o.faixa === f && o.y > j.y - 0.5 && o.y < j.y + 4);
  const alvo = j.carrocaY - j.y < 8 ? faixaDaCarroca(j, j.t) : j.faixa;
  if (!livre(j.faixa) || alvo !== j.faixa) for (const d of [Math.sign(alvo - j.faixa) || 1, -(Math.sign(alvo - j.faixa) || 1)]) { const f = j.faixa + d; if (f >= 0 && f < FAIXAS && livre(f)) return d; }
  return 0;
}
const equilibrar = (j: Jogo) => Math.max(-1, Math.min(1, -((puxao(j, j.t - j.tSegurar) * 0.9) / 1.15 + j.equilibrio * 2)));
const forcaNoVerde = (j: Jogo) => Math.abs(j.equilibrio) < 0.4 && j.folego > 0.05;
const bots: Record<string, (j: Jogo, k: number) => Entrada> = {
  atento: (j) => { const tr = trancoAvisando(j); return { lado: tr && tr.falta < 0.3 ? -tr.lado : equilibrar(j), trocar: 0, forca: forcaNoVerde(j) }; },
  reage: (j) => ({ lado: equilibrar(j), trocar: 0, forca: forcaNoVerde(j) }),
  sacode: (j, k) => ({ lado: k % 2 ? 1 : -1, trocar: 0, forca: forcaNoVerde(j) }),
};
it('sim', () => {
  for (const [n, b] of Object.entries(bots)) {
    const out: string[] = [];
    for (const s of [1, 2, 3, 7, 42, 99, 1234, 98765]) {
      let j = novoJogo(s); let ul = -1; let arr = 0, ag = 0, tr = 0;
      for (let k = 0; k < 30 * 120 && !j.fim; k++) {
        if (j.parte === 'correr') { const d = j.t - ul > 0.2 ? correrBem(j) : 0; if (d) ul = j.t; j = passo(j, { lado: 0, trocar: d, forca: false }, DT); }
        else { const v = j.avisos.length; j = passo(j, b(j, k), DT); for (const a of j.avisos.slice(-3)) if (a.t === j.t) { if (a.tipo === 'arrastado') arr++; if (a.tipo === 'aguentou') ag++; if (a.tipo === 'tranco') tr++; } }
      }
      out.push(`${j.fim} peg@${Math.round(j.carrocaY - 0)} seg=${(j.t - j.tSegurar).toFixed(1)} arr=${arr} ag=${ag} tr=${tr}`);
    }
    console.log(n, '\n ' + out.join('\n '));
  }
});
