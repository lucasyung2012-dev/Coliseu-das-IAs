/**
 * O MAPA DO CÉU (Cap. 3 do Helios, o pátio à noite: o Helios ensina o Octavius a ler as estrelas;
 * refeito em 03/12/2026, rodada 2).
 * O Helios mostra a constelação no CARTÃO (em pé). No céu ela está GIRADA, de outro tamanho e em outro
 * lugar, no meio de muitas estrelas. Ache e toque as estrelas dela (as linhas vão ligando).
 * Estrela errada: perde um brilho (3; cada constelação lida devolve um). Ficou muito tempo sem achar: o Helios acende uma (dica). Só a
 * primeira dica de cada constelação é de graça; as outras gastam um brilho (rodada 3: esperar não ganha).
 * Cinco constelações, cada vez mais giradas e com mais estrelas em volta. Nas do meio para a frente
 * aparece também um ESPELHO dela (o desenho virado do avesso: girar não faz um virar o outro) para
 * enganar; e nas duas últimas o céu gira devagar (vai e volta), mudando o desenho enquanto você procura
 * (as estrelas da beirada se escondem um instante atrás do muro e voltam: as certas também, então sumir
 * não entrega nada; uma certa nunca fica escondida mais que um quarto do tempo).
 * Cada noite é diferente: o giro, o lugar e as estrelas em volta são sorteados.
 *
 * As medidas: o céu tem LARG unidades de largura e a mesma unidade na vertical (nada estica: o desenho
 * no céu é o do cartão, só girado). A altura depende da tela: `aspecto` = altura / largura do palco.
 */

export type Ponto = [number, number];
export const LARG = 16;
export const CONSTELACOES: { nome: string; pontos: Ponto[]; linhas: [number, number][] }[] = [
  { nome: 'A COROA', pontos: [[0, 0.6], [0.25, 0.2], [0.5, 0.5], [0.75, 0.2], [1, 0.6]], linhas: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  { nome: 'A LIRA', pontos: [[0.5, 0], [0.2, 0.45], [0.8, 0.45], [0.3, 1], [0.7, 1]], linhas: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 4]] },
  // (as três com espelho têm um lado só delas: as asas cruzam o pescoço bem perto da cabeça, o ferrão e o
  // cabo da Ursa dobram para um lado; o avesso fica longe de qualquer giro dela: veja diferencaEspelho)
  { nome: 'O CISNE', pontos: [[0.34, 0.15], [0.51, 0.34], [0.24, 1], [0, 0.71], [0.97, 0.16]], linhas: [[0, 1], [1, 2], [3, 1], [1, 4]] },
  { nome: 'O ESCORPIÃO', pontos: [[0, 0], [0.2, 0.22], [0.35, 0.6], [0.62, 0.72], [0.75, 1], [1, 0.5]], linhas: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] },
  { nome: 'A URSA', pontos: [[0, 0], [0, 0.3], [0.35, 0.32], [0.68, 0.36], [0.6, 1], [0.88, 0.9], [1, 0.4]], linhas: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
];
/** O espelho só entra se ficar pelo menos isto (em unidades do desenho) longe de todo giro da verdadeira. */
export const ESPELHO_MIN = 0.3;
/**
 * O quanto o avesso de um desenho fica longe dele, no melhor giro: centra os dois, gira o avesso e mede a
 * estrela que fica mais longe de qualquer estrela do outro (nos dois sentidos). 0 = girar faz um virar o outro.
 */
export function diferencaEspelho(pontos: Ponto[], passoGraus = 1): number {
  const cen = (A: Ponto[]): Ponto[] => {
    const cx = A.reduce((s, p) => s + p[0], 0) / A.length;
    const cy = A.reduce((s, p) => s + p[1], 0) / A.length;
    return A.map(([x, y]) => [x - cx, y - cy]);
  };
  const P = cen(pontos);
  const Q = cen(pontos.map(([x, y]) => [1 - x, y] as Ponto));
  const longe = (A: Ponto[], B: Ponto[]) => Math.max(...A.map((a) => Math.min(...B.map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])))));
  let melhor = Infinity;
  for (let g = 0; g < 360; g += passoGraus) {
    const a = (g * Math.PI) / 180;
    const R: Ponto[] = Q.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
    melhor = Math.min(melhor, Math.max(longe(P, R), longe(R, P)));
  }
  return melhor;
}
const espelhoLegivel = CONSTELACOES.map((c) => diferencaEspelho(c.pontos) >= ESPELHO_MIN);
/** Se a rodada põe o espelho no céu (só quando ele é bem diferente de todo giro da verdadeira). */
export const temEspelho = (r: number) => RODADAS[r]!.espelho && espelhoLegivel[RODADAS[r]!.c]!;
/** As rodadas: giro mínimo (graus), estrelas em volta, se tem o espelho e quanto o céu gira (vai e volta). */
export const RODADAS = [
  { c: 0, giro: [20, 45], falsas: 18, espelho: false, deriva: 0 },
  { c: 1, giro: [60, 120], falsas: 22, espelho: false, deriva: 0 },
  { c: 2, giro: [90, 180], falsas: 22, espelho: true, deriva: 0 },
  { c: 3, giro: [100, 200], falsas: 22, espelho: true, deriva: 26 },
  { c: 4, giro: [120, 240], falsas: 24, espelho: true, deriva: 32 },
] as const;
/** A primeira rodada com espelho (nela o cartão mostra, no começo, o desenho do avesso riscado). */
export const PRIMEIRO_ESPELHO = RODADAS.findIndex((_, r) => temEspelho(r));
/** Por quanto tempo (s) o cartão mostra o espelho riscado. */
export const AVISO_ESPELHO = 2.4;
/** Quanto o céu está girado agora (graus): vai e volta devagar. */
export const deriva = (r: number, t: number) => RODADAS[r]!.deriva * Math.sin(t * 0.5);
/** A altura do céu (em unidades) para um palco com este aspecto (altura / largura). */
export const alturaCeu = (aspecto: number) => LARG * aspecto;
/** O centro do céu, em volta do qual ele gira. */
export const pivo = (aspecto: number): Ponto => [LARG / 2, alturaCeu(aspecto) * 0.41];
/** Onde a estrela está no céu agora (com o giro da deriva). */
export function noCeu([x, y]: Ponto, ang: number, aspecto: number): Ponto {
  if (!ang) return [x, y];
  const [px, py] = pivo(aspecto);
  const a = (ang * Math.PI) / 180;
  const dx = x - px;
  const dy = y - py;
  return [px + dx * Math.cos(a) - dy * Math.sin(a), py + dx * Math.sin(a) + dy * Math.cos(a)];
}
export const dist = (p: Ponto, q: Ponto) => Math.hypot(p[0] - q[0], p[1] - q[1]);
/** Nenhuma estrela fica mais perto que isto de outra (os botões de toque não se encostam). */
export const PERTO = 0.92;
/** Uma estrela fica à vista pelo menos esta parte do vai e volta do céu. */
export const VISIVEL = 0.66;
export const BRILHOS = 3;
export const DICA_EM = 9; // segundos sem achar nada: a dica de graça
export const DICA_PAGA_EM = 12; // depois dela, a cada tanto sem achar: outra dica, que gasta um brilho

/**
 * Onde pode ter estrela: longe das bordas, abaixo do letreiro de cima e fora dos cantos de baixo
 * (o Helios com o cartão à esquerda, o Octavius à direita). Em frações da largura / altura do palco.
 */
export function livre([x, y]: Ponto, aspecto: number) {
  const H = alturaCeu(aspecto);
  const fx = x / LARG;
  const fy = y / H;
  if (fx < 0.035 || fx > 0.965 || fy < 0.13 || fy > 0.72) return false;
  if (fx < 0.31 && fy > 0.55) return false;
  if (fx > 0.83 && fy > 0.57) return false;
  return true;
}

function rnd(s: number): [number, number] {
  const n = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
  const m = Math.imul(n ^ (n >>> 13), 3266489917) >>> 0;
  return [((m ^ (m >>> 16)) >>> 0) / 4294967296, n];
}
function sorteio(semente: number) {
  let s = semente >>> 0;
  return () => {
    const [v, n] = rnd(s);
    s = n;
    return v;
  };
}

/** Um desenho (pontos de 0 a 1) girado, do tamanho `tam`, com o meio em `centro`; `avesso` vira de lado. */
export function colocar(pontos: Ponto[], giro: number, tam: number, centro: Ponto, avesso = false): Ponto[] {
  const a = (giro * Math.PI) / 180;
  return pontos.map(([x0, y]) => {
    const x = avesso ? 1 - x0 : x0;
    const dx = (x - 0.5) * tam;
    const dy = (y - 0.5) * tam;
    return [centro[0] + dx * Math.cos(a) - dy * Math.sin(a), centro[1] + dx * Math.sin(a) + dy * Math.cos(a)];
  });
}

export interface Ceu {
  verdadeiras: Ponto[];
  falsas: Ponto[]; // inclui o espelho (os primeiros, quando tem)
  espelho: number; // quantas das falsas são o espelho
  giro: number;
  tam: number;
}

/** O céu de uma rodada (sorteado pela semente; cabe na tela com este aspecto, também girando). */
export function montarCeu(r: number, semente: number, aspecto: number): Ceu {
  const R = RODADAS[r]!;
  const C = CONSTELACOES[R.c]!;
  const H = alturaCeu(aspecto);
  const rand = sorteio(semente * 31 + r * 7919 + 17);
  // o vai e volta amostrado no tempo (perto das pontas ele demora mais)
  const angs = R.deriva ? Array.from({ length: 64 }, (_, k) => R.deriva * Math.sin((k / 64) * Math.PI * 2)) : [0];
  /** Que parte do vai e volta a estrela fica à vista (1 = sempre). */
  const aVista = (p: Ponto) => angs.filter((a) => livre(noCeu(p, a, aspecto), aspecto)).length / angs.length;
  const cabe = (p: Ponto) => livre(p, aspecto) && aVista(p) >= VISIVEL;
  // nas que giram, pelo menos uma certa se esconde um pouco (senão, a que some seria sempre falsa)
  let exigeEsconde = R.deriva > 0;
  const tam = Math.min(3.6, Math.max(2.4, H * 0.36));
  const sinal = () => (rand() < 0.5 ? -1 : 1);
  // monta alguns céus e fica com o que tem mais estrelas em volta (numa tela baixa, um lugar ruim deixa pouca)
  let melhor: Ceu | null = null;
  let montados = 0;
  for (let tent = 0; tent < 400 && montados < 6; tent++) {
    const giro = sinal() * (R.giro[0] + rand() * (R.giro[1] - R.giro[0]));
    const centro: Ponto = [LARG * (0.2 + rand() * 0.6), H * (0.25 + rand() * 0.35)];
    const v = colocar(C.pontos, giro, tam, centro);
    if (!v.every(cabe)) continue;
    if (exigeEsconde && v.every((q) => aVista(q) === 1)) {
      if (tent > 200) exigeEsconde = false;
      continue;
    }
    const falsas: Ponto[] = [];
    let espelho = 0;
    if (temEspelho(r)) {
      let achou = false;
      for (let k = 0; k < 300 && !achou; k++) {
        const g2 = sinal() * (R.giro[0] + rand() * (R.giro[1] - R.giro[0]));
        const c2: Ponto = [LARG * (0.15 + rand() * 0.7), H * (0.25 + rand() * 0.35)];
        const m = colocar(C.pontos, g2, tam, c2, true);
        if (m.every(cabe) && m.every((p) => v.every((q) => dist(p, q) >= PERTO * 1.6))) {
          falsas.push(...m);
          espelho = m.length;
          achou = true;
        }
      }
      if (!achou) continue;
    }
    const todas = () => [...v, ...falsas];
    for (let k = 0; k < 6000 && falsas.length - espelho < R.falsas; k++) {
      const p: Ponto = [rand() * LARG, rand() * H];
      // as falsas: as mesmas regras das certas (se escondem um pouco, nunca muito)
      if (cabe(p) && todas().every((q) => dist(p, q) >= PERTO) && v.every((q) => dist(p, q) >= PERTO * 1.15)) falsas.push(p);
    }
    montados++;
    if (!melhor || falsas.length > melhor.falsas.length) melhor = { verdadeiras: v, falsas, espelho, giro, tam };
    if (falsas.length - espelho >= R.falsas) break;
  }
  if (melhor) return melhor;
  // (não acontece nas telas de verdade; por garantia, um céu simples)
  return { verdadeiras: colocar(C.pontos, R.giro[0], 2.4, [LARG / 2, H * 0.4]), falsas: [], espelho: 0, giro: R.giro[0], tam: 2.4 };
}

/** O tamanho de cada estrela no céu (px): o mesmo sorteio para verdadeiras e falsas. */
export function tamanho(semente: number, r: number, k: number) {
  const [v] = rnd((semente ^ (r * 2654435761)) + k * 40503);
  return [8, 10, 12, 14, 16][Math.floor(v * 5)]!;
}

export type Aviso = 'achou' | 'errou' | 'completou' | 'dica' | 'dica-paga' | 'acabou';
/** Por que o último brilho apagou: estrela falsa, o espelho, ou dicas demais. */
export type Erro = 'falsa' | 'espelho' | 'dicas';
export interface Jogo {
  t: number;
  rodada: number;
  achadas: number[];
  brilhos: number;
  ultimoAcerto: number;
  /** Quando a rodada começou (o aviso do espelho aparece no começo). */
  inicio: number;
  dicas: number[];
  completouEm: number | null;
  semente: number;
  erro: Erro | null;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

export function novoJogo(semente?: number, rodada = 0): Jogo {
  return { t: 0, rodada, achadas: [], brilhos: BRILHOS, ultimoAcerto: 0, inicio: 0, dicas: [], completouEm: null, semente: (semente ?? Math.floor(Math.random() * 1e9)) >>> 0, erro: null, avisos: [], fim: null };
}

/** toque: { v: índice da verdadeira } ou { f: índice da falsa (espelho: se é do desenho do avesso) } */
export function passo(j0: Jogo, toque: { v: number } | { f: number; espelho?: boolean } | null, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  const n = CONSTELACOES[RODADAS[j.rodada]!.c]!.pontos.length;

  if (j.completouEm !== null) {
    if (j.t - j.completouEm > 1.6) {
      if (j.rodada + 1 >= RODADAS.length) {
        j.fim = 'ganhou';
        avisar('acabou');
        return j;
      }
      j.rodada++;
      j.achadas = [];
      j.dicas = [];
      j.completouEm = null;
      j.ultimoAcerto = j.t;
      j.inicio = j.t;
    }
    return j;
  }

  if (toque) {
    if ('v' in toque) {
      if (!j.achadas.includes(toque.v)) {
        j.achadas = [...j.achadas, toque.v];
        j.ultimoAcerto = j.t;
        avisar('achou');
        if (j.achadas.length >= n) {
          j.completouEm = j.t;
          // a constelação lida devolve um brilho (quem erra pouco não se perde no fim)
          j.brilhos = Math.min(BRILHOS, j.brilhos + 1);
          avisar('completou');
        }
      }
    } else {
      j.brilhos--;
      j.erro = toque.espelho ? 'espelho' : 'falsa';
      avisar('errou');
      if (j.brilhos <= 0) {
        j.fim = 'perdeu';
        avisar('acabou');
        return j;
      }
    }
  }
  // a dica do Helios: a primeira de graça; as outras gastam um brilho
  const paga = j.dicas.length > 0;
  if (j.t - j.ultimoAcerto > (paga ? DICA_PAGA_EM : DICA_EM)) {
    const falta = Array.from({ length: n }, (_, k) => k).find((k) => !j.achadas.includes(k) && !j.dicas.includes(k));
    if (falta !== undefined) {
      j.dicas = [...j.dicas, falta];
      if (paga) {
        j.brilhos--;
        j.erro = 'dicas';
        avisar('dica-paga');
        if (j.brilhos <= 0) {
          j.fim = 'perdeu';
          avisar('acabou');
          return j;
        }
      } else avisar('dica');
    }
    j.ultimoAcerto = j.t;
  }
  return j;
}
