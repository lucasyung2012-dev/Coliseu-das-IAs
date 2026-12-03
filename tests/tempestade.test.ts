import { describe, expect, it } from 'vitest';
import { ESTACOES, novoJogo, ondaAvisando, passo, PERTO, vidaDoNo, desfiando, NO_DURA, type Entrada, type Jogo } from '@/game/historia/minigames/tempestade';

const DT = 1 / 30;
const SEMENTES = [1, 2, 3, 42, 777, 2024, 31337, 99999];
type Bot = (j: Jogo) => Entrada;

const barrilVindo = (j: Jogo) => j.barris.some((b) => { const d = Math.abs(b.x - j.x); return Math.sign(j.x - b.x) === Math.sign(b.v) && Math.abs(b.v) > 4 && d < 3.4 + Math.abs(b.v) * 0.22; });
function irAmarrar(j: Jogo, alvo: number | undefined, pular: boolean): Entrada {
  if (alvo === undefined) return { andar: Math.sign(50 - j.x) * (Math.abs(50 - j.x) > 6 ? 1 : 0), amarrar: false, pular: pular && barrilVindo(j) };
  const dx = ESTACOES[alvo]!.x - j.x;
  const pertoDele = Math.abs(dx) < PERTO - 1.5;
  return { andar: pertoDele ? 0 : Math.sign(dx), amarrar: pertoDele, pular: pular && barrilVindo(j) };
}
const maisPerto = (j: Jogo, is: number[]) => [...is].sort((a, b) => Math.abs(ESTACOES[a]!.x - j.x) - Math.abs(ESTACOES[b]!.x - j.x))[0];

/** Lê o aviso: amarra as cordas que a onda vai pegar (e que não vão se soltar antes), pula os barris. */
const atento: Bot = (j) => {
  const av = ondaAvisando(j);
  const faltam = av ? av.onda.alvos.filter((i) => { const v = vidaDoNo(j, i); return v === null || v < av.falta + 0.2; }) : [];
  return irAmarrar(j, maisPerto(j, faltam), true);
};
/** Amarra sempre a corda solta mais perto (sem olhar o aviso). */
const guloso = (pula: boolean): Bot => (j) => {
  const soltas = [0, 1, 2, 3].filter((i) => vidaDoNo(j, i) === null || desfiando(j, i));
  return irAmarrar(j, maisPerto(j, soltas), pula);
};

const jogar = (s: number, bot: Bot) => {
  let j = novoJogo(s);
  for (let k = 0; k < 30 * 120 && !j.fim; k++) j = passo(j, bot(j), DT);
  return j;
};

describe('A tempestade', () => {
  it('quem lê o aviso, amarra as cordas certas e pula os barris aguenta todas as ondas', () => {
    const fins = SEMENTES.map((s) => jogar(s, atento));
    // o bot não é perfeito nos barris: quase sempre aguenta, e com folga
    expect(fins.filter((j) => j.fim === 'aguentou').length).toBeGreaterThanOrEqual(SEMENTES.length - 1);
    expect(fins.filter((j) => j.casco >= 2).length).toBeGreaterThanOrEqual(SEMENTES.length - 2);
  });
  it('amarrar sempre a corda solta mais perto (sem ler o aviso, sem pular) afunda', () => {
    const afundou = SEMENTES.filter((s) => jogar(s, guloso(false)).fim === 'afundou').length;
    expect(afundou).toBeGreaterThanOrEqual(SEMENTES.length - 1);
  });
  it('mesmo pulando os barris, amarrar sem ler o aviso quase sempre afunda', () => {
    const afundou = SEMENTES.filter((s) => jogar(s, guloso(true)).fim === 'afundou').length;
    expect(afundou).toBeGreaterThanOrEqual(SEMENTES.length - 2);
  });
  it('cada tentativa tem outras ondas', () => {
    expect(novoJogo(1).ondas.map((o) => o.alvos.join()).join('|')).not.toBe(novoJogo(2).ondas.map((o) => o.alvos.join()).join('|'));
  });
  it('sem amarrar nada, o navio afunda', () => {
    let j = novoJogo(5);
    for (let k = 0; k < 30 * 90 && !j.fim; k++) j = passo(j, { andar: 0, amarrar: false, pular: false }, DT);
    expect(j.fim).toBe('afundou');
  });
  it('corda amarrada segura a onda e depois arrebenta', () => {
    let j: Jogo = novoJogo(6);
    const o = j.ondas[0]!;
    j = { ...j, t: o.t - 1, nos: [0, 1, 2, 3].map((i) => (o.alvos.includes(i) ? o.t - 1 : null)) };
    for (let k = 0; k < 30 * 1.2; k++) j = passo(j, { andar: 0, amarrar: false, pular: false }, DT);
    expect(j.casco).toBe(6);
    for (const i of o.alvos) expect(j.nos[i]).toBe(null);
  });
  it('o nó se solta sozinho depois de um tempo', () => {
    let j: Jogo = { ...novoJogo(7), nos: [0, null, null, null] };
    for (let k = 0; k < 30 * (NO_DURA + 0.2); k++) j = passo(j, { andar: 0, amarrar: false, pular: false }, DT);
    expect(j.nos[0]).toBe(null);
  });
});
