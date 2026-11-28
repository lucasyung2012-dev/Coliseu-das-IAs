/**
 * A LUTA DE AÇÃO (protótipo, 28/11/2026; docs/LUTA-ACAO.md). Câmera de lado, estilo Hollow Knight: o gladiador
 * anda, pula, golpeia em sequência, segura o golpe forte, defende, esquiva e solta o especial. Funções puras
 * (o tempo entra pelo `dt`), para dar para testar sem tela.
 *
 * Medidas: a arena tem 16 de largura; o chão é y = 0 e y cresce para cima. Tempo em segundos.
 * Protótipo: só o Cassius, contra o boneco de treino e um Incinerador.
 */

export interface Entrada {
  esq: boolean;
  dir: boolean;
  pular: boolean;
  golpe: boolean;
  defesa: boolean;
  esquiva: boolean;
  especial: boolean;
}
export const SEM_ENTRADA: Entrada = { esq: false, dir: false, pular: false, golpe: false, defesa: false, esquiva: false, especial: false };

export const ARENA = { largura: 16, altura: 9 };
const GRAVIDADE = 26;
const VELOCIDADE = 4.2;
const PULO = 9.5;
/** Segurar o golpe por este tempo e soltar = golpe forte (a pancada de escudo). */
export const SEGURAR_FORTE = 0.35;
/** Defesa levantada até este tempo antes do golpe chegar = bloqueio perfeito (guarda uma PÁGINA). */
export const JANELA_PERFEITA = 0.18;
export const ANIMO_MAX = 100;

export type GolpeHeroi = 'corte1' | 'corte2' | 'estocada' | 'escudada' | 'devolver';
interface DefGolpe {
  dano: number;
  alcance: number;
  antes: number;
  ativo: number;
  depois: number;
  empurra: number;
  atordoa: number;
  folego: number;
  /** Para a Resposta Única: golpes do mesmo tipo contam como "a mesma resposta". */
  tipo: 'gladio' | 'escudada' | 'devolver';
}
export const GOLPES: Record<GolpeHeroi, DefGolpe> = {
  corte1: { dano: 7, alcance: 1.4, antes: 0.07, ativo: 0.1, depois: 0.15, empurra: 1.5, atordoa: 0.25, folego: 8, tipo: 'gladio' },
  corte2: { dano: 7, alcance: 1.4, antes: 0.07, ativo: 0.1, depois: 0.15, empurra: 1.5, atordoa: 0.25, folego: 8, tipo: 'gladio' },
  estocada: { dano: 12, alcance: 1.9, antes: 0.12, ativo: 0.12, depois: 0.28, empurra: 3, atordoa: 0.4, folego: 10, tipo: 'gladio' },
  escudada: { dano: 10, alcance: 1.3, antes: 0.18, ativo: 0.12, depois: 0.3, empurra: 6, atordoa: 0.8, folego: 15, tipo: 'escudada' },
  devolver: { dano: 16, alcance: 1.6, antes: 0.04, ativo: 0.12, depois: 0.2, empurra: 4, atordoa: 0.6, folego: 6, tipo: 'devolver' },
};
const SEQUENCIA: GolpeHeroi[] = ['corte1', 'corte2', 'estocada'];

export interface Heroi {
  x: number;
  y: number;
  vx: number;
  vy: number;
  noChao: boolean;
  dir: 1 | -1;
  vida: number;
  vidaMax: number;
  folego: number;
  animo: number;
  paginas: number;
  golpe: null | { tipo: GolpeHeroi; t: number; acertou: string[] };
  /** Até quando o próximo golpe continua a sequência, e qual é o próximo. */
  comboAte: number;
  comboIndice: number;
  /** Desde quando o botão de golpe está apertado (para o golpe forte). */
  segurandoDesde: number | null;
  defendendo: boolean;
  defesaDesde: number;
  devolverAte: number;
  esquivaAte: number;
  esquivaPronta: number;
  feridoAte: number;
  invulAte: number;
  muralhaAte: number;
}

export interface Inimigo {
  id: string;
  tipo: 'boneco' | 'incinerador';
  x: number;
  y: number;
  vx: number;
  dir: 1 | -1;
  vida: number;
  vidaMax: number;
  estado: 'anda' | 'aviso' | 'ataca' | 'atordoado' | 'morto';
  estadoAte: number;
  ataque: 'soco' | 'fogo' | null;
  /** O ataque já acertou nesta vez (o soco acerta uma vez só). */
  acertou: boolean;
  /** Alterna soco e fogo. */
  vez: number;
}

export interface Projetil {
  x: number;
  y: number;
  vx: number;
  dano: number;
  de: 'inimigo' | 'heroi';
}

export interface EventoAcao {
  id: number;
  t: number;
  tipo: 'acerto' | 'dano' | 'bloqueio' | 'perfeito' | 'esquivou' | 'citacao' | 'aprendeu' | 'esqueceu' | 'previsto' | 'muralha' | 'reflexo' | 'caiu' | 'golpe';
  x: number;
  y: number;
  valor?: number;
  texto?: string;
}

/** A RESPOSTA ÚNICA: os últimos golpes e os que a máquina já aprendeu. */
export interface Memoria {
  ultimos: DefGolpe['tipo'][];
  aprendidos: DefGolpe['tipo'][];
}

export interface EstadoAcao {
  t: number;
  heroi: Heroi;
  inimigos: Inimigo[];
  projeteis: Projetil[];
  eventos: EventoAcao[];
  seq: number;
  memoria: Memoria;
  fim: null | 'vitoria' | 'derrota';
  antes: Entrada;
}

export function novaLutaAcao(): EstadoAcao {
  return {
    t: 0,
    heroi: {
      x: 3,
      y: 0,
      vx: 0,
      vy: 0,
      noChao: true,
      dir: 1,
      vida: 100,
      vidaMax: 100,
      folego: 100,
      animo: 0,
      paginas: 0,
      golpe: null,
      comboAte: 0,
      comboIndice: 0,
      segurandoDesde: null,
      defendendo: false,
      defesaDesde: -9,
      devolverAte: 0,
      esquivaAte: 0,
      esquivaPronta: 0,
      feridoAte: 0,
      invulAte: 0,
      muralhaAte: 0,
    },
    inimigos: [
      { id: 'boneco', tipo: 'boneco', x: 6.5, y: 0, vx: 0, dir: -1, vida: 999, vidaMax: 999, estado: 'anda', estadoAte: 0, ataque: null, acertou: false, vez: 0 },
      { id: 'incinerador', tipo: 'incinerador', x: 13, y: 0, vx: 0, dir: -1, vida: 120, vidaMax: 120, estado: 'anda', estadoAte: 1.5, ataque: null, acertou: false, vez: 0 },
    ],
    projeteis: [],
    eventos: [],
    seq: 0,
    memoria: { ultimos: [], aprendidos: [] },
    fim: null,
    antes: SEM_ENTRADA,
  };
}

function evento(s: EstadoAcao, tipo: EventoAcao['tipo'], x: number, y: number, valor?: number, texto?: string) {
  s.seq += 1;
  s.eventos.push({ id: s.seq, t: s.t, tipo, x, y, valor, texto });
}

/** Lembra o golpe; 3 iguais seguidos = a máquina aprende; 3 diferentes seguidos = ela esquece. */
function lembrar(s: EstadoAcao, tipo: DefGolpe['tipo']) {
  const m = s.memoria;
  m.ultimos = [...m.ultimos, tipo].slice(-3);
  if (m.ultimos.length === 3 && m.ultimos.every((x) => x === tipo) && !m.aprendidos.includes(tipo)) {
    m.aprendidos = [...m.aprendidos, tipo];
    evento(s, 'aprendeu', s.heroi.x, 2.4, undefined, tipo);
  } else if (m.ultimos.length === 3 && new Set(m.ultimos).size === 3 && m.aprendidos.length) {
    m.aprendidos = [];
    evento(s, 'esqueceu', s.heroi.x, 2.4);
  }
}

function comecarGolpe(s: EstadoAcao, tipo: GolpeHeroi) {
  const h = s.heroi;
  const g = GOLPES[tipo];
  if (h.folego < g.folego) return;
  h.folego -= g.folego;
  h.golpe = { tipo, t: 0, acertou: [] };
  lembrar(s, g.tipo);
  evento(s, 'golpe', h.x, 1, undefined, tipo);
}

/** O golpe do herói pega em quem está na frente, dentro do alcance. */
function acertarInimigos(s: EstadoAcao) {
  const h = s.heroi;
  const golpe = h.golpe;
  if (!golpe) return;
  const g = GOLPES[golpe.tipo];
  if (golpe.t < g.antes || golpe.t > g.antes + g.ativo) return;
  for (const i of s.inimigos) {
    if (i.estado === 'morto' || golpe.acertou.includes(i.id)) continue;
    const dx = (i.x - h.x) * h.dir;
    if (dx < -0.3 || dx > g.alcance + 0.4 || Math.abs(i.y - h.y) > 1.6) continue;
    golpe.acertou.push(i.id);
    let dano = g.dano;
    // CITAÇÃO: com páginas guardadas, o golpe de gládio entra muito mais forte (cada página +60%).
    if (g.tipo === 'gladio' && h.paginas > 0) {
      dano *= 1 + 0.6 * h.paginas;
      evento(s, 'citacao', i.x, 2, h.paginas);
      h.paginas = 0;
    }
    // RESPOSTA ÚNICA: golpe aprendido entra com um terço da força (o boneco não aprende).
    if (i.tipo !== 'boneco' && s.memoria.aprendidos.includes(g.tipo)) {
      dano /= 3;
      evento(s, 'previsto', i.x, 2.2);
    }
    dano = Math.round(dano);
    i.vida -= dano;
    i.vx = h.dir * g.empurra;
    if (i.tipo === 'boneco') i.vida = i.vidaMax;
    else if (i.estado !== 'ataca') {
      i.estado = 'atordoado';
      i.estadoAte = s.t + g.atordoa;
      i.ataque = null;
    }
    h.animo = Math.min(ANIMO_MAX, h.animo + 6);
    evento(s, 'acerto', i.x, 1.6, dano);
    if (i.vida <= 0 && i.tipo !== 'boneco') {
      i.vida = 0;
      i.estado = 'morto';
      evento(s, 'caiu', i.x, 1);
    }
  }
}

/** O golpe do inimigo chega no herói: esquiva, muralha, bloqueio perfeito, bloqueio ou dano. */
function golpearHeroi(s: EstadoAcao, dano: number, deX: number, fogo: boolean, de?: Inimigo): 'acertou' | 'refletiu' | 'falhou' {
  const h = s.heroi;
  if (s.t < h.invulAte || s.t < h.esquivaAte) {
    evento(s, 'esquivou', h.x, 2);
    return 'falhou';
  }
  const deFrente = Math.sign(deX - h.x) === h.dir || deX === h.x;
  if (s.t < h.muralhaAte) {
    evento(s, 'reflexo', h.x, 2);
    if (de && !fogo) {
      de.vida -= Math.round(dano / 2);
      evento(s, 'acerto', de.x, 1.6, Math.round(dano / 2));
    }
    return 'refletiu';
  }
  if (h.defendendo && deFrente) {
    h.devolverAte = s.t + 0.6;
    if (s.t - h.defesaDesde <= JANELA_PERFEITA) {
      h.paginas = Math.min(3, h.paginas + 1);
      h.animo = Math.min(ANIMO_MAX, h.animo + 12);
      evento(s, 'perfeito', h.x, 2.2, h.paginas);
      return 'falhou';
    }
    h.animo = Math.min(ANIMO_MAX, h.animo + 5);
    const passa = fogo ? Math.round(dano * 0.25) : 0;
    if (passa) h.vida -= passa;
    evento(s, 'bloqueio', h.x, 2, passa || undefined);
    if (h.vida <= 0) s.fim = 'derrota';
    return 'falhou';
  }
  h.vida = Math.max(0, h.vida - dano);
  h.feridoAte = s.t + 0.3;
  h.invulAte = s.t + 0.6;
  h.vx = Math.sign(h.x - deX || -h.dir) * 4;
  h.golpe = null;
  evento(s, 'dano', h.x, 2, dano);
  if (h.vida <= 0) s.fim = 'derrota';
  return 'acertou';
}

function passoInimigo(s: EstadoAcao, i: Inimigo, dt: number) {
  const h = s.heroi;
  i.x = Math.max(0.6, Math.min(ARENA.largura - 0.6, i.x + i.vx * dt));
  i.vx *= Math.pow(0.02, dt);
  if (i.tipo === 'boneco' || i.estado === 'morto') return;
  const dist = Math.abs(h.x - i.x);
  if (i.estado === 'atordoado') {
    if (s.t >= i.estadoAte) {
      i.estado = 'anda';
      i.estadoAte = s.t + 0.5;
    }
    return;
  }
  if (i.estado === 'anda') {
    i.dir = h.x < i.x ? -1 : 1;
    if (dist > 1.5) i.x += i.dir * 1.4 * dt;
    if (s.t >= i.estadoAte) {
      // Perto, soco; longe, fogo. De vez em quando, troca (para não ficar previsível).
      const querFogo = dist > 3 || (dist > 1.6 && i.vez % 3 === 2);
      if (dist < 1.9 || querFogo) {
        i.estado = 'aviso';
        i.ataque = querFogo && dist > 1.6 ? 'fogo' : 'soco';
        i.estadoAte = s.t + (i.ataque === 'fogo' ? 0.75 : 0.6);
        i.acertou = false;
        i.vez += 1;
      }
    }
    return;
  }
  if (i.estado === 'aviso' && s.t >= i.estadoAte) {
    i.estado = 'ataca';
    i.estadoAte = s.t + (i.ataque === 'fogo' ? 0.2 : 0.18);
    if (i.ataque === 'fogo') s.projeteis.push({ x: i.x + i.dir * 0.8, y: 0.9, vx: i.dir * 6.5, dano: 14, de: 'inimigo' });
    return;
  }
  if (i.estado === 'ataca') {
    if (i.ataque === 'soco' && !i.acertou) {
      const dx = (h.x - i.x) * i.dir;
      if (dx > -0.2 && dx < 1.7 && h.y < 1.5) {
        i.acertou = true;
        golpearHeroi(s, 12, i.x, false, i);
        if (i.vida <= 0) {
          i.vida = 0;
          i.estado = 'morto';
          evento(s, 'caiu', i.x, 1);
          return;
        }
      }
    }
    if (s.t >= i.estadoAte) {
      i.estado = 'anda';
      i.ataque = null;
      i.estadoAte = s.t + 0.9;
    }
  }
}

/** Um passo da luta. `e` é o que está apertado agora. */
export function passoAcao(s0: EstadoAcao, e: Entrada, dt: number): EstadoAcao {
  if (s0.fim) return s0;
  const s: EstadoAcao = {
    ...s0,
    t: s0.t + dt,
    heroi: { ...s0.heroi, golpe: s0.heroi.golpe ? { ...s0.heroi.golpe, acertou: [...s0.heroi.golpe.acertou] } : null },
    inimigos: s0.inimigos.map((i) => ({ ...i })),
    projeteis: s0.projeteis.map((p) => ({ ...p })),
    eventos: s0.eventos.filter((ev) => s0.t - ev.t < 1.2),
    memoria: { ultimos: [...s0.memoria.ultimos], aprendidos: [...s0.memoria.aprendidos] },
  };
  const h = s.heroi;
  const apertou = (k: keyof Entrada) => e[k] && !s0.antes[k];
  const soltou = (k: keyof Entrada) => !e[k] && s0.antes[k];
  const livre = s.t >= h.feridoAte;

  // Esquiva: um impulso rápido, invencível por um instante.
  if (livre && apertou('esquiva') && s.t >= h.esquivaPronta && h.folego >= 20) {
    h.folego -= 20;
    h.esquivaAte = s.t + 0.25;
    h.invulAte = Math.max(h.invulAte, s.t + 0.3);
    h.esquivaPronta = s.t + 0.6;
    h.golpe = null;
    const lado = e.esq ? -1 : e.dir ? 1 : h.dir;
    h.vx = lado * 11;
  }
  // Especial: a MURALHA DE LIVROS (empurra quem está perto e, por um tempo, tudo é bloqueado e metade volta).
  if (livre && apertou('especial') && h.animo >= ANIMO_MAX) {
    h.animo = 0;
    h.muralhaAte = s.t + 3.5;
    evento(s, 'muralha', h.x, 2);
    for (const i of s.inimigos) {
      if (i.estado === 'morto' || Math.abs(i.x - h.x) > 2.6) continue;
      i.vida = i.tipo === 'boneco' ? i.vidaMax : i.vida - 14;
      i.vx = Math.sign(i.x - h.x || 1) * 7;
      if (i.tipo !== 'boneco') {
        i.estado = 'atordoado';
        i.estadoAte = s.t + 1;
      }
      evento(s, 'acerto', i.x, 1.6, 14);
      if (i.vida <= 0 && i.tipo !== 'boneco') {
        i.vida = 0;
        i.estado = 'morto';
        evento(s, 'caiu', i.x, 1);
      }
    }
  }
  // Defesa: o escudo na frente (anda devagar enquanto segura).
  if (apertou('defesa')) h.defesaDesde = s.t;
  h.defendendo = livre && e.defesa && !h.golpe && s.t >= h.esquivaAte;
  // Golpe: soltou rápido = sequência (ou DEVOLVER logo depois de bloquear); segurou = golpe forte.
  if (apertou('golpe')) h.segurandoDesde = s.t;
  if (soltou('golpe') && h.segurandoDesde !== null) {
    const segurou = s.t - h.segurandoDesde;
    h.segurandoDesde = null;
    if (livre && !h.golpe && !h.defendendo) {
      if (segurou >= SEGURAR_FORTE) comecarGolpe(s, 'escudada');
      else if (s.t < h.devolverAte) {
        h.devolverAte = 0;
        comecarGolpe(s, 'devolver');
      } else {
        const idx = s.t < h.comboAte ? h.comboIndice : 0;
        comecarGolpe(s, SEQUENCIA[idx]!);
        h.comboIndice = (idx + 1) % SEQUENCIA.length;
      }
    }
  }
  // O golpe anda no tempo.
  if (h.golpe) {
    h.golpe.t += dt;
    acertarInimigos(s);
    const g = GOLPES[h.golpe.tipo];
    if (h.golpe.t >= g.antes + g.ativo + g.depois) {
      h.golpe = null;
      h.comboAte = s.t + 0.35;
    }
  }
  // Andar e pular.
  const querAndar = livre && s.t >= h.esquivaAte ? (e.dir ? 1 : 0) - (e.esq ? 1 : 0) : 0;
  if (querAndar !== 0 && !h.golpe) h.dir = querAndar > 0 ? 1 : -1;
  if (s.t >= h.esquivaAte && livre) {
    const fator = h.defendendo ? 0.4 : h.golpe ? 0.25 : 1;
    h.vx = querAndar * VELOCIDADE * fator;
  } else if (!livre) h.vx *= Math.pow(0.05, dt);
  if (livre && apertou('pular') && h.noChao) {
    h.vy = PULO;
    h.noChao = false;
  }
  h.vy -= GRAVIDADE * dt;
  h.x = Math.max(0.5, Math.min(ARENA.largura - 0.5, h.x + h.vx * dt));
  h.y += h.vy * dt;
  if (h.y <= 0) {
    h.y = 0;
    h.vy = 0;
    h.noChao = true;
  }
  // Fôlego volta quando não está defendendo nem golpeando.
  if (!h.defendendo && !h.golpe) h.folego = Math.min(100, h.folego + 30 * dt);

  for (const i of s.inimigos) passoInimigo(s, i, dt);

  // Os tiros de fogo: dá para pular por cima, esquivar ou bloquear (o escudo segura 75%).
  s.projeteis = s.projeteis.filter((p) => {
    p.x += p.vx * dt;
    if (p.x < -1 || p.x > ARENA.largura + 1) return false;
    if (p.de === 'inimigo' && Math.abs(p.x - h.x) < 0.5 && h.y < 1.3) {
      const r = golpearHeroi(s, p.dano, p.x - Math.sign(p.vx), true);
      if (r === 'refletiu') {
        p.vx = -p.vx;
        p.de = 'heroi';
        return true;
      }
      return r === 'falhou' && s.t < h.esquivaAte ? true : false;
    }
    if (p.de === 'heroi') {
      const alvo = s.inimigos.find((i) => i.tipo !== 'boneco' && i.estado !== 'morto' && Math.abs(i.x - p.x) < 0.6);
      if (alvo) {
        alvo.vida -= p.dano;
        evento(s, 'acerto', alvo.x, 1.6, p.dano);
        if (alvo.vida <= 0) {
          alvo.vida = 0;
          alvo.estado = 'morto';
          evento(s, 'caiu', alvo.x, 1);
        }
        return false;
      }
    }
    return true;
  });

  const lutadores = s.inimigos.filter((i) => i.tipo !== 'boneco');
  if (!s.fim && lutadores.length > 0 && lutadores.every((i) => i.estado === 'morto')) s.fim = 'vitoria';
  s.antes = e;
  return s;
}
