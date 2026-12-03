import { it } from 'vitest';
import { novoJogo, passo, type Entrada, type Jogo } from '@/game/historia/minigames/escuro';
import { cuidadoso } from './escuro.test';
const DT = 1 / 30;
/** Um jogador de verdade: decide olhando a tela de 0,5 s atrás, mira com erro, às vezes demora. */
function humano(seed: number) {
  let s = seed * 9301 + 49297;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const fila: Jogo[] = [];
  let erro = 0;
  return (j: Jogo): Entrada => {
    fila.push(j);
    if (fila.length < 16) return {};
    const visto = fila.shift()!;
    const e = cuidadoso({ ...visto, t: visto.t });
    if (r() < 0.02) erro = (r() - 0.5) * 12;
    const out: Entrada = { ...e };
    if (typeof e.mira === 'number') out.mira = e.mira + erro;
    if (e.golpe && typeof e.golpe === 'object') { const b = j.bonecos.find((x) => Math.hypot(x.x - (e.golpe as any).x, x.y - (e.golpe as any).y) < 1); if (!b) out.golpe = e.golpe; }
    return out;
  };
}
it('x', () => {
  for (const w of [150, 214]) { const r: string[] = []; let g = 0; for (let s = 1; s <= 30; s++) { let j = novoJogo(s, w); const bot = humano(s); for (let k = 0; k < 30 * 240 && !j.fim; k++) j = passo(j, bot(j), DT); r.push(`${j.muro}`); if (j.fim === 'ganhou') g++; } console.log('hum', w, g, r.join('')); }
});
