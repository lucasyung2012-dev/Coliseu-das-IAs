import { GLADIADORES_ACAO, type Quem } from '@/game/acao/golpes';
import { inimigoDaHistoria, novaLutaHistoria, novaFornalha, novoArquivista, novoInimigo, novaLutaAcao, VIDA_DA_HISTORIA, passoAcao, SEGURAR_FORTE, SEM_ENTRADA, VIDA_INIMIGO, vezesVisto, type Entrada, type EstadoAcao, type Inimigo } from '@/game/acao/motor';
import { INIMIGOS } from '@/game/historia/inimigos';

/** A luta de ação, protótipo 2 (28/11/2026): os três gladiadores e os golpes por combinação. */
const DT = 1 / 60;
function rodar(s0: EstadoAcao, e: Partial<Entrada>, segundos: number): EstadoAcao {
  let s = s0;
  for (let k = 0; k < Math.round(segundos / DT); k++) s = passoAcao(s, { ...SEM_ENTRADA, ...e }, DT);
  return s;
}
const tocar = (s: EstadoAcao, extra: Partial<Entrada> = {}) => rodar(rodar(s, { golpe: true, ...extra }, 0.05), extra, 0.02);
/** Só o boneco na arena (o Incinerador não atrapalha). */
const sozinho = (quem: Quem = 'cassius') => {
  const s = novaLutaAcao(quem);
  return { ...s, inimigos: [] as Inimigo[] };
};
/** Um alvo parado na frente do herói. */
const alvo = (s: EstadoAcao, dx: number, vida = 200): EstadoAcao => {
  const i: Inimigo = { ...novoInimigo('incinerador', s.heroi.x + dx, 'alvo'), vida, vidaMax: vida, estado: 'atordoado', estadoAte: 999 };
  return { ...s, inimigos: [i] };
};

describe('a luta de ação: o básico', () => {
  it('anda, pula e cai de volta no chão', () => {
    let s = sozinho();
    const x0 = s.heroi.x;
    s = rodar(s, { dir: true }, 0.5);
    expect(s.heroi.x).toBeGreaterThan(x0 + 1.5);
    s = rodar(s, { pular: true }, 0.2);
    expect(s.heroi.y).toBeGreaterThan(1);
    s = rodar(s, {}, 1.2);
    expect(s.heroi.y).toBe(0);
  });
  it('a sequência: três golpes seguidos', () => {
    let s = sozinho();
    const vistos: string[] = [];
    for (let k = 0; k < 3; k++) {
      s = tocar(s);
      vistos.push(s.heroi.golpe?.momento ?? '');
      s = rodar(s, {}, 0.38);
    }
    expect(vistos).toEqual(['seq1', 'seq2', 'seq3']);
  });
  it('segurar e soltar faz o golpe forte', () => {
    let s = sozinho();
    s = rodar(s, { golpe: true }, SEGURAR_FORTE + 0.05);
    s = rodar(s, {}, 0.02);
    expect(s.heroi.golpe?.momento).toBe('forte');
  });
});

describe('os golpes por combinação', () => {
  it('correndo + golpe: a INVESTIDA avança', () => {
    let s = sozinho();
    s = rodar(s, { dir: true }, 0.6);
    s = tocar(s, { dir: true });
    expect(s.heroi.golpe?.momento).toBe('correndo');
    const x = s.heroi.x;
    s = rodar(s, { dir: true }, 0.25);
    expect(s.heroi.x - x).toBeGreaterThan(1);
  });
  it('no ar + golpe: a QUEDA DE ESCUDO bate em volta quando chega no chão', () => {
    let s = alvo(sozinho(), 1.6);
    s = rodar(s, { pular: true }, 0.25);
    s = tocar(s);
    expect(s.heroi.golpe?.momento).toBe('ar');
    s = rodar(s, {}, 0.6);
    expect(s.eventos.some((ev) => ev.tipo === 'impacto')).toBe(true);
    expect(s.inimigos[0]!.vida).toBeLessThan(200);
  });
  it('esquiva + golpe: o CORTE GIRATÓRIO pega dos dois lados', () => {
    let s = alvo(sozinho(), -1.2);
    s = rodar(s, { esquiva: true, esq: true }, 0.05);
    s = rodar(s, {}, 0.25);
    s = tocar(s);
    expect(s.heroi.golpe?.momento).toBe('giro');
    s = rodar(s, {}, 0.3);
    expect(s.inimigos[0]!.vida).toBeLessThan(200);
  });
  it('os três têm todos os golpes', () => {
    for (const q of ['cassius', 'octavius', 'helios'] as const) {
      const g = GLADIADORES_ACAO[q].golpes;
      for (const m of ['seq1', 'seq2', 'seq3', 'forte', 'devolver', 'correndo', 'ar', 'giro'] as const) expect(g[m].nome.length).toBeGreaterThan(2);
    }
  });
});

describe('cada um do seu jeito', () => {
  it('Octavius: a REDE prende o inimigo de longe', () => {
    let s = alvo(sozinho('octavius'), 4);
    s = { ...s, inimigos: s.inimigos.map((i) => ({ ...i, estado: 'anda' as const, estadoAte: 99 })) };
    s = rodar(s, { defesa: true }, 0.05);
    s = rodar(s, {}, 0.6);
    expect(s.inimigos[0]!.presoAte).toBeGreaterThan(s.t);
  });
  it('Octavius: o ARPÃO puxa o inimigo para perto', () => {
    let s = alvo(sozinho('octavius'), 5);
    s = rodar(s, { golpe: true }, SEGURAR_FORTE + 0.05);
    s = rodar(s, {}, 0.6);
    expect(Math.abs(s.inimigos[0]!.x - s.heroi.x)).toBeLessThan(2);
  });
  it('Octavius: pulo duplo', () => {
    let s = sozinho('octavius');
    s = rodar(s, { pular: true }, 0.15);
    s = rodar(s, {}, 0.1);
    const y = s.heroi.y;
    s = rodar(s, { pular: true }, 0.15);
    expect(s.heroi.y).toBeGreaterThan(y + 0.6);
  });
  it('Helios: o PASSO DE SOMBRA teleporta', () => {
    let s = sozinho('helios');
    const x = s.heroi.x;
    s = rodar(s, { esquiva: true }, 0.02);
    expect(s.heroi.x - x).toBeGreaterThan(2);
  });
  it('Helios: o RAIO DE LUZ acerta de longe', () => {
    let s = alvo(sozinho('helios'), 8);
    s = rodar(s, { golpe: true }, SEGURAR_FORTE + 0.05);
    s = rodar(s, {}, 1);
    expect(s.inimigos[0]!.vida).toBeLessThan(200);
  });
});

describe('defesa, troca e Resposta Única', () => {
  it('Cassius: bloqueio perfeito deixa o inimigo tonto (não guarda mais nada)', () => {
    let s = novaLutaAcao();
    s = { ...s, comeco: false, heroi: { ...s.heroi, x: 13.6, dir: 1 }, inimigos: s.inimigos.map((i) => (i.tipo === 'incinerador' ? { ...i, x: 15, estado: 'aviso' as const, ataque: 'soco' as const, estadoAte: 0.1 } : i)) };
    let viuTonto = false;
    for (let k = 0; k < 18; k++) {
      s = passoAcao(s, { ...SEM_ENTRADA, defesa: true }, DT);
      if (s.eventos.some((ev) => ev.tipo === 'tonto')) viuTonto = true;
    }
    expect(viuTonto).toBe(true);
    expect(s.heroi.vida).toBe(120);
    expect(s.inimigos.find((i) => i.tipo === 'incinerador')!.estado).toBe('atordoado');
    expect('cargas' in s.heroi).toBe(false);
  });
  it('trocar de gladiador (1, 2, 3) tem recarga', () => {
    let s = sozinho();
    s = rodar(s, { troca: 'helios' }, 0.05);
    expect(s.heroi.quem).toBe('helios');
    s = rodar(s, { troca: 'octavius' }, 0.05);
    expect(s.heroi.quem).toBe('helios');
  });
  it('três golpes iguais: a máquina lê e responde com o ATAQUE FORTE; com o tempo ela esquece', () => {
    let s = alvo(sozinho(), 1.4, 999);
    s = { ...s, comeco: false };
    for (let k = 0; k < 3; k++) s = rodar(tocar(s), {}, 1);
    expect(s.memoria.resposta?.tipo).toBe('forte');
    // sem repetir, ela esquece sozinha (pelo tempo, não trocando de golpe)
    let t = alvo(sozinho(), 1.4, 999);
    t = { ...t, comeco: false };
    for (let k = 0; k < 2; k++) t = rodar(tocar(t), {}, 1);
    expect(vezesVisto(t, 'golpe')).toBe(2);
    t = rodar(t, {}, 7);
    expect(vezesVisto(t, 'golpe')).toBe(0);
    // e o terceiro depois de esquecer não é lido
    t = rodar(tocar(t), {}, 0.5);
    expect(t.memoria.resposta).toBeUndefined();
  });
  it('o Incinerador cai e a luta termina em vitória', () => {
    let s = novaLutaAcao();
    s = { ...s, onda: 2, inimigos: s.inimigos.map((i) => (i.tipo === 'incinerador' ? { ...i, vida: 1, x: 4.2 } : i)) };
    s = rodar(tocar(s), {}, 0.3);
    expect(s.fim).toBe('vitoria');
  });
});

describe('os inimigos novos e as ondas', () => {
  it('o Pretoriano defende de frente o golpe comum, mas a pancada forte quebra a guarda', () => {
    let s = sozinho();
    const p = { ...novoInimigo('pretoriano', s.heroi.x + 1.2, 'p', 99), estado: 'anda' as const, estadoAte: 99, dir: -1 as const };
    s = { ...s, inimigos: [p] };
    const comum = rodar(tocar(s), {}, 0.3);
    expect(comum.inimigos[0]!.vida).toBe(VIDA_INIMIGO.pretoriano);
    expect(comum.eventos.some((ev) => ev.tipo === 'defendeu')).toBe(true);
    const forte = rodar(rodar(s, { golpe: true }, SEGURAR_FORTE + 0.05), {}, 0.5);
    expect(forte.inimigos[0]!.vida).toBeLessThan(VIDA_INIMIGO.pretoriano);
  });
  it('o rato pula em quem está perto', () => {
    let s = sozinho();
    s = { ...s, inimigos: [{ ...novoInimigo('rato', s.heroi.x + 2.5, 'r', 0) }] };
    s = rodar(s, {}, 0.6);
    expect(s.inimigos[0]!.estado === 'ataca' || s.heroi.vida < 120).toBe(true);
  });
  it('quando a onda acaba, vem a próxima', () => {
    let s = novaLutaAcao();
    s = { ...s, inimigos: s.inimigos.map((i) => (i.tipo === 'incinerador' ? { ...i, vida: 1, x: 4.2 } : i)) };
    s = rodar(tocar(s), {}, 2.6);
    expect(s.onda).toBe(1);
    expect(s.inimigos.filter((i) => i.tipo === 'rato')).toHaveLength(3);
    expect(s.fim).toBeNull();
  });
});

describe('o chefão: o Leão Mecânico', () => {
  const chefe = () => novaLutaAcao('cassius', 'chefe');
  it('começa com o Leão na arena, sem ondas', () => {
    const s = chefe();
    expect(s.inimigos.map((i) => i.tipo)).toEqual(['leao']);
  });
  it('muda de fase com 66% e 33% da vida', () => {
    let s = chefe();
    s = { ...s, inimigos: s.inimigos.map((i) => ({ ...i, x: s.heroi.x + 1.2, vida: Math.round(i.vidaMax * 0.67), estado: 'atordoado' as const, estadoAte: 99 })) };
    s = rodar(tocar(s), {}, 0.3);
    expect(s.inimigos[0]!.fase).toBe(1);
    expect(s.eventos.some((ev) => ev.tipo === 'fase')).toBe(true);
  });
  it('a garra quebra depois de apanhar bastante de frente', () => {
    let s = chefe();
    s = { ...s, inimigos: s.inimigos.map((i) => ({ ...i, x: s.heroi.x + 1.2, dir: -1 as const, garraDano: 55, estado: 'atordoado' as const, estadoAte: 99 })) };
    s = rodar(tocar(s), {}, 0.3);
    expect(s.inimigos[0]!.garraQuebrada).toBe(true);
  });
  it('cansado, o dano entra mais forte', () => {
    let s = chefe();
    const base = { ...s, inimigos: s.inimigos.map((i) => ({ ...i, x: s.heroi.x + 1.2, garraQuebrada: true })) };
    const cansado = rodar(tocar({ ...base, inimigos: base.inimigos.map((i) => ({ ...i, estado: 'atordoado' as const, estadoAte: 99 })) }), {}, 0.3);
    const andando = rodar(tocar({ ...base, inimigos: base.inimigos.map((i) => ({ ...i, estado: 'anda' as const, estadoAte: 99 })) }), {}, 0.3);
    expect(VIDA_INIMIGO.leao - cansado.inimigos[0]!.vida).toBeGreaterThan(VIDA_INIMIGO.leao - andando.inimigos[0]!.vida);
  });
  it('o bote cai onde o gladiador estava e bate no chão', () => {
    let s = chefe();
    s = { ...s, inimigos: s.inimigos.map((i) => ({ ...i, x: 9, estadoAte: 0, vez: 1 })) }; // vez 1 = bote (de longe, a garra não vale)
    s = rodar(s, {}, 2.2);
    expect(s.eventos.some((ev) => ev.tipo === 'impacto') || s.inimigos[0]!.estado === 'atordoado' || s.heroi.vida < 120).toBe(true);
  });
  it('quando o Leão cai, a luta acaba em vitória', () => {
    let s = chefe();
    s = { ...s, inimigos: s.inimigos.map((i) => ({ ...i, x: s.heroi.x + 1.2, vida: 1, estado: 'atordoado' as const, estadoAte: 99 })) };
    s = rodar(tocar(s), {}, 0.3);
    expect(s.fim).toBe('vitoria');
  });
});

describe('as lutas da história na luta de ação', () => {
  it('qualquer inimigo da história vira inimigo de ação, com os golpes dele', () => {
    const def = INIMIGOS.incinerador!;
    const i = inimigoDaHistoria(def, 10, 'x');
    expect(i.tipo).toBe('generico');
    expect(i.vida).toBe(Math.round(def.vida * VIDA_DA_HISTORIA));
    expect(i.gen?.fases[0]?.length).toBe(def.fases[0]!.ataques.length);
  });
  it('todos os inimigos da história têm pelo menos um golpe na luta de ação', () => {
    for (const def of Object.values(INIMIGOS)) {
      const i = inimigoDaHistoria(def, 10, 'x');
      if (i.tipo !== 'generico') continue; // Leao e Fornalha tem a versao feita a mao
      expect(i.gen!.fases.every((f) => f.length > 0), def.id).toBe(true);
    }
  });
  it('sozinho (Atos 1 e 2), não dá para trocar de gladiador', () => {
    let s = novaLutaHistoria({ quem: 'octavius', equipe: ['octavius'], inimigos: [INIMIGOS.incinerador!] });
    s = rodar(s, { troca: 'helios' }, 0.05);
    expect(s.heroi.quem).toBe('octavius');
  });
  it('no time, dá para trocar', () => {
    let s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius', 'octavius', 'helios'], inimigos: [INIMIGOS.incinerador!] });
    s = rodar(s, { troca: 'helios' }, 0.05);
    expect(s.heroi.quem).toBe('helios');
  });
  it('o inimigo da história anda até o gladiador e ataca', () => {
    let s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS.incinerador!] });
    s = rodar(s, {}, 8);
    expect(s.heroi.vida).toBeLessThan(s.heroi.vidaMax);
  });
  it('no treino não dá para perder', () => {
    let s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS.incinerador!], treino: true });
    s = { ...s, heroi: { ...s.heroi, vida: 3 } };
    s = rodar(s, {}, 12);
    expect(s.fim).not.toBe('derrota');
    expect(s.heroi.vida).toBeGreaterThanOrEqual(1);
  });
  it('vencer a luta da história termina a luta (sem ondas)', () => {
    let s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS.incinerador!] });
    s = { ...s, inimigos: s.inimigos.map((i) => ({ ...i, vida: 1, x: 4.2, estado: 'atordoado' as const, estadoAte: 99 })) };
    s = rodar(tocar(s), {}, 2.5);
    expect(s.fim).toBe('vitoria');
  });
});

describe('os chefões da história na luta de ação', () => {
  it('o duelo começa com o chefão enfraquecido e na fase certa', () => {
    const def = INIMIGOS['censor-tita']!;
    const s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [def], vidaInicial: 0.5 });
    const i = s.inimigos[0]!;
    expect(i.vida).toBe(Math.round(i.vidaMax * 0.5));
    if (def.trocaDeFase?.length) expect(i.fase).toBeGreaterThan(0);
  });
  it('o Leão Mecânico da história é o Leão feito à mão', () => {
    const s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS['leao-mecanico']!] });
    expect(s.inimigos[0]!.tipo).toBe('leao');
  });
  it('o chefão não fica tonto com golpe comum, mas cansa sozinho de vez em quando', () => {
    const def = Object.values(INIMIGOS).find((d) => d.chefao && !['leao-mecanico', 'fornalha', 'arquivista'].includes(d.id))!;
    let s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [def] });
    s = { ...s, inimigos: s.inimigos.map((i) => ({ ...i, x: s.heroi.x + 1.2, estado: 'anda' as const, estadoAte: 99 })) };
    const depois = rodar(tocar(s), {}, 0.3);
    expect(depois.inimigos[0]!.estado).not.toBe('atordoado');
    let longo = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [def], treino: true });
    let cansou = false;
    for (let k = 0; k < 40 && !cansou; k++) {
      longo = rodar(longo, {}, 0.5);
      cansou = longo.eventos.some((ev) => ev.tipo === 'cansado');
    }
    expect(cansou).toBe(true);
  });
});

describe('as coisas do cenário (machucam de forma justa)', () => {
  it('cada arena tem duas coisas para usar', () => {
    const s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS.incinerador!], lugar: 'porto-docas' });
    expect(s.tema).toBe('porto');
    expect(s.aderecos.map((a) => a.def.nome)).toEqual(['BARRIL', 'GANCHO DO GUINDASTE']);
  });
  it('bater no barril: ele sai rolando e explode quando encosta no inimigo, pegando quem estiver perto, inclusive você', () => {
    let s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS.incinerador!], lugar: 'porto-docas' });
    s = { ...s, heroi: { ...s.heroi, x: 4.5 }, inimigos: s.inimigos.map((i) => ({ ...i, x: 6, estado: 'atordoado' as const, estadoAte: 99 })) };
    const vidaInimigo = s.inimigos[0]!.vida;
    s = tocar(s);
    s = rodar(s, {}, 0.15);
    expect(s.eventos.some((ev) => ev.tipo === 'rolou')).toBe(true);
    s = rodar(s, {}, 1.4);
    expect(s.eventos.some((ev) => ev.tipo === 'explosao')).toBe(true);
    expect(s.inimigos[0]!.vida).toBeLessThan(vidaInimigo - 15);
    expect(s.heroi.vida).toBeLessThan(s.heroi.vidaMax);
  });
  it('quem sai de perto antes da explosão não se machuca', () => {
    let s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS.incinerador!], lugar: 'porto-docas' });
    s = { ...s, heroi: { ...s.heroi, x: 4.5 }, inimigos: s.inimigos.map((i) => ({ ...i, x: 15, estado: 'atordoado' as const, estadoAte: 99 })) };
    s = tocar(s);
    s = rodar(s, { esq: true }, 1.2);
    expect(s.heroi.vida).toBe(s.heroi.vidaMax);
  });
  it('a fonte só cura', () => {
    let s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS.incinerador!], lugar: 'rua-noite' });
    s = { ...s, heroi: { ...s.heroi, x: 4.5, vida: 50 }, inimigos: s.inimigos.map((i) => ({ ...i, x: 15, estado: 'atordoado' as const, estadoAte: 99 })) };
    s = rodar(tocar(s), {}, 0.3);
    expect(s.heroi.vida).toBeGreaterThan(50);
  });
});

describe('o chefão feito à mão: a Fornalha', () => {
  const comForno = (f: Partial<Inimigo>, x = 10): EstadoAcao => {
    const s = novaLutaAcao('cassius', 'chefe', 'fornalha');
    return { ...s, heroi: { ...s.heroi, x: 4 }, inimigos: [{ ...novaFornalha(x, 'f', 0), ...f }] };
  };
  it('o chefão do protótipo e o da história viram a Fornalha, com os barris de água', () => {
    const p = novaLutaAcao('cassius', 'chefe', 'fornalha');
    expect(p.inimigos[0]!.tipo).toBe('fornalha');
    expect(p.aderecos.every((a) => a.def.efeito === 'agua')).toBe(true);
    const h = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS.fornalha!] });
    expect(h.inimigos[0]!.tipo).toBe('fornalha');
    expect(h.aderecos.map((a) => a.def.efeito)).toEqual(['agua', 'agua']);
  });
  it('o bafo marca o chão e depois sobe o pilar de fogo onde você estava', () => {
    let s = comForno({ estado: 'anda', estadoAte: 0, vez: 0 }, 8);
    s = rodar(s, {}, 1.4);
    expect(s.eventos.some((ev) => ev.tipo === 'pilar')).toBe(true);
    expect(s.heroi.vida).toBeLessThan(s.heroi.vidaMax);
  });
  it('quando o calor enche, ela superaquece, explode em volta e depois cansa', () => {
    let perto = comForno({ calor: 99.9, estado: 'anda', estadoAte: 99 }, 6);
    perto = rodar(perto, {}, 0.1);
    expect(perto.inimigos[0]!.superAte).toBeDefined();
    perto = rodar(perto, {}, 1.8);
    expect(perto.heroi.vida).toBeLessThan(perto.heroi.vidaMax);
    expect(perto.inimigos[0]!.estado).toBe('atordoado');
    expect(perto.inimigos[0]!.calor).toBe(0);
    let longe = comForno({ calor: 99.9, estado: 'anda', estadoAte: 99 }, 14);
    longe = rodar(longe, {}, 1.9);
    expect(longe.heroi.vida).toBe(longe.heroi.vidaMax);
  });
  it('bater no barril de água perto dela esfria e deixa ela cansada', () => {
    let s = comForno({ calor: 80, estado: 'anda', estadoAte: 99 }, 6);
    s = { ...s, heroi: { ...s.heroi, x: 2.6, dir: 1 } };
    s = rodar(tocar(s), {}, 0.2);
    expect(s.eventos.some((ev) => ev.tipo === 'esfriou')).toBe(true);
    expect(s.inimigos[0]!.calor).toBe(0);
    expect(s.inimigos[0]!.estado).toBe('atordoado');
  });
  it('muda de fase quando perde vida', () => {
    let s = comForno({ vida: 252, estado: 'atordoado', estadoAte: 99 }, 5);
    s = rodar(tocar(s), {}, 0.2);
    expect(s.inimigos[0]!.fase ?? 0).toBeGreaterThanOrEqual(1);
  });
});

describe('o chefão feito à mão: o Arquivista', () => {
  const comArq = (f: Partial<Inimigo>, x = 10): EstadoAcao => {
    const s = novaLutaAcao('cassius', 'chefe', 'arquivista');
    return { ...s, heroi: { ...s.heroi, x: 8 }, inimigos: [{ ...novoArquivista(x, 'arq', 0), ...f }] };
  };
  it('o chefão do protótipo e o da história viram o Arquivista, com uma luz no cenário', () => {
    const p = novaLutaAcao('cassius', 'chefe', 'arquivista');
    expect(p.inimigos[0]!.tipo).toBe('arquivista');
    expect(p.aderecos.some((a) => a.def.efeito === 'clarao')).toBe(true);
    const h = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS.arquivista!], lugar: 'forum' });
    expect(h.inimigos[0]!.tipo).toBe('arquivista');
    expect(h.aderecos.some((a) => a.def.efeito === 'clarao')).toBe(true);
  });
  it('ele se copia: aparecem cópias (sem vida de verdade) e o verdadeiro continua um só', () => {
    let s = comArq({ estado: 'anda', estadoAte: 0, vez: 2 });
    s = rodar(s, {}, 1);
    const copias = s.inimigos.filter((i) => i.copia);
    expect(copias.length).toBe(1);
    expect(s.inimigos.filter((i) => i.tipo === 'arquivista' && !i.copia).length).toBe(1);
  });
  it('bater numa cópia: ela estoura e era falsa', () => {
    let s = comArq({ estado: 'atordoado', estadoAte: 99 }, 16);
    s = { ...s, inimigos: [...s.inimigos, { ...novoInimigo('arquivista', 9, 'copia-x', 99), vida: 1, vidaMax: 1, copia: true, alvoX: 99, estado: 'atordoado' as const, estadoAte: 99 }] };
    s = rodar(tocar(s), {}, 0.2);
    expect(s.eventos.some((ev) => ev.tipo === 'falsa')).toBe(true);
    expect(s.inimigos.find((i) => i.id === 'copia-x')!.estado).toBe('morto');
    expect(s.inimigos.find((i) => i.id === 'arq')!.vida).toBe(VIDA_INIMIGO.arquivista);
  });
  it('bater no verdadeiro: as cópias somem e ele cansa', () => {
    let s = comArq({ estado: 'anda', estadoAte: 99 }, 9);
    s = { ...s, inimigos: [...s.inimigos, { ...novoInimigo('arquivista', 14, 'copia-y', 99), vida: 1, vidaMax: 1, copia: true, alvoX: 99 }] };
    s = rodar(tocar(s), {}, 0.2);
    expect(s.eventos.some((ev) => ev.tipo === 'achou')).toBe(true);
    expect(s.inimigos.find((i) => i.id === 'copia-y')!.estado).toBe('morto');
    expect(s.inimigos.find((i) => i.id === 'arq')!.estado).toBe('atordoado');
  });
  it('as páginas baixas acertam quem fica no chão; pulando, passa por cima', () => {
    const base = comArq({ estado: 'anda', estadoAte: 0, vez: 0 }, 13);
    const parado = rodar(base, {}, 2.4);
    expect(parado.heroi.vida).toBeLessThan(parado.heroi.vidaMax);
  });
  it('ele cai e as cópias vão junto: a luta acaba', () => {
    let s = comArq({ estado: 'atordoado', estadoAte: 99, vida: 1 }, 9);
    s = { ...s, inimigos: [...s.inimigos, { ...novoInimigo('arquivista', 15, 'copia-z', 99), vida: 1, vidaMax: 1, copia: true, alvoX: 99 }] };
    s = rodar(tocar(s), {}, 0.5);
    expect(s.fim).toBe('vitoria');
  });
});

describe('a entrada de cinema', () => {
  it('chefão: nome, título e cor do chefão; comum: os nomes juntos', async () => {
    const { apresentacaoDe } = await import('@/game/acao/entrada');
    const c = apresentacaoDe(novaLutaAcao('cassius', 'chefe', 'fornalha').inimigos)!;
    expect(c.chefao).toBe(true);
    expect(c.nome).toBe('A FORNALHA');
    expect(c.titulo).toBeTruthy();
    const r = apresentacaoDe(['rato', 'rato', 'rato'].map((tipo, k) => novoInimigo(tipo as 'rato', 10 + k, `r${k}`)))!;
    expect(r.chefao).toBe(false);
    expect(r.nome).toContain('x3');
    expect(apresentacaoDe([novoInimigo('boneco', 5, 'b')])).toBeNull();
  });
  it('as cópias do Arquivista não mudam quem já foi apresentado', async () => {
    const { apresentacaoDe } = await import('@/game/acao/entrada');
    const s = novaLutaAcao('cassius', 'chefe', 'arquivista');
    const antes = apresentacaoDe(s.inimigos)!.chave;
    const depois = apresentacaoDe([...s.inimigos, { ...novoInimigo('arquivista', 3, 'copia-1'), copia: true }])!.chave;
    expect(depois).toBe(antes);
  });
});
