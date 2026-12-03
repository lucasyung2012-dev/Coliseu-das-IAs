/**
 * A CORRENTE DE LIVROS (Cap. 1 do Cassius, o salão da biblioteca pegando fogo; refeito em 03/12/2026).
 * Antes dava para ganhar tocando em qualquer coisa.
 * Agora: uma estante alta com escada de correr. O fogo sobe de baixo, prateleira por prateleira.
 *  - Toque num livro: o Cassius corre a escada até ele, pega e sobe até o alçapão, onde a Lívia
 *    recebe. Um livro por vez.
 *  - TOMO (grande) pesa: ele sobe devagar. LIVRO DOURADO: os 3 precisam ser salvos.
 *  - Livro tremendo: o fogo está chegando naquela prateleira.
 *  - BRASAS saltam do fogo e caem num ponto de uma prateleira (o ponto pisca antes). Estar
 *    ali na hora queima: perde um coração e o livro que levava cai.
 * Ganha quem salvar os 3 dourados e pelo menos META livros antes do fogo chegar no alto.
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
export const ALCAPAO = { x: 3, y: PRATELEIRAS + 0.4 };
export const VEL = 2.8;
export const VEL_TOMO = 1.7;
export const POR_PRATELEIRA = 10; // segundos para o fogo subir uma prateleira
export const META = 12;

const L = (r: number, c: number, tipo: TipoLivro = 'normal') => ({ r, c, tipo });
export const LIVROS: Livro[] = [
  L(0, 0.8), L(0, 2.6, 'ouro'), L(0, 4.2, 'tomo'), L(0, 5.4),
  L(1, 1.2, 'tomo'), L(1, 3.0), L(1, 4.8),
  L(2, 0.6), L(2, 2.2), L(2, 3.8, 'ouro'), L(2, 5.3, 'tomo'),
  L(3, 1.4), L(3, 3.2, 'tomo'), L(3, 4.9),
  L(4, 0.9), L(4, 4.4, 'ouro'),
].map((l, id) => ({ ...l, id }));

/** As brasas: quando saltam e em que prateleira (cada uma pisca antes). */
export const AVISO_BRASA = 1.6;
export const RAIO_BRASA = 0.75;
export const BRASAS: { t: number; r: number; c: number }[] = (() => {
  const out: { t: number; r: number; c: number }[] = [];
  const ordem = [1, 2, 3, 1, 2, 4, 3, 2, 4, 3, 4, 4, 3, 4, 4, 4];
  ordem.forEach((r, k) => out.push({ t: 7 + k * 3.2, r, c: 0.6 + ((k * 2.3) % 4.8) }));
  return out;
})();

export const FOGO_INICIO = 8; // segundos antes do fogo começar a subir (a primeira leva é mais calma: dá tempo de ver e pensar)
export const fogo = (t: number) => (t - FOGO_INICIO) / POR_PRATELEIRA - 0.3; // até onde o fogo chegou (em prateleiras)
export const queimada = (r: number, t: number) => fogo(t) >= r + 0.35;
export const tremendo = (r: number, t: number) => !queimada(r, t) && fogo(t) >= r - 0.45;
export const yDe = (r: number) => r + 0.5;

export type Aviso = 'pegou' | 'salvou' | 'queimou' | 'brasa' | 'ai' | 'acabou';

export interface Jogo {
  t: number;
  x: number;
  y: number;
  alvo: number | null; // livro que vai buscar
  carregando: number | null;
  salvos: number[];
  perdidos: number[];
  brasaProx: number;
  vidas: number;
  avisos: { tipo: Aviso; t: number; r?: number; c?: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

export function novoJogo(): Jogo {
  return { t: 0, x: ALCAPAO.x, y: ALCAPAO.y, alvo: null, carregando: null, salvos: [], perdidos: [], brasaProx: 0, vidas: 3, avisos: [], fim: null };
}

export const disponivel = (j: Jogo, id: number) => !j.salvos.includes(id) && !j.perdidos.includes(id) && j.carregando !== id;
export const ourosSalvos = (j: Jogo) => j.salvos.filter((id) => LIVROS[id]!.tipo === 'ouro').length;
/** A brasa que está avisando agora (a prateleira pisca). */
export const brasaAvisando = (j: Jogo) => {
  const b = BRASAS[j.brasaProx];
  return b && j.t >= b.t - AVISO_BRASA ? b : null;
};

export function passo(j0: Jogo, escolher: number | null, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const avisar = (tipo: Aviso, r?: number, c?: number) => (j.avisos = [...j.avisos, { tipo, t: j.t, r, c }]);

  if (escolher !== null && j.carregando === null && disponivel(j, escolher) && !queimada(LIVROS[escolher]!.r, j.t)) j.alvo = escolher;

  // o fogo queima as prateleiras que alcança
  for (const l of LIVROS) {
    if (disponivel(j, l.id) && queimada(l.r, j.t)) {
      j.perdidos = [...j.perdidos, l.id];
      if (j.alvo === l.id) j.alvo = null;
      avisar('queimou', l.r);
    }
  }

  // anda: até o livro, ou de volta ao alçapão com ele
  const destino = j.carregando !== null ? ALCAPAO : j.alvo !== null ? { x: LIVROS[j.alvo]!.c, y: yDe(LIVROS[j.alvo]!.r) } : null;
  if (destino) {
    const vel = j.carregando !== null && LIVROS[j.carregando]!.tipo === 'tomo' ? VEL_TOMO : VEL;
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

  // as brasas
  const b = BRASAS[j.brasaProx];
  if (b && j.t >= b.t) {
    j.brasaProx++;
    avisar('brasa', b.r, b.c);
    if (Math.abs(j.y - yDe(b.r)) < 0.55 && Math.abs(j.x - b.c) < RAIO_BRASA) {
      j.vidas--;
      avisar('ai', b.r);
      if (j.carregando !== null) {
        // o livro cai de volta no lugar (se a prateleira ainda existir)
        const l = LIVROS[j.carregando]!;
        if (queimada(l.r, j.t)) j.perdidos = [...j.perdidos, l.id];
        j.carregando = null;
      }
      j.alvo = null;
    }
  }

  if (j.vidas <= 0) {
    j.fim = 'perdeu';
    return j;
  }
  const restam = LIVROS.filter((l) => disponivel(j, l.id)).length;
  const ouroPerdido = j.perdidos.some((id) => LIVROS[id]!.tipo === 'ouro');
  if (ouroPerdido || LIVROS.length - j.perdidos.length < META) {
    j.fim = 'perdeu';
    avisar('acabou');
  } else if (restam === 0 && j.carregando === null) {
    j.fim = j.salvos.length >= META ? 'ganhou' : 'perdeu';
    avisar('acabou');
  }
  return j;
}
