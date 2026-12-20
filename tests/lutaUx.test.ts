import { ANIMO_MAX, dentroDoOval, FRENTE_DO_OVAL, novaLutaAcao, novoInimigo, ovalDaArena, passoAcao, SEM_ENTRADA, virarNaLinha, type Entrada, type EstadoAcao, type Inimigo } from '@/game/acao/motor';
import { areaLivreDaTela, avisoDaVez, palavrasDaVez, PRIORIDADE, setaNaBeirada, type AvisoLuta } from '@/game/acao/filaAvisos';

/** O que os jogadores de teste da rodada 3 acharam na luta e nas Ondas (20/12/2026). */
const DT = 1 / 60;
function rodar(s0: EstadoAcao, e: Partial<Entrada>, segundos: number): EstadoAcao {
  let s = s0;
  for (let k = 0; k < Math.round(segundos / DT); k++) s = passoAcao(s, { ...SEM_ENTRADA, ...e }, DT);
  return s;
}
const sozinho = (): EstadoAcao => ({ ...novaLutaAcao('cassius'), inimigos: [] as Inimigo[] });
const especiais = (s: EstadoAcao) => s.eventos.filter((ev) => ev.tipo === 'especial').length;

describe('o especial sai no primeiro toque', () => {
  it('com o Ânimo cheio e livre, sai no mesmo quadro', () => {
    let s = sozinho();
    s = { ...s, heroi: { ...s.heroi, animo: ANIMO_MAX } };
    s = rodar(s, { especial: true }, DT);
    expect(especiais(s)).toBe(1);
  });
  it('apertou ainda tonto do golpe que levou: o pedido fica guardado e sai assim que ele pode', () => {
    let s = sozinho();
    // acabou de apanhar (tonto por 0,3 s)
    s = { ...s, heroi: { ...s.heroi, animo: ANIMO_MAX, feridoAte: s.t + 0.3 } };
    s = rodar(s, { especial: true }, 0.05);
    expect(especiais(s)).toBe(0);
    // soltou o botão: mesmo sem apertar de novo, o especial sai quando o tonto passa
    s = rodar(s, {}, 0.35);
    expect(especiais(s)).toBe(1);
    expect(s.heroi.animo).toBeLessThan(ANIMO_MAX);
  });
  it('o pedido não fica para sempre: sem Ânimo cheio, nada sai depois', () => {
    let s = sozinho();
    s = { ...s, heroi: { ...s.heroi, animo: 40, feridoAte: s.t + 0.3 } };
    s = rodar(s, { especial: true }, 0.05);
    s = rodar(s, {}, 0.6);
    expect(especiais(s)).toBe(0);
  });
});

describe('virar para o inimigo na luta de lado', () => {
  const comInimigo = (dx: number, dir: 1 | -1): EstadoAcao => {
    const s = sozinho();
    const i: Inimigo = { ...novoInimigo('incinerador', s.heroi.x + dx, 'i'), estado: 'atordoado', estadoAte: 99 };
    return { ...s, heroi: { ...s.heroi, dir }, inimigos: [i] };
  };
  it('o Leão passou para trás (o bote): o golpe vira para ele', () => {
    const s = comInimigo(-1.5, 1);
    virarNaLinha(s);
    expect(s.heroi.dir).toBe(-1);
  });
  it('com alguém na frente, não vira', () => {
    const s = comInimigo(-1.5, 1);
    s.inimigos.push({ ...novoInimigo('rato', s.heroi.x + 2, 'r'), estado: 'anda', estadoAte: 99 });
    virarNaLinha(s);
    expect(s.heroi.dir).toBe(1);
  });
  it('apertando o golpe sem seta, o golpe sai virado para quem está atrás', () => {
    let s = comInimigo(-1.2, 1);
    s = rodar(s, { golpe: true }, 0.05);
    s = rodar(s, {}, 0.02);
    expect(s.heroi.golpe).not.toBeNull();
    expect(s.heroi.dir).toBe(-1);
  });
});

describe('o respiro depois da apresentação', () => {
  it('enquanto prepara, o inimigo não anda nem ataca; depois volta a lutar', () => {
    let s = novaLutaAcao('cassius', 'chefe', 'fornalha');
    const x0 = s.inimigos.map((i) => [i.x, i.estado]);
    const vida0 = s.heroi.vida;
    s = { ...s, preparoAte: s.t + 1.5 };
    s = rodar(s, {}, 1.4);
    expect(s.inimigos.map((i) => [i.x, i.estado])).toEqual(x0);
    expect(s.heroi.vida).toBe(vida0);
    s = rodar(s, {}, 4);
    expect(s.inimigos.some((i, k) => i.x !== x0[k]![0] || i.estado !== x0[k]![1])).toBe(true);
  });
});

describe('a beirada da arena das Ondas', () => {
  const L = 36;
  const P = 36;
  it('na frente da tela (onde a plateia tapa o chão) a beirada fica mais para dentro', () => {
    const o = ovalDaArena(L, P);
    // v para a frente (v < 0): x e z diminuem juntos
    const frente = (v: number) => ({ x: o.cx + v * Math.SQRT1_2, z: o.cz + v * Math.SQRT1_2 });
    const fora = frente(-(o.rv - 0.6 - 0.2));
    const q = dentroDoOval(L, P, fora.x, fora.z, 0.6);
    expect(q.fora).toBe(true);
    const v = ((q.x - o.cx) + (q.z - o.cz)) * Math.SQRT1_2;
    expect(v).toBeCloseTo(-(o.rv - 0.6 - FRENTE_DO_OVAL), 5);
    // no fundo continua como era
    const fundo = frente(o.rv - 0.6 - 0.2);
    expect(dentroDoOval(L, P, fundo.x, fundo.z, 0.6).fora).toBe(false);
  });
  it('o gladiador andando para a frente para na beirada nova', () => {
    let s = novaLutaAcao('cassius');
    s = { ...s, profundo: P, largura: L, inimigos: [], heroi: { ...s.heroi, x: L / 2, z: P / 2 } };
    // para a frente na tela = x e z diminuem
    s = rodar(s, { esq: true, baixo: true }, 8);
    const o = ovalDaArena(L, P);
    const v = ((s.heroi.x - o.cx) + ((s.heroi.z ?? 0) - o.cz)) * Math.SQRT1_2;
    expect(v).toBeGreaterThanOrEqual(-(o.rv - 0.6 - FRENTE_DO_OVAL) - 0.01);
  });
});

describe('a fila de avisos da luta', () => {
  const a = (chave: string, prioridade: AvisoLuta['prioridade'], desde: number, ate: number): AvisoLuta => ({ chave, texto: chave.toUpperCase(), prioridade, desde, ate });
  it('no meio fica um aviso só: o perigo ganha do estado, que ganha do elogio', () => {
    const lista = [a('golpe', PRIORIDADE.elogio, 1, 2), a('especial', PRIORIDADE.estado, 1, 3), a('saia do leque', PRIORIDADE.perigo, 1.2, 2.5)];
    expect(avisoDaVez(lista, 1.5, false)?.chave).toBe('saia do leque');
    // o perigo passou: o estado que ainda vale aparece (esperou a vez)
    expect(avisoDaVez(lista, 2.7, false)?.chave).toBe('especial');
    // o elogio que já passou da hora não volta
    expect(avisoDaVez([a('golpe', PRIORIDADE.elogio, 1, 2)], 2.1, false)).toBeNull();
  });
  it('empatou: o mais novo', () => {
    expect(avisoDaVez([a('onda', PRIORIDADE.estado, 1, 3), a('troca', PRIORIDADE.estado, 1.5, 3)], 2, false)?.chave).toBe('troca');
  });
  it('com a luta acabada (CAIU, VENCEU), nenhum aviso', () => {
    expect(avisoDaVez([a('saia', PRIORIDADE.perigo, 0, 9)], 1, true)).toBeNull();
  });
  it('as palavras que sobem: no máximo 2, sem repetir, e nenhuma com perigo no meio', () => {
    const evs = [
      { id: 1, t: 1, texto: 'PERFEITO!' },
      { id: 2, t: 1.1, texto: 'PERFEITO!' },
      { id: 3, t: 1.2, texto: 'ESQUIVOU!' },
      { id: 4, t: 1.3, texto: 'CONTRA!' },
    ];
    expect(palavrasDaVez(evs, 1.4, null)).toEqual([4, 3]);
    expect(palavrasDaVez(evs, 1.4, a('saia', PRIORIDADE.perigo, 1, 2))).toEqual([]);
    // a palavra igual ao aviso do meio não aparece de novo
    expect(palavrasDaVez(evs, 1.4, { ...a('x', PRIORIDADE.estado, 1, 2), texto: 'CONTRA!' })).toEqual([3, 2]);
  });
});

describe('a seta de quem não dá para ver (as Ondas)', () => {
  const livre = areaLivreDaTela(true, false, false);
  it('à vista, sem seta', () => {
    expect(setaNaBeirada(40, 45, livre)).toBeNull();
    // no vão entre as barras de cima também está à vista
    expect(setaNaBeirada(50, 18, livre)).toBeNull();
  });
  it('escondido atrás do retrato da esquerda: a seta fica na beirada da parte livre, fora do retrato', () => {
    const s = setaNaBeirada(5, 40, livre)!;
    expect(s).not.toBeNull();
    expect(s.x).toBeGreaterThanOrEqual(livre.x0 - 0.001);
    expect(s.y).toBeGreaterThanOrEqual(livre.y0);
    expect(s.y).toBeLessThanOrEqual(livre.y1);
  });
  it('lá embaixo, fora da tela: a seta não fica embaixo dos botões', () => {
    const s = setaNaBeirada(60, 140, livre)!;
    expect(s.y).toBeLessThanOrEqual(livre.y1 + 0.001);
    expect(s.x).toBeLessThanOrEqual(livre.x1);
  });
});
