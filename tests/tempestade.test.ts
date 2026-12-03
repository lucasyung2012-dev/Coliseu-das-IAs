import { describe, expect, it } from 'vitest';
import { barrilChegando, CASCO, ESTACOES, sortearOndas, VEL, AMARRAR_DURA, novoJogo, ondaAvisando, passo, PERTO, vidaDoNo, desfiando, NO_DURA, type Entrada, type Jogo } from '@/game/historia/minigames/tempestade';

const DT = 1 / 30;
const SEMENTES = [1, 2, 3, 42, 777, 2024, 31337, 99999];
type Bot = (j: Jogo) => Entrada;

const barrilVindo = (j: Jogo) =>
  j.barris.some((b) => {
    const d = Math.abs(b.x - j.x);
    return Math.sign(j.x - b.x) === Math.sign(b.v) && Math.abs(b.v) > 4 && d < 3.4 + Math.abs(b.v) * 0.22;
  });
function irAmarrar(j: Jogo, alvo: number | undefined, pular: boolean): Entrada {
  if (alvo === undefined)
    return {
      andar: Math.sign(50 - j.x) * (Math.abs(50 - j.x) > 6 ? 1 : 0),
      amarrar: false,
      pular: pular && barrilVindo(j),
    };
  const dx = ESTACOES[alvo]!.x - j.x;
  const pertoDele = Math.abs(dx) < PERTO - 1.5;
  return {
    andar: pertoDele ? 0 : Math.sign(dx),
    amarrar: pertoDele,
    pular: pular && barrilVindo(j),
  };
}
const maisPerto = (j: Jogo, is: number[]) => [...is].sort((a, b) => Math.abs(ESTACOES[a]!.x - j.x) - Math.abs(ESTACOES[b]!.x - j.x))[0];

/** Lê o aviso: amarra as cordas que a onda vai pegar (e que não vão se soltar antes), pula os barris. */
const atento: Bot = (j) => {
  const av = ondaAvisando(j);
  const faltam = av
    ? av.onda.alvos.filter((i) => {
        const v = vidaDoNo(j, i);
        return v === null || (desfiando(j, i) && v < av.falta + 0.2);
      })
    : [];
  return irAmarrar(j, maisPerto(j, faltam), true);
};
/** Amarra sempre a corda solta mais perto (sem olhar o aviso). */
const guloso =
  (pula: boolean): Bot =>
  (j) => {
    const soltas = [0, 1, 2, 3].filter((i) => vidaDoNo(j, i) === null || desfiando(j, i));
    return irAmarrar(j, maisPerto(j, soltas), pula);
  };

const jogar = (s: number, bot: Bot) => {
  let j = novoJogo(s);
  for (let k = 0; k < 30 * 120 && !j.fim; k++) j = passo(j, bot(j), DT);
  return j;
};

/** Um jogador de verdade: vê tudo 0,5 s atrasado, leva mais meio segundo para ler o aviso, erra os pulos às vezes. */
function humano(s: number) {
  let r = s * 13 + 5;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  let j = novoJogo(s);
  const hist: Jogo[] = [];
  let pulouAte = -1;
  for (let k = 0; k < 30 * 150 && !j.fim; k++) {
    hist.push(j);
    const v = hist[Math.max(0, hist.length - 16)]!;
    const av = ondaAvisando(v);
    // leva ~0,5 s a mais para ler quais cordas piscam
    const lido = av && av.onda.aviso - av.falta > 0.5 ? av : null;
    const faltam = lido
      ? lido.onda.alvos.filter((i) => {
          const vv = vidaDoNo(j, i);
          return vv === null || (desfiando(j, i) && vv < lido.falta + 0.2);
        })
      : [];
    const alvo = [...faltam].sort((a, b) => Math.abs(ESTACOES[a]!.x - j.x) - Math.abs(ESTACOES[b]!.x - j.x))[0];
    // barril: vê atrasado, pula se vem na direção (erra 10%)
    // barril: vê 0,5 s atrasado mas prevê o movimento; pula quando ele está quase chegando (com erro)
    let pular = false;
    for (const b of v.barris) {
      const bx = b.x + b.v * 0.5;
      const rel = b.v * Math.sign(j.x - bx);
      if (Math.abs(b.v) < 4 || rel <= 0) continue;
      const tti = (Math.abs(bx - j.x) - 3.2) / Math.abs(b.v);
      if (tti < 0.3 + (rnd() - 0.5) * 0.25 && j.t > pulouAte) {
        pular = true;
        pulouAte = j.t + 0.7;
      }
    }
    let e: Entrada;
    if (alvo === undefined)
      e = {
        andar: Math.sign(50 - j.x) * (Math.abs(50 - j.x) > 8 ? 1 : 0),
        amarrar: false,
        pular,
      };
    else {
      const dx = ESTACOES[alvo]!.x - j.x;
      const p = Math.abs(dx) < PERTO - 1.5;
      e = { andar: p ? 0 : Math.sign(dx), amarrar: p, pular: pular && !p };
    }
    j = passo(j, e, DT);
  }
  return j;
}
describe('A tempestade', () => {
  it('um jogador atento (reação de 0,5 s, com erros) aguenta quase sempre', () => {
    let v = 0;
    for (let s = 1; s <= 40; s++) if (humano(s).fim === 'aguentou') v++;
    expect(v).toBeGreaterThanOrEqual(32);
  });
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
  it('toda onda dá para segurar: cordas vizinhas, e o aviso cobre a corrida mais os nós', () => {
    for (let s = 1; s <= 200; s++)
      for (const o of sortearOndas(s).ondas) {
        const xs = o.alvos.map((i) => ESTACOES[i]!.x);
        const sorted = [...o.alvos].sort();
        expect(sorted[sorted.length - 1]! - sorted[0]!).toBe(o.alvos.length - 1);
        // do pior lugar do convés (a outra ponta), com 0,5 s para ler, correndo e amarrando todas
        const longe = Math.max(Math.max(...xs) - 2, 98 - Math.min(...xs));
        expect(0.5 + longe / VEL + o.alvos.length * AMARRAR_DURA).toBeLessThanOrEqual(o.aviso + 0.05);
      }
  });
  it('lendo o aviso mas sem pular os barris, o casco racha', () => {
    const sem: Bot = (j) => ({ ...atento(j), pular: false });
    const afundou = SEMENTES.filter((s) => jogar(s, sem).fim === 'afundou').length;
    expect(afundou).toBeGreaterThanOrEqual(SEMENTES.length - 1);
  });
  it('o barril avisa antes, do lado por onde vai entrar', () => {
    let j = novoJogo(9);
    let viu = false;
    while (j.proxBarril === 0) {
      if (barrilChegando(j)) viu = true;
      j = passo(j, { andar: 0, amarrar: false, pular: false }, DT);
    }
    expect(viu).toBe(true);
  });
  it('cada tentativa tem outras ondas', () => {
    expect(
      novoJogo(1)
        .ondas.map((o) => o.alvos.join())
        .join('|'),
    ).not.toBe(
      novoJogo(2)
        .ondas.map((o) => o.alvos.join())
        .join('|'),
    );
  });
  it('sem amarrar nada, o navio afunda', () => {
    let j = novoJogo(5);
    for (let k = 0; k < 30 * 90 && !j.fim; k++) j = passo(j, { andar: 0, amarrar: false, pular: false }, DT);
    expect(j.fim).toBe('afundou');
  });
  it('corda amarrada segura a onda e depois arrebenta', () => {
    let j: Jogo = novoJogo(6);
    const o = j.ondas[0]!;
    j = {
      ...j,
      t: o.t - 1,
      nos: [0, 1, 2, 3].map((i) => (o.alvos.includes(i) ? o.t - 1 : null)),
    };
    for (let k = 0; k < 30 * 1.2; k++) j = passo(j, { andar: 0, amarrar: false, pular: false }, DT);
    expect(j.casco).toBe(CASCO);
    for (const i of o.alvos) expect(j.nos[i]).toBe(null);
  });
  it('o nó se solta sozinho depois de um tempo', () => {
    let j: Jogo = { ...novoJogo(7), nos: [0, null, null, null] };
    for (let k = 0; k < 30 * (NO_DURA + 0.2); k++) j = passo(j, { andar: 0, amarrar: false, pular: false }, DT);
    expect(j.nos[0]).toBe(null);
  });
});
