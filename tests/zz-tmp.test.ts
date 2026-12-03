import { it } from 'vitest';
import { atrasDoPoste, mirar, novoJogo, passo, tempoAteMuro, travado, type Entrada, type Jogo } from '@/game/historia/minigames/escuro';
import { cuidadoso } from './escuro.test';
const DT = 1 / 30;
function jogar(j: Jogo, bot: (j: Jogo, k: number) => Entrada) { for (let k = 0; k < 30 * 240 && !j.fim; k++) j = passo(j, bot(j, k), DT); return j; }
const ativos = (j: Jogo) => j.bonecos.filter((b) => b.estado === 'anda');
const guloso = (j: Jogo): Entrada => { const b = ativos(j).sort((a, b) => a.x - b.x)[0]; return { mira: b ? mirar(b.x, b.y) : null, golpe: 'auto' }; };
const gulFlash = (j: Jogo): Entrada => { const e = guloso(j); const p = ativos(j).filter((b) => tempoAteMuro(j, b) < 2.2).length; if (p >= 2 && j.oleo > 0 && j.t >= j.claraoAte) return { clarao: true }; return e; };
const gulVisivel = (j: Jogo): Entrada => { const b = ativos(j).filter((b) => !atrasDoPoste(j.postes, b.x, b.y)).sort((a, b) => a.x - b.x)[0]; return { mira: b ? mirar(b.x, b.y) : null, golpe: 'auto' }; };
const cuidSem = (j: Jogo): Entrada => { const e = cuidadoso(j); return e.clarao ? guloso(j) : e; };
it('x', () => {
  for (const [n, bot] of [['cuid', cuidadoso], ['gul', guloso], ['gulF', gulFlash], ['gulV', gulVisivel], ['cuidS', cuidSem]] as const) {
    const r: string[] = []; let clean = 0, lose = 0;
    for (let s = 1; s <= 30; s++) { const j = jogar(novoJogo(s, 170), bot); r.push(`${j.muro}`); if (j.fim === 'perdeu') lose++; else if (j.muro === 3) clean++; }
    console.log(n, 'clean', clean, 'lose', lose, r.join(''));
  }
});
