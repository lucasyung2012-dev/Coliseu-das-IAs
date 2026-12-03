/**
 * OS SALTOS DO HELIOS (telhados no Cap. 2, aqueduto no Cap. 4; refeito em 03/12/2026, 2a rodada).
 * De lado, a câmera anda com você de telhado em telhado:
 *  - SEGURE para agachar: a força sobe e desce. SOLTE e o Helios pula em arco.
 *    Curto, cai no vão; comprido demais, passa do telhado (telhado estreito pede cuidado).
 *  - TELHA RACHADA (todos os níveis, mais no 1): pousou nela, ela começa a ceder. Pule antes
 *    que ela quebre (não dá para ficar esperando a força "dar a volta").
 *  - VENTO (nível 2 e 3; no 1, um só, perto do fim): a bandeira mostra o lado e a força; ele empurra o pulo.
 *  - No nível 1 são 10 vãos, e os últimos telhados são mais estreitos.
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
export const RACHA = 1.55;
export const NUM_TELHADOS = 11;
/** No nível 1, o único vento: no pulo que sai deste telhado (um ventinho, para apresentar a bandeira). */
export const VENTO_NIVEL1 = 7;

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
  let alcAntes = -9;
  for (let k = 1; k < NUM_TELHADOS; k++) {
    const ant = ts[k - 1]!;
    if (nivel >= 2 && k < NUM_TELHADOS) ant.vento = Math.round((rnd() < 0.5 ? -1 : 1) * (0.3 + rnd() * 0.7) * 10) / 10;
    else if (nivel === 1 && k === VENTO_NIVEL1 + 1) ant.vento = Math.round((rnd() < 0.5 ? -1 : 1) * (0.4 + rnd() * 0.3) * 10) / 10;
    const ultimo = k === NUM_TELHADOS - 1;
    // no fim do nível 1, os telhados ficam mais estreitos
    const w = ultimo ? 4 : nivel === 3 ? 2.1 + rnd() * 0.9 : nivel === 1 && k >= 6 ? 1.2 + rnd() * 0.8 : 1.4 + rnd() * 1.3;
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
  // as telhas rachadas: 3 no nível 1, 2 no 2, 1 no 3 (no meio do caminho, nunca seguidas)
  const quantas = nivel === 1 ? 3 : nivel === 2 ? 2 : 1;
  const livres = Array.from({ length: NUM_TELHADOS - 2 }, (_, i) => i + 1).filter((k) => nivel !== 3 || ts[k]!.lanterna);
  for (let n = 0; n < quantas && livres.length; n++) {
    const k = livres.splice(Math.floor(rnd() * livres.length), 1)[0]!;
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

export type Aviso = 'pulou' | 'pousou' | 'caiu' | 'passou' | 'visto' | 'quebrou' | 'chegou';
export type Falha = 'caiu' | 'passou' | 'visto' | 'quebrou';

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
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

export function novoJogo(nivel = 1, semente = Math.random() * 1e9): Jogo {
  const ts = gerarNivel(nivel, semente);
  return {
    t: 0,
    nivel,
    ts,
    telhado: 0,
    x: beiraDe(ts[0]!),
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
    j.caindo = 0.001;
    j.carga = null;
    j.quebraEm = null;
    j.ultimaFalha = tipo;
    avisar(tipo);
  };

  if (j.caindo > 0) {
    j.caindo += dt;
    if (j.caindo > 0.9) {
      j.caindo = 0;
      j.x = beiraDe(aqui);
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
