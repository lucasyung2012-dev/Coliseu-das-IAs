/**
 * OS SALTOS DO HELIOS (telhados no Cap. 2, aqueduto no Cap. 4; refeito em 03/12/2026).
 * Antes era o mesmo pulo 10 vezes numa barra parada.
 * Agora é de lado, a câmera anda com você de telhado em telhado:
 *  - SEGURE para agachar: a força sobe e desce. SOLTE e o Helios pula em arco.
 *    Curto, cai no vão; comprido demais, passa do telhado (telhado estreito pede cuidado).
 *  - VENTO (nível 2 e 3): a bandeira mostra o lado e a força; ele empurra o pulo.
 *  - LANTERNA (nível 3, o aqueduto): um vigia ilumina alguns trechos de vez em quando.
 *    Cair na luz é ser visto. Espere ela passar.
 * Caiu ou foi visto: perde um coração e volta para o telhado. 3 corações.
 */

export interface Telhado {
  x: number;
  w: number;
  y: number; // altura (só desenho)
  vento?: number; // -1..1 (positivo empurra para a frente) no pulo que SAI daqui
  lanterna?: { periodo: number; fase: number }; // aceso metade do tempo
}

export const ALCANCE_MIN = 1;
export const ALCANCE_MAX = 7.5;
export const CARGA = 1.25; // de 0 a 100%
export const VOO = 0.75;
export const VENTO_FORCA = 1.4; // quanto o vento máximo empurra (unidades)
export const ANDA = 2.4; // velocidade andando até a beira

const T = (x: number, w: number, y = 0, extra: Partial<Telhado> = {}): Telhado => ({ x, w, y, ...extra });

export const NIVEIS: Record<number, Telhado[]> = {
  // vãos bem diferentes (curto, longo, curtinho...) e telhados estreitos: um pulo igual para todos não passa
  1: [T(0, 4), T(5.45, 3, 0.3), T(12.3, 2, -0.2), T(15.45, 1.6, 0.4), T(19.7, 2.4), T(26.95, 1.8, 0.5), T(30.4, 1.4, -0.3), T(35.45, 2.2, 0.2), T(39.9, 4)],
  2: [
    T(0, 4, 0, { vento: 0.6 }),
    T(6.49, 2.6, 0.3, { vento: -0.5 }),
    T(12.64, 2, -0.2, { vento: 0.9 }),
    T(17.15, 1.8, 0.4, { vento: -0.9 }),
    T(20.74, 1.6, 0, { vento: 0.3 }),
    T(27.41, 2, 0.5, { vento: -0.7 }),
    T(30.28, 1.5, -0.3, { vento: 1 }),
    T(36.63, 1.8, 0.2, { vento: -0.4 }),
    T(41.92, 4),
  ],
  3: [
    T(0, 4, 0, { vento: 0.4 }),
    T(6.5, 3, 0.2, { vento: -0.6, lanterna: { periodo: 4, fase: 0 } }),
    T(13, 2.5, 0, { vento: 0.8 }),
    T(19.5, 3, 0.3, { vento: -0.8, lanterna: { periodo: 3.6, fase: 1.2 } }),
    T(26, 2.2, -0.2, { vento: 0.5 }),
    T(32.5, 2.5, 0.4, { vento: -1, lanterna: { periodo: 3.2, fase: 2 } }),
    T(38.5, 2.2, 0, { vento: 0.9 }),
    T(45.5, 2.5, 0.3, { vento: -0.5, lanterna: { periodo: 3, fase: 0.5 } }),
    T(51.5, 4),
  ],
};

export const alcance = (f: number) => ALCANCE_MIN + f * (ALCANCE_MAX - ALCANCE_MIN);
export const forcaDa = (carga: number) => {
  const f = (carga / CARGA) % 2;
  return f <= 1 ? f : 2 - f;
};
export const acesa = (t: Telhado, tempo: number) => !!t.lanterna && Math.sin((2 * Math.PI * (tempo + t.lanterna.fase)) / t.lanterna.periodo) > 0;

export type Aviso = 'pulou' | 'pousou' | 'caiu' | 'passou' | 'visto' | 'chegou';

export interface Jogo {
  t: number;
  nivel: number;
  telhado: number;
  x: number;
  carga: number | null;
  pulo: { de: number; ate: number; t0: number; f: number } | null;
  caindo: number; // >0: caindo (segundos)
  vidas: number;
  ultimaForca: number | null;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

const beira = (t: Telhado) => t.x + t.w - 0.35;

export function novoJogo(nivel = 1): Jogo {
  const ts = NIVEIS[nivel] ?? NIVEIS[1]!;
  return { t: 0, nivel, telhado: 0, x: beira(ts[0]!), carga: null, pulo: null, caindo: 0, vidas: 3, ultimaForca: null, avisos: [], fim: null };
}

export const telhados = (j: Jogo) => NIVEIS[j.nivel] ?? NIVEIS[1]!;
/** Onde o pulo com esta força cai (com o vento do telhado de onde sai). */
export const ondeCai = (j: Jogo, f: number) => j.x + alcance(f) + (telhados(j)[j.telhado]!.vento ?? 0) * VENTO_FORCA;
export const pronto = (j: Jogo) => !j.pulo && !j.caindo && Math.abs(j.x - beira(telhados(j)[j.telhado]!)) < 0.05;

export function passo(j0: Jogo, segurando: boolean, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  const ts = telhados(j);
  const aqui = ts[j.telhado]!;

  if (j.caindo > 0) {
    j.caindo += dt;
    if (j.caindo > 0.9) {
      j.caindo = 0;
      j.x = beira(aqui);
      if (j.vidas <= 0) j.fim = 'perdeu';
    }
    return j;
  }

  if (j.pulo) {
    const k = (j.t - j.pulo.t0) / VOO;
    j.x = j.pulo.de + (j.pulo.ate - j.pulo.de) * Math.min(1, k);
    if (k < 1) return j;
    const prox = ts[j.telhado + 1]!;
    const cai = j.pulo.ate;
    j.pulo = null;
    if (cai < prox.x) {
      j.vidas--;
      j.caindo = 0.001;
      avisar('caiu');
    } else if (cai > prox.x + prox.w) {
      j.vidas--;
      j.caindo = 0.001;
      avisar('passou');
    } else if (acesa(prox, j.t)) {
      j.vidas--;
      j.caindo = 0.001;
      avisar('visto');
    } else {
      j.telhado++;
      avisar('pousou');
      if (j.telhado >= ts.length - 1) {
        j.fim = 'ganhou';
        avisar('chegou');
      }
    }
    return j;
  }

  // andando até a beira depois de pousar
  const b = beira(aqui);
  if (j.x < b) {
    j.x = Math.min(b, j.x + ANDA * dt);
    j.carga = null;
    return j;
  }

  if (segurando) j.carga = (j.carga ?? 0) + dt;
  else if (j.carga !== null) {
    const f = forcaDa(j.carga);
    j.pulo = { de: j.x, ate: ondeCai(j, f), t0: j.t, f };
    j.ultimaForca = f;
    j.carga = null;
    avisar('pulou');
  }
  return j;
}
