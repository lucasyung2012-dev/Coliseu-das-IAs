/**
 * OS SALTOS DO HELIOS (telhados no Cap. 2, aqueduto no Cap. 4; refeito em 03/12/2026, 2a rodada).
 * De lado, a câmera anda com você de telhado em telhado:
 *  - SEGURE para agachar: a força sobe e desce. SOLTE e o Helios pula em arco.
 *    Curto, cai no vão; comprido demais, passa do telhado (telhado estreito pede cuidado).
 *  - TELHA RACHADA (todos os níveis, mais no 1): pousou nela, ela começa a ceder. Pule antes
 *    que ela quebre (não dá para ficar esperando a força "dar a volta").
 *  - VENTO (nível 2 e 3; no 1, dois, na última parte): a bandeira mostra o lado e a força; ele empurra o pulo.
 *  - No nível 1 são 20 vãos em três partes (cada parte com telhados mais estreitos) e as LANTERNAS
 *    dos guardas vêm correndo atrás: quem fica parado demais é pego. Cada parte é um ponto de volta:
 *    perdeu os corações, tenta de novo do começo da parte.
 *  - LANTERNA (nível 3, o aqueduto): um vigia ilumina alguns trechos de vez em quando.
 *    Cair na luz é ser visto. Espere ela passar.
 * Caiu, quebrou ou foi visto: perde um coração e volta para o telhado. 3 corações.
 * Os vãos, larguras, ventos e telhas rachadas mudam a cada tentativa (semente).
 */

export interface Telhado {
  x: number;
  w: number;
  y: number; // altura (só desenho)
  vento?: number; // -1..1 (positivo empurra para a frente) no pulo que SAI daqui
  lanterna?: { periodo: number; fase: number }; // aceso metade do tempo
  fragil?: boolean; // telha rachada: cede pouco depois do pouso
}

export const ALCANCE_MIN = 1;
export const ALCANCE_MAX = 7.5;
export const CARGA = 1.25; // de 0 a 100%
export const VOO = 0.75;
export const VENTO_FORCA = 1.4; // quanto o vento máximo empurra (unidades)
export const ANDA = 2.4; // velocidade andando até a beira
/** Quanto a telha rachada aguenta depois que o Helios chega na beira dela (segundos). */
export const RACHA = 1.8;
export const NUM_TELHADOS = 11;
/** O nível 1 (a fuga pelos telhados de Roma) é mais comprido: 20 vãos. */
export const NUM_TELHADOS_1 = 21;
export const numTelhados = (nivel: number) => (nivel === 1 ? NUM_TELHADOS_1 : NUM_TELHADOS);
/** No nível 1, onde começa cada parte (e onde volta quem perde os corações). */
export const PARTES_1 = [0, 7, 14];
/** No nível 1, os ventos: nos pulos que saem destes telhados (só na última parte). */
export const VENTOS_NIVEL1 = [15, 18];
/** As lanternas dos guardas (nível 1): velocidade em cada parte, de onde começam e até onde ficam para trás. */
export const PERSEGUE = [0.95, 1.2, 1.45];
export const LANTERNA_ATRAS = 8;
export const LANTERNA_MAX = 10;
/** Depois de uma queda, as lanternas ficam pelo menos isto atrás. */
export const LANTERNA_VOLTA = 5;
export const parteDe = (telhado: number) => PARTES_1.filter((p) => telhado >= p).length - 1;

/** Aleatório com semente (a mesma semente dá os mesmos telhados: dá para testar). */
export function sorteio(semente: number) {
  let s = (Math.abs(Math.floor(semente)) % 2147483646) + 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const beiraDe = (t: Telhado) => t.x + t.w - 0.35;

/** Monta os telhados de um nível: cada vão pede uma força bem diferente do anterior. */
export function gerarNivel(nivel: number, semente: number): Telhado[] {
  const rnd = sorteio(semente * 7 + nivel);
  const ts: Telhado[] = [{ x: 0, w: 4, y: 0 }];
  const N = numTelhados(nivel);
  let alcAntes = -9;
  for (let k = 1; k < N; k++) {
    const ant = ts[k - 1]!;
    if (nivel >= 2 && k < N) ant.vento = Math.round((rnd() < 0.5 ? -1 : 1) * (0.3 + rnd() * 0.7) * 10) / 10;
    else if (nivel === 1 && VENTOS_NIVEL1.includes(k - 1)) ant.vento = Math.round((rnd() < 0.5 ? -1 : 1) * (0.4 + rnd() * 0.4) * 10) / 10;
    const ultimo = k === N - 1;
    // no nível 1, cada parte tem telhados mais estreitos (o começo de cada parte é largo: é onde se volta)
    const w = ultimo
      ? 4
      : nivel === 3
        ? 2.1 + rnd() * 0.9
        : nivel === 1
          ? PARTES_1.includes(k)
            ? 2.6 + rnd() * 0.4
            : k < 7
              ? 1.7 + rnd() * 1.2
              : k < 14
                ? 1.45 + rnd() * 0.9
                : 1.3 + rnd() * 0.75
          : 1.4 + rnd() * 1.3;
    let alc = 0;
    let d = 0;
    for (let tent = 0; tent < 50; tent++) {
      alc = 1.9 + rnd() * 4.6; // de 1.9 a 6.5 de alcance puro (sem vento)
      d = alc + (ant.vento ?? 0) * VENTO_FORCA; // onde cai, com o vento
      const meio = ultimo ? Math.min(1.2, w / 2) : w / 2;
      if (Math.abs(alc - alcAntes) >= 1.3 && d - meio >= 0.7 && alc - meio >= 1.45) break;
    }
    alcAntes = alc;
    const meio = ultimo ? Math.min(1.2, w / 2) : w / 2;
    ts.push({
      x: beiraDe(ant) + d - meio,
      w,
      y: Math.round((rnd() * 0.8 - 0.3) * 10) / 10,
    });
  }
  if (nivel === 3)
    [1, 3, 5, 7].forEach((k) => {
      ts[k]!.lanterna = { periodo: 3 + rnd(), fase: rnd() * 3 };
    });
  // as telhas rachadas: 5 no nível 1 (1 na primeira parte, 2 em cada outra), 2 no 2, 1 no 3 (nunca seguidas)
  const quantas = nivel === 1 ? 5 : nivel === 2 ? 2 : 1;
  const livres = Array.from({ length: N - 2 }, (_, i) => i + 1).filter((k) => (nivel !== 3 || ts[k]!.lanterna) && (nivel !== 1 || !PARTES_1.includes(k)));
  for (let n = 0; n < quantas && livres.length; n++) {
    // nível 1: a primeira na primeira parte, depois duas na segunda e duas na terceira
    const faixa = nivel !== 1 ? livres : livres.filter((k) => (n === 0 ? k < 7 : n < 3 ? k > 7 && k < 14 : k > 14));
    const k = (faixa.length ? faixa : livres)[Math.floor(rnd() * (faixa.length || livres.length))]!;
    livres.splice(livres.indexOf(k), 1);
    ts[k]!.fragil = true;
    for (const v of [k - 1, k + 1]) {
      const i = livres.indexOf(v);
      if (i >= 0) livres.splice(i, 1);
    }
  }
  return ts;
}

export const alcance = (f: number) => ALCANCE_MIN + f * (ALCANCE_MAX - ALCANCE_MIN);
export const forcaDa = (carga: number) => {
  const f = (carga / CARGA) % 2;
  return f <= 1 ? f : 2 - f;
};
export const acesa = (t: Telhado, tempo: number) => !!t.lanterna && Math.sin((2 * Math.PI * (tempo + t.lanterna.fase)) / t.lanterna.periodo) > 0;

export type Aviso = 'pulou' | 'pousou' | 'caiu' | 'passou' | 'visto' | 'quebrou' | 'pego' | 'chegou' | 'parte';
export type Falha = 'caiu' | 'passou' | 'visto' | 'quebrou' | 'pego';

export interface Jogo {
  t: number;
  nivel: number;
  ts: Telhado[];
  telhado: number;
  x: number;
  carga: number | null;
  pulo: { de: number; ate: number; t0: number; f: number } | null;
  caindo: number; // >0: caindo (segundos)
  quebraEm: number | null; // na telha rachada: quando ela cede
  vidas: number;
  ultimaForca: number | null;
  ultimaFalha: Falha | null;
  /** nível 1: onde está a frente das lanternas dos guardas (vêm atrás), ou null */
  lanternas: number | null;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

/** `desde`: o telhado onde começa (no nível 1, o começo de uma parte: o ponto de volta). */
export function novoJogo(nivel = 1, semente = Math.random() * 1e9, desde = 0): Jogo {
  const ts = gerarNivel(nivel, semente);
  const x = beiraDe(ts[desde]!);
  return {
    t: 0,
    nivel,
    ts,
    telhado: desde,
    lanternas: nivel === 1 ? x - LANTERNA_ATRAS : null,
    x,
    carga: null,
    pulo: null,
    caindo: 0,
    quebraEm: null,
    vidas: 3,
    ultimaForca: null,
    ultimaFalha: null,
    avisos: [],
    fim: null,
  };
}

export const telhados = (j: Jogo) => j.ts;
/** Onde o pulo com esta força cai (com o vento do telhado de onde sai). */
export const ondeCai = (j: Jogo, f: number) => j.x + alcance(f) + (telhados(j)[j.telhado]!.vento ?? 0) * VENTO_FORCA;
export const pronto = (j: Jogo) => !j.pulo && !j.caindo && j.x > beiraDe(telhados(j)[j.telhado]!) - 0.05;
/** Quanto falta para a telha rachada ceder (0..1, 1 = acabou de pousar), ou null. */
export const rachando = (j: Jogo) => (j.quebraEm === null ? null : Math.max(0, Math.min(1, (j.quebraEm - j.t) / RACHA)));

export function passo(j0: Jogo, segurando: boolean, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = {
    ...j0,
    t: j0.t + dt,
    avisos: j0.avisos.filter((a) => j0.t - a.t < 2),
  };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  const ts = telhados(j);
  const aqui = ts[j.telhado]!;
  const falhar = (tipo: Falha) => {
    j.vidas--;
    if (tipo === 'pego' && j.lanternas !== null) j.lanternas = j.x - LANTERNA_ATRAS;
    j.caindo = 0.001;
    j.carga = null;
    j.quebraEm = null;
    j.ultimaFalha = tipo;
    avisar(tipo);
  };

  // as lanternas correm atrás (nunca ficam muito longe); pegam quem fica parado demais
  if (j.lanternas !== null) {
    j.lanternas = Math.max(j.lanternas + PERSEGUE[parteDe(j.telhado)]! * dt, j.x - LANTERNA_MAX);
    if (!j.pulo && !j.caindo && j.lanternas >= j.x - 0.3) {
      falhar('pego');
      return j;
    }
  }

  if (j.caindo > 0) {
    j.caindo += dt;
    if (j.caindo > 0.9) {
      j.caindo = 0;
      j.x = beiraDe(aqui);
      // voltou para o telhado: as lanternas ficam bem atrás (uma queda não vira também um "pego")
      if (j.lanternas !== null) j.lanternas = Math.min(j.lanternas, j.x - LANTERNA_VOLTA);
      if (j.vidas <= 0) j.fim = 'perdeu';
      else if (aqui.fragil) j.quebraEm = j.t + RACHA + 0.4;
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
    if (cai < prox.x) falhar('caiu');
    else if (cai > prox.x + prox.w) falhar('passou');
    else if (acesa(prox, j.t)) falhar('visto');
    else {
      j.telhado++;
      avisar('pousou');
      if (j.nivel === 1 && PARTES_1.includes(j.telhado)) avisar('parte');
      if (j.telhado >= ts.length - 1) {
        j.fim = 'ganhou';
        avisar('chegou');
      } else if (prox.fragil) j.quebraEm = j.t + Math.max(0, beiraDe(prox) - j.x) / ANDA + RACHA;
    }
    return j;
  }

  if (j.quebraEm !== null && j.t >= j.quebraEm) {
    falhar('quebrou');
    return j;
  }

  // andando até a beira depois de pousar
  const b = beiraDe(aqui);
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
    j.quebraEm = null;
    avisar('pulou');
  }
  return j;
}
