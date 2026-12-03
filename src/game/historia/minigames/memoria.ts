/**
 * A MEMÓRIA DOS GOLPES (Cap. 3 do Cassius, no pátio do Ludus; refeito em 03/12/2026).
 * O Brutus faz uma sequência de golpes com a espada de pau, cada um de um lado (cima, baixo,
 * esquerda, direita), cada lado com a sua cor e o seu som. Depois é a sua vez: repita na ordem.
 * Errou: perde um coração e o Brutus mostra a MESMA sequência de novo. Demorou demais: conta como erro.
 * Cinco rodadas (3 a 7 golpes), cada uma mais rápida.
 */

export type Golpe = 'cima' | 'baixo' | 'esq' | 'dir';
export const GOLPES: Golpe[] = ['cima', 'dir', 'baixo', 'esq'];
export const TAMANHOS = [3, 4, 5, 6, 7];
export const VIDAS = 3;
export const PAUSA_VEZ = 0.5;
export const TEMPO_VEZ = 5; // segundos sem apertar = erro
export const intervalo = (rodada: number) => 0.8 - rodada * 0.07;

/** Sequências fixas (todo mundo treina o mesmo), nunca o mesmo golpe três vezes seguidas. */
function montar(semente: number): Golpe[][] {
  let s = semente;
  const r = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  return TAMANHOS.map((n) => {
    const out: Golpe[] = [];
    while (out.length < n) {
      const g = GOLPES[Math.floor(r() * 4)]!;
      if (out.length >= 2 && out[out.length - 1] === g && out[out.length - 2] === g) continue;
      out.push(g);
    }
    return out;
  });
}
export const SEQUENCIAS = montar(17);

export type Aviso = 'mostra' | 'vez' | 'acertou' | 'errou' | 'rodada' | 'acabou';
export interface Jogo {
  t: number;
  rodada: number;
  etapa: 'mostra' | 'vez' | 'certo' | 'errou';
  etapaT: number;
  mostrado: number; // quantos golpes o Brutus já mostrou
  resposta: Golpe[];
  ultimoToque: number;
  vidas: number;
  avisos: { tipo: Aviso; t: number; g?: Golpe }[];
  fim: 'ganhou' | 'perdeu' | null;
}

export function novoJogo(): Jogo {
  return { t: 0, rodada: 0, etapa: 'mostra', etapaT: 0.6, mostrado: 0, resposta: [], ultimoToque: 0, vidas: VIDAS, avisos: [], fim: null };
}

/** O golpe que o Brutus está mostrando agora (ou null). */
export function mostrando(j: Jogo): Golpe | null {
  if (j.etapa !== 'mostra' || j.mostrado === 0) return null;
  const desde = j.t - (j.etapaT + (j.mostrado - 1) * intervalo(j.rodada));
  return desde < intervalo(j.rodada) * 0.75 ? SEQUENCIAS[j.rodada]![j.mostrado - 1]! : null;
}

export function passo(j0: Jogo, toque: Golpe | null, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const avisar = (tipo: Aviso, g?: Golpe) => (j.avisos = [...j.avisos, { tipo, t: j.t, g }]);
  const seq = SEQUENCIAS[j.rodada]!;
  const errar = () => {
    j.vidas--;
    j.etapa = 'errou';
    j.etapaT = j.t;
    avisar('errou');
    if (j.vidas <= 0) {
      j.fim = 'perdeu';
      avisar('acabou');
    }
  };

  if (j.etapa === 'mostra') {
    const iv = intervalo(j.rodada);
    while (j.mostrado < seq.length && j.t >= j.etapaT + j.mostrado * iv) {
      avisar('mostra', seq[j.mostrado]);
      j.mostrado++;
    }
    if (j.mostrado >= seq.length && j.t >= j.etapaT + seq.length * iv + PAUSA_VEZ) {
      j.etapa = 'vez';
      j.etapaT = j.t;
      j.ultimoToque = j.t;
      j.resposta = [];
      avisar('vez');
    }
    return j;
  }
  if (j.etapa === 'vez') {
    if (toque) {
      j.ultimoToque = j.t;
      if (seq[j.resposta.length] === toque) {
        j.resposta = [...j.resposta, toque];
        avisar('acertou', toque);
        if (j.resposta.length === seq.length) {
          j.etapa = 'certo';
          j.etapaT = j.t;
          avisar('rodada');
        }
      } else errar();
    } else if (j.t - j.ultimoToque > TEMPO_VEZ) errar();
    return j;
  }
  if (j.etapa === 'certo' && j.t - j.etapaT > 1.1) {
    if (j.rodada + 1 >= SEQUENCIAS.length) {
      j.fim = 'ganhou';
      avisar('acabou');
      return j;
    }
    j.rodada++;
    j.etapa = 'mostra';
    j.etapaT = j.t + 0.3;
    j.mostrado = 0;
    j.resposta = [];
  }
  if (j.etapa === 'errou' && j.t - j.etapaT > 1.2) {
    j.etapa = 'mostra';
    j.etapaT = j.t + 0.3;
    j.mostrado = 0;
    j.resposta = [];
  }
  return j;
}
