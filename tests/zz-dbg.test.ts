import { it } from 'vitest';
import { novoJogo, passo, tempoAteMuro, atrasDoPoste, type Jogo } from '@/game/historia/minigames/escuro';
import { cuidadoso } from './escuro.test';
it('dbg', () => {
  let j: Jogo = novoJogo(5, 170);
  console.log(JSON.stringify(j.fases.map(f => f.postes.map(p => [Math.round(p.x), Math.round(p.y)]))));
  for (let k = 0; k < 30 * 240 && !j.fim; k++) {
    const e = cuidadoso(j);
    const m0 = j.muro;
    j = passo(j, e, 1 / 30);
    if (j.muro < m0) {
      const b = j.bonecos.find((b) => b.estado === 'chegou' && Math.abs(b.fimEm - j.t) < 0.01)!;
      console.log('fase', j.fase, 't', j.tFase.toFixed(1), b.tipo, 'rota', b.rota.map(p => `${Math.round(p.x)},${Math.round(p.y)}`).join(' '), 'ang', j.ang.toFixed(0), 'oleo', j.oleo,
        'outros', j.bonecos.filter(x => x.estado === 'anda').map(x => `${x.tipo}@${Math.round(x.x)},${Math.round(x.y)} t${tempoAteMuro(j, x).toFixed(1)} ${x.aceso ? 'L' : ''}${atrasDoPoste(j.postes, x.x, x.y) ? 'P' : ''}`).join(' | '));
    }
  }
  console.log(j.fim);
});
