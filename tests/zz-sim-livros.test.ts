import { it } from 'vitest';
import { atento, deBaixo, semOlharBrasa, jogarAte, novoJogo, type Jogo } from '@/game/historia/minigames/livros';
it('sim', () => {
  const r: Record<string, string[]> = { atento: [], deBaixo: [], semOlhar: [] };
  const t0 = Date.now();
  for (let s = 1; s <= 30; s++) {
    const j0 = novoJogo(s * 1000);
    const f = (j: Jogo) => `${j.fim![0]}${j.salvos.length}/${j.estante.meta}v${j.vidas}`;
    r.atento!.push(f(jogarAte(j0, atento)));
    r.deBaixo!.push(f(jogarAte(j0, deBaixo)));
    r.semOlhar!.push(f(jogarAte(j0, semOlharBrasa)));
  }
  console.log(Date.now() - t0, 'ms');
  for (const [k, v] of Object.entries(r)) console.log(k, v.filter((x) => x[0] === 'g').length, v.join(' '));
});
