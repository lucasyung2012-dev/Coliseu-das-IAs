import { describe, expect, it } from 'vitest';
import { COLS, LINHAS, aSeguir, caminho, distancia, montarTrechos, naPlaca, novoJogo, ondaAtual, passo, temEspeto, totalOndas, type Direcao, type Jogo } from '@/game/historia/minigames/armadilhas';

const DT = 1 / 60;

/** Joga com um "jogador" que decide a direção a cada quadro. `desde`: tempo desde a última fase nova
 * (com `planeja`, o chão acender não conta: quem leu a placa já está no meio do caminho). */
function rodar(semente: number, decide: (j: Jogo, desdeFase: number) => Direcao, planeja = false): Jogo {
  let j = novoJogo(0, semente);
  let fase = '';
  let desde = 0;
  for (let k = 0; k < 60 * 240 && !j.fim; k++) {
    const chave = planeja && j.fase === 'aviso' ? fase : `${j.trecho}-${j.onda}-${j.fase}`;
    if (chave !== fase) {
      fase = chave;
      desde = j.t;
    }
    j = passo(j, decide(j, j.t - desde), DT);
  }
  return j;
}
/** Lê a placa do arauto: na pausa já vai para a placa livre da próxima (depois de `reacao` s). */
const leAPlaca = (reacao: number) => (j: Jogo, desde: number) => {
  if (j.fase === 'sobe' || desde < reacao) return null;
  const o = aSeguir(j);
  return o ? (caminho(o.p, j.c, j.r)[0] ?? null) : null;
};
/** Só reage quando o chão fica vermelho (o bot do revisor). */
const soVermelho = (reacao: number) => (j: Jogo, desde: number) => (j.fase === 'aviso' && desde >= reacao ? (caminho(ondaAtual(j).p, j.c, j.r)[0] ?? null) : null);

describe('A Dança dos Espetos', () => {
  it('toda onda deixa placa livre; no final ela fica a 2+ pulos da onda de antes', () => {
    for (const s of [1, 2, 3, 77, 4242]) {
      const tr = montarTrechos(s);
      let antes: string | null = null;
      for (const t of tr)
        for (const o of t.ondas) {
          expect(o.p).toHaveLength(COLS * LINHAS);
          expect([...o.p].some((x) => x === '.')).toBe(true);
          if (o.tipo === 'longe' && antes) expect(distancia(antes, o.p)).toBeGreaterThanOrEqual(2);
          if (antes) expect(o.p).not.toBe(antes);
          antes = o.p;
        }
    }
  });

  it('quem lê a placa do arauto (sai 0,4 s depois que os espetos descem) passa sem levar espeto', () => {
    for (const s of [1, 2, 3, 42, 999, 31337]) {
      const j = rodar(s, leAPlaca(0.4), true);
      expect(j.fim, `semente ${s}`).toBe('ganhou');
      expect(j.vidas).toBe(3);
    }
  });

  it('um jogador de verdade (0,5 s para ler, um toque a cada 0,22 s, erra às vezes) ganha na maioria dos sorteios', () => {
    let ganhou = 0;
    for (let s = 1; s <= 20; s++) {
      let r = s * 991 + 7;
      const sorte = () => ((r = (r * 9301 + 49297) % 233280), r / 233280);
      let ultimo = -9;
      const ler = leAPlaca(0.5);
      const j = rodar(
        s,
        (j, desde) => {
          if (j.t - ultimo < 0.22) return null;
          let d = ler(j, desde);
          if (!d) return null;
          // de vez em quando, um pulo para o lado errado
          if (sorte() < 0.06) d = d === 'esq' || d === 'dir' ? 'cima' : 'esq';
          ultimo = j.t;
          return d;
        },
        true,
      );
      if (j.fim === 'ganhou') ganhou++;
    }
    expect(ganhou).toBeGreaterThanOrEqual(16);
  });

  it('quem só reage ao chão vermelho (mesmo em 0,3 s) leva espeto no final e quase sempre perde', () => {
    let perdeu = 0;
    for (const s of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const j = rodar(s, soVermelho(0.3));
      expect(j.vidas).toBeLessThan(3);
      if (j.fim === 'perdeu') perdeu++;
    }
    expect(perdeu).toBeGreaterThanOrEqual(6);
  });

  it('parado no meio, leva espeto e perde', () => {
    expect(rodar(1, () => null).fim).toBe('perdeu');
  });

  it('cada tentativa sorteia outras ondas; tentar de novo começa no trecho em que perdeu', () => {
    expect(montarTrechos(1)).toEqual(montarTrechos(1));
    expect(montarTrechos(1)).not.toEqual(montarTrechos(2));
    const j = novoJogo(2, 5);
    expect(j.trecho).toBe(2);
    expect(j.onda).toBe(0);
    expect(totalOndas(j)).toBe(19);
  });

  it('ficar na placa acesa machuca', () => {
    let j = novoJogo(0, 3);
    while (j.fase !== 'sobe') j = passo(j, null, DT);
    const p = ondaAtual(j).p;
    if (temEspeto(p, 1, 1)) expect(j.vidas).toBe(2);
    else expect(j.vidas).toBe(3);
  });

  it('a placa do arauto: antes de começar mostra a PRIMEIRA onda; depois, sempre a próxima', () => {
    let j = novoJogo(0, 7);
    expect(j.fase).toBe('espera');
    expect(naPlaca(j)).toBe(ondaAtual(j));
    while (j.fase === 'espera') j = passo(j, null, DT);
    // a primeira acendeu: a placa já troca para a segunda
    expect(j.fase).toBe('aviso');
    expect(naPlaca(j)).toBe(j.trechos[0]!.ondas[1]);
    while (j.fase !== 'pausa') j = passo(j, null, DT);
    expect(naPlaca(j)).toBe(j.trechos[0]!.ondas[1]);
  });
});
