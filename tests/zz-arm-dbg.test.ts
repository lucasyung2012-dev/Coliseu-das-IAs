import { it } from 'vitest';
import { aSeguir, caminho, novoJogo, passo, type Direcao, type Jogo } from '@/game/historia/minigames/armadilhas';
const DT = 1 / 60;
function rodar(semente: number, decide: (j: Jogo, d: number) => Direcao): Jogo {
  let j = novoJogo(0, semente); let fase = ''; let desde = 0;
  for (let k = 0; k < 60 * 240 && !j.fim; k++) {
    const chave = j.fase === 'aviso' ? fase : `${j.trecho}-${j.onda}-${j.fase}`;
    if (chave !== fase) { fase = chave; desde = j.t; }
    j = passo(j, decide(j, j.t - desde), DT);
  }
  return j;
}
it('dbg', () => {
  for (const [reac, gap, err] of [[0.5, 0.22, 0], [0.5, 0, 0], [0.4, 0.22, 0], [0.5, 0.22, 0.06]]) {
    const out: string[] = [];
    for (let s = 1; s <= 20; s++) {
      let r = s * 991 + 7; const sorte = () => ((r = (r * 9301 + 49297) % 233280), r / 233280);
      let ultimo = -9;
      const j = rodar(s, (j, desde) => {
        if (j.t - ultimo < gap) return null;
        if (j.fase === 'sobe' || desde < reac) return null;
        const o = aSeguir(j); let d = o ? caminho(o.p, j.c, j.r)[0] ?? null : null;
        if (!d) return null;
        if (sorte() < err) d = d === 'esq' || d === 'dir' ? 'cima' : 'esq';
        ultimo = j.t; return d;
      });
      out.push(`${j.fim?.[0]}${j.trecho}v${j.vidas}`);
    }
    console.log(reac, gap, err, out.join(' '));
  }
});
import { ondaAtual } from '@/game/historia/minigames/armadilhas';
it('red', () => {
  for (const reac of [0.2, 0.3]) {
    const out: string[] = [];
    for (let s = 1; s <= 12; s++) {
      const j = rodar(s, (j, d) => (j.fase === 'aviso' && d >= reac ? caminho(ondaAtual(j).p, j.c, j.r)[0] ?? null : null));
      out.push(`${j.fim?.[0]}${j.trecho}v${j.vidas}`);
    }
    console.log('red', reac, out.join(' '));
  }
});
