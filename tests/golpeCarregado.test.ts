import { describe, expect, it } from 'vitest';
import type { Quem } from '@/game/acao/golpes';
import { CARGA_CHEIA, CARREGADO, golpearHeroi, inimigoDaHistoria, MEMORIA, novaLutaAcao, novaLutaHistoria, novoInimigo, passoAcao, SEM_ENTRADA, type Entrada, type EstadoAcao, type Inimigo } from '@/game/acao/motor';
import { golpesPesados } from '@/game/historia/golpesPesados';
import { INIMIGOS } from '@/game/historia/inimigos';

/**
 * O GOLPE CARREGADO, OS TRÊS TIPOS DE ATAQUE E A MEMÓRIA NOVA (21/12/2026, o Lucas: "apaga tudo [as páginas e a luz]
 * e a gente faz uma nova mecânica, tipo um golpe carregado"; "todos os inimigos devem ter um ataque fraco, um forte...";
 * "a ideia de não poder ficar spamando é boa, mas a execução não ficou boa").
 */
const DT = 1 / 60;
function rodar(s0: EstadoAcao, e: Partial<Entrada>, segundos: number): EstadoAcao {
  let s = s0;
  for (let k = 0; k < Math.round(segundos / DT); k++) s = passoAcao(s, { ...SEM_ENTRADA, ...e }, DT);
  return s;
}
const passo = (s: EstadoAcao, e: Partial<Entrada> = {}) => passoAcao(s, { ...SEM_ENTRADA, ...e }, DT);
const eventos = (s: EstadoAcao, tipo: string) => s.eventos.filter((ev) => ev.tipo === tipo);

/** Só o gladiador e um alvo parado (tonto para sempre) a `dx` dele. */
function comAlvo(quem: Quem, dx: number, vida = 999): EstadoAcao {
  const s = novaLutaAcao(quem);
  const i: Inimigo = { ...novoInimigo('incinerador', s.heroi.x + dx, 'alvo'), vida, vidaMax: vida, estado: 'atordoado', estadoAte: 9999 };
  return { ...s, comeco: false, inimigos: [i] };
}
/** Segura o GOLPE até carregar `segundos` (depois do golpe rápido do aperto) e solta. Devolve o estado logo antes de soltar. */
function carregar(s0: EstadoAcao, segundos: number): EstadoAcao {
  let s = passo(s0, { golpe: true });
  for (let k = 0; k < 600 && !(s.heroi.carregandoDesde != null && s.t - s.heroi.carregandoDesde >= segundos); k++) s = passo(s, { golpe: true });
  return s;
}
/** Quanto de vida o alvo perdeu entre dois estados. */
const tirou = (a: EstadoAcao, b: EstadoAcao) => a.inimigos[0]!.vida - b.inimigos[0]!.vida;

describe('o GOLPE CARREGADO', () => {
  it('segurando, a carga enche em ~0,9 s e para no máximo (o dano tem teto: 2,5 golpes normais)', () => {
    expect(CARGA_CHEIA).toBeGreaterThan(0.8);
    expect(CARGA_CHEIA).toBeLessThan(1);
    expect(CARREGADO.max).toBeLessThanOrEqual(2.5);
    // um golpe normal
    const a = comAlvo('cassius', 1.2);
    const normal = tirou(a, rodar(passo(a, { golpe: true }), {}, 0.5));
    // carregado até o fim e carregado o dobro do tempo: o mesmo dano (o teto)
    const cheio = carregar(comAlvo('cassius', 1.2), 1);
    const depois = rodar(passo(cheio), {}, 0.6);
    expect(depois.eventos.some((ev) => ev.tipo === 'carregou' && ev.valor === 1)).toBe(true);
    const muito = carregar(comAlvo('cassius', 1.2), 2.5);
    const depois2 = rodar(passo(muito), {}, 0.6);
    expect(tirou(muito, depois2)).toBe(tirou(cheio, depois));
    expect(tirou(cheio, depois) / normal).toBeGreaterThan(2);
    expect(tirou(cheio, depois) / normal).toBeLessThanOrEqual(2.6);
    // meia carga: no meio
    const meia = carregar(comAlvo('cassius', 1.2), CARGA_CHEIA / 2);
    const depois3 = rodar(passo(meia), {}, 0.6);
    expect(tirou(meia, depois3)).toBeLessThan(tirou(cheio, depois));
    expect(tirou(meia, depois3)).toBeGreaterThan(normal);
  });

  it('carregando, ele fica parado', () => {
    let s = carregar(comAlvo('cassius', 6), 0.1);
    const x = s.heroi.x;
    s = rodar(s, { golpe: true, dir: true }, 0.5);
    expect(s.heroi.x).toBe(x);
  });

  it('apanhou carregando: perde a carga e fica zonzo um instante', () => {
    let s = carregar(comAlvo('cassius', 6), 0.5);
    s = structuredClone(s);
    golpearHeroi(s, 8, s.heroi.x + 1, false);
    expect(s.heroi.carregandoDesde ?? null).toBeNull();
    expect(eventos(s, 'descarregou').length).toBe(1);
    expect(s.heroi.feridoAte).toBeGreaterThan(s.t + 0.4);
    // e soltar agora não dá golpe carregado
    s = passo(passo(s, { golpe: true }), {});
    expect(s.eventos.some((ev) => ev.tipo === 'carregou')).toBe(false);
  });

  it('gasta muito fôlego: dois seguidos e precisa descansar', () => {
    expect(CARREGADO.folego).toBeGreaterThanOrEqual(35);
    let s = comAlvo('cassius', 1.2);
    for (let k = 0; k < 2; k++) {
      s = passo(carregar(s, 1));
      expect(s.eventos.some((ev) => ev.tipo === 'carregou')).toBe(true);
      s = rodar(s, {}, 0.5);
    }
    expect(s.heroi.folego).toBeLessThan(CARREGADO.folego);
    // o terceiro logo em seguida: nem carrega (avisa que está sem fôlego)
    let viu = false;
    let carregou = false;
    for (let k = 0; k < 90; k++) {
      s = passo(s, { golpe: true });
      if (s.eventos.some((ev) => ev.tipo === 'semfolego')) viu = true;
      if (s.heroi.carregandoDesde != null) carregou = true;
    }
    expect(viu).toBe(true);
    expect(carregou).toBe(false);
  });

  it('Cassius: a ESMAGADA empurra mais longe que o golpe normal', () => {
    // um guarda de verdade (anda, apanha e escorrega para trás)
    const g = () => {
      const s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS['guarda-de-treino']!], treino: true });
      return { ...s, aderecos: [], inimigos: s.inimigos.map((i) => ({ ...i, x: s.heroi.x + 1.2, vida: 999, vidaMax: 999, forteEm: 999, terrivelEm: 999 })) };
    };
    const g0 = g();
    const normal = rodar(passo(g0, { golpe: true }), {}, 1.2).inimigos[0]!.x - g0.inimigos[0]!.x;
    const a0 = carregar(g(), 1);
    const antes = { ...a0, inimigos: a0.inimigos.map((i) => ({ ...i, x: a0.heroi.x + 1.2, vx: 0 })) };
    const cheio = rodar(passo(antes), {}, 1.2).inimigos[0]!.x - antes.inimigos[0]!.x;
    expect(cheio).toBeGreaterThan(normal + 1);
  });

  it('Octavius: o GIRO DO TRIDENTE puxa quem está perto (e o arpão vai mais longe)', () => {
    const s = carregar(comAlvo('octavius', 2.4), 1);
    const x0 = s.inimigos[0]!.x;
    const d = rodar(passo(s), {}, 0.6);
    expect(d.eventos.some((ev) => ev.tipo === 'carregou')).toBe(true);
    expect(Math.abs(d.inimigos[0]!.x - d.heroi.x)).toBeLessThan(Math.abs(x0 - s.heroi.x));
    expect(d.inimigos[0]!.vida).toBeLessThan(999);
  });

  it('Helios: a lança vira um RAIO DE LUZ que chega longe (o golpe normal não chega)', () => {
    const a = comAlvo('helios', 11);
    expect(rodar(passo(a, { golpe: true }), {}, 0.8).inimigos[0]!.vida).toBe(999);
    const fraco = rodar(passo(carregar(comAlvo('helios', 11), 0.1)), {}, 1);
    const cheio = rodar(passo(carregar(comAlvo('helios', 11), 1)), {}, 1);
    expect(cheio.inimigos[0]!.vida).toBeLessThan(999);
    expect(fraco.inimigos[0]!.vida).toBe(999);
  });
});

/** Uma luta da História com um inimigo de verdade (fora da primeira luta). */
function luta(id: string, dx = 1.6): EstadoAcao {
  const s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS[id]!], treino: true });
  return { ...s, aderecos: [], inimigos: s.inimigos.map((i) => ({ ...i, x: s.heroi.x + dx, dir: -1 as const, estado: 'anda' as const, estadoAte: 99, forteEm: 999, terrivelEm: 999 })) };
}
/** Põe o inimigo no fim do aviso de um golpe pesado. */
function pesado(s: EstadoAcao, tipo: 'forte' | 'terrivel', falta = 0.03): EstadoAcao {
  return {
    ...s,
    inimigos: s.inimigos.map((i) => ({ ...i, estado: 'aviso' as const, estadoAte: s.t + falta, pesado: { tipo, fase: 'aviso' as const, ate: s.t + falta, acertou: false, dano: i.pesados![tipo].dano } })),
  };
}
/** Roda juntando os eventos de cada passo. */
function rodarVendo(s0: EstadoAcao, e: Partial<Entrada>, segundos: number) {
  let s = s0;
  const vistos: string[] = [];
  for (let k = 0; k < Math.round(segundos / DT); k++) {
    s = passo(s, e);
    for (const ev of s.eventos) vistos.push(ev.tipo);
  }
  return { s, vistos };
}

describe('os três tipos de ataque', () => {
  it('todo inimigo da História tem um ataque fraco, um FORTE e um GOLPE TERRÍVEL', () => {
    for (const [id, def] of Object.entries(INIMIGOS)) {
      const g = golpesPesados(def);
      expect(g.forte.nome, id).toBeTruthy();
      expect(g.terrivel.nome, id).toBeTruthy();
      expect(g.forte.nome, id).not.toBe(g.terrivel.nome);
      expect(g.terrivel.dano, id).toBeGreaterThan(g.forte.dano);
      expect(g.terrivel.sinalMs, id).toBeGreaterThan(g.forte.sinalMs);
      const i = inimigoDaHistoria(def, 10, id);
      expect(i.pesados, id).toBeDefined();
      expect(i.pesados!.terrivel.aviso, id).toBeGreaterThanOrEqual(1.2);
    }
  });
  it('os primeiros são feitos à mão (o Incinerador, os bonecos, os guardas e o Leão)', () => {
    for (const id of ['incinerador', 'boneco-de-treino', 'boneco-palha', 'guarda-de-treino', 'pretoriano-batedor', 'leao-mecanico']) {
      expect(INIMIGOS[id]!.forte, id).toBeDefined();
      expect(INIMIGOS[id]!.terrivel, id).toBeDefined();
    }
  });
  it('o ataque FORTE quebra a defesa comum', () => {
    let s = rodar(luta('guarda-de-treino'), { defesa: true }, 0.5);
    s = pesado(s, 'forte');
    const r = rodarVendo(s, { defesa: true }, 0.5);
    expect(r.vistos).toContain('guarda');
    expect(r.s.heroi.vida).toBeLessThan(s.heroi.vida);
  });
  it('a defesa NA HORA CERTA segura o forte e deixa ele tonto', () => {
    const s = pesado(luta('guarda-de-treino'), 'forte', 0.06);
    const r = rodarVendo(s, { defesa: true }, 0.3);
    expect(r.vistos).not.toContain('guarda');
    expect(r.vistos).toContain('tonto');
    expect(r.s.heroi.vida).toBe(s.heroi.vida);
    expect(r.s.inimigos[0]!.estado).toBe('atordoado');
  });
  it('o GOLPE TERRÍVEL passa por qualquer defesa (até a perfeita), mas pulando escapa', () => {
    const s = pesado(luta('guarda-de-treino', 1.4), 'terrivel', 0.06);
    const defendendo = rodarVendo(s, { defesa: true }, 0.3);
    expect(defendendo.s.heroi.vida).toBeLessThan(s.heroi.vida);
    expect(defendendo.vistos).not.toContain('bloqueio');
    expect(defendendo.vistos).not.toContain('perfeito');
    // pulou antes: passa por baixo
    const noAr = rodarVendo(rodar(pesado(luta('guarda-de-treino', 1.4), 'terrivel', 0.35), { pular: true }, 0.2), {}, 0.4);
    expect(noAr.vistos).not.toContain('dano');
  });
  it('depois do terrível ele fica CANSADO (a hora do golpe carregado)', () => {
    const s = pesado(luta('guarda-de-treino', 1.4), 'terrivel');
    const r = rodarVendo(rodar(s, { pular: true }, 0.2), {}, 0.6);
    expect(r.vistos).toContain('cansado');
    expect(r.s.inimigos[0]!.estado).toBe('atordoado');
  });
  it('sozinho, ele solta o forte e o terrível de tempos em tempos (com o aviso de cada um)', () => {
    let s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS['guarda-de-treino']!], treino: true });
    const vistos: number[] = [];
    for (let k = 0; k < 40 / DT; k++) {
      // o gladiador fica perto e só se defende
      const i = s.inimigos[0]!;
      s = passo(s, { defesa: Math.abs(i.x - s.heroi.x) < 3, dir: i.x - s.heroi.x > 2, esq: i.x - s.heroi.x < -2 });
      for (const ev of s.eventos) if (ev.tipo === 'pesado') vistos.push(ev.valor!);
    }
    expect(vistos).toContain(1);
    expect(vistos).toContain(2);
    expect(vistos.filter((v) => v === 2).length).toBeLessThan(vistos.filter((v) => v === 1).length + 1);
  });
  it('na primeira luta da História: nada de terrível, e qualquer escudo segura o forte', () => {
    let s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS.incinerador!], treino: true, comeco: true });
    const vistos: number[] = [];
    for (let k = 0; k < 60 / DT; k++) {
      const i = s.inimigos[0]!;
      s = passo(s, { defesa: Math.abs(i.x - s.heroi.x) < 3, dir: i.x - s.heroi.x > 2, esq: i.x - s.heroi.x < -2 });
      for (const ev of s.eventos) if (ev.tipo === 'pesado') vistos.push(ev.valor!);
    }
    expect(vistos).toContain(1);
    expect(vistos).not.toContain(2);
    // o forte bate num escudo levantado faz tempo (não na hora): segura do mesmo jeito
    let c = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS.incinerador!], treino: true, comeco: true });
    c = { ...c, aderecos: [], inimigos: c.inimigos.map((i) => ({ ...i, x: c.heroi.x + 1.6, dir: -1 as const, estado: 'anda' as const, estadoAte: 99 })) };
    c = pesado(rodar(c, { defesa: true }, 0.5), 'forte');
    const r = rodarVendo(c, { defesa: true }, 0.5);
    expect(r.vistos).not.toContain('guarda');
    expect(r.vistos).toContain('bloqueio');
  });
});

describe('a memória nova: esquece com o tempo e responde com o ataque forte', () => {
  /** O alvo é um guarda de verdade (tonto, para não atrapalhar a conta). */
  const guarda = (dx = 1.4): EstadoAcao => {
    const s = luta('guarda-de-treino', dx);
    return { ...s, inimigos: s.inimigos.map((i) => ({ ...i, vida: 9999, vidaMax: 9999, estado: 'atordoado' as const, estadoAte: 9999, abertoAte: 9999 })) };
  };
  /** Um golpe (a sequência termina antes do próximo), com o alvo sempre na frente (o golpe empurra). */
  const tocar = (s0: EstadoAcao) => {
    const s = { ...s0, inimigos: s0.inimigos.map((i) => ({ ...i, x: s0.heroi.x + 1.2 })) };
    return rodar(rodar(s, { golpe: true }, 0.05), {}, 1.6);
  };
  it('o dano não cai aos poucos; lido, o golpe repetido não entra (ele defende) até ele esquecer', () => {
    // zonzo só de apanhar (não ABERTO): é o caso de quem fica repetindo
    let s: EstadoAcao = { ...guarda(), inimigos: guarda().inimigos.map((i) => ({ ...i, abertoAte: 0 })) };
    const danos: number[] = [];
    for (let k = 0; k < 4; k++) {
      s = { ...s, inimigos: s.inimigos.map((i) => ({ ...i, estado: 'atordoado' as const, estadoAte: s.t + 99 })) };
      const v = s.inimigos[0]!.vida;
      s = tocar(s);
      danos.push(v - s.inimigos[0]!.vida);
    }
    // as duas primeiras iguais (nada de dano caindo aos poucos); na 3ª ele já leu: defende, e a 4ª também
    expect(danos[0]).toBeGreaterThan(0);
    expect(danos[1]).toBe(danos[0]);
    expect(danos[2]).toBe(0);
    expect(danos[3]).toBe(0);
    // esperou: entra de novo, com o dano inteiro
    s = rodar(s, {}, MEMORIA.lembra + 0.5);
    // (a resposta dele no meio: o gladiador volta para o lugar, virado para ele)
    s = { ...s, heroi: { ...s.heroi, dir: 1, feridoAte: 0, golpe: null }, inimigos: s.inimigos.map((i) => ({ ...i, pesado: undefined, estado: 'atordoado' as const, estadoAte: s.t + 99 })) };
    const v = s.inimigos[0]!.vida;
    s = tocar(s);
    expect(v - s.inimigos[0]!.vida).toBe(danos[0]);
  });
  it('ABERTO de verdade (defesa na hora certa, cansado do terrível), ele não defende nem o golpe lido', () => {
    let s = guarda();
    const danos: number[] = [];
    for (let k = 0; k < 4; k++) {
      const v = s.inimigos[0]!.vida;
      s = tocar(s);
      danos.push(v - s.inimigos[0]!.vida);
    }
    expect(new Set(danos).size).toBe(1);
  });
  it('o mesmo golpe 3 vezes: ele lê e solta o ATAQUE FORTE (amarelo)', () => {
    let s = guarda();
    for (let k = 0; k < MEMORIA.repete; k++) s = tocar(s);
    expect(s.memoria.resposta?.tipo).toBe('forte');
    // acorda e responde
    s = { ...s, inimigos: s.inimigos.map((i) => ({ ...i, estado: 'anda' as const, estadoAte: s.t + 0.1 })) };
    const r = rodarVendo(s, {}, 1);
    expect(r.s.inimigos[0]!.pesado?.tipo ?? r.vistos.includes('pesado')).toBeTruthy();
  });
  it('golpes no ar seguidos: a resposta é o GOLPE TERRÍVEL que pega no ar', () => {
    let s = guarda(1);
    for (let k = 0; k < MEMORIA.repete; k++) {
      s = rodar(s, { pular: true }, 0.15);
      s = rodar(s, { golpe: true }, 0.05);
      s = rodar(s, {}, 1.2);
    }
    expect(s.memoria.resposta?.tipo).toBe('terrivel');
    expect(s.memoria.resposta?.alto).toBe(true);
  });
  it('dois GOLPES CARREGADOS seguidos já são lidos', () => {
    let s = guarda();
    for (let k = 0; k < MEMORIA.repeteCarregado; k++) s = rodar(passo(carregar(s, 0.3)), {}, 1.5);
    expect(s.memoria.resposta?.tipo).toBe('forte');
  });
  it('quem continua repetindo depois de lido leva o TERRÍVEL', () => {
    let s = guarda();
    for (let k = 0; k < MEMORIA.repete; k++) s = tocar(s);
    expect(s.memoria.resposta?.tipo).toBe('forte');
    for (let k = 0; k < MEMORIA.repete; k++) s = tocar(s);
    expect(s.memoria.resposta?.tipo).toBe('terrivel');
  });
  it('três golpes diferentes NÃO apagam a memória; só o tempo apaga', () => {
    let s = guarda();
    s = tocar(s);
    s = tocar(s);
    // outros jeitos no meio (carregado, no ar)
    s = rodar(passo(carregar(s, 0.3)), {}, 0.8);
    s = rodar(rodar(rodar(s, { pular: true }, 0.15), { golpe: true }, 0.05), {}, 1);
    s = tocar(s);
    expect(s.memoria.resposta?.tipo).toBe('forte');
    // o mesmo começo, mas esperando MEMORIA.lembra: esquece
    let t = guarda();
    t = tocar(t);
    t = tocar(t);
    t = rodar(t, {}, MEMORIA.lembra + 0.5);
    t = tocar(t);
    expect(t.memoria.resposta).toBeUndefined();
  });
});
