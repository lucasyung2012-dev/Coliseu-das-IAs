import { it } from 'vitest';
import { ESTACOES, novoJogo, ondaAvisando, passo, PERTO, vidaDoNo, desfiando, type Entrada, type Jogo } from '@/game/historia/minigames/tempestade';
const DT = 1 / 30;
const barrilVindo = (j: Jogo) => j.barris.some((b) => Math.abs(b.x - j.x) < 8 && Math.sign(j.x - b.x) === Math.sign(b.v) && Math.abs(b.v) > 4);
function irAmarrar(j: Jogo, alvo: number | undefined, pular: boolean): Entrada {
  if (alvo === undefined) return { andar: Math.sign(50 - j.x) * (Math.abs(50 - j.x) > 6 ? 1 : 0), amarrar: false, pular: pular && barrilVindo(j) };
  const dx = ESTACOES[alvo]!.x - j.x; const p = Math.abs(dx) < PERTO - 1.5;
  return { andar: p ? 0 : Math.sign(dx), amarrar: p, pular: pular && barrilVindo(j) };
}
const maisPerto = (j: Jogo, is: number[]) => [...is].sort((a, b) => Math.abs(ESTACOES[a]!.x - j.x) - Math.abs(ESTACOES[b]!.x - j.x))[0];
const bots: Record<string, (j: Jogo) => Entrada> = {
  atento: (j) => { const av = ondaAvisando(j); const f = av ? av.onda.alvos.filter((i) => { const v = vidaDoNo(j, i); return v === null || v < av.falta + 0.2; }) : []; return irAmarrar(j, maisPerto(j, f), true); },
  gul: (j) => irAmarrar(j, maisPerto(j, [0, 1, 2, 3].filter((i) => vidaDoNo(j, i) === null || desfiando(j, i))), false),
  gulPula: (j) => irAmarrar(j, maisPerto(j, [0, 1, 2, 3].filter((i) => vidaDoNo(j, i) === null || desfiando(j, i))), true),
};
it('s', () => {
  for (const [n, b] of Object.entries(bots)) {
    const r: string[] = [];
    for (let s = 1; s <= 20; s++) { let j = novoJogo(s * 97); if (process.env.SEMB) j = { ...j, tBarris: [] }; let quedas = 0; for (let k = 0; k < 3600 && !j.fim; k++) { j = passo(j, b(j), DT); if (j.avisos.some((a) => a.tipo === 'barril' && a.t === j.t)) quedas++; } r.push(`${j.fim![1]}${j.casco}o${j.proxOnda}b${quedas}`); }
    console.log(n, r.filter((x) => x[0] === 'g').length, r.join(' '));
  }
});
it('d', () => {
  let j = novoJogo(97);
  for (let k = 0; k < 3600 && !j.fim; k++) {
    j = passo(j, bots.atento!(j), DT);
    for (const a of j.avisos) if (a.t === j.t && ['onda', 'dano', 'barril', 'amarrou', 'soltou'].includes(a.tipo)) console.log(j.t.toFixed(1), a.tipo, a.i ?? '', 'x', j.x.toFixed(0), ondaAvisando(j)?.onda.alvos.join() ?? '');
  }
  console.log(j.ondas.map((o) => `${o.t.toFixed(1)}:${o.alvos.join('')}/${o.aviso}`).join(' '));
});
