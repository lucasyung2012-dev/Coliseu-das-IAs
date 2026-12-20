import type { Falante } from '@/game/historia/roteiro';
import { abrirVoz, aoPararTudo, saidaDeAudio } from './som';

/**
 * Os sons próprios do modo História (pedido do Lucas, 21/11/2026: nada reaproveitado do
 * Arcade). Também gerados na hora com a Web Audio API, mas com peças mais ricas: envelope,
 * filtro, eco (para salas de pedra), metal com harmônicos tortos, madeira, vento e tambor.
 * E as VOZES: cada personagem faz um "barulhinho" próprio enquanto o texto aparece
 * (não é voz humana; é um bip com o jeito dele).
 * O botão de som e o volume do jogo valem aqui também (saidaDeAudio).
 */

export type SomHistoria =
  // interface e história
  | 'clique'
  | 'selecionar'
  | 'start'
  | 'falha'
  | 'fanfarra'
  | 'vitoria'
  | 'derrota'
  | 'pagina'
  | 'passos'
  | 'portao'
  | 'trombeta'
  | 'plateia'
  | 'palmas'
  | 'grito'
  | 'aplausos'
  | 'oh'
  | 'ola'
  | 'murmurio'
  | 'viva'
  | 'rugido'
  | 'pergunta'
  | 'refuta'
  | 'senador'
  | 'catapulta'
  | 'galope'
  | 'pesada'
  | 'tambor'
  | 'onda'
  | 'remo'
  | 'martelo'
  // luta
  | 'espadas'
  | 'golpe'
  | 'golpeForte'
  | 'escudoMetal'
  | 'esquiva'
  | 'dano'
  | 'especial'
  | 'fase'
  | 'finta'
  | 'contra'
  | 'cansado'
  | 'riposta'
  | 'quebra'
  | 'plano'
  | 'aliado'
  | 'guarda'
  | 'reflexo'
  | 'tlin'
  // 07/12: os móveis que abrem de perto
  | 'gaveta'
  | 'gavetaFecha'
  | 'tampa'
  | 'armario'
  | 'pegar'
  | 'chiado'
  | 'elevadorPorta'
  | 'elevadorEngrenagem'
  | 'elevadorSino'
  | 'degrau';

type Audio = { c: BaseAudioContext; saida: AudioNode };

/**
 * O CORTE DO COMEÇO (20/12/2026, o Lucas: "tem um delay no começo... aparece o chiado e aí começa"):
 * quantos segundos do começo de cada som são pulados (o pedaço quase mudo, só com chiado subindo).
 * Tudo é agendado esse tanto mais cedo: o som já começa no ponto em que dá para ouvir.
 */
let adianta = 0;
/** Variação de tom do som de agora (os repetidos mudam um tiquinho; 1 = normal). */
let variacao = 1;

// ---------- Peças ----------

interface Nota {
  freq: number;
  ate?: number;
  dur: number;
  tipo?: OscillatorType;
  vol?: number;
  atraso?: number;
  /** Ataque (s): quanto demora para chegar no volume. */
  ataque?: number;
  /** Filtro passa-baixa (Hz), para tirar o "chiado" de fliperama. */
  corte?: number;
  /** Desafina uma segunda voz (em cents) para engrossar o som. */
  coro?: number;
  /** Tremor de altura (vibrato), em Hz. */
  vibrato?: number;
}

function nota(a: Audio, { freq, ate, dur, tipo = 'triangle', vol = 0.25, atraso = 0, ataque = 0.005, corte, coro, vibrato }: Nota, destino?: AudioNode) {
  const { c } = a;
  const t = c.currentTime + atraso - adianta;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let fim: AudioNode = g;
  if (corte) {
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = corte;
    g.connect(f);
    fim = f;
  }
  fim.connect(destino ?? a.saida);
  const vozes = coro ? [-coro, coro] : [0];
  for (const d of vozes) {
    const o = c.createOscillator();
    o.type = tipo;
    o.frequency.setValueAtTime(freq * variacao, t);
    o.detune.value = d;
    if (ate) o.frequency.exponentialRampToValueAtTime(ate * variacao, t + dur);
    if (vibrato) {
      const lfo = c.createOscillator();
      const lg = c.createGain();
      lfo.frequency.value = vibrato;
      lg.gain.value = freq * 0.03;
      lfo.connect(lg).connect(o.frequency);
      lfo.start(t);
      lfo.stop(t + dur + 0.05);
    }
    o.connect(g);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
}

let ruidoBuf: AudioBuffer | null = null;
interface Ruido {
  dur: number;
  vol?: number;
  atraso?: number;
  filtro?: BiquadFilterType;
  freq?: number;
  ate?: number;
  q?: number;
  ataque?: number;
}

function ruido(a: Audio, { dur, vol = 0.25, atraso = 0, filtro = 'bandpass', freq = 1200, ate, q = 1, ataque = 0.003 }: Ruido, destino?: AudioNode) {
  const { c } = a;
  if (!ruidoBuf) {
    ruidoBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = ruidoBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = c.currentTime + atraso - adianta;
  const s = c.createBufferSource();
  s.buffer = ruidoBuf;
  s.loop = true;
  const f = c.createBiquadFilter();
  f.type = filtro;
  f.Q.value = q;
  f.frequency.setValueAtTime(freq * variacao, t);
  if (ate) f.frequency.exponentialRampToValueAtTime(ate * variacao, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(destino ?? a.saida);
  s.start(t);
  s.stop(t + dur + 0.05);
}

/** Um eco curto, como numa sala de pedra (vale para o som que passar por ele). */
function eco(a: Audio, tempo = 0.11, volta = 0.35): AudioNode {
  const { c } = a;
  const entrada = c.createGain();
  const atraso = c.createDelay(1);
  atraso.delayTime.value = tempo;
  const fb = c.createGain();
  fb.gain.value = volta;
  const f = c.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 2200;
  entrada.connect(a.saida);
  entrada.connect(atraso);
  atraso.connect(f).connect(fb).connect(atraso);
  f.connect(a.saida);
  // Desliga o eco depois que o som acaba: senão cada eco fica girando para sempre e,
  // numa sessão longa, o áudio vai ficando pesado e falhando.
  window.setTimeout(() => {
    for (const n of [entrada, atraso, fb, f]) n.disconnect();
  }, 5000);
  return entrada;
}

/** Metal: parciais "tortas" (não harmônicas), como um escudo ou um sino. */
function metal(a: Audio, base: number, dur: number, vol = 0.12, atraso = 0) {
  [1, 1.47, 2.09, 2.76, 3.43].forEach((r, i) => nota(a, { freq: base * r, dur: dur * (1 - i * 0.12), tipo: 'sine', vol: vol / (i * 0.6 + 1), atraso }));
}

/** Pancada grave (um "tum" no peito). */
function baque(a: Audio, freq = 110, vol = 0.45, atraso = 0, dur = 0.22) {
  nota(a, { freq, ate: freq * 0.45, dur, tipo: 'sine', vol, atraso });
  ruido(a, { dur: 0.06, vol: vol * 0.4, filtro: 'lowpass', freq: 900, atraso });
}

const NOTA = { D3: 147, F3: 175, G3: 196, A3: 220, Bb3: 233, C4: 262, D4: 294, E4: 330, F4: 349, G4: 392, A4: 440, Bb4: 466, C5: 523, D5: 587, E5: 659, F5: 698, G5: 784, A5: 880 };

/** Melodia num "modo antigo" (dórico), para soar romano e não de fliperama. */
function frase(a: Audio, notas: number[], passo: number, extra: Partial<Nota> = {}, destino?: AudioNode) {
  notas.forEach((freq, i) => nota(a, { dur: passo * 1.6, tipo: 'triangle', vol: 0.16, corte: 2600, coro: 6, ...extra, freq, atraso: (extra.atraso ?? 0) + i * passo }, destino));
}

// ---------- O banco de sons ----------

const SONS: Record<SomHistoria, (a: Audio) => void> = {
  // Interface: madeira e papel, nada de bipe de fliperama.
  clique: (a) => ruido(a, { dur: 0.04, vol: 0.18, freq: 2400, q: 6 }),
  selecionar: (a) => {
    nota(a, { freq: NOTA.D5, dur: 0.12, tipo: 'sine', vol: 0.14 });
    nota(a, { freq: NOTA.A5, dur: 0.18, tipo: 'sine', vol: 0.1, atraso: 0.06 });
  },
  start: (a) => frase(a, [NOTA.D4, NOTA.A4, NOTA.D5], 0.09, { vol: 0.14 }, eco(a, 0.14, 0.3)),
  falha: (a) => {
    nota(a, { freq: 180, ate: 120, dur: 0.22, tipo: 'sawtooth', vol: 0.12, corte: 700 });
    ruido(a, { dur: 0.12, vol: 0.1, filtro: 'lowpass', freq: 500 });
  },
  pagina: (a) => ruido(a, { dur: 0.09, vol: 0.1, freq: 3800, ate: 1800, q: 0.8, ataque: 0.02 }),
  fanfarra: (a) => {
    const e = eco(a, 0.16, 0.35);
    frase(a, [NOTA.D4, NOTA.F4, NOTA.A4, NOTA.D5], 0.11, { tipo: 'sawtooth', vol: 0.11, corte: 1800, coro: 9 }, e);
    nota(a, { freq: NOTA.D5, dur: 0.9, tipo: 'sawtooth', vol: 0.1, corte: 1600, coro: 9, atraso: 0.44, ataque: 0.04 }, e);
  },
  vitoria: (a) => {
    const e = eco(a, 0.18, 0.4);
    frase(a, [NOTA.A3, NOTA.D4, NOTA.E4, NOTA.F4, NOTA.A4], 0.1, { tipo: 'sawtooth', vol: 0.1, corte: 2000, coro: 8 }, e);
    [NOTA.D4, NOTA.F4, NOTA.A4, NOTA.D5].forEach((f) => nota(a, { freq: f, dur: 1.2, tipo: 'triangle', vol: 0.08, atraso: 0.5, ataque: 0.05, coro: 5 }, e));
    baque(a, 90, 0.35, 0.5);
  },
  derrota: (a) => {
    const e = eco(a, 0.22, 0.45);
    frase(a, [NOTA.A4, NOTA.F4, NOTA.D4, NOTA.A3], 0.22, { tipo: 'triangle', vol: 0.13, corte: 1400 }, e);
    nota(a, { freq: 73, dur: 1.4, tipo: 'sawtooth', vol: 0.1, corte: 300, atraso: 0.6, ataque: 0.2 });
  },
  passos: (a) => [0, 0.22, 0.44].forEach((t) => {
    nota(a, { freq: 80, ate: 55, dur: 0.08, tipo: 'sine', vol: 0.25, atraso: t });
    ruido(a, { dur: 0.05, vol: 0.08, filtro: 'highpass', freq: 3000, atraso: t + 0.01 });
  }),
  gaveta: (a) => {
    // madeira deslizando em madeira, e a gaveta batendo no fim do trilho
    ruido(a, { dur: 0.28, vol: 0.16, filtro: 'bandpass', freq: 700, ate: 1100, q: 1.5, ataque: 0.02 });
    ruido(a, { dur: 0.22, vol: 0.06, filtro: 'highpass', freq: 3000, ataque: 0.03 });
    baque(a, 180, 0.18, 0.27, 0.1);
  },
  gavetaFecha: (a) => {
    ruido(a, { dur: 0.2, vol: 0.14, filtro: 'bandpass', freq: 1000, ate: 600, q: 1.5, ataque: 0.01 });
    baque(a, 140, 0.3, 0.19, 0.14);
  },
  tampa: (a) => {
    // a dobradiça rangendo e a tampa caindo para trás
    nota(a, { freq: 520, ate: 760, dur: 0.45, tipo: 'sawtooth', vol: 0.035, corte: 1400, vibrato: 18, ataque: 0.05 });
    ruido(a, { dur: 0.4, vol: 0.06, filtro: 'bandpass', freq: 900, q: 3, ataque: 0.05 });
    baque(a, 95, 0.35, 0.48, 0.25);
  },
  armario: (a) => {
    nota(a, { freq: 380, ate: 300, dur: 0.5, tipo: 'sawtooth', vol: 0.03, corte: 1100, vibrato: 9, ataque: 0.06 });
    nota(a, { freq: 300, ate: 420, dur: 0.4, tipo: 'sawtooth', vol: 0.025, corte: 1100, vibrato: 12, atraso: 0.12, ataque: 0.06 });
    baque(a, 160, 0.12, 0.5, 0.08);
  },
  chiado: (a) => {
    // a caixa de imagens trocando de canal: chiado e um zumbido grave
    ruido(a, { dur: 0.5, vol: 0.12, filtro: 'highpass', freq: 1500, ataque: 0.01 });
    nota(a, { freq: 60, dur: 0.5, tipo: 'square', vol: 0.025, corte: 300 });
  },
  pegar: (a) => {
    nota(a, { freq: 880, ate: 1320, dur: 0.07, tipo: 'triangle', vol: 0.09 });
    ruido(a, { dur: 0.05, vol: 0.05, filtro: 'highpass', freq: 2500 });
  },
  portao: (a) => {
    // Portão de pedra arrastando, com o ferro rangendo.
    ruido(a, { dur: 1.3, vol: 0.2, filtro: 'lowpass', freq: 180, ate: 90, ataque: 0.15 });
    nota(a, { freq: 420, ate: 380, dur: 0.9, tipo: 'sawtooth', vol: 0.04, corte: 900, vibrato: 11, ataque: 0.1 });
    baque(a, 60, 0.4, 1.15, 0.4);
  },
  trombeta: (a) => {
    // Corneta romana (buccina): grossa, com eco de praça.
    const e = eco(a, 0.2, 0.4);
    nota(a, { freq: NOTA.D4, dur: 0.35, tipo: 'sawtooth', vol: 0.13, corte: 1400, coro: 12, ataque: 0.04 }, e);
    nota(a, { freq: NOTA.A4, dur: 0.6, tipo: 'sawtooth', vol: 0.13, corte: 1600, coro: 12, ataque: 0.04, atraso: 0.3 }, e);
  },
  plateia: (a) => {
    // Multidão: muitas vozes (ruído em várias faixas) subindo e descendo.
    [400, 700, 1100].forEach((f, i) => ruido(a, { dur: 2.2, vol: 0.12, freq: f, ate: f * 1.3, q: 2, ataque: 0.5 + i * 0.1 }));
  },
  palmas: (a) => Array.from({ length: 14 }, (_, i) => ruido(a, { dur: 0.04, vol: 0.12, freq: 1600 + (i % 3) * 400, q: 3, atraso: i * 0.07 + (i % 2) * 0.03 })),
  // A PLATEIA DO COLISEU (as Ondas, 07/12/2026, o Lucas: "aqueles gritos, aplausos, onda")
  grito: (a) => {
    // "UHHH!": muita gente gritando junto (vozes em várias alturas que sobem) com um chiado de multidão
    [180, 230, 290, 360].forEach((f, i) => nota(a, { freq: f, ate: f * 1.35, dur: 1.1, tipo: 'sawtooth', vol: 0.035, corte: 1100, coro: 25, vibrato: 5 + i, ataque: 0.12, atraso: i * 0.03 }));
    [500, 900, 1500].forEach((f, i) => ruido(a, { dur: 1.3, vol: 0.09, freq: f, ate: f * 1.4, q: 1.5, ataque: 0.15 + i * 0.05 }));
  },
  aplausos: (a) =>
    // muitas palmas fora do compasso, uns 2 segundos, sumindo no fim
    Array.from({ length: 70 }, (_, i) => ruido(a, { dur: 0.03, vol: 0.09 * (1 - i / 90), freq: 1300 + ((i * 37) % 9) * 160, q: 3, atraso: (i * 0.029 + ((i * 53) % 7) * 0.011) % 2.1 })),
  oh: (a) => {
    // "OOOH...": a plateia com dó (desce)
    [220, 277, 330].forEach((f, i) => nota(a, { freq: f, ate: f * 0.7, dur: 1, tipo: 'sawtooth', vol: 0.035, corte: 700, coro: 20, ataque: 0.1, atraso: i * 0.02 }));
    ruido(a, { dur: 0.9, vol: 0.06, filtro: 'lowpass', freq: 700, ate: 400, ataque: 0.1 });
  },
  ola: (a) => {
    // a ola passando: "ÊÊÊ" que vem chegando de um lado e vai para o outro
    [0, 0.6, 1.2, 1.8].forEach((d, i) => {
      nota(a, { freq: 300 + i * 20, ate: 420 + i * 20, dur: 0.7, tipo: 'sawtooth', vol: 0.03, corte: 1300, coro: 30, ataque: 0.2, atraso: d });
      ruido(a, { dur: 0.8, vol: 0.07, freq: 1100, ate: 1600, q: 1.2, ataque: 0.25, atraso: d });
    });
  },
  // o murmúrio de fundo: volta a cada 3,4 s (plateia.ts) e dura um pouco mais, para um emendar no outro sem buraco
  murmurio: (a) => [300, 600].forEach((f, i) => ruido(a, { dur: 4.2, vol: 0.03, freq: f * (0.95 + Math.random() * 0.1), ate: f * 1.1, q: 1.5, ataque: 1.2 + i * 0.2 })),
  // 10/12: "ÊÊ!" curtinho quando um inimigo cai (mais baixo que o grito, porque acontece toda hora)
  viva: (a) => {
    [240, 300, 370].forEach((f, i) => nota(a, { freq: f, ate: f * 1.25, dur: 0.5, tipo: 'sawtooth', vol: 0.022, corte: 1200, coro: 25, ataque: 0.06, atraso: i * 0.02 }));
    ruido(a, { dur: 0.55, vol: 0.05, freq: 1000, ate: 1300, q: 1.3, ataque: 0.06 });
  },
  // 10/12: o chefão entrou; a arena inteira ruge ("UOOOOH!"), grave e comprido, com o pé batendo na arquibancada
  rugido: (a) => {
    [110, 147, 185, 220].forEach((f, i) => nota(a, { freq: f, ate: f * 1.3, dur: 2.2, tipo: 'sawtooth', vol: 0.03, corte: 800, coro: 30, vibrato: 4 + i, ataque: 0.35, atraso: i * 0.04 }));
    [250, 600, 1100].forEach((f, i) => ruido(a, { dur: 2.4, vol: 0.08, freq: f, ate: f * 1.5, q: 1.2, ataque: 0.4 + i * 0.1 }));
    [0, 0.45, 0.9, 1.35].forEach((d) => baque(a, 70, 0.22, d, 0.18));
  },
  pergunta: (a) => {
    nota(a, { freq: NOTA.E5, dur: 0.12, tipo: 'sine', vol: 0.12 });
    nota(a, { freq: NOTA.A5, dur: 0.25, tipo: 'sine', vol: 0.12, atraso: 0.1, vibrato: 7 });
  },
  refuta: (a) => {
    // IA sendo apagada: um zumbido que desce e some, com estática.
    nota(a, { freq: 900, ate: 60, dur: 1.2, tipo: 'sawtooth', vol: 0.12, corte: 2200 });
    ruido(a, { dur: 1.2, vol: 0.12, freq: 3000, ate: 300, q: 0.5 });
  },
  senador: (a) => {
    // O Censor: um grave robótico, duas vozes que batem entre si.
    nota(a, { freq: 55, dur: 1.6, tipo: 'sawtooth', vol: 0.14, corte: 400, ataque: 0.2 });
    nota(a, { freq: 57, dur: 1.6, tipo: 'sawtooth', vol: 0.14, corte: 400, ataque: 0.2 });
    nota(a, { freq: 880, dur: 0.6, tipo: 'sine', vol: 0.05, atraso: 0.3, vibrato: 3 });
  },
  catapulta: (a) => {
    // Explosão e fogo.
    ruido(a, { dur: 0.9, vol: 0.35, filtro: 'lowpass', freq: 1200, ate: 80 });
    baque(a, 70, 0.5, 0, 0.5);
    Array.from({ length: 8 }, (_, i) => ruido(a, { dur: 0.03, vol: 0.08, freq: 2500, q: 4, atraso: 0.2 + i * 0.09 }));
  },
  galope: (a) => [0, 0.11, 0.3, 0.41, 0.6, 0.71].forEach((t) => nota(a, { freq: 140, ate: 90, dur: 0.07, tipo: 'sine', vol: 0.25, atraso: t })),
  pesada: (a) => {
    baque(a, 70, 0.55, 0, 0.45);
    ruido(a, { dur: 0.5, vol: 0.15, filtro: 'lowpass', freq: 300, ate: 80 });
  },
  tambor: (a) => {
    baque(a, 95, 0.55, 0, 0.35);
    ruido(a, { dur: 0.12, vol: 0.12, filtro: 'bandpass', freq: 250 });
  },
  onda: (a) => ruido(a, { dur: 1.4, vol: 0.22, filtro: 'lowpass', freq: 400, ate: 1800, ataque: 0.5 }),
  remo: (a) => ruido(a, { dur: 0.35, vol: 0.16, freq: 900, ate: 300, q: 0.7, ataque: 0.04 }),
  martelo: (a) => {
    metal(a, 880, 0.6, 0.12);
    baque(a, 160, 0.2);
  },

  // Luta: cada acontecimento com um som de verdade.
  espadas: (a) => {
    // Acertou: o corte (vento) e o impacto (metal + baque).
    ruido(a, { dur: 0.08, vol: 0.16, freq: 4000, ate: 1500, q: 1 });
    metal(a, 620, 0.25, 0.08, 0.05);
    baque(a, 140, 0.3, 0.05, 0.12);
  },
  golpe: (a) => {
    // Acerto (18/12/2026, o Lucas achou o som fino): estalo curto + baque grave + "crunch" de metal
    ruido(a, { dur: 0.05, vol: 0.2, freq: 3000, ate: 900, q: 1 });
    baque(a, 95, 0.5, 0, 0.14);
    ruido(a, { dur: 0.09, vol: 0.2, filtro: 'lowpass', freq: 1200, ate: 300 });
    metal(a, 420, 0.18, 0.06, 0.02);
  },
  golpeForte: (a) => {
    // Golpe forte: o mesmo, mais grave e mais longo, com o chão tremendo
    ruido(a, { dur: 0.07, vol: 0.24, freq: 2600, ate: 700, q: 1 });
    baque(a, 62, 0.7, 0, 0.3);
    ruido(a, { dur: 0.22, vol: 0.24, filtro: 'lowpass', freq: 700, ate: 120 });
    metal(a, 300, 0.25, 0.1, 0.02);
  },
  escudoMetal: (a) => {
    // Bloqueio: o escudo toca como um sino.
    metal(a, 410, 0.7, 0.14);
    ruido(a, { dur: 0.04, vol: 0.2, freq: 3500, q: 2 });
  },
  esquiva: (a) => ruido(a, { dur: 0.22, vol: 0.14, freq: 700, ate: 3200, q: 1.5, ataque: 0.03 }),
  dano: (a) => {
    baque(a, 120, 0.45, 0, 0.2);
    nota(a, { freq: 240, ate: 110, dur: 0.25, tipo: 'sawtooth', vol: 0.1, corte: 900 });
    ruido(a, { dur: 0.15, vol: 0.18, filtro: 'lowpass', freq: 1400 });
  },
  especial: (a) => {
    const e = eco(a, 0.12, 0.45);
    [NOTA.D4, NOTA.A4, NOTA.D5, NOTA.F5, NOTA.A5].forEach((f, i) => nota(a, { freq: f, dur: 0.5, tipo: 'triangle', vol: 0.1, atraso: i * 0.05, coro: 10 }, e));
    ruido(a, { dur: 0.6, vol: 0.12, freq: 6000, ate: 2000, q: 0.5, atraso: 0.2 });
    baque(a, 80, 0.5, 0.25, 0.4);
  },
  fase: (a) => {
    // O chefão fica furioso: um rugido grave que treme.
    nota(a, { freq: 65, ate: 50, dur: 1.2, tipo: 'sawtooth', vol: 0.18, corte: 500, vibrato: 14, ataque: 0.1 });
    ruido(a, { dur: 1.1, vol: 0.2, filtro: 'lowpass', freq: 600, ate: 200, ataque: 0.1 });
  },
  finta: (a) => ruido(a, { dur: 0.16, vol: 0.1, freq: 1500, ate: 600, q: 2 }),
  contra: (a) => {
    nota(a, { freq: 880, dur: 0.09, tipo: 'square', vol: 0.07, corte: 2500 });
    nota(a, { freq: 660, dur: 0.12, tipo: 'square', vol: 0.07, corte: 2500, atraso: 0.1 });
  },
  cansado: (a) => ruido(a, { dur: 0.6, vol: 0.1, filtro: 'lowpass', freq: 700, ate: 300, ataque: 0.2 }),
  riposta: (a) => {
    metal(a, 410, 0.3, 0.1);
    ruido(a, { dur: 0.1, vol: 0.18, freq: 5000, ate: 1500, atraso: 0.08 });
    baque(a, 100, 0.5, 0.12, 0.25);
  },
  quebra: (a) => {
    // Guarda quebrada: algo racha.
    ruido(a, { dur: 0.35, vol: 0.3, filtro: 'highpass', freq: 1500, ate: 400 });
    baque(a, 90, 0.5, 0.02, 0.3);
    metal(a, 300, 0.4, 0.06, 0.05);
  },
  plano: (a) => {
    // Plano do Octavius: um "BÓIN" de desenho animado e madeira.
    nota(a, { freq: 520, ate: 130, dur: 0.35, tipo: 'sine', vol: 0.22, vibrato: 18 });
    ruido(a, { dur: 0.06, vol: 0.2, freq: 900, q: 5 });
  },
  aliado: (a) => {
    SONS.trombeta(a);
    SONS.especial(a);
  },
  reflexo: (a) => {
    // Espelho de Sol: um brilho que sobe e o golpe voltando.
    const e = eco(a, 0.09, 0.4);
    [NOTA.A5, NOTA.D5, NOTA.A4].forEach((f, i) => nota(a, { freq: f * 2, dur: 0.4, tipo: 'sine', vol: 0.08, atraso: i * 0.04 }, e));
    metal(a, 700, 0.5, 0.1);
    baque(a, 110, 0.4, 0.08, 0.2);
  },
  tlin: (a) => {
    // pegou uma engrenagem: um "tlin" de metal pequeno, agudo e curto
    nota(a, { freq: 1760, dur: 0.12, tipo: 'sine', vol: 0.09 });
    nota(a, { freq: 2637, dur: 0.18, tipo: 'sine', vol: 0.06, atraso: 0.05 });
  },
  guarda: (a) => {
    nota(a, { freq: 300, dur: 0.06, tipo: 'square', vol: 0.06, corte: 1200 });
    ruido(a, { dur: 0.04, vol: 0.1, freq: 1800, q: 4 });
  },
  // 08/12: o elevador de verdade dos prédios altos
  elevadorPorta: (a) => {
    // a grade sanfonada de bronze correndo no trilho e batendo no fim
    ruido(a, { dur: 0.45, vol: 0.12, filtro: 'bandpass', freq: 1800, ate: 2600, q: 4, ataque: 0.03 });
    [0, 0.08, 0.16, 0.24, 0.32].forEach((t) => metal(a, 900 + t * 400, 0.06, 0.025, t));
    metal(a, 420, 0.35, 0.08, 0.42);
    baque(a, 150, 0.2, 0.42, 0.12);
  },
  elevadorEngrenagem: (a) => {
    // as engrenagens rodando lá em cima: tique-taque de dentes, a corrente e um zumbido grave
    for (let i = 0; i < 10; i++) ruido(a, { dur: 0.03, vol: 0.09, filtro: 'bandpass', freq: i % 2 ? 2200 : 1500, q: 6, atraso: i * 0.12 });
    nota(a, { freq: 70, ate: 85, dur: 1.25, tipo: 'sawtooth', vol: 0.035, corte: 260, ataque: 0.15 });
    ruido(a, { dur: 1.2, vol: 0.05, filtro: 'lowpass', freq: 500, ataque: 0.2 });
  },
  // 08/12: um passo num degrau de madeira (subindo ou descendo a escada da casa): o toc oco e o rangido
  degrau: (a) => {
    nota(a, { freq: 120, ate: 70, dur: 0.09, tipo: 'sine', vol: 0.22 });
    ruido(a, { dur: 0.05, vol: 0.07, filtro: 'bandpass', freq: 900, q: 3, atraso: 0.005 });
  },
  elevadorSino: (a) => {
    // chegou: o sininho de bronze, "plim"
    const e = eco(a, 0.12, 0.3);
    metal(a, NOTA.E5, 1.1, 0.12);
    [NOTA.E5, NOTA.C5].forEach((f, i) => nota(a, { freq: f * 2, dur: 0.9, tipo: 'sine', vol: 0.07, atraso: i * 0.28 }, e));
  },
};

/**
 * O AJUSTE DE VOLUME de cada som (20/12/2026, desenhado com desenharSom num OfflineAudioContext e medido em LUFS): cada som foi desenhado
 * e medido (LUFS) e ganhou um multiplicador para ficar parecido com os do mesmo grupo: interface
 * baixinha, golpes no meio, vitória e fanfarra mais altos.
 */
const GANHO: Partial<Record<SomHistoria, number>> = { aliado: 1.06, aplausos: 4.0, armario: 3.21, cansado: 4.0, catapulta: 1.38, chiado: 0.75, clique: 4.0, contra: 1.78, dano: 0.78, degrau: 0.48, derrota: 1.62, elevadorEngrenagem: 3.02, elevadorPorta: 1.19, elevadorSino: 0.61, escudoMetal: 1.52, espadas: 1.42, especial: 0.69, esquiva: 4.0, falha: 1.4, fanfarra: 2.45, fase: 4.0, finta: 4.0, galope: 2.49, gaveta: 1.3, gavetaFecha: 0.78, golpe: 0.84, golpeForte: 0.61, grito: 1.73, guarda: 2.14, martelo: 1.3, murmurio: 4.0, oh: 2.47, ola: 4.0, onda: 4.0, pagina: 2.02, palmas: 4.0, passos: 1.09, pegar: 1.38, pergunta: 0.98, pesada: 0.75, plano: 1.36, plateia: 3.07, portao: 1.93, quebra: 0.61, reflexo: 1.12, refuta: 2.57, remo: 4.0, riposta: 0.89, rugido: 1.29, selecionar: 0.92, senador: 2.82, start: 0.54, tambor: 0.63, tampa: 0.64, tlin: 1.02, trombeta: 2.75, vitoria: 1.41, viva: 3.63 };
/** Quanto tempo (s) cada som fica tocando, já sem o começo cortado (no fim ele some em 10 ms: corta o chiado do final). */
const DURA: Partial<Record<SomHistoria, number>> = { aliado: 1.38, aplausos: 2.072, armario: 0.521, cansado: 0.32, catapulta: 0.853, chiado: 0.366, clique: 0.042, contra: 0.201, dano: 0.139, degrau: 0.072, derrota: 2.026, elevadorEngrenagem: 1.112, elevadorPorta: 0.629, elevadorSino: 0.877, escudoMetal: 0.44, espadas: 0.203, especial: 0.906, esquiva: 0.172, falha: 0.158, fanfarra: 1.454, fase: 0.668, finta: 0.121, galope: 0.767, gaveta: 0.338, gavetaFecha: 0.286, golpe: 0.122, golpeForte: 0.179, grito: 0.909, guarda: 0.059, martelo: 0.339, murmurio: 2.948, oh: 0.759, ola: 2.299, onda: 0.653, pagina: 0.079, palmas: 0.98, passos: 0.509, pegar: 0.063, pergunta: 0.279, pesada: 0.258, plano: 0.225, plateia: 1.252, portao: 1.285, quebra: 0.249, reflexo: 0.591, refuta: 0.791, remo: 0.211, riposta: 0.275, rugido: 1.691, selecionar: 0.188, senador: 0.98, start: 0.786, tambor: 0.207, tampa: 0.59, tlin: 0.184, trombeta: 1.567, vitoria: 1.734, viva: 0.473 };
/** O começo de cada som que é pulado (s); ver `adianta`. */
const CORTE: Partial<Record<SomHistoria, number>> = { armario: 0.046, cansado: 0.145, esquiva: 0.009, fase: 0.089, gaveta: 0.008, grito: 0.081, murmurio: 0.698, oh: 0.054, ola: 0.135, onda: 0.436, plateia: 0.454, portao: 0.101, remo: 0.024, senador: 0.143, tampa: 0.045, trombeta: 0.023, viva: 0.011 };

/** Liga o som `nome` num ganho próprio, já com o corte do começo e do fim e o volume ajustado. */
function desenhar(nome: SomHistoria, c: BaseAudioContext, g: GainNode, ganho: number) {
  envelope(c, g, ganho, DURA[nome]);
  adianta = Math.min(CORTE[nome] ?? 0, c.currentTime);
  try {
    SONS[nome]({ c, saida: g });
  } finally {
    adianta = 0;
  }
}

/**
 * O volume do som: entra em 6 ms (sem estalo) e, se a duração for conhecida, sai em 10 ms no fim
 * (o resto era só chiado e eco quase mudos, mais de 40 dB abaixo do pico).
 */
export function envelope(c: BaseAudioContext, g: GainNode, ganho: number, dura?: number) {
  const t = c.currentTime;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(ganho, t + 0.006);
  if (dura) {
    g.gain.setValueAtTime(ganho, t + Math.max(0.016, dura - 0.01));
    g.gain.linearRampToValueAtTime(0, t + Math.max(0.026, dura));
  }
}

const tocando = new Map<SomHistoria, number[]>();

/** Toca um som do modo História (silêncio se o som estiver desligado). */
export function tocar(nome: SomHistoria) {
  const a = saidaDeAudio();
  if (!a) return;
  try {
    // no máximo 3 iguais ao mesmo tempo; o repetido sai com o tom um tiquinho diferente
    const v = abrirVoz(a.c, tocando, nome, DURA[nome] ?? 0.6, GANHO[nome] ?? 1, a.saida);
    if (!v) return;
    variacao = v.variacao;
    desenhar(nome, a.c, v.g, GANHO[nome] ?? 1);
  } catch {
    /* som é enfeite: nunca pode quebrar o jogo */
  } finally {
    variacao = 1;
  }
}
aoPararTudo(() => tocando.clear());

/** Para medir os sons (desenhar num OfflineAudioContext e medir): desenha um som num contexto qualquer. */
export function desenharSom(nome: SomHistoria, c: BaseAudioContext, destino: AudioNode, comAjuste = true) {
  const g = c.createGain();
  g.connect(destino);
  if (comAjuste) desenhar(nome, c, g, GANHO[nome] ?? 1);
  else SONS[nome]({ c, saida: g });
}
export const NOMES_SONS_HISTORIA = Object.keys(SONS) as SomHistoria[];
/** Para medir as vozes (desenhar num OfflineAudioContext e medir): uma sílaba de cada personagem. */
export function desenharVoz(quem: Falante, c: BaseAudioContext, destino: AudioNode, comAjuste = true) {
  const v = VOZES[quem];
  if (!v) return;
  const a = { c, saida: destino };
  const ajuste = comAjuste ? GANHO_VOZ[quem] ?? 1 : 1;
  nota(a, { freq: v.escala ? v.escala[0]! : v.base, dur: v.dur, tipo: v.tipo, vol: Math.min(v.vol, 0.2) * ajuste, corte: v.corte, coro: v.coro, vibrato: v.vibrato, ataque: 0.004 });
  if (v.sopro) ruido(a, { dur: v.dur, vol: v.vol * 0.8 * ajuste, freq: v.base * 3, q: 2 });
}
/** O ajuste de volume de cada voz (medido): as vozes ficam parecidas entre si; o narrador, mais baixo. */
const GANHO_VOZ: Partial<Record<Falante, number>> = { almirante: 0.63, arauto: 1.84, arquivista: 0.39, brutus: 1.11, cacador: 1.41, caio: 1.04, capataz: 1.37, capitao: 2.32, cassius: 0.83, censor: 0.61, cobrador: 0.6, contramestre: 1.26, copista: 1.06, cozinheiro: 1.39, crianca: 1.24, decuriao: 1.26, eco: 0.91, feirante: 1.04, feitor: 1.21, fio: 0.88, gaivota: 1.36, guarda: 1.46, guardiao: 0.63, helios: 0.82, imediato: 1.18, leao: 1.21, livia: 1.26, 'livia-pequena': 1.23, lumen: 1.55, marco: 0.89, marinheiro: 1.47, narrador: 1.43, nina: 1.24, nucleo: 0.54, octavius: 1.08, pintora: 1.02, pistao: 1.22, povo: 1.66, pretor: 1.14, rufus: 1.21, sacerdote: 1.24, sargento: 1.18, sibila: 0.46, sucata: 1.21, zelador: 1.08 };
export const FALANTES_COM_VOZ = (): Falante[] => Object.keys(VOZES) as Falante[];

// ---------- As vozes ----------

interface Voz {
  /** Frequência base e quanto ela varia de sílaba para sílaba. */
  base: number;
  varia: number;
  tipo: OscillatorType;
  dur: number;
  vol: number;
  corte?: number;
  /** Notas de uma escala (as IAs musicais "falam" cantando). */
  escala?: number[];
  /** Duas vozes desafinadas (robótico). */
  coro?: number;
  vibrato?: number;
  /** Fala com chiado (voz de bicho, de multidão). */
  sopro?: boolean;
}

const VOZES: Partial<Record<Falante, Voz>> = {
  cassius: { base: 190, varia: 0.12, tipo: 'triangle', dur: 0.07, vol: 0.12, corte: 1400 },
  octavius: { base: 290, varia: 0.3, tipo: 'square', dur: 0.05, vol: 0.06, corte: 2200 },
  helios: { base: 420, varia: 0.1, tipo: 'sine', dur: 0.09, vol: 0.1, vibrato: 6 },
  livia: { base: 520, varia: 0.25, tipo: 'square', dur: 0.04, vol: 0.05, corte: 3000 },
  'livia-pequena': { base: 640, varia: 0.25, tipo: 'square', dur: 0.04, vol: 0.05, corte: 3200 },
  brutus: { base: 95, varia: 0.15, tipo: 'sawtooth', dur: 0.08, vol: 0.09, corte: 600 },
  censor: { base: 70, varia: 0, tipo: 'sawtooth', dur: 0.12, vol: 0.1, corte: 500, coro: 25 },
  guarda: { base: 140, varia: 0, tipo: 'square', dur: 0.06, vol: 0.05, corte: 900 },
  decuriao: { base: 120, varia: 0.05, tipo: 'square', dur: 0.06, vol: 0.06, corte: 900 },
  capitao: { base: 160, varia: 0.08, tipo: 'sawtooth', dur: 0.06, vol: 0.06, corte: 1100 },
  fio: { base: 700, varia: 0, tipo: 'sine', dur: 0.06, vol: 0.09, escala: [784, 880, 988, 1175, 1319] },
  eco: { base: 600, varia: 0, tipo: 'sine', dur: 0.09, vol: 0.09, escala: [523, 587, 659, 784, 880], vibrato: 5 },
  crianca: { base: 600, varia: 0.3, tipo: 'triangle', dur: 0.04, vol: 0.08 },
  arauto: { base: 220, varia: 0.2, tipo: 'sawtooth', dur: 0.07, vol: 0.07, corte: 1500 },
  povo: { base: 300, varia: 0.5, tipo: 'triangle', dur: 0.05, vol: 0.06, sopro: true },
  sucata: { base: 110, varia: 0.4, tipo: 'square', dur: 0.06, vol: 0.06, corte: 800 },
  copista: { base: 240, varia: 0.15, tipo: 'triangle', dur: 0.07, vol: 0.1, vibrato: 4 },
  arquivista: { base: 330, varia: 0.05, tipo: 'sine', dur: 0.1, vol: 0.1, coro: 15 },
  pretor: { base: 85, varia: 0.05, tipo: 'sawtooth', dur: 0.09, vol: 0.09, corte: 550 },
  marco: { base: 150, varia: 0.25, tipo: 'triangle', dur: 0.08, vol: 0.12, vibrato: 3 },
  almirante: { base: 110, varia: 0.1, tipo: 'sawtooth', dur: 0.08, vol: 0.08, corte: 700, coro: 12 },
  marinheiro: { base: 130, varia: 0, tipo: 'square', dur: 0.06, vol: 0.05, corte: 800 },
  leao: { base: 60, varia: 0.3, tipo: 'sawtooth', dur: 0.12, vol: 0.1, corte: 400, sopro: true },
  gaivota: { base: 1300, varia: 0.3, tipo: 'square', dur: 0.06, vol: 0.04, corte: 4000 },
  pistao: { base: 115, varia: 0.2, tipo: 'square', dur: 0.08, vol: 0.06, corte: 700, vibrato: 9 },
  feitor: { base: 75, varia: 0.05, tipo: 'sawtooth', dur: 0.1, vol: 0.09, corte: 500 },
  cozinheiro: { base: 260, varia: 0.4, tipo: 'square', dur: 0.05, vol: 0.05, corte: 1600 },
  nina: { base: 620, varia: 0.3, tipo: 'triangle', dur: 0.04, vol: 0.08 },
  sargento: { base: 125, varia: 0.05, tipo: 'square', dur: 0.06, vol: 0.06, corte: 900 },
  capataz: { base: 100, varia: 0.1, tipo: 'sawtooth', dur: 0.08, vol: 0.08, corte: 650 },
  contramestre: { base: 120, varia: 0.08, tipo: 'square', dur: 0.06, vol: 0.06, corte: 850 },
  feirante: { base: 330, varia: 0.3, tipo: 'triangle', dur: 0.05, vol: 0.1 },
  zelador: { base: 210, varia: 0.15, tipo: 'triangle', dur: 0.08, vol: 0.1, vibrato: 4 },
  // As vozes que faltavam (28/11/2026, pedido do Lucas: "vozes em vez de só ler").
  narrador: { base: 150, varia: 0.06, tipo: 'sine', dur: 0.08, vol: 0.03, corte: 800 },
  sibila: { base: 260, varia: 0.08, tipo: 'sine', dur: 0.12, vol: 0.09, vibrato: 7, coro: 8 },
  lumen: { base: 900, varia: 0.1, tipo: 'sine', dur: 0.1, vol: 0.05, vibrato: 4 },
  caio: { base: 230, varia: 0.2, tipo: 'triangle', dur: 0.06, vol: 0.1 },
  cobrador: { base: 100, varia: 0.35, tipo: 'square', dur: 0.07, vol: 0.06, corte: 900, coro: 6 },
  imediato: { base: 145, varia: 0.1, tipo: 'square', dur: 0.06, vol: 0.06, corte: 900 },
  cacador: { base: 90, varia: 0.05, tipo: 'sawtooth', dur: 0.1, vol: 0.07, corte: 500, sopro: true },
  guardiao: { base: 65, varia: 0.02, tipo: 'sawtooth', dur: 0.14, vol: 0.09, corte: 450, coro: 20 },
  sacerdote: { base: 135, varia: 0.08, tipo: 'triangle', dur: 0.1, vol: 0.09, vibrato: 3 },
  rufus: { base: 170, varia: 0.3, tipo: 'square', dur: 0.06, vol: 0.06, corte: 1200 },
  pintora: { base: 380, varia: 0.2, tipo: 'triangle', dur: 0.07, vol: 0.1, vibrato: 5 },
  // O Núcleo: grave, eletrônico, com eco de muitas vozes.
  nucleo: { base: 55, varia: 0.02, tipo: 'square', dur: 0.14, vol: 0.09, corte: 420, coro: 40, vibrato: 3 },
};

/**
 * Um "pedacinho" de fala: chame a cada letra que aparece. A voz só faz barulho de
 * tantas em tantas letras e pula espaço e pontuação, para soar como fala e não como chuva.
 */
export function voz(quem: Falante | undefined, letra: string, indice: number, j: JeitoDaVoz = {}) {
  if (!quem || !vozesEstaoLigadas()) return;
  const passo = quem === 'narrador' ? 3 : 2;
  if (!/[\p{L}\p{N}]/u.test(letra) || indice % passo !== 0) return;
  const v = VOZES[quem];
  if (!v) return;
  const a = saidaDeAudio('vozes');
  if (!a) return;
  try {
    // A mesma letra sempre dá o mesmo tom (a fala parece ter "jeito", não sorteio puro).
    const codigo = letra.toLowerCase().charCodeAt(0);
    let freq = v.escala ? v.escala[codigo % v.escala.length]! : v.base * (1 + (((codigo * 7) % 11) / 10 - 0.5) * v.varia);
    let vol = v.vol;
    let dur = v.dur;
    let vibrato = v.vibrato;
    let corte = v.corte;
    let sopro = v.sopro;
    // A ENTONAÇÃO (28/11/2026): sobe no fim da pergunta, desce no fim da frase, mais forte no "!".
    if (j.texto) {
      const resto = j.texto.slice(indice);
      const m = /[.?!]/.exec(resto);
      if (m) {
        const falta = resto.slice(0, m.index).replace(/[^\p{L}\p{N}]/gu, '').length;
        if (m[0] === '?' && falta <= 6) freq *= 1 + (6 - falta) * 0.05;
        else if (m[0] === '.' && falta <= 5) freq *= 1 - (5 - falta) * 0.035;
        else if (m[0] === '!' && falta <= 4) vol *= 1.25;
      }
    }
    // O jeito: grito alto e agudo; sussurro baixinho e com sopro; devagar, sílabas compridas.
    if (j.jeito === 'grito') {
      vol *= 1.5;
      freq *= 1.15;
      dur *= 0.8;
    } else if (j.jeito === 'sussurro') {
      vol *= 0.45;
      freq *= 0.92;
      sopro = true;
    } else if (j.jeito === 'devagar') dur *= 1.4;
    // A emoção: bravo mais grave, triste mais baixo e tremido, feliz e surpreso mais agudos, medo tremendo.
    if (j.emocao === 'bravo') {
      freq *= 0.9;
      corte = corte ? corte * 0.8 : 1200;
    } else if (j.emocao === 'triste') {
      freq *= 0.88;
      dur *= 1.2;
      vibrato = (vibrato ?? 0) + 3;
    } else if (j.emocao === 'feliz') freq *= 1.1;
    else if (j.emocao === 'medo') vibrato = 10;
    else if (j.emocao === 'surpreso') freq *= 1.18;
    const ajuste = GANHO_VOZ[quem] ?? 1;
    nota(a, { freq, dur, tipo: v.tipo, vol: Math.min(vol, 0.2) * ajuste, corte, coro: v.coro, vibrato, ataque: 0.004 });
    if (sopro) ruido(a, { dur, vol: vol * 0.8 * ajuste, freq: freq * 3, q: 2 });
  } catch {
    /* enfeite */
  }
}

/** Ligar e desligar só as vozes (o resto do som continua). Fica lembrado neste aparelho. */
let vozesLigadas: boolean | null = null;
export function vozesEstaoLigadas(): boolean {
  if (vozesLigadas === null) {
    try {
      vozesLigadas = localStorage.getItem('coliseu.vozes') !== '0';
    } catch {
      vozesLigadas = true;
    }
  }
  return vozesLigadas;
}
export function ligarVozes(sim: boolean) {
  vozesLigadas = sim;
  try {
    localStorage.setItem('coliseu.vozes', sim ? '1' : '0');
  } catch {
    /* vale só agora */
  }
}

/** O jeito da fala: o texto inteiro (para a entonação), grito/sussurro/devagar e a emoção. */
export interface JeitoDaVoz {
  texto?: string;
  jeito?: string;
  emocao?: string;
}
