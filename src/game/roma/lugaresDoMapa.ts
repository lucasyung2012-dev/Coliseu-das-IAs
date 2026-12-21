import { baseDe, ehSala, topoDe, type Andar, type Predio, type Roma } from './romaNova';
import { MORADAS_IMPORTANTES } from './moradasImportantes';

/**
 * OS LUGARES NO MAPA GRANDE (21/12/2026, o Paulo e o Thiago: "o mapa só serve para olhar: tocar num lugar não faz
 * nada" e "não tem nome nas casas, então não dá pra saber onde ficam os barqueiros, o barbeiro ou o contador de
 * histórias").
 *
 * - `lugaresDoMapa`: o que tem ícone no mapa (as mesas de xadrez, as entradas do esgoto e dos porões, as saídas lá
 *   embaixo). Os nomes só aparecem com zoom (ou tocando).
 * - `lugarTocado`: tocou num ponto do mapa: qual lugar é (o prédio, a casa de quem mora lá, o bueiro...), o nome,
 *   o que tem dentro (porão, xadrez, porta dos fundos) e onde fica a marca do destino (na porta dele).
 *
 * Os textos novos são RASCUNHO.
 */

export interface LugarDoMapa {
  id: string;
  nome: string;
  x: number;
  y: number;
  andar: 'rua' | 'baixo';
  icone: string;
}

/** Tudo o que se sabe de um prédio para o mapa. */
export interface InfoDoPredio {
  predio: Predio;
  /** Quem mora ou trabalha lá (das moradas importantes). */
  morador?: string;
  porao: boolean;
  xadrez: boolean;
  fundos: boolean;
}

const cache = new WeakMap<Roma, { lugares: LugarDoMapa[]; info: Map<string, InfoDoPredio>; daSala: Map<string, Predio> }>();

/** O prédio de cada sala (o térreo, os andares de cima, o porão, as alas), andando pelas escadas e portas de dentro. */
function prediosDasSalas(ro: Roma): Map<string, Predio> {
  const daSala = new Map<string, Predio>();
  const vizinhas = new Map<string, Set<string>>();
  const liga = (a: Andar, b: Andar) => {
    if (!ehSala(a) || !ehSala(b)) return;
    const x = a.slice(5);
    const y = b.slice(5);
    if (!vizinhas.has(x)) vizinhas.set(x, new Set());
    if (!vizinhas.has(y)) vizinhas.set(y, new Set());
    vizinhas.get(x)!.add(y);
    vizinhas.get(y)!.add(x);
  };
  for (const g of ro.passagens) if (g.tipo !== 'barco') liga(g.a.andar, g.b.andar);
  for (const s of Object.values(ro.salas)) {
    for (const q of s.portas ?? []) liga(`sala:${s.id}`, q.para.andar);
    if (s.daCasa) liga(`sala:${s.id}`, `sala:${s.daCasa}`);
  }
  for (const e of ro.elevadores ?? []) for (let i = 1; i < e.andares.length; i++) liga(e.andares[i - 1]!.andar, e.andares[i]!.andar);
  for (const p of ro.predios) {
    if (!p.sala || daSala.has(p.sala)) continue;
    const fila = [p.sala];
    daSala.set(p.sala, p);
    while (fila.length) {
      const id = fila.pop()!;
      for (const v of vizinhas.get(id) ?? []) {
        if (daSala.has(v)) continue;
        daSala.set(v, p);
        fila.push(v);
      }
    }
  }
  return daSala;
}

function montar(ro: Roma) {
  const pronto = cache.get(ro);
  if (pronto) return pronto;
  const daSala = prediosDasSalas(ro);
  const info = new Map<string, InfoDoPredio>();
  const infoDe = (p: Predio) => {
    let i = info.get(p.id);
    if (!i) info.set(p.id, (i = { predio: p, porao: false, xadrez: false, fundos: !!p.portasDeFora?.length }));
    return i;
  };
  for (const p of ro.predios) if (p.porta !== undefined && p.tipo !== 'casa' && p.tipo !== 'fundo') infoDe(p);
  for (const m of MORADAS_IMPORTANTES) {
    const p = ro.predios.find((q) => q.id === m.predio);
    if (p) infoDe(p).morador = m.nome;
  }
  for (const s of Object.values(ro.salas)) {
    const p = daSala.get(s.id);
    if (p && ((s.nivel ?? 0) < 0 || /porão|adega/i.test(s.nome))) infoDe(p).porao = true;
  }
  const lugares: LugarDoMapa[] = [];
  // RASCUNHO: os nomes no mapa
  for (const c of ro.coisas) {
    if (c.jogo !== 'xadrez' || !ehSala(c.andar)) continue;
    const p = daSala.get(c.andar.slice(5));
    if (!p || p.porta === undefined) continue;
    infoDe(p).xadrez = true;
    if (lugares.some((l) => l.id === `xadrez-${p.id}`)) continue;
    lugares.push({ id: `xadrez-${p.id}`, nome: `XADREZ: ${p.nome.toUpperCase()}`, x: p.porta + 0.5, y: baseDe(p) - 0.5, andar: 'rua', icone: 'xadrez' });
  }
  for (const g of ro.passagens) {
    const [rua, outra] = g.a.andar === 'rua' ? [g.a, g.b] : g.b.andar === 'rua' ? [g.b, g.a] : [null, null];
    if (!rua || !outra) continue;
    if (outra.andar === 'baixo') {
      lugares.push({ id: `esgoto-${g.id}`, nome: g.tipo === 'bueiro' ? 'BUEIRO: DESCE AO ESGOTO' : 'DESCIDA AO ESGOTO', x: rua.x + 0.5, y: rua.y + 0.5, andar: 'rua', icone: g.tipo === 'bueiro' ? 'bueiro' : 'alcapao' });
      lugares.push({ id: `saida-${g.id}`, nome: 'SAÍDA PARA A RUA', x: outra.x + 0.5, y: outra.y + 0.5, andar: 'baixo', icone: 'escada' });
    } else if (ehSala(outra.andar) && ro.salas[outra.andar.slice(5)]?.embaixo) {
      const sala = ro.salas[outra.andar.slice(5)]!;
      lugares.push({ id: `porao-${g.id}`, nome: `DESCIDA: ${sala.nome.toUpperCase()}`, x: rua.x + 0.5, y: rua.y + 0.5, andar: 'rua', icone: 'alcapao' });
    }
  }
  const r = { lugares, info, daSala };
  cache.set(ro, r);
  return r;
}

export const lugaresDoMapa = (ro: Roma) => montar(ro).lugares;
export const infoDoPredio = (ro: Roma, id: string) => montar(ro).info.get(id);
/** O prédio de uma sala (qualquer andar dele). */
export const predioDaSala = (ro: Roma, salaId: string) => montar(ro).daSala.get(salaId) ?? null;

/** O que se lê no mapa quando toca num prédio: o nome e o que tem nele. RASCUNHO */
export function linhasDoPredio(i: InfoDoPredio): string[] {
  const l: string[] = [];
  if (i.morador) l.push(i.morador.toUpperCase());
  if (i.xadrez) l.push('TEM MESA DE XADREZ');
  if (i.porao) l.push('TEM PORÃO');
  if (i.fundos) l.push('TEM PORTA DOS FUNDOS');
  return l;
}

export interface Tocado {
  nome: string;
  linhas: string[];
  /** Onde fica a marca do destino (a porta do prédio, ou o ponto tocado). */
  marca: { x: number; y: number; andar: 'rua' | 'baixo' };
  icone?: string;
}

/**
 * Tocou no mapa em (x, y) (quadradinhos), vendo a rua ou o subsolo. `raio`: quantos quadradinhos valem um dedo
 * (depende do zoom). Volta o lugar tocado, ou null (um ponto qualquer da rua).
 */
export function lugarTocado(ro: Roma, x: number, y: number, andar: 'rua' | 'baixo', raio = 1.5): Tocado | null {
  const { lugares, info } = montar(ro);
  // primeiro o que tem ícone (é pequeno e fica por cima)
  let melhor: LugarDoMapa | null = null;
  let dm = raio;
  for (const l of lugares) {
    if (l.andar !== andar) continue;
    const d = Math.hypot(l.x - x, l.y - y);
    if (d < dm) {
      dm = d;
      melhor = l;
    }
  }
  if (melhor) {
    const p = melhor.id.startsWith('xadrez-') ? info.get(melhor.id.slice(7))?.predio : undefined;
    const i = p ? info.get(p.id) : undefined;
    return { nome: p ? p.nome.toUpperCase() : melhor.nome, linhas: i ? linhasDoPredio(i) : [], marca: p ? { x: p.porta!, y: baseDe(p), andar: 'rua' } : { x: Math.floor(melhor.x), y: Math.floor(melhor.y), andar }, icone: melhor.icone };
  }
  if (andar !== 'rua') return null;
  // a casa de quem tem nome (a cabeça na porta)
  for (const m of MORADAS_IMPORTANTES) {
    if (Math.hypot(m.x + 0.5 - x, m.y - y) > raio) continue;
    const p = ro.predios.find((q) => q.id === m.predio);
    const i = p ? info.get(p.id) : undefined;
    return { nome: p ? p.nome.toUpperCase() : m.nome.toUpperCase(), linhas: i ? linhasDoPredio(i) : [m.nome.toUpperCase()], marca: p && p.porta !== undefined ? { x: p.porta, y: baseDe(p), andar: 'rua' } : { x: m.x, y: m.y, andar: 'rua' } };
  }
  // o prédio tocado (o desenho dele, do telhado até a frente), ou com a porta bem perto
  let achado: InfoDoPredio | null = null;
  let menor = Infinity;
  for (const i of info.values()) {
    const p = i.predio;
    const dentro = x >= p.x && x < p.x + p.w && y >= topoDe(p) && y < baseDe(p) + 0.5;
    const naPorta = p.porta !== undefined && Math.hypot(p.porta + 0.5 - x, baseDe(p) - y) < raio * 0.8;
    if (!dentro && !naPorta) continue;
    const area = p.w * p.h;
    if (area < menor) {
      menor = area;
      achado = i;
    }
  }
  if (achado) {
    const p = achado.predio;
    return { nome: p.nome.toUpperCase(), linhas: linhasDoPredio(achado), marca: { x: p.porta!, y: baseDe(p), andar: 'rua' } };
  }
  return null;
}
