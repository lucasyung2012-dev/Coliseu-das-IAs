/**
 * A CORRENTE DE LIVROS (Cap. 1 do Cassius, o salão da biblioteca pegando fogo; refeito em 03/12/2026).
 * Uma estante alta com escada de correr. O fogo sobe de baixo, mas NÃO sobe igual: cada uma das três
 * colunas da estante queima num ritmo (onde tem mais papel, mais rápido).
 *  - Toque num livro: o Cassius corre a escada até ele, pega e sobe até o alçapão, onde a Lívia
 *    recebe. Um livro por vez.
 *  - TOMO (grande) pesa: ele sobe devagar. LIVRO DOURADO: os 3 precisam ser salvos, e um deles
 *    sempre fica no alto da coluna que queima mais rápido (ir buscar custa os de baixo).
 *  - Livro tremendo: o fogo está chegando nele.
 *  - BRASAS: um ponto pisca antes e a brasa cai ali, e fica queimando um instante. Quase sempre
 *    mira o livro que você está indo buscar (às vezes o mais ameaçado). Estar ali queima: perde um
 *    coração e o livro que levava cai.
 *  - TRÊS FASES (03/12): 1) só o fogo, para aprender as colunas; 2) começam as brasas; 3) o fogo
 *    sobe 30% mais rápido e as brasas vêm mais seguidas.
 * Ganha quem salvar os 3 dourados e pelo menos META livros (aí a Lívia fecha o alçapão).
 * (Round 2) Cada tentativa tem outra estante (livros, dourados, ritmo do fogo e brasas sorteados);
 * só valem estantes em que pegar sempre o de baixo PERDE, ignorar a brasa PERDE, e o jogador atento
 * e duas pessoas "de verdade" (reação de 0,6 s, contas erradas) ganham.
 */

export type TipoLivro = 'normal' | 'tomo' | 'ouro';
export interface Livro {
  id: number;
  r: number; // prateleira (0 = embaixo)
  c: number; // coluna (x)
  tipo: TipoLivro;
}

export const PRATELEIRAS = 5;
export const LARGURA = 6;
export const COLUNAS = 3;
export const ALCAPAO = { x: 5.5, y: PRATELEIRAS + 0.4 };
export const VEL = 3.5;
export const VEL_TOMO = 2.2;
export const POR_PRATELEIRA = 14; // segundos para o fogo subir uma prateleira (no ritmo 1)
export const FALTA_PERMITIDA = 5; // quantos livros podem queimar (sem contar os dourados)
export const AVISO_BRASA = 1.6;
export const RAIO_BRASA = 0.75;
export const QUEIMA_BRASA = 1.1; // depois de cair, a brasa fica queimando ali esse tempo
export const FOGO_INICIO = 8; // segundos antes do fogo começar a subir (a primeira leva é mais calma)
/** As três fases: 1) só o fogo (aprende as colunas); 2) começam as brasas; 3) o fogo aperta e as brasas vêm mais. */
export const FASE2 = 16;
export const FASE3 = 34;
export const ACELERA = 1.3; // na fase 3 o fogo sobe 30% mais rápido
export const fase = (t: number) => (t < FASE2 ? 1 : t < FASE3 ? 2 : 3);
/** Quanto o fogo já subiu (em segundos de "ritmo 1"), contando a aceleração da fase 3. */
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

export function montar(semente: number): Estante {
  const rnd = sorteio(semente);
  const ritmos = [1.5, 1.05, 0.72];
  for (let k = ritmos.length - 1; k > 0; k--) {
    const i = Math.floor(rnd() * (k + 1));
    [ritmos[k], ritmos[i]] = [ritmos[i]!, ritmos[k]!];
  }
  const vagas = [0.55, 1.75, 3.0, 4.2, 5.4];
  const livros: Livro[] = [];
  for (let r = 0; r < PRATELEIRAS; r++) {
    const quantos = r === PRATELEIRAS - 1 ? 3 : 3 + (rnd() < 0.5 ? 1 : 0);
    const livres = [...vagas];
    for (let k = 0; k < quantos; k++) {
      const c = livres.splice(Math.floor(rnd() * livres.length), 1)[0]! + (rnd() - 0.5) * 0.3;
      livros.push({ id: 0, r, c, tipo: rnd() < 0.16 ? 'tomo' : 'normal' });
    }
  }
  // os dourados: um no alto da coluna mais rápida; os outros dois sorteados mais embaixo
  const rapida = ritmos.indexOf(Math.max(...ritmos));
  const alto = livros.filter((l) => l.r >= 3 && colunaDe(l.c) === rapida);
  const escolhido = alto[Math.floor(rnd() * alto.length)] ?? livros.filter((l) => l.r >= 3)[0]!;
  escolhido.tipo = 'ouro';
  for (let n = 0; n < 2; n++) {
    const resto = livros.filter((l) => l.tipo !== 'ouro' && l.r <= 2 && !livros.some((o) => o.tipo === 'ouro' && o.r === l.r));
    resto[Math.floor(rnd() * resto.length)]!.tipo = 'ouro';
  }
  livros.sort((a, b) => a.r - b.r || a.c - b.c).forEach((l, id) => (l.id = id));
  const brasas: number[] = [];
  const mira: boolean[] = [];
  for (let t = FASE2 + 0.5 + rnd() * 1.5; t < 120; t += t < FASE3 ? 3.8 + rnd() * 1.2 : 3.0 + rnd() * 0.8) {
    brasas.push(t);
    mira.push(rnd() < (t < FASE3 ? 0.75 : 0.9));
  }
  return { livros, ritmo: ritmos, brasas, mira, meta: livros.length - FALTA_PERMITIDA };
}

/** Até onde o fogo chegou numa coluna (em prateleiras). */
export const fogoNa = (e: Estante, col: number, t: number) => (avanco(t) / POR_PRATELEIRA) * e.ritmo[col]! - 0.3;
const limite = (l: Livro) => l.r + 0.35;
export const queimada = (e: Estante, l: Livro, t: number) => fogoNa(e, colunaDe(l.c), t) >= limite(l);
export const tremendo = (e: Estante, l: Livro, t: number) => !queimada(e, l, t) && fogoNa(e, colunaDe(l.c), t) >= l.r - 0.45;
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
  /** a brasa avisando agora: onde vai cair */
  mira: { r: number; c: number; cai: number; caiu: boolean; acertou: boolean } | null;
  vidas: number;
  avisos: { tipo: Aviso; t: number; r?: number; c?: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

export const disponivel = (j: Jogo, id: number) => !j.salvos.includes(id) && !j.perdidos.includes(id) && j.carregando !== id;
export const ourosSalvos = (j: Jogo) => j.salvos.filter((id) => j.estante.livros[id]!.tipo === 'ouro').length;
/** A brasa que está avisando agora (o ponto pisca). */
export const brasaAvisando = (j: Jogo) => j.mira;

/** Onde a brasa mira: às vezes o livro que você vai buscar; senão, o livro mais ameaçado. */
function mirar(j: Jogo): { r: number; c: number } | null {
  const e = j.estante;
  const vivos = e.livros.filter((l) => disponivel(j, l.id) && !queimada(e, l, j.t + AVISO_BRASA));
  const alvo = j.alvo !== null && e.mira[j.brasaProx] ? e.livros[j.alvo]! : null;
  const l = alvo && vivos.includes(alvo) ? alvo : [...vivos].sort((a, b) => queimaEm(e, a) - queimaEm(e, b))[0];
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
    const vel = j.carregando !== null && e.livros[j.carregando]!.tipo === 'tomo' ? VEL_TOMO : VEL;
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

  // as brasas: começam a avisar (mirando), caem e ficam queimando ali um instante
  const tb = e.brasas[j.brasaProx];
  if (tb !== undefined && !j.mira && j.t >= tb - AVISO_BRASA) {
    const m = mirar(j);
    if (m) j.mira = { ...m, cai: Math.max(tb, j.t + 0.8), caiu: false, acertou: false };
    j.brasaProx++;
  }
  if (j.mira && j.t >= j.mira.cai) {
    let b = j.mira;
    if (!b.caiu) {
      b = j.mira = { ...b, caiu: true };
      avisar('brasa', b.r, b.c);
    }
    if (j.t >= b.cai + QUEIMA_BRASA) j.mira = null;
    else if (!b.acertou && Math.abs(j.y - yDe(b.r)) < 0.55 && Math.abs(j.x - b.c) < RAIO_BRASA) {
      j.mira = { ...b, acertou: true };
      j.vidas--;
      avisar('ai', b.r, b.c);
      if (j.carregando !== null) {
        // o livro cai de volta no lugar (se a prateleira ainda existir)
        const l = e.livros[j.carregando]!;
        if (queimada(e, l, j.t)) j.perdidos = [...j.perdidos, l.id];
        j.carregando = null;
      }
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
    // salvou o que precisava: a Lívia fecha o alçapão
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
/** Sempre o de baixo (não olha o fogo nem a brasa). */
export const deBaixo: Jogador = (j) => {
  if (j.carregando !== null || j.alvo !== null) return null;
  const l = j.estante.livros.filter((l) => disponivel(j, l.id) && !queimada(j.estante, l, j.t)).sort((a, b) => a.r - b.r || a.c - b.c)[0];
  return l ? l.id : null;
};
/** Sempre o que vai queimar antes, sem olhar a brasa. */
export const semOlharBrasa: Jogador = (j) => {
  if (j.carregando !== null || j.alvo !== null) return null;
  const e = j.estante;
  const l = e.livros.filter((l) => disponivel(j, l.id) && !queimada(e, l, j.t)).sort((a, b) => queimaEm(e, a) - queimaEm(e, b))[0];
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
    if (j.t < decide) return null;
    decide = j.t + reacao;
    const valor = (l: Livro) => {
      if (!estima.has(l.id)) estima.set(l.id, 1 + (rnd() - 0.5) * 2 * ruido);
      return (queimaEm(e, l) - j.t) * estima.get(l.id)! - Math.hypot(l.c - j.x, yDe(l.r) - j.y) / VEL - (l.tipo === 'ouro' ? bonusOuro : 0);
    };
    const ok = e.livros.filter((l) => disponivel(j, l.id) && !queimada(e, l, j.t) && !perto(l) && valor(l) > -0.5).sort((a, b) => valor(a) - valor(b));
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

/** Uma estante nova. Só vale se o atento ganha, e perde quem pega sempre o de baixo ou não olha a brasa. */
export function novoJogo(semente = Math.floor(Math.random() * 1e9)): Jogo {
  for (let k = 0; k < 150; k++) {
    const e = montar(semente + k * 7919);
    const ok =
      jogarAte(inicio(e), atento).fim === 'ganhou' &&
      jogarAte(inicio(e), deBaixo).fim === 'perdeu' &&
      jogarAte(inicio(e), semOlharBrasa).fim === 'perdeu' &&
      [1, 2].every((h) => jogarAte(inicio(e), humano(semente + h, 0.6, 0.25, 0.1)).fim === 'ganhou');
    if (ok) return inicio(e);
  }
  return inicio(montar(semente));
}
