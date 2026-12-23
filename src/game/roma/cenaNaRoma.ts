import type { Mundo } from '../historia/mundo';
import type { LugarDaCena } from '../historia/cenasNaRoma';
import type { Falante } from '../historia/roteiro';
import { NOMES } from '../historia/roteiro';
import { INIMIGOS } from '../historia/inimigos';
import { ehSala, sairDaSala, type AlvoRoma, type Andar, type CoisaRoma, type EstadoRoma, type PessoaRoma, type Roma } from './romaNova';
import { comVersoes } from './versoesDosPredios';

/**
 * A CENA DE EXPLORAR DENTRO DA ROMA 3D (23/12/2026; a tabela de onde cada cena acontece: historia/cenasNaRoma.ts).
 * A cena chega igual à que ia para o mapa 2D (o Mundo: o objetivo, as coisas e as pessoas com as falas, quem é
 * obrigatório, a saída). Aqui ela vira a cidade da cena: o prédio na versão certa, as coisas e as pessoas da cena nos
 * lugares da tabela, e, nas salas da cena, só o que é da cena (sem as pessoas de sempre, sem missão, sem baú, sem banco
 * de esperar). O que já foi visto e a saída seguem as regras do mapa 2D (saidaAbertaMundo, mundo.ts).
 */

/** O id na cidade de um ponto da cena (não bate com nada da cidade). */
export const idNaCidade = (ponto: string) => `cena-${ponto}`;
/** O ponto da cena de um id da cidade (ou nada, se não é da cena). */
export const pontoDaCena = (id: string): string | null => (id.startsWith('cena-') ? id.slice('cena-'.length) : null);

export interface CenaMontada {
  ro: Roma;
  /** Os pontos que estão nesta cena (o id do ponto no mapa 2D). */
  pontos: string[];
  /** Os pontos que têm segredo (o id do segredo). */
  segredos: Record<string, string>;
}

/** O que tira das salas da cena: o que leva para fora da cena (missão, baú, objeto de levar, treino, barco...). */
const daCidade = (c: CoisaRoma) => !!(c.historia || c.missao || c.segredo || c.objetoNoChao || c.bauDe || c.treino || c.barco || c.reviver || c.caixaImagens || c.jogo || c.mirante || c.fechadaAte || c.depoisDeVer || c.porDia);

/**
 * Este lugar (o andar e o quadradinho) é da cena? Numa sala da cena, sempre; na rua ou no túnel de baixo (o Fórum),
 * só dentro dos limites dela.
 */
export function naCena(lugar: LugarDaCena, andar: Andar, x: number, y: number): boolean {
  if (!(lugar.salas as string[]).includes(andar)) return false;
  if (ehSala(andar) || !lugar.limites) return true;
  return lugar.limites.some(([x0, y0, x1, y1]) => x >= x0 && x < x1 + 1 && y >= y0 && y < y1 + 1);
}

/** Monta a cidade da cena: as versões dos prédios, e, nas salas da cena, só a cena. */
export function montarCena(base: Roma, mundo: Mundo, lugar: LugarDaCena): CenaMontada {
  const ro0 = comVersoes(base, lugar.versoes);
  const sala = lugar.salas[0]!;
  // o que fica no lugar da cena (numa sala, a sala inteira; na rua, só dentro dos limites)
  const pessoaNaCena = (p: PessoaRoma) => p.rota.some(([x, y]) => naCena(lugar, p.andar, x, y));
  const coisaNaCena = (c: { andar?: Andar; x: number; y: number }) => naCena(lugar, c.andar ?? 'rua', c.x, c.y);
  const onde = (id: string, x: number, y: number): [number, number] => lugar.pontos[id] ?? [x, y];
  const ocupados = new Set(Object.values(lugar.pontos).map(([x, y]) => `${x}|${y}`));
  const coisas: CoisaRoma[] = [];
  const pessoas: PessoaRoma[] = [];
  const segredos: Record<string, string> = {};
  for (const c of mundo.coisas) {
    if (c.segredo) segredos[c.id] = c.segredo;
    const [x, y] = onde(c.id, lugar.inicio[0], lugar.inicio[1]);
    const ep = lugar.emPe?.[c.id];
    if (ep) {
      pessoas.push({ id: idNaCidade(c.id), nome: ep.nome, quem: ep.quem as Falante, andar: sala, rota: [[x, y]], pausa: 6000, velocidade: 0.4, falas: c.falas, ...(ep.visual ? { visual: ep.visual } : {}) });
      continue;
    }
    coisas.push({ id: idNaCidade(c.id), andar: sala, x, y, falas: c.falas });
  }
  for (const p of mundo.pessoas) {
    // AS RONDAS (rondas.ts): o inimigo anda pela rota da tabela; encostar nele começa a mesma luta do mapa 2D
    if (p.inimigo) {
      const rota = lugar.rotas?.[p.id] ?? [onde(p.id, lugar.inicio[0], lugar.inicio[1])];
      pessoas.push({ id: idNaCidade(p.id), nome: INIMIGOS[p.inimigo]?.nome ?? p.inimigo, quem: p.quem, andar: sala, rota, pausa: 1400, velocidade: 1.2, falas: [], inimigo: p.inimigo });
      continue;
    }
    if (p.segredo) segredos[p.id] = p.segredo;
    const [x, y] = onde(p.id, p.rota[0]?.[0] ?? lugar.inicio[0], p.rota[0]?.[1] ?? lugar.inicio[1]);
    const rota = lugar.rotas?.[p.id] ?? [[x, y]];
    pessoas.push({ id: idNaCidade(p.id), nome: NOMES[p.quem] ?? p.quem, quem: p.quem, andar: sala, rota, pausa: 2500, velocidade: 0.7, falas: p.falas, ...(lugar.visuais?.[p.id] ? { visual: lugar.visuais[p.id] } : {}) });
  }
  const ro: Roma = {
    ...ro0,
    // nas salas da cena: só a gente da cena
    pessoas: [...ro0.pessoas.filter((p) => !pessoaNaCena(p)), ...pessoas],
    // e só as coisas de olhar e de abrir do próprio lugar (nada que leve para fora), nunca em cima de um ponto da cena
    coisas: [...ro0.coisas.filter((c) => !coisaNaCena(c) || (!daCidade(c) && !ocupados.has(`${c.x}|${c.y}`))), ...coisas],
    // sem banco nem cama (o relógio da cena não anda)
    descansos: ro0.descansos.filter((d) => !coisaNaCena(d)),
  };
  return { ro, pontos: [...mundo.coisas.map((c) => c.id), ...mundo.pessoas.filter((p) => !p.inimigo).map((p) => p.id)], segredos };
}

/** O começo da cena: o herói no lugar da tabela, na sala da cena. */
export function comecoDaCena(s: EstadoRoma, lugar: LugarDaCena): EstadoRoma {
  return { ...s, andar: lugar.salas[0]!, x: lugar.inicio[0] + 0.5, y: lugar.inicio[1] + 0.8, dir: lugar.olhando ?? 'cima', andando: false, vel: { x: 0, y: 0 } };
}

/** As rondas da cena (o id do ponto no mapa 2D). */
export const rondasDaCena = (mundo: Mundo) => mundo.pessoas.filter((p) => p.inimigo).map((p) => p.id);

// ---------------------------------------------------------------- o que já foi visto e a saída

export interface EstadoCena {
  vistos: string[];
  /** A saída já foi usada (o roteiro já seguiu): não segue de novo. */
  fim: boolean;
}

export function novaCena(mundo: Mundo, vistosIniciais: readonly string[] = []): EstadoCena {
  const conhecidos = new Set([...mundo.coisas.map((c) => c.id), ...mundo.pessoas.map((p) => p.id)]);
  return { vistos: [...new Set(vistosIniciais.filter((id) => conhecidos.has(id)))], fim: false };
}
export const verNaCena = (e: EstadoCena, ponto: string): EstadoCena => (e.vistos.includes(ponto) ? e : { ...e, vistos: [...e.vistos, ponto] });
/** Os pontos obrigatórios (as mesmas regras do mapa 2D: saidaAbertaMundo). */
export const obrigatoriosDa = (mundo: Mundo) => [...mundo.coisas.filter((c) => c.obrigatorio).map((c) => c.id), ...mundo.pessoas.filter((p) => p.obrigatorio && !p.inimigo).map((p) => p.id)];
export const saidaAberta = (mundo: Mundo, e: EstadoCena) => obrigatoriosDa(mundo).every((id) => e.vistos.includes(id));
/** Tentar sair: só sai com o que precisava visto, e uma vez só (o roteiro segue uma vez). */
export function tentarSair(mundo: Mundo, e: EstadoCena): { e: EstadoCena; sai: boolean } {
  if (e.fim || !saidaAberta(mundo, e)) return { e, sai: false };
  return { e: { ...e, fim: true }, sai: true };
}

/** O objetivo na tela: o da cena; com tudo visto e uma saída de andar, o caminho até ela (igual ao mapa 2D). */
export function objetivoDaCena(mundo: Mundo, lugar: LugarDaCena, e: EstadoCena): string {
  const temObrigatorio = obrigatoriosDa(mundo).length > 0;
  return saidaAberta(mundo, e) && temObrigatorio && mundo.saida && lugar.saida ? `Agora siga a seta até a saída: ${mundo.saida.rotulo}.` : mundo.objetivo; // RASCUNHO (o texto de depois, o mesmo do mapa 2D)
}

// ---------------------------------------------------------------- presa no lugar (o modo foragido)

export type Barreira = { tipo: 'saida' } | { tipo: 'fechado'; texto: string } | null;

/**
 * O que acontece ao usar algo na cena: a saída da cena, um caminho fechado (com o porquê) ou nada (segue o jogo de
 * sempre). Tudo que leva para fora das salas da cena fica fechado: a porta da rua, as outras escadas, o elevador.
 */
export function barreiraDoAlvo(lugar: LugarDaCena, s: Pick<EstadoRoma, 'andar'>, alvo: AlvoRoma): Barreira {
  const salas = new Set<string>(lugar.salas);
  if (alvo.tipo === 'passagem') {
    if (lugar.saida && (alvo.g.id === lugar.saida.passagem || alvo.outra?.g.id === lugar.saida.passagem)) return { tipo: 'saida' };
    const outra = alvo.g.a.andar === s.andar ? alvo.g.b.andar : alvo.g.a.andar;
    return salas.has(outra) ? null : { tipo: 'fechado', texto: lugar.porque.outras };
  }
  if (alvo.tipo === 'porta') return { tipo: 'fechado', texto: lugar.porque.rua };
  if (alvo.tipo === 'elevador' || alvo.tipo === 'descanso' || alvo.tipo === 'obstaculo') return { tipo: 'fechado', texto: lugar.porque.outras };
  return null;
}

/** Na rua (o Fórum): saiu dos limites da cena? Aí volta um passo e aparece o porquê. */
export const foraDaCena = (lugar: LugarDaCena, s: Pick<EstadoRoma, 'andar' | 'x' | 'y'>) => !naCena(lugar, s.andar, Math.floor(s.x), Math.floor(s.y - 0.3));

/** Pisou numa saída da sala (a porta da rua, uma porta de dentro): para onde iria, e se pode ir. */
export function podeSairPelaSala(ro: Roma, lugar: LugarDaCena, s: EstadoRoma): { pode: boolean; para: Andar } {
  const depois = sairDaSala(ro, s);
  return { pode: (lugar.salas as string[]).includes(depois.andar), para: depois.andar };
}
