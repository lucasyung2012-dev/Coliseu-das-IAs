import { describe, expect, it } from 'vitest';
import { MURO, recomecarFase, atrasDoPoste, mirar, novoJogo, passo, tempoAteMuro, totalBonecos, travado, type Entrada, type Jogo } from '@/game/historia/minigames/escuro';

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
let usaClarao = true;
export function cuidadoso(j: Jogo): Entrada {
  const vivos = ativos(j);
  const urg = vivos.map((b) => ({ b, t: tempoAteMuro(j, b) })).sort((a, b) => a.t - b.t);
  const perigo = urg.filter((u) => u.t < 1.6 && !u.b.aceso).length;
  if (usaClarao && perigo >= 2 && j.oleo > 0 && j.t >= j.claraoAte) return { clarao: true };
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

/** Um jogador de verdade: decide olhando a tela de 0,5 s atrás, mira com um errinho, às vezes se distrai. */
export function humano(seed: number) {
  let s = (seed * 7919) % 233280;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const fila: Jogo[] = [];
  let erro = 0;
  return (j: Jogo): Entrada => {
    fila.push(j);
    if (fila.length < 16) return {};
    const visto = fila.shift()!;
    const e = cuidadoso(visto);
    if (r() < 0.03) erro = (r() - 0.5) * 10;
    const out: Entrada = { ...e };
    if (typeof e.mira === 'number') out.mira = e.mira + erro;
    return out;
  };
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
  it('quem não olha a tela perde: mirar reto, apertar o golpe sem parar e soltar o clarão em hora marcada (ou de 4 em 4 s)', () => {
    const cegos: ((j: Jogo, k: number) => Entrada)[] = [
      (j) => ({ mira: 0, golpe: 'auto', clarao: [5.6, 10.6, 15.6].some((t) => Math.abs(j.tFase - t) < 0.02) }),
      (_j, k) => ({ mira: 0, golpe: 'auto', clarao: k % 120 === 0 }),
      (_j, k) => ({ mira: Math.sin(k / 40) * 30, golpe: 'auto', clarao: k % 120 === 0 }),
      // o do conferente: facho balançando 20 graus em volta do meio, golpe sem parar, clarão em hora marcada por fase
      (j, k) => ({ mira: Math.sin(k / 12) * 20, golpe: 'auto', clarao: (j.fase === 1 && Math.abs(j.tFase - 8) < 0.02) || (j.fase === 2 && [8, 19].some((t) => Math.abs(j.tFase - t) < 0.02)) }),
      (j, k) => ({ mira: Math.sin(k / 25) * 20, golpe: 'auto', clarao: (j.fase >= 1 && [8, 19].some((t) => Math.abs(j.tFase - t) < 0.02)) }),
    ];
    for (const bot of cegos) {
      let ganhou = 0;
      for (let s = 1; s <= 90; s++) {
        let j = novoJogo(s, 150 + (s % 3) * 30);
        let tent = 1;
        for (let k = 0; k < 30 * 600 && j.fim !== 'ganhou' && tent <= 3; k++) {
          if (j.fim === 'perdeu') {
            tent++;
            if (tent > 3) break;
            j = recomecarFase(j, s * 100 + tent);
          }
          j = passo(j, bot(j, k), DT);
        }
        if (j.fim === 'ganhou') ganhou++;
      }
      expect(ganhou, 'cego ganhou').toBeLessThanOrEqual(8); // menos de 1 em 10
    }
  });
  it('não fazer nada perde', () => {
    expect(jogar(novoJogo(1), () => ({})).fim).toBe('perdeu');
  });
  it('varrer o facho de um lado para o outro apertando o golpe sem parar perde (ninguém fica ofuscado)', () => {
    let perdeu = 0;
    for (let s = 1; s <= 20; s++) if (jogar(novoJogo(s), (_j, k) => ({ mira: Math.sin(k / 9) * 70, golpe: 'auto' })).fim === 'perdeu') perdeu++;
    expect(perdeu).toBe(20);
  });
  it('um jogador de verdade (0,5 s de reação, mira com erro) ganha em até 3 tentativas (voltando para a fase em que estava)', () => {
    let ok = 0;
    for (let s = 1; s <= 30; s++) {
      let j = novoJogo(s, 150 + (s % 3) * 30);
      let tent = 1;
      let bot = humano(s);
      for (let k = 0; k < 30 * 600 && j.fim !== 'ganhou'; k++) {
        if (j.fim === 'perdeu') {
          tent++;
          j = recomecarFase(j, s * 100 + tent);
          bot = humano(s + tent);
        }
        j = passo(j, bot(j), DT);
      }
      if (tent <= 3) ok++;
    }
    expect(ok).toBeGreaterThanOrEqual(28);
  });
  it('sem o clarão, o bando passa: o mesmo jogador de verdade, guardando o óleo, perde', () => {
    usaClarao = false;
    let perdeu = 0;
    for (let s = 1; s <= 20; s++) {
      const bot = humano(s);
      if (jogar(novoJogo(s, 150 + (s % 3) * 30), bot, 30 * 300).fim === 'perdeu') perdeu++;
    }
    usaClarao = true;
    expect(perdeu).toBeGreaterThanOrEqual(19);
  });
  it('o bando junta no portão (batendo o pé) antes de correr, e o clarão não se gasta à toa', () => {
    const j = novoJogo(3);
    const bando = j.fases[1]!.bonecos.filter((b) => b.bando);
    expect(bando.length).toBe(3);
    expect(new Set(bando.map((b) => b.entra)).size).toBe(1);
    expect(bando.every((b) => b.rota[0]!.espera > 1)).toBe(true);
    expect(j.fases[2]!.bonecos.filter((b) => b.bando).length).toBe(7);
    // dois toques seguidos no clarão: o segundo não gasta (ainda tem gente tonta)
    let x: Jogo = { ...j, bonecos: j.bonecos.map((b) => ({ ...b, estado: 'anda' as const })), oleo: 2 };
    x = passo(x, { clarao: true }, DT);
    for (let k = 0; k < 60; k++) x = passo(x, {}, DT);
    x = passo(x, { clarao: true }, DT);
    expect(x.oleo).toBe(1);
  });
  it('tocar a esmo pelo pátio (e o clarão logo que dá) perde', () => {
    let perdeu = 0;
    for (let s = 1; s <= 20; s++) {
      let semente = s * 31;
      const r = () => (semente = (semente * 9301 + 49297) % 233280) / 233280;
      const j = jogar(novoJogo(s), (_j, k) => (k % 6 === 0 ? { mira: (r() - 0.5) * 150, golpe: { x: 30 + r() * 140, y: 25 + r() * 70 }, clarao: true } : {}));
      if (j.fim === 'perdeu') perdeu++;
    }
    expect(perdeu).toBeGreaterThanOrEqual(18);
  });
  it('recomeçar a fase volta com a muralha inteira, na mesma fase', () => {
    let j = novoJogo(4);
    for (let k = 0; k < 30 * 60 && j.fase === 0; k++) j = passo(j, cuidadoso(j), DT);
    const r = recomecarFase({ ...j, muro: 0, fim: 'perdeu' }, 9);
    expect(r.fase).toBe(j.fase);
    expect(r.muro).toBe(MURO);
    expect(r.fim).toBe(null);
  });
  it('a dificuldade não depende da tela: o mesmo pátio no celular e no tablet', () => {
    expect(JSON.stringify(novoJogo(5, 140))).toBe(JSON.stringify(novoJogo(5, 230)));
  });
  it('quem não faz nada perde e a dica diz o que faltou de verdade (não culpa o poste)', () => {
    for (let s = 1; s <= 10; s++) {
      const j = jogar(novoJogo(s), () => ({}));
      expect(j.fim).toBe('perdeu');
      expect(['perto', 'ligeiro']).toContain(j.motivo);
    }
  });
  it('cada tentativa sorteia outros postes e outros caminhos', () => {
    const a = novoJogo(1);
    const b = novoJogo(2);
    expect(JSON.stringify(a.fases[0]!.postes)).not.toBe(JSON.stringify(b.fases[0]!.postes));
    expect(a.muro).toBe(MURO);
  });
});
