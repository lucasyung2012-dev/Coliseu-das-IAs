/**
 * A CORRENTE DE LIVROS (Cap. 1 do Cassius, o salão da biblioteca pegando fogo; refeito em 03/12/2026).
 * O teto do salão pegou fogo e as chamas DESCEM pela estante alta. No chão, ao pé da estante, o
 * alçapão está aberto: a escada de pedra desce para as catacumbas e a Lívia, nos degraus, recebe
 * os livros (a cena seguinte, c1-alcapao, é ela descendo com eles).
 * Na lógica, a prateleira 0 é a de cima (a primeira que o fogo pega) e o alçapão fica depois da
 * última (y = PRATELEIRAS + 0,4): "y" cresce para baixo, do teto até o chão.
 *  - Cada uma das três colunas da estante queima num ritmo (onde tem mais papel, mais rápido).
 *  - Toque num livro: o Cassius corre a escada até ele, pega e leva ao alçapão. Um livro por vez.
 *  - TOMO (grande) pesa: ele anda devagar. LIVRO DOURADO: os 3 precisam ser salvos.
 *  - Livro tremendo: o fogo está chegando nele.
 *  - BRASAS caem do teto: um ponto pisca antes e a brasa cai ali, e fica queimando um instante.
 *    Quase sempre mira o livro que você está indo buscar e cai JUSTO quando você chegaria (quem não
 *    troca de livro leva a brasa e perde um coração). Quem já leva um livro não se queima (o caminho
 *    até o alçapão é automático), e a brasa não mira o caminho dele.
 *  - TRÊS FASES: 1) só o fogo, para aprender as colunas; 2) começam as brasas; 3) o fogo desce
 *    mais rápido e as brasas vêm mais seguidas.
 * Ganha quem salvar os 3 dourados e pelo menos META livros.
 * Cada tentativa tem outra estante (livros, dourados, ritmo do fogo e brasas sorteados); só valem
 * estantes em que pegar sempre o de cima PERDE, "dourados primeiro e depois o de cima" PERDE,
 * ignorar a brasa PERDE, e o jogador atento e duas pessoas "de verdade" ganham.
 */

export type TipoLivro = 'normal' | 'tomo' | 'ouro';
export interface Livro {
  id: number;
  r: number; // prateleira (0 = a de cima, a primeira que o fogo pega)
  c: number; // coluna (x)
  tipo: TipoLivro;
}

export const PRATELEIRAS = 5;
export const LARGURA = 6;
export const COLUNAS = 3;
export const ALCAPAO = { x: 5.5, y: PRATELEIRAS + 0.4 };
export const VEL = 3.2;
export const VEL_LEVA = 2.5; // levando um livro, ele anda mais devagar
export const VEL_TOMO = 1.8;
export const POR_PRATELEIRA = 14; // segundos para o fogo descer uma prateleira (no ritmo 1)
export const FALTA_PERMITIDA = 5; // quantos livros podem queimar (sem contar os dourados)
export const AVISO_BRASA = 1.6; // aviso da brasa que mira um livro parado
export const AVISO_MIN = 1.1; // a brasa que mira o seu livro avisa pelo menos isso antes
export const ESPERA_BRASA = 2.5; // quanto a brasa espera você ir buscar um livro longe
/** a brasa nunca rouba um livro: depois que ela apaga, ainda sobra esse tempo para ir buscá-lo */
export const DEPOIS_BRASA = 2;
export const RAIO_BRASA = 0.75;
export const QUEIMA_BRASA = 1.0; // depois de cair, a brasa fica queimando ali esse tempo (só se vê)
export const FERE_BRASA = 0.35; // queima quem estiver ali na hora que ela cai (e logo depois)
export const FOGO_INICIO = 8; // segundos antes do fogo começar a descer (a primeira leva é mais calma)
/** As três fases: 1) só o fogo (aprende as colunas); 2) começam as brasas; 3) o fogo aperta e as brasas vêm mais. */
export const FASE2 = 15;
export const FASE3 = 40;
export const ACELERA = 1.3; // na fase 3 o fogo desce 30% mais rápido
export const fase = (t: number) => (t < FASE2 ? 1 : t < FASE3 ? 2 : 3);
/** Quanto o fogo já desceu (em segundos de "ritmo 1"), contando a aceleração da fase 3. */
const avanco = (t: number) => (t < FOGO_INICIO ? 0 : t < FASE3 ? t - FOGO_INICIO : FASE3 - FOGO_INICIO + (t - FASE3) * ACELERA);
const avancoInv = (a: number) => (a <= FASE3 - FOGO_INICIO ? FOGO_INICIO + a : FASE3 + (a - (FASE3 - FOGO_INICIO)) / ACELERA);

export const colunaDe = (c: number) => Math.max(0, Math.min(COLUNAS - 1, Math.floor((c / LARGURA) * COLUNAS)));
export const yDe = (r: number) => r + 0.5;

export function sorteio(semente: number) {
  let s = (Math.abs(Math.floor(semente)) % 2147483646) + 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export interface Estante {
  livros: Livro[];
  /** o ritmo do fogo em cada coluna */
  ritmo: number[];
  /** quando cada brasa cai (segundos) e se ela mira o livro que você vai buscar (senão, o mais ameaçado) */
  brasas: number[];
  mira: boolean[];
  meta: number;
}

export const VAGAS = [0.55, 1.75, 3.0, 4.2, 5.4];

export function montar(semente: number): Estante {
  const rnd = sorteio(semente);
  const ritmos = [2.0, 1.05, 0.55];
  for (let k = ritmos.length - 1; k > 0; k--) {
    const i = Math.floor(rnd() * (k + 1));
    [ritmos[k], ritmos[i]] = [ritmos[i]!, ritmos[k]!];
  }
  const livros: Livro[] = [];
  for (let r = 0; r < PRATELEIRAS; r++) {
    const quantos = r === 0 ? 3 + (rnd() < 0.5 ? 1 : 0) : 4 + (rnd() < 0.5 ? 1 : 0);
    const livres = [...VAGAS];
    for (let k = 0; k < quantos; k++) {
      const c = livres.splice(Math.floor(rnd() * livres.length), 1)[0]! + (rnd() - 0.5) * 0.3;
      livros.push({ id: 0, r, c, tipo: rnd() < 0.15 ? 'tomo' : 'normal' });
    }
  }
  // os dourados: um embaixo (perto do alçapão) na coluna mais rápida; os outros dois nas colunas
  // mais lentas, mais em cima (quem corre atrás deles primeiro deixa a coluna rápida queimar)
  const rapida = ritmos.indexOf(Math.max(...ritmos));
  const baixo = livros.filter((l) => l.r >= 3 && colunaDe(l.c) === rapida);
  const escolhido = baixo[Math.floor(rnd() * baixo.length)] ?? livros.filter((l) => l.r >= 3)[0]!;
  escolhido.tipo = 'ouro';
  for (let n = 0; n < 2; n++) {
    const livres = (lentas: boolean) =>
      livros.filter((l) => l.tipo !== 'ouro' && l.r <= 2 && (!lentas || colunaDe(l.c) !== rapida) && !livros.some((o) => o.tipo === 'ouro' && o.r === l.r));
    const resto = livres(true).length ? livres(true) : livres(false);
    resto[Math.floor(rnd() * resto.length)]!.tipo = 'ouro';
  }
  livros.sort((a, b) => a.r - b.r || a.c - b.c).forEach((l, id) => (l.id = id));
  const brasas: number[] = [];
  const mira: boolean[] = [];
  for (let t = FASE2 + 0.5 + rnd() * 1.5; t < 150; t += t < FASE3 ? 4.6 + rnd() * 1.4 : 3.6 + rnd() * 1.0) {
    brasas.push(t);
    mira.push(rnd() < (t < FASE3 ? 0.8 : 0.9));
  }
  return { livros, ritmo: ritmos, brasas, mira, meta: livros.length - FALTA_PERMITIDA };
}

/** Até onde o fogo chegou numa coluna (em prateleiras, contando do teto). */
export const fogoNa = (e: Estante, col: number, t: number) => (avanco(t) / POR_PRATELEIRA) * e.ritmo[col]! - 0.3;
// o dourado tem capa de couro grosso: aguenta o fogo um pouco mais
const limite = (l: Livro) => l.r + (l.tipo === 'ouro' ? 0.7 : 0.35);
export const queimada = (e: Estante, l: Livro, t: number) => fogoNa(e, colunaDe(l.c), t) >= limite(l);
export const tremendo = (e: Estante, l: Livro, t: number) => !queimada(e, l, t) && fogoNa(e, colunaDe(l.c), t) >= limite(l) - 0.8;
/** Quando o livro queima (segundos). */
export const queimaEm = (e: Estante, l: Livro) => avancoInv(((limite(l) + 0.3) / e.ritmo[colunaDe(l.c)]!) * POR_PRATELEIRA);

export type Aviso = 'pegou' | 'salvou' | 'queimou' | 'brasa' | 'ai' | 'acabou' | 'fase';

export interface Jogo {
  t: number;
  estante: Estante;
  x: number;
  y: number;
  alvo: number | null; // livro que vai buscar
  carregando: number | null;
  salvos: number[];
  perdidos: number[];
  brasaProx: number;
  /** a brasa avisando agora: onde vai cair (de: quando começou a piscar) */
  mira: { r: number; c: number; de: number; cai: number; caiu: boolean; acertou: boolean } | null;
  vidas: number;
  avisos: { tipo: Aviso; t: number; r?: number; c?: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

export const disponivel = (j: Jogo, id: number) => !j.salvos.includes(id) && !j.perdidos.includes(id) && j.carregando !== id;
export const ourosSalvos = (j: Jogo) => j.salvos.filter((id) => j.estante.livros[id]!.tipo === 'ouro').length;
/** A brasa que está avisando agora (o ponto pisca). */
export const brasaAvisando = (j: Jogo) => j.mira;

const naCaixa = (x: number, y: number, r: number, c: number, folga = 0) => Math.abs(y - yDe(r)) < 0.55 + folga && Math.abs(x - c) < RAIO_BRASA + folga;
/** O caminho de agora (até o livro ou até o alçapão) passa pela caixa da brasa? */
function noCaminho(j: Jogo, r: number, c: number) {
  const destino = j.carregando !== null ? ALCAPAO : j.alvo !== null ? { x: j.estante.livros[j.alvo]!.c, y: yDe(j.estante.livros[j.alvo]!.r) } : null;
  if (!destino) return naCaixa(j.x, j.y, r, c, 0.3);
  for (let k = 0; k <= 20; k++) {
    const f = k / 20;
    if (naCaixa(j.x + (destino.x - j.x) * f, j.y + (destino.y - j.y) * f, r, c, 0.3)) return true;
  }
  return false;
}

/** Onde mira a brasa que não vai no seu livro: um dos livros mais ameaçados (nunca um dourado) fora do seu caminho. */
function mirarAmeacado(j: Jogo): { r: number; c: number } | null {
  const e = j.estante;
  const vivos = e.livros.filter((l) => disponivel(j, l.id) && l.id !== j.alvo && l.tipo !== 'ouro' && !queimada(e, l, j.t + AVISO_BRASA + QUEIMA_BRASA + DEPOIS_BRASA) && !noCaminho(j, l.r, l.c));
  // um dos três mais ameaçados (varia de uma brasa para outra: não cai sempre no mesmo lugar)
  vivos.sort((a, b) => queimaEm(e, a) - queimaEm(e, b));
  const l = vivos[j.brasaProx % Math.min(3, vivos.length || 1)];
  return l ? { r: l.r, c: l.c } : null;
}

export function passo(j0: Jogo, escolher: number | null, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const e = j.estante;
  const avisar = (tipo: Aviso, r?: number, c?: number) => (j.avisos = [...j.avisos, { tipo, t: j.t, r, c }]);
  if (fase(j.t) !== fase(j0.t)) avisar('fase');

  if (escolher !== null && j.carregando === null && disponivel(j, escolher) && !queimada(e, e.livros[escolher]!, j.t)) j.alvo = escolher;

  // o fogo queima os livros que alcança
  for (const l of e.livros) {
    if (disponivel(j, l.id) && queimada(e, l, j.t)) {
      j.perdidos = [...j.perdidos, l.id];
      if (j.alvo === l.id) j.alvo = null;
      avisar('queimou', l.r, l.c);
    }
  }

  // anda: até o livro, ou de volta ao alçapão com ele
  const destino = j.carregando !== null ? ALCAPAO : j.alvo !== null ? { x: e.livros[j.alvo]!.c, y: yDe(e.livros[j.alvo]!.r) } : null;
  if (destino) {
    const vel = j.carregando === null ? VEL : e.livros[j.carregando]!.tipo === 'tomo' ? VEL_TOMO : VEL_LEVA;
    const dx = destino.x - j.x;
    const dy = destino.y - j.y;
    const d = Math.hypot(dx, dy);
    const anda = vel * dt;
    if (d <= anda) {
      j.x = destino.x;
      j.y = destino.y;
      if (j.carregando !== null) {
        j.salvos = [...j.salvos, j.carregando];
        j.carregando = null;
        avisar('salvou');
      } else if (j.alvo !== null) {
        j.carregando = j.alvo;
        j.alvo = null;
        avisar('pegou');
      }
    } else {
      j.x += (dx / d) * anda;
      j.y += (dy / d) * anda;
    }
  }

  // as brasas: começam a avisar (mirando), caem e ficam queimando ali um instante.
  // A que mira o seu livro espera você ir buscar um longe e cai bem quando você chegaria.
  const tb = e.brasas[j.brasaProx];
  if (tb !== undefined && !j.mira && j.t >= tb - AVISO_BRASA) {
    const alvo = j.alvo !== null ? e.livros[j.alvo]! : null;
    const eta = alvo ? Math.hypot(alvo.c - j.x, yDe(alvo.r) - j.y) / VEL : 0;
    const esperou = j.t - (tb - AVISO_BRASA);
    if (e.mira[j.brasaProx] && alvo && eta >= AVISO_MIN && !queimada(e, alvo, j.t + eta + QUEIMA_BRASA + DEPOIS_BRASA * (alvo.tipo === 'ouro' ? 4 : 1))) {
      j.mira = { r: alvo.r, c: alvo.c, de: j.t, cai: j.t + eta - 0.15, caiu: false, acertou: false };
      j.brasaProx++;
    } else if (!e.mira[j.brasaProx] || esperou >= ESPERA_BRASA) {
      const m = mirarAmeacado(j);
      if (m) j.mira = { ...m, de: j.t, cai: j.t + AVISO_BRASA, caiu: false, acertou: false };
      j.brasaProx++;
    }
  }
  if (j.mira && j.t >= j.mira.cai) {
    let b = j.mira;
    if (!b.caiu) {
      b = j.mira = { ...b, caiu: true };
      avisar('brasa', b.r, b.c);
    }
    if (j.t >= b.cai + QUEIMA_BRASA) j.mira = null;
    else if (!b.acertou && j.t < b.cai + FERE_BRASA && j.carregando === null && naCaixa(j.x, j.y, b.r, b.c)) {
      j.mira = { ...b, acertou: true };
      j.vidas--;
      avisar('ai', b.r, b.c);
      j.alvo = null;
    }
  }

  if (j.vidas <= 0) {
    j.fim = 'perdeu';
    return j;
  }
  const restam = e.livros.filter((l) => disponivel(j, l.id)).length;
  const ouroPerdido = j.perdidos.some((id) => e.livros[id]!.tipo === 'ouro');
  if (ouroPerdido || e.livros.length - j.perdidos.length < e.meta) {
    j.fim = 'perdeu';
    avisar('acabou');
  } else if (ourosSalvos(j) === 3 && j.salvos.length >= e.meta) {
    j.fim = 'ganhou';
    j.mira = null;
    avisar('acabou');
  } else if (restam === 0 && j.carregando === null) {
    j.fim = j.salvos.length >= e.meta ? 'ganhou' : 'perdeu';
    avisar('acabou');
  }
  return j;
}

// ---- os jogadores de teste (também escolhem quais estantes valem) ----
export type Jogador = (j: Jogo) => number | null;
const longeDaBrasa = (j: Jogo, l: Livro) => !j.mira || l.r !== j.mira.r || Math.abs(l.c - j.mira.c) > 1.3;
/** Atento: busca o livro que vai queimar antes (dourado na frente se ainda dá tempo) e foge da brasa. */
export const atento: Jogador = (j) => {
  const e = j.estante;
  if (j.carregando !== null) return null;
  if (j.alvo !== null && longeDaBrasa(j, e.livros[j.alvo]!)) return null;
  const vivos = e.livros.filter((l) => disponivel(j, l.id) && longeDaBrasa(j, l));
  // quanto tempo sobra para cada um (descontando a ida até ele)
  const folga = (l: Livro) => queimaEm(e, l) - j.t - Math.hypot(l.c - j.x, yDe(l.r) - j.y) / VEL;
  const possiveis = vivos.filter((l) => folga(l) > 0.2);
  possiveis.sort((a, b) => folga(a) - (a.tipo === 'ouro' ? 6 : 0) - (folga(b) - (b.tipo === 'ouro' ? 6 : 0)));
  const l = possiveis[0];
  return l ? l.id : null;
};
const deCima = (j: Jogo, ouroAntes: boolean, desvia: boolean) => {
  if (j.carregando !== null) return null;
  if (j.alvo !== null && (!desvia || longeDaBrasa(j, j.estante.livros[j.alvo]!))) return null;
  const vivos = j.estante.livros.filter((l) => disponivel(j, l.id) && !queimada(j.estante, l, j.t) && (!desvia || longeDaBrasa(j, l)));
  const l = vivos.sort((a, b) => (ouroAntes ? (a.tipo === 'ouro' ? 0 : 1) - (b.tipo === 'ouro' ? 0 : 1) : 0) || a.r - b.r || a.c - b.c)[0];
  return l ? l.id : null;
};
/** Sempre o de cima, onde o fogo chega primeiro (não olha o ritmo das colunas nem a brasa). */
export const deBaixo: Jogador = (j) => deCima(j, false, false);
/** Regra fixa: os dourados primeiro, depois sempre o de cima; nunca desvia da brasa. */
export const ourosDepoisCima: Jogador = (j) => deCima(j, true, false);
/** A mesma regra fixa, mas fugindo da brasa (não lê o ritmo das colunas). */
export const ourosDepoisCimaDesvia: Jogador = (j) => deCima(j, true, true);
/** Sempre o que vai queimar antes, sem olhar a brasa. */
export const semOlharBrasa: Jogador = (j) => {
  if (j.carregando !== null || j.alvo !== null) return null;
  const e = j.estante;
  const l = e.livros.filter((l) => disponivel(j, l.id) && !queimada(e, l, j.t)).sort((a, b) => queimaEm(e, a) - queimaEm(e, b))[0];
  return l ? l.id : null;
};

/** Dourados primeiro, depois o que vai queimar antes, sem olhar a brasa. */
export const ourosDepoisQueimaSemBrasa: Jogador = (j) => {
  if (j.carregando !== null || j.alvo !== null) return null;
  const e = j.estante;
  const l = e.livros
    .filter((l) => disponivel(j, l.id) && !queimada(e, l, j.t))
    .sort((a, b) => (a.tipo === 'ouro' ? 0 : 1) - (b.tipo === 'ouro' ? 0 : 1) || queimaEm(e, a) - queimaEm(e, b))[0];
  return l ? l.id : null;
};
/** Só corre atrás do livro que já está tremendo (o mais perto), e foge da brasa. Não planeja nada. */
export const soTremendo: Jogador = (j) => {
  const e = j.estante;
  if (j.carregando !== null) return null;
  if (j.alvo !== null && longeDaBrasa(j, e.livros[j.alvo]!)) return null;
  const l = e.livros
    .filter((l) => disponivel(j, l.id) && tremendo(e, l, j.t) && longeDaBrasa(j, l))
    .sort((a, b) => Math.hypot(a.c - j.x, yDe(a.r) - j.y) - Math.hypot(b.c - j.x, yDe(b.r) - j.y))[0];
  return l ? l.id : null;
};

/** Gente de verdade: demora meio segundo para ver a brasa e para escolher, erra um pouco a conta de
 * quanto falta para o fogo chegar e às vezes toca no livro "errado" (mas que ainda dá tempo). */
export function humano(semente: number, reacao = 0.5, ruido = 0.2, erro = 0.08, bonusOuro = 6): Jogador {
  const rnd = sorteio(semente * 13 + 5);
  let decide = 0;
  let viuMira = -1;
  let livre = -1;
  const estima = new Map<number, number>();
  return (j) => {
    const e = j.estante;
    if (j.mira) {
      if (viuMira < 0) viuMira = j.t;
    } else viuMira = -1;
    const ve = j.mira && j.t - viuMira >= reacao;
    const perto = (l: Livro) => !!(ve && j.mira && l.r === j.mira.r && Math.abs(l.c - j.mira.c) < 1.3);
    if (j.carregando !== null) {
      livre = -1;
      return null;
    }
    if (livre < 0) livre = j.t;
    if (j.alvo !== null && !perto(e.livros[j.alvo]!)) return null;
    if (j.alvo === null && j.t - livre < reacao * 0.6) return null;
    if (j.t < decide && !(j.alvo !== null && perto(e.livros[j.alvo]!))) return null;
    decide = j.t + reacao;
    // quanto ela acha que sobra (a conta erra um pouco) e a prioridade (o dourado vem na frente)
    const sobra = (l: Livro) => {
      if (!estima.has(l.id)) estima.set(l.id, 1 + (rnd() - 0.5) * 2 * ruido);
      return (queimaEm(e, l) - j.t) * estima.get(l.id)! - Math.hypot(l.c - j.x, yDe(l.r) - j.y) / VEL;
    };
    const valor = (l: Livro) => sobra(l) - (l.tipo === 'ouro' ? bonusOuro : 0);
    // (só desiste do livro que acha que não dá mais tempo; o dourado tremendo ela não esquece)
    const ok = e.livros.filter((l) => disponivel(j, l.id) && !queimada(e, l, j.t) && !perto(l) && sobra(l) > -0.5).sort((a, b) => valor(a) - valor(b));
    if (!ok.length) return null;
    return (rnd() < erro ? ok[Math.floor(rnd() * ok.length)]! : ok[0]!).id;
  };
}

export function jogarAte(j: Jogo, quem: Jogador, dt = 1 / 30): Jogo {
  for (let k = 0; k < 240 / dt && !j.fim; k++) j = passo(j, quem(j), dt);
  return j;
}

export const inicio = (estante: Estante): Jogo => ({
  t: 0,
  estante,
  x: ALCAPAO.x,
  y: ALCAPAO.y,
  alvo: null,
  carregando: null,
  salvos: [],
  perdidos: [],
  brasaProx: 0,
  mira: null,
  vidas: 3,
  avisos: [],
  fim: null,
});

/** Uma estante nova. Só vale se o atento e duas pessoas ganham, e perdem as regras fixas e quem não olha a brasa. */
export function novoJogo(semente = Math.floor(Math.random() * 1e9)): Jogo {
  /** se nenhuma estante passar em tudo (muito raro), fica a primeira que é justa (o atento e as duas pessoas ganham, pegar sempre o de cima perde) */
  let reserva: Estante | null = null;
  const pessoasGanham = (e: Estante) => [1, 2].every((h) => jogarAte(inicio(e), humano(semente + h, 0.6, 0.25, 0.1)).fim === 'ganhou');
  for (let k = 0; k < 400; k++) {
    const e = montar(semente + k * 7919);
    if (!reserva && jogarAte(inicio(e), atento).fim === 'ganhou' && jogarAte(inicio(e), deBaixo).fim === 'perdeu' && pessoasGanham(e)) reserva = e;
    const ok =
      jogarAte(inicio(e), atento).fim === 'ganhou' &&
      jogarAte(inicio(e), deBaixo).fim === 'perdeu' &&
      jogarAte(inicio(e), ourosDepoisCima).fim === 'perdeu' &&
      jogarAte(inicio(e), ourosDepoisCimaDesvia).fim === 'perdeu' &&
      jogarAte(inicio(e), semOlharBrasa).fim === 'perdeu' &&
      jogarAte(inicio(e), ourosDepoisQueimaSemBrasa).fim === 'perdeu' &&
      jogarAte(inicio(e), soTremendo).fim === 'perdeu' &&
      pessoasGanham(e);
    if (ok) return inicio(e);
  }
  return inicio(reserva ?? montar(semente));
}
