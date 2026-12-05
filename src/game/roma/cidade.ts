import { costa } from './geografia';
import { ALTURA, LARGURA, RUA, type Enfeite, type Predio } from './romaNova';

/**
 * ROMA, UMA CIDADE SÓ (05/12/2026, o Lucas: "não parece uma cidade, parece só bairros separados... tudo tem
 * que ser uma cidade"). Todo o vazio entre os bairros vira cidade de verdade, onde se anda: ruas em grade,
 * quarteirões de casas (só de fora: a cidade em volta de quem mora na história), pracinhas com fonte,
 * jardins e hortas.
 *
 * Cuidado com a história: os quarteirões novos só encostam nas RUAS DE LIGAÇÃO (as que já ligavam um
 * bairro no outro). Entre a cidade nova e o miolo de cada bairro fica sempre uma parede, então nenhum portão,
 * carroça ou grade da história ganha um atalho por fora.
 */

type Sorte = (k: number) => number;

/** As medidas da grade: rua de 3, quarteirão de 10 × 7. */
const PASSO_X = 13;
const PASSO_Y = 10;
const RUA_LARG = 3;

const TELHADOS = ['#a4502e', '#b85a34', '#8e4a30', '#9a5a3a', '#7a4a34', '#b4643c', '#a86040', '#8a5a44', '#c06a3a', '#946048'];
const PAREDES = ['#e8d8b8', '#e4c8a0', '#d8c0a0', '#f0e4cc', '#e6d0b0', '#dcc4a4', '#ecd4b4', '#e0b898', '#f2e0c0', '#d4b894', '#e8ccb0', '#dcd0b8'];
const TETOS = ['telha', 'velha', 'tabuas', 'terraco', 'listrada', 'lajes'] as const;
const PAREDES_TIPO = ['reboco', 'tijolo', 'pedra', 'enxaimel', 'faixa', 'cal'] as const;
const JANELAS = ['veneziana', 'arco', 'grade', 'pano', 'redonda', 'dupla', 'tabuas'] as const;
const PORTAS = ['tabuas', 'arco', 'dupla', 'cortina', 'ferro', 'meia'] as const;

export function encherCidade(rua: Uint8Array, bairro: Uint8Array): { predios: Predio[]; enfeites: Enfeite[] } {
  const W = LARGURA;
  const H = ALTURA;
  const sorte: Sorte = (k) => {
    const s = Math.sin(k * 12.9898 + 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
  const at = (x: number, y: number) => y * W + x;

  // 1. onde pode virar cidade: o vazio do lado de cá do rio, longe do miolo dos bairros, fora do morro do
  //    Observatório (que é rocha em volta) e longe da praia
  const pode = new Uint8Array(W * H);
  for (let y = 2; y < H - 2; y++)
    for (let x = 97; x < W - 2; x++) {
      if (rua[at(x, y)] !== RUA.FORA) continue;
      if (y >= costa(x) - 2) continue;
      if (x >= 205 && y <= 49) continue;
      let longe = true;
      for (let dy = -1; dy <= 1 && longe; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const k = at(x + dx, y + dy);
          if (bairro[k] || rua[k] === RUA.RIO) {
            longe = false;
            break;
          }
        }
      if (longe) pode[at(x, y)] = 1;
    }

  const predios: Predio[] = [];
  const enfeites: Enfeite[] = [];
  const usados = new Set<string>();
  let n = 0;
  const pinta = (x0: number, y0: number, x1: number, y1: number, v: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (pode[at(x, y)]) rua[at(x, y)] = v;
  };
  const todoLivre = (x0: number, y0: number, x1: number, y1: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (!pode[at(x, y)]) return false;
    return true;
  };
  const enfeite = (tipo: Enfeite['tipo'], x: number, y: number) => {
    enfeites.push({ id: `cidade-${tipo}-${n++}`, tipo, x, y });
    if (tipo === 'pinheiro' || tipo === 'cipreste' || tipo === 'lampiao' || tipo === 'vaso') rua[at(x, y)] = RUA.ARVORE;
    else if (tipo === 'banco') for (let k = 0; k < 3; k++) rua[at(x + k, y)] = RUA.BANCO;
    else if (tipo === 'fonte') for (let k = 0; k < 2; k++) rua[at(x + k, y)] = RUA.FONTE;
    else if (tipo === 'barris' || tipo === 'banca') for (let k = 0; k < (tipo === 'banca' ? 3 : 2); k++) rua[at(x + k, y)] = RUA.BANCA;
  };
  /** Um jeito de fachada que ainda não foi usado (cada casa com a sua cara). */
  const estiloNovo = (semente: number) => {
    for (let t = 0; t < 400; t++) {
      const s = semente * 7 + t * 13;
      const e = {
        teto: TETOS[Math.floor(sorte(s) * TETOS.length)]!,
        parede: PAREDES_TIPO[Math.floor(sorte(s + 1) * PAREDES_TIPO.length)]!,
        janela: JANELAS[Math.floor(sorte(s + 2) * JANELAS.length)]!,
        porta: PORTAS[Math.floor(sorte(s + 3) * PORTAS.length)]!,
      };
      const chave = `${e.teto}|${e.parede}|${e.janela}|${e.porta}`;
      if (!usados.has(chave)) {
        usados.add(chave);
        return e;
      }
    }
    return { teto: 'telha', parede: 'reboco', janela: 'veneziana', porta: 'tabuas' } as const;
  };
  const casa = (x: number, y0: number, w: number, semente: number) => {
    // y0 = a primeira linha do telhado; a base (sólida) tem 4 linhas embaixo dele
    const alto = 2;
    const h = 4;
    const y = y0 + alto;
    const porta = x + 1 + Math.floor(sorte(semente + 5) * (w - 2));
    for (let yy = y0; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) rua[at(xx, yy)] = RUA.PAREDE;
    predios.push({
      id: `cidade-${predios.length}`,
      nome: 'Casa da cidade',
      x, y, w, h, alto,
      tipo: 'fundo',
      jeito: 'cidade',
      telhado: TELHADOS[Math.floor(sorte(semente + 6) * TELHADOS.length)]!,
      parede: PAREDES[Math.floor(sorte(semente + 7) * PAREDES.length)]!,
      porta,
      estilo: estiloNovo(semente),
    });
  };

  // 2. as ruas da grade (a cada três, uma avenida de basalto)
  for (let y = 2; y < H - 2; y++)
    for (let x = 97; x < W - 2; x++) {
      if (!pode[at(x, y)]) continue;
      const rx = x % PASSO_X;
      const ry = y % PASSO_Y;
      if (rx < RUA_LARG || ry < RUA_LARG) {
        const avenida = (rx < RUA_LARG && Math.floor(x / PASSO_X) % 3 === 0) || (ry < RUA_LARG && Math.floor(y / PASSO_Y) % 3 === 0);
        rua[at(x, y)] = avenida ? (rx === 1 || ry === 1 ? RUA.BASALTO : RUA.PEDRA) : RUA.PEDRA;
      }
    }

  // 3. os quarteirões
  for (let by = 0; by * PASSO_Y < H; by++)
    for (let bx = Math.floor(97 / PASSO_X); bx * PASSO_X < W; bx++) {
      const X0 = bx * PASSO_X + RUA_LARG;
      const X1 = bx * PASSO_X + PASSO_X - 1;
      const Y0 = by * PASSO_Y + RUA_LARG;
      const Y1 = by * PASSO_Y + PASSO_Y - 1;
      if (X1 >= W - 2 || Y1 >= H - 2) {
        pinta(X0, Y0, Math.min(X1, W - 3), Math.min(Y1, H - 3), RUA.LAJOTA);
        continue;
      }
      const semente = bx * 131 + by * 17;
      if (!todoLivre(X0, Y0, X1, Y1)) {
        // o pedaço que sobra encostado num bairro: uma pracinha de lajota com uma árvore aqui e ali
        pinta(X0, Y0, X1, Y1, RUA.LAJOTA);
        for (let y = Y0 + 1; y < Y1; y += 3)
          for (let x = X0 + 1; x < X1; x += 4) if (todoLivre(x - 1, y - 1, x + 1, y + 1) && sorte(semente + x * 3 + y) < 0.35) enfeite(sorte(semente + x + y * 5) < 0.5 ? 'cipreste' : 'vaso', x, y);
        continue;
      }
      const tipo = sorte(semente);
      if (tipo < 0.12) {
        // a pracinha: chão de travertino, a fonte no meio, bancos e pinheiros nos cantos
        pinta(X0, Y0, X1, Y1, RUA.TRAVERTINO);
        enfeite('fonte', X0 + 4, Y0 + 3);
        enfeite('banco', X0 + 1, Y0 + 5);
        enfeite('banco', X0 + 6, Y0 + 5);
        enfeite('pinheiro', X0 + 1, Y0 + 1);
        enfeite('pinheiro', X1 - 1, Y0 + 1);
        enfeite('lampiao', X0 + 3, Y0 + 1);
      } else if (tipo < 0.2) {
        // o jardim: grama com ciprestes em fila
        pinta(X0, Y0, X1, Y1, RUA.GRAMA);
        for (let x = X0 + 1; x <= X1 - 1; x += 3) {
          enfeite('cipreste', x, Y0 + 1);
          if (x + 1 <= X1 - 1) enfeite('cipreste', x + 1, Y1 - 1);
        }
      } else if (tipo < 0.26) {
        // a feirinha: bancas e barris
        pinta(X0, Y0, X1, Y1, RUA.TERRA);
        enfeite('banca', X0 + 1, Y0 + 2);
        enfeite('banca', X0 + 6, Y0 + 2);
        enfeite('barris', X0 + 2, Y0 + 5);
        enfeite('banca', X0 + 5, Y0 + 5);
      } else {
        // as casas, coladas umas nas outras, com a calçada na frente (às vezes um beco no meio)
        pinta(X0, Y0, X1, Y1, RUA.CALCADA);
        const largura = X1 - X0 + 1;
        const corte = sorte(semente + 1);
        const pedacos: number[] = corte < 0.25 ? [largura] : corte < 0.5 ? [5, 5] : corte < 0.7 ? [4, 6] : corte < 0.85 ? [6, 4] : [4, -1, 5];
        let x = X0;
        for (const [i, w] of pedacos.entries()) {
          if (w < 0) {
            x += 1; // o beco
            continue;
          }
          casa(x, Y0, w, semente * 3 + i);
          x += w;
        }
        // na calçada da frente, um vaso ou um lampião às vezes
        if (sorte(semente + 9) < 0.4) enfeite('vaso', X0 + Math.floor(sorte(semente + 10) * largura), Y1);
      }
    }
  return { predios, enfeites };
}
