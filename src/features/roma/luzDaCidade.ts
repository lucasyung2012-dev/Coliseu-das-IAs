import * as THREE from 'three';
import { baseDe, LARGURA, type Roma } from '@/game/roma/romaNova';
import { caixaDoEnfeite } from './desenhoRoma';
import { paredesDoPredio } from './decalques3d';
import { medidas, pontoDaParede, vaosDaParede } from './paredes3d';
import { alturaDoChao } from './relevo';
import { chamaDoMovel, type Chama, type Fonte } from './luz3d';

/**
 * A LUZ DA CIDADE, SEGUNDA PARTE (20/12/2026, o Lucas, com o relatório da luz): a noite na rua e os momentos da
 * história. Continua sem nenhuma luz de verdade do three.js (leve no iPhone): o filtro da hora com as poças de luz
 * (sombras3d.ts), os halos que somam luz e umas janelinhas que brilham.
 *
 * - de noite (e já no anoitecer) os lampiões, as lanternas das portas, o fogo de Vesta, o tripé do templo e as
 *   velas dos altarzinhos acendem; a rua fica mais escura entre eles, mas o gladiador continua com o brilho dele;
 * - as janelas das casas brilham amarelo por fora: só algumas, cada casa de um jeito, e sempre as mesmas (umas
 *   apagam mais tarde que as outras);
 * - o filtro só tem 16 poças: vão para as luzes mais perto do gladiador (e um pouco para a frente da câmera), e a
 *   troca é devagar (uma apaga enquanto a outra acende);
 * - a história pode pedir um CLIMA DE LUZ: 'eclipse' (a cidade escura-azulada, só as luzes quentes e o herói) ou
 *   'censor' (o resto frio e o vermelho só em volta do Censor).
 */

// ------------------------------------------------------------------ quanto é noite
const rampa = (v: number, a: number, b: number) => Math.max(0, Math.min(1, (v - a) / (b - a)));

/**
 * O quanto as luzes da rua estão acesas (0 a 1) na fração `f` do dia (0 = amanhecer, 2/3 = pôr do sol): começam a
 * acender no fim da tarde (0,6), estão todas acesas na noite fechada (0,7) e apagam no amanhecer.
 */
export function luzAcesa(f: number): number {
  const g = ((f % 1) + 1) % 1;
  if (g < 0.5) return g < 0.02 ? 0.5 * (1 - rampa(g, 0, 0.02)) : 0;
  return rampa(g, 0.6, 0.7) * (g > 0.97 ? 1 - rampa(g, 0.97, 1.0) * 0.5 : 1);
}

/** A cor do fundo da rua na noite fechada (mais escura que a noite de antes: só as luzes clareiam). */
export const NOITE_DA_RUA = '#6c74ae';

// ------------------------------------------------------------------ o clima de luz da história
export type ClimaDeLuz = 'normal' | 'eclipse' | 'censor';

/** Onde fica o Censor (o olho dele), para o vermelho ficar só ali. */
export interface FocoDoCenso {
  x: number;
  y: number;
  z: number;
}

let clima: ClimaDeLuz = 'normal';
let focos: FocoDoCenso[] | null = null;

/**
 * A HISTÓRIA PEDE UM CLIMA DE LUZ. 'normal' volta ao de sempre. No 'censor', `onde` diz onde ele está (o olho); sem
 * `onde`, na rua o vermelho vai para as estátuas do Censor que estiverem perto. A troca é devagar (nada pisca).
 */
export function pedirClimaDeLuz(c: ClimaDeLuz, onde?: readonly FocoDoCenso[]) {
  clima = c;
  focos = onde ? [...onde] : null;
}
/** O clima pedido agora (e os focos do Censor, se a história disse). */
export function climaDeLuz(): { clima: ClimaDeLuz; focos: readonly FocoDoCenso[] | null } {
  return { clima, focos };
}

/** O fundo do eclipse: escuro-azulado (o herói e as luzes quentes aparecem por cima). */
export const FUNDO_DO_ECLIPSE = '#3e4680';
/** O fundo frio do Censor (o vermelho fica só com ele). */
export const FUNDO_DO_CENSOR = '#8e9cc4';
/** A cor do Censor. */
export const VERMELHO_DO_CENSOR = '#ff2a1a';

/**
 * A cor do fundo com o clima: `k` é o quanto o clima já chegou (0 a 1, sobe devagar). No eclipse a cor vai para o
 * escuro-azulado; no Censor, para o frio (um pouco mais escuro e sem o calor da hora).
 */
export function fundoComClima(base: THREE.Color, c: ClimaDeLuz, k: number, saida = new THREE.Color()): THREE.Color {
  saida.copy(base);
  if (c === 'normal' || k <= 0) return saida;
  if (c === 'eclipse') {
    // nunca mais claro que o próprio lugar (o porão já escuro fica do jeito dele, só mais azul)
    const alvo = new THREE.Color(FUNDO_DO_ECLIPSE);
    if (alvo.r + alvo.g + alvo.b > base.r + base.g + base.b) alvo.copy(base).lerp(new THREE.Color(FUNDO_DO_ECLIPSE), 0.5);
    return saida.lerp(alvo, k);
  }
  // o Censor: a mesma claridade de antes, mas fria
  const cinza = (base.r * 0.3 + base.g * 0.59 + base.b * 0.11) * 0.62;
  const frio = new THREE.Color(FUNDO_DO_CENSOR);
  const kf = cinza / (frio.r * 0.3 + frio.g * 0.59 + frio.b * 0.11);
  return saida.lerp(frio.multiplyScalar(kf), k);
}

/** As luzes quentes acendem no eclipse (mesmo de dia); no Censor ficam só um pouco mais fracas. */
export function luzesComClima(acesa: number, c: ClimaDeLuz, k: number): number {
  if (c === 'eclipse') return acesa + (1 - acesa) * k;
  if (c === 'censor') return acesa * (1 - 0.3 * k);
  return acesa;
}

// ------------------------------------------------------------------ a escolha das luzes mais perto
/**
 * Escolhe as `n` luzes mais perto do ponto (x, z) e faz a troca devagar: cada luz tem um peso de 0 a 1 que sobe
 * `passo` por chamada quando ela está entre as escolhidas e desce quando sai. Guarda os pesos em `pesos` (de um
 * quadro para o outro). Só `n - folga` são escolhidas de verdade: as `folga` vagas que sobram são das que estão
 * apagando, para a lista nunca passar de `n` e nenhuma sumir de repente.
 */
export function escolherLuzes<T>(
  cands: readonly T[],
  pos: (t: T) => { x: number; z: number },
  x: number,
  z: number,
  n: number,
  pesos: Map<T, number>,
  passo: number,
  op: { longe?: number; folga?: number; escolhidas?: readonly T[] } = {},
): { f: T; peso: number }[] {
  const longe = op.longe ?? 26;
  const folga = Math.min(op.folga ?? 2, Math.max(0, n - 1));
  const quer = op.escolhidas
    ? op.escolhidas.slice(0, n - folga)
    : cands
        .map((f) => {
          const p = pos(f);
          return { f, d: Math.hypot(p.x - x, p.z - z) };
        })
        .filter((q) => q.d < longe)
        .sort((a, b) => a.d - b.d)
        .slice(0, n - folga)
        .map((q) => q.f);
  const dentro = new Set(quer);
  const res: { f: T; peso: number }[] = [];
  for (const f of quer) {
    const p = Math.min(1, (pesos.get(f) ?? 0) + passo);
    pesos.set(f, p);
    res.push({ f, peso: p });
  }
  const saindo: { f: T; peso: number }[] = [];
  for (const [f, p0] of pesos) {
    if (dentro.has(f)) continue;
    const p = p0 - passo;
    if (p <= 0) pesos.delete(f);
    else {
      pesos.set(f, p);
      saindo.push({ f, peso: p });
    }
  }
  // as que estão apagando: as mais acesas primeiro; as que não cabem apagam de vez (só acontece se andar muito rápido)
  saindo.sort((a, b) => b.peso - a.peso);
  for (const s of saindo) {
    if (res.length >= n) {
      pesos.delete(s.f);
      continue;
    }
    res.push(s);
  }
  return res;
}

/** As luzes mais perto do ponto (sem os pesos): para a lista só mudar quando ele anda um pouco. */
export function maisPerto<T>(cands: readonly T[], pos: (t: T) => { x: number; z: number }, x: number, z: number, n: number, longe = 26): T[] {
  return cands
    .map((f) => {
      const p = pos(f);
      return { f, d: Math.hypot(p.x - x, p.z - z) };
    })
    .filter((q) => q.d < longe)
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map((q) => q.f);
}

// ------------------------------------------------------------------ as janelas acesas
/** Um número de 0 a 1 sempre igual para o mesmo texto (o mesmo prédio, a mesma janela). */
export function sorteDe(texto: string): number {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

/**
 * A janela está acesa nesta fração do dia? Sempre a mesma resposta para a mesma janela (nada sorteado a cada quadro):
 * cada casa tem o "quanto tem gente acordada" dela (umas ficam todas escuras), cada janela o dela, e cada janela
 * apaga numa hora da madrugada (umas mais cedo, outras mais tarde).
 */
export function janelaAcesa(predio: string, janela: string, f: number): boolean {
  if (luzAcesa(f) <= 0) return false;
  const casa = sorteDe(`casa:${predio}`);
  if (casa < 0.22) return false; // a casa vazia (ou já dormindo)
  const gente = 0.25 + casa * 0.45; // de 25% a 70% das janelas
  const j = sorteDe(`janela:${predio}:${janela}`);
  if (j >= gente) return false;
  // a hora de apagar: entre 0,84 e 1,0 do dia (as primeiras apagam bem tarde; nenhuma antes da noite fechada)
  const g = ((f % 1) + 1) % 1;
  const apaga = 0.84 + sorteDe(`apaga:${predio}:${janela}`) * 0.16;
  return g < 0.5 || g < apaga;
}

/** Uma janela da cidade, por fora: o meio dela no mundo, para onde olha (a normal) e o tamanho. */
export interface JanelaDaCidade {
  predio: string;
  chave: string;
  x: number;
  y: number;
  z: number;
  nx: number;
  nz: number;
  w: number;
  h: number;
  /** O tom do amarelo (0 a 1): umas mais alaranjadas (lamparina), outras mais claras. */
  tom: number;
}

const janelasDe = new WeakMap<Roma, JanelaDaCidade[]>();
/** Todas as janelas de fora dos prédios da cidade (as mesmas que paredes3d.ts pinta). Feito uma vez. */
export function janelasDaCidade(ro: Roma): JanelaDaCidade[] {
  const ja = janelasDe.get(ro);
  if (ja) return ja;
  const res: JanelaDaCidade[] = [];
  for (const p of ro.predios) {
    const pr = paredesDoPredio(p);
    if (!pr) continue;
    for (const pa of pr.lista) {
      const { janelas } = vaosDaParede(p, pa, pr.estilo);
      const m = medidas(pa);
      janelas.forEach((j, k) => {
        const [x, y, z] = pontoDaParede(pa, j.u + j.w / 2, pa.y0 + j.v + j.h / 2, 0.04);
        const chave = `${pa.lado}:${k}`;
        res.push({ predio: p.id, chave, x, y, z, nx: m.nx, nz: m.nz, w: j.w, h: j.h, tom: sorteDe(`tom:${p.id}:${chave}`) });
      });
    }
  }
  janelasDe.set(ro, res);
  return res;
}

// ------------------------------------------------------------------ as luzes da rua
const LAMPIAO: Chama = { cor: '#ffc468', raio: 4.6, forca: 0.55, alto: 2.2, fogo: true };
const LANTERNA_DA_PORTA: Chama = { cor: '#ffbe5a', raio: 3.0, forca: 0.42, alto: 1.25, fogo: true };
const VELAS_DO_ALTAR: Chama = { cor: '#ffb048', raio: 2.2, forca: 0.36, alto: 0.72, fogo: true };
const TRIPE: Chama = { cor: '#ff9a40', raio: 4.0, forca: 0.58, alto: 1.5, fogo: true };
const FOGO_DE_VESTA: Chama = { cor: '#ff9a40', raio: 5.0, forca: 0.6, alto: 1.2, fogo: true };
const LAMPARINAS: Chama = { cor: '#ffc870', raio: 3.2, forca: 0.48, alto: 1.6, fogo: true };

const daRua = new WeakMap<Roma, Fonte[]>();
/**
 * As luzes da rua (feitas uma vez): os lampiões, as velas dos altarzinhos, os tripés com chama, as tochas e
 * braseiros postos na rua, a lanterna do lado das portas, a loja das lamparinas e o fogo de Vesta (os mesmos da
 * tela 2D, RomaNova.tsx).
 */
export function fontesDaRua(ro: Roma): Fonte[] {
  const ja = daRua.get(ro);
  if (ja) return ja;
  const res: Fonte[] = [];
  const chao = (x: number, z: number) => alturaDoChao(Math.max(0, Math.min(LARGURA - 1, x)), z);
  const por = (x: number, z: number, c: Chama, fase: number) => res.push({ x, y: chao(x, z) + c.alto, z, chama: c, fase });
  for (const e of ro.enfeites) {
    if (e.tipo === 'lampiao' || e.tipo === 'altar-esquina' || e.tipo === 'tripe') {
      const k = caixaDoEnfeite(e);
      const mx = e.x + k.dx + k.w / 2;
      const mz = e.y + k.dy + k.h - 0.5;
      por(mx, mz + (e.tipo === 'altar-esquina' ? 0.2 : 0), e.tipo === 'lampiao' ? LAMPIAO : e.tipo === 'tripe' ? TRIPE : VELAS_DO_ALTAR, e.x * 0.7 + e.y * 1.3);
      continue;
    }
    // um móvel de dentro posto na rua (a tocha, o braseiro, a lamparina)
    if ((e.tipo === 'movel' || e.tipo === 'peca') && e.modelo) {
      const c = chamaDoMovel(e.modelo);
      if (!c) continue;
      const w = e.w ?? Math.max(1, (e.ate ?? e.x + 1) - e.x);
      const h = e.h ?? 1;
      por(e.x + w / 2, e.y + h / 2, c, e.x * 0.9 + e.y * 0.4);
    }
  }
  for (const p of ro.predios) {
    const z = baseDe(p);
    if (p.jeito === 'lamparinas') for (const f of [0.25, 0.75]) por(p.x + p.w * f, z + 0.1, LAMPARINAS, p.x + f);
    if (p.jeito === 'vesta') por(p.x + p.w / 2, z - 0.4, FOGO_DE_VESTA, p.x);
    if (p.lanterna && p.porta !== undefined) por(p.porta + 1.35, z + 0.08, LANTERNA_DA_PORTA, p.porta * 1.1 + z);
  }
  daRua.set(ro, res);
  return res;
}

/** O olho de cada estátua do Censor na rua (para o clima 'censor' sem foco dito pela história). */
export function olhosDoCensor(ro: Roma): FocoDoCenso[] {
  return ro.enfeites
    .filter((e) => e.tipo === 'estatua-censor')
    .map((e) => {
      const k = caixaDoEnfeite(e);
      const x = e.x + k.dx + k.w / 2;
      const z = e.y + k.dy + k.h - 0.5;
      return { x, y: alturaDoChao(x, z) + 4.0, z };
    });
}

// para conferir no navegador (só no modo de desenvolvimento): window.__climaDeLuz('eclipse')
if (import.meta.env?.DEV && typeof window !== 'undefined') (window as unknown as { __climaDeLuz?: typeof pedirClimaDeLuz }).__climaDeLuz = pedirClimaDeLuz;
