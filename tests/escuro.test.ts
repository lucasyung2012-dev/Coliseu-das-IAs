import { describe, expect, it } from 'vitest';
import { MURO, atrasDoPoste, mirar, novoJogo, passo, tempoAteMuro, totalBonecos, travado, type Entrada, type Jogo } from '@/game/historia/minigames/escuro';

const DT = 1 / 30;
function jogar(j: Jogo, bot: (j: Jogo, k: number) => Entrada, max = 30 * 240): Jogo {
  for (let k = 0; k < max && !j.fim; k++) j = passo(j, bot(j, k), DT);
  return j;
}
const ativos = (j: Jogo) => j.bonecos.filter((b) => b.estado === 'anda');

/**
 * O Helios cuidadoso: escolhe quem chega primeiro (e que dá para iluminar), fica nele até derrubar (trocar
 * de alvo joga fora o ofuscado), e acende o clarão quando vêm dois de uma vez.
 */
let alvoAtual = -1;
export function cuidadoso(j: Jogo): Entrada {
  const vivos = ativos(j);
  const urg = vivos.map((b) => ({ b, t: tempoAteMuro(j, b) })).sort((a, b) => a.t - b.t);
  const perigo = urg.filter((u) => u.t < 1.6 && !u.b.aceso).length;
  if (perigo >= 2 && j.oleo > 0 && j.t >= j.claraoAte) return { clarao: true };
  const visiveis = urg.filter((u) => !atrasDoPoste(j.postes, u.b.x, u.b.y));
  let alvo = vivos.find((b) => b.id === alvoAtual);
  const critico = visiveis.find((u) => u.t < 0.9 && u.b !== alvo && !u.b.aceso);
  if (!alvo || atrasDoPoste(j.postes, alvo.x, alvo.y) || critico) alvo = (critico ?? visiveis[0] ?? urg[0])?.b;
  alvoAtual = alvo?.id ?? -1;
  const pronto = vivos.filter((b) => travado(j, b)).sort((a, b) => tempoAteMuro(j, a) - tempoAteMuro(j, b))[0];
  const ent: Entrada = { mira: alvo ? mirar(alvo.x, alvo.y) : null };
  if (pronto && j.t >= j.recargaAte) ent.golpe = { x: pronto.x, y: pronto.y };
  return ent;
}

describe('Bonecos no escuro', () => {
  it('quem cuida primeiro de quem chega antes (e acende o clarão na hora certa) segura a faixa, em qualquer sorteio e largura', () => {
    let inteiro = 0;
    for (let s = 1; s <= 40; s++) {
      const j = jogar(novoJogo(s, 140 + (s % 4) * 25), cuidadoso);
      expect(j.fim).toBe('ganhou');
      if (j.muro === MURO && j.derrubados === totalBonecos(j)) inteiro++;
    }
    expect(inteiro).toBeGreaterThanOrEqual(36);
  });
  it('não fazer nada perde', () => {
    expect(jogar(novoJogo(1), () => ({})).fim).toBe('perdeu');
  });
  it('varrer o facho de um lado para o outro apertando o golpe sem parar perde (ninguém fica ofuscado)', () => {
    let perdeu = 0;
    for (let s = 1; s <= 20; s++) if (jogar(novoJogo(s), (_j, k) => ({ mira: Math.sin(k / 9) * 70, golpe: 'auto' })).fim === 'perdeu') perdeu++;
    expect(perdeu).toBe(20);
  });
  it('o guloso (sempre no mais perto da muralha, sem clarão) perde muito e quase nunca sai inteiro', () => {
    let perdeu = 0;
    let inteiro = 0;
    for (let s = 1; s <= 30; s++) {
      const j = jogar(novoJogo(s), (j) => {
        const b = ativos(j).sort((a, b) => a.x - b.x)[0];
        return { mira: b ? mirar(b.x, b.y) : null, golpe: 'auto' };
      });
      if (j.fim === 'perdeu') perdeu++;
      else if (j.muro === MURO) inteiro++;
    }
    expect(perdeu).toBeGreaterThanOrEqual(9);
    expect(inteiro).toBeLessThanOrEqual(9);
  });
  it('o clarão logo que dá (gastando o óleo à toa) quase nunca sai inteiro', () => {
    let inteiro = 0;
    for (let s = 1; s <= 30; s++) {
      const j = jogar(novoJogo(s), (j) => {
        const b = ativos(j).sort((a, b) => a.x - b.x)[0];
        return { mira: b ? mirar(b.x, b.y) : null, golpe: 'auto', clarao: ativos(j).length > 0 };
      });
      if (j.muro === MURO) inteiro++;
    }
    expect(inteiro).toBeLessThanOrEqual(10);
  });
  it('cada tentativa sorteia outros postes e outros caminhos', () => {
    const a = novoJogo(1);
    const b = novoJogo(2);
    expect(JSON.stringify(a.fases[0]!.postes)).not.toBe(JSON.stringify(b.fases[0]!.postes));
    expect(a.muro).toBe(MURO);
  });
});
