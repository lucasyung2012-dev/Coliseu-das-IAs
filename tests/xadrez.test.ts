import { describe, expect, it } from 'vitest';
import {
  analisar,
  casa,
  deFen,
  ehPromocao,
  jogar,
  lanceDoComputador,
  lanceValido,
  lancesDe,
  lancesLegais,
  novaPartida,
  paraFen,
  perft,
  reiEmXeque,
  tabuleiroInicial,
  type Lance,
  type Partida,
} from '@/game/roma/xadrez';

/** Uma casa escrita como no xadrez ("e4") nas coordenadas do jogo ([x, y], y = 0 é a fileira 8). */
const c = (s: string): [number, number] => [s.charCodeAt(0) - 97, 8 - Number(s[1])];
const L = (de: string, para: string, promo?: Lance['promo']): Lance => ({ de: c(de), para: c(para), ...(promo ? { promo } : {}) });
/** Joga vários lances escritos "e2e4 e7e5 ..." (e "e7e8n" para promover a cavalo). */
function lances(pt: Partida, txt: string): Partida {
  const promos = { q: 'rainha', r: 'torre', b: 'bispo', n: 'cavalo' } as const;
  for (const s of txt.split(' ')) {
    const l = L(s.slice(0, 2), s.slice(2, 4), s[4] ? promos[s[4] as keyof typeof promos] : undefined);
    expect(lanceValido(pt, l), s).toBe(true);
    pt = jogar(pt, l);
  }
  return pt;
}
const destinos = (pt: Partida, s: string) => [...new Set(lancesDe(pt, ...c(s)).map((l) => String.fromCharCode(97 + l.para[0]) + (8 - l.para[1])))].sort();

describe('o xadrez da mesa: as regras de verdade (20/12/2026)', () => {
  it('começa com 32 peças, o branco joga primeiro e tem 20 lances', () => {
    const t = tabuleiroInicial();
    expect(t.filter(Boolean)).toHaveLength(32);
    expect(casa(t, ...c('e1'))).toEqual({ tipo: 'rei', cor: 'branco' });
    expect(casa(t, ...c('d8'))).toEqual({ tipo: 'rainha', cor: 'preto' });
    const pt = novaPartida();
    expect(pt.vez).toBe('branco');
    expect(lancesLegais(pt)).toHaveLength(20);
    expect(paraFen(pt)).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  });

  it('perft: 20, 400 e 8902 lances da posição inicial (profundidade 1, 2 e 3)', () => {
    const pt = novaPartida();
    expect(perft(pt, 1)).toBe(20);
    expect(perft(pt, 2)).toBe(400);
    expect(perft(pt, 3)).toBe(8902);
  });

  it('perft da "Kiwipete" (roque, en passant e promoção): 48 e 2039', () => {
    const pt = deFen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1');
    expect(perft(pt, 1)).toBe(48);
    expect(perft(pt, 2)).toBe(2039);
  });

  it('perft de mais posições difíceis (en passant que deixa o rei em xeque, promoções)', () => {
    expect(perft(deFen('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1'), 3)).toBe(2812);
    expect(perft(deFen('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1'), 2)).toBe(264);
    expect(perft(deFen('rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8'), 2)).toBe(1486);
  });

  it('o mate do pastor: XEQUE-MATE, o branco ganha e nada mais vale', () => {
    const fim = lances(novaPartida(), 'e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7');
    expect(fim.xeque).toBe(true);
    expect(fim.fim).toBe('mate');
    expect(fim.vencedor).toBe('branco');
    expect(lancesLegais(fim)).toHaveLength(0);
    expect(lanceDoComputador(fim, 'mestre')).toBeNull();
    expect(reiEmXeque(fim)).toEqual(c('e8'));
  });

  it('o rei nunca é comido: em xeque, só valem os lances que salvam o rei', () => {
    // a dama branca dá xeque no rei preto; o preto não pode jogar um lance qualquer
    const pt = deFen('4k3/8/8/8/8/8/3PPP2/4K2Q w - - 0 1');
    const x = jogar(pt, L('h1', 'h5'));
    expect(x.xeque).toBe(true);
    expect(x.fim).toBeNull();
    for (const l of lancesLegais(x)) {
      const depois = jogar(x, l);
      expect(depois.t.some((p) => p?.tipo === 'rei' && p.cor === 'preto')).toBe(true);
    }
    // a peça cravada não pode sair da frente do rei
    const cravada = deFen('4k3/4r3/8/8/8/8/4B3/4K3 w - - 0 1');
    expect(destinos(cravada, 'e2')).toEqual([]);
    // e o rei não pode ir para uma casa atacada
    const rei = deFen('4k3/8/8/8/8/8/8/r3K3 w - - 0 1');
    expect(destinos(rei, 'e1')).toEqual(['d2', 'e2', 'f2']);
  });

  it('roque curto e longo: o rei anda duas casas e a torre pula para o outro lado', () => {
    const pt = deFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    expect(destinos(pt, 'e1')).toEqual(['c1', 'd1', 'd2', 'e2', 'f1', 'f2', 'g1']);
    const curto = jogar(pt, L('e1', 'g1'));
    expect(casa(curto.t, ...c('g1'))?.tipo).toBe('rei');
    expect(casa(curto.t, ...c('f1'))?.tipo).toBe('torre');
    expect(casa(curto.t, ...c('h1'))).toBeNull();
    expect(curto.roque).toBe('kq');
    const longo = jogar(curto, L('e8', 'c8'));
    expect(casa(longo.t, ...c('c8'))?.tipo).toBe('rei');
    expect(casa(longo.t, ...c('d8'))?.tipo).toBe('torre');
    expect(longo.roque).toBe('-');
  });

  it('roque bloqueado: casa atacada no caminho, em xeque, peça no meio ou rei/torre que já mexeu', () => {
    // o bispo preto ataca f1: não pode o curto (o longo pode)
    expect(destinos(deFen('4k3/8/8/8/8/8/6b1/R3K2R w KQ - 0 1'), 'e1')).not.toContain('g1');
    expect(destinos(deFen('4k3/8/8/8/8/8/6b1/R3K2R w KQ - 0 1'), 'e1')).toContain('c1');
    // a torre preta ataca d1: não pode o longo
    expect(destinos(deFen('3rk3/8/8/8/8/8/8/R3K2R w KQ - 0 1'), 'e1')).not.toContain('c1');
    // b1 atacada não impede o longo (o rei não passa por b1)
    expect(destinos(deFen('1r2k3/8/8/8/8/8/8/R3K2R w KQ - 0 1'), 'e1')).toContain('c1');
    // em xeque não roca
    const xeque = destinos(deFen('4r1k1/8/8/8/8/8/8/R3K2R w KQ - 0 1'), 'e1');
    expect(xeque).not.toContain('g1');
    expect(xeque).not.toContain('c1');
    // peça no meio
    expect(destinos(deFen('4k3/8/8/8/8/8/8/RN2K1NR w KQ - 0 1'), 'e1')).toEqual(['d1', 'd2', 'e2', 'f1', 'f2']);
    // o rei mexeu e voltou: acabou o roque
    const voltou = lances(deFen('4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1'), 'e1e2 e8e7 e2e1 e7e8');
    expect(voltou.roque).toBe('-');
    expect(destinos(voltou, 'e1')).not.toContain('g1');
    // a torre mexeu: só aquele lado
    const torre = lances(deFen('4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1'), 'h1h2 e8e7 h2h1 e7e8');
    expect(torre.roque).toBe('Q');
    // a torre foi comida: também perde
    const comida = jogar(deFen('4k3/8/8/8/8/8/6b1/R3K2R b KQ - 0 1'), L('g2', 'h1'));
    expect(comida.roque).toBe('Q');
  });

  it('en passant: o peão come o que pulou duas casas do lado dele, só no lance seguinte', () => {
    const pt = lances(novaPartida(), 'e2e4 a7a6 e4e5 d7d5');
    expect(pt.ep).toEqual(c('d6'));
    expect(destinos(pt, 'e5')).toEqual(['d6', 'e6']);
    const comeu = jogar(pt, L('e5', 'd6'));
    expect(casa(comeu.t, ...c('d5'))).toBeNull();
    expect(casa(comeu.t, ...c('d6'))).toEqual({ tipo: 'peao', cor: 'branco' });
    expect(comeu.comidas).toEqual([{ tipo: 'peao', cor: 'preto' }]);
    // se não comer na hora, perde a chance
    const depois = lances(pt, 'h2h3 h7h6');
    expect(destinos(depois, 'e5')).toEqual(['e6']);
  });

  it('promoção: o peão vira a peça que você escolher (dama, torre, bispo ou cavalo)', () => {
    const pt = deFen('8/4P3/8/8/8/k7/8/4K3 w - - 0 1');
    expect(ehPromocao(pt, L('e7', 'e8'))).toBe(true);
    expect(ehPromocao(pt, L('e1', 'e2'))).toBe(false);
    expect(lancesDe(pt, ...c('e7'))).toHaveLength(4);
    expect(casa(jogar(pt, L('e7', 'e8', 'cavalo')).t, ...c('e8'))).toEqual({ tipo: 'cavalo', cor: 'branco' });
    expect(casa(jogar(pt, L('e7', 'e8', 'torre')).t, ...c('e8'))).toEqual({ tipo: 'torre', cor: 'branco' });
    expect(casa(jogar(pt, L('e7', 'e8')).t, ...c('e8'))).toEqual({ tipo: 'rainha', cor: 'branco' });
  });

  it('afogamento: sem lance e sem xeque é empate', () => {
    const pt = deFen('7k/8/6QK/8/8/8/8/8 w - - 0 1');
    const afogou = jogar(pt, L('g6', 'f7'));
    expect(afogou.xeque).toBe(false);
    expect(afogou.fim).toBe('afogamento');
    expect(afogou.vencedor).toBeNull();
  });

  it('empates: material insuficiente, 50 lances e repetição tripla', () => {
    // rei e bispo contra rei: depois de comer a última peça, empate
    expect(jogar(deFen('4k3/8/8/8/8/8/3r4/3BK3 w - - 0 1'), L('e1', 'd2')).fim).toBe('material');
    expect(deFen('4k3/8/8/8/8/8/8/2N1K3 w - - 0 1').fim).toBe('material');
    expect(deFen('4k3/8/8/8/8/8/8/R3K3 w - - 0 1').fim).toBeNull();
    // 50 lances (100 meios-lances) sem comer nem mexer peão
    expect(jogar(deFen('4k3/8/8/8/8/8/8/R3K3 w - - 99 80'), L('a1', 'a2')).fim).toBe('cinquenta');
    // a mesma posição três vezes
    const rep = lances(deFen('4k3/8/8/8/8/8/8/R3K3 w - - 0 1'), 'a1a2 e8d8 a2a1 d8e8 a1a2 e8d8 a2a1');
    expect(rep.fim).toBeNull();
    expect(jogar(rep, L('d8', 'e8')).fim).toBe('repeticao');
  });

  it('o computador acha o mate em 1 e não entrega a dama de graça', () => {
    // mate do corredor: Ra8#
    const corredor = deFen('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1');
    expect(lanceDoComputador(corredor, 'gladiador', { sorte: () => 0 })).toEqual(L('a1', 'a8'));
    expect(lanceDoComputador(corredor, 'mestre', { sorte: () => 0, tempoMs: 500 })).toEqual(L('a1', 'a8'));
    // a dama preta está atacada pelo peão: o GLADIADOR tira ela dali
    const dama = deFen('rnb1kbnr/pppp1ppp/8/4p3/3q4/2P5/PP1PPPPP/RNBQKBNR b KQkq - 0 1');
    const l = lanceDoComputador(dama, 'gladiador', { sorte: () => 0 })!;
    expect(l.de).toEqual(c('d4'));
    // mate em 2 com rei e torre: Rb6 e depois Th8#
    const mate2 = deFen('k7/8/2K5/8/8/8/8/7R w - - 0 1');
    const a = analisar(mate2, 6, 2000)!;
    expect(a.nota).toBeGreaterThan(90000);
  });

  it('os três níveis jogam sempre lances que valem, até a partida acabar', () => {
    let s = 7;
    const sorte = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    let pt = novaPartida();
    for (let k = 0; k < 300 && !pt.fim; k++) {
      const l = lanceDoComputador(pt, pt.vez === 'branco' ? 'gladiador' : 'aprendiz', { sorte, profundidade: 2 })!;
      expect(lanceValido(pt, l)).toBe(true);
      pt = jogar(pt, l);
    }
    expect(pt.fim).not.toBeNull();
    // o rei nunca some do tabuleiro
    expect(pt.t.filter((p) => p?.tipo === 'rei')).toHaveLength(2);
  }, 30000);

  it('o MESTRE pensa no máximo ~1 s', () => {
    const pt = deFen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1');
    const t0 = Date.now();
    expect(lanceDoComputador(pt, 'mestre', { tempoMs: 600 })).not.toBeNull();
    expect(Date.now() - t0).toBeLessThan(1500);
  });
});
