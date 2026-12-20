import { useSyncExternalStore } from 'react';

/**
 * Sons de fliperama gerados na hora com a Web Audio API: nenhum arquivo para
 * baixar e nada a pagar. O navegador só libera o áudio depois do primeiro toque
 * do usuário, então `desbloquear()` precisa ser chamado dentro de um clique.
 * Sem suporte a áudio (como nos testes), tudo vira silêncio sem erro.
 */

export type NomeSom =
  | 'clique'
  | 'passarMouse'
  | 'moeda'
  | 'ligar'
  | 'falha'
  | 'start'
  | 'selecionar'
  | 'portao'
  | 'roleta'
  | 'passos'
  | 'vs'
  | 'espadas'
  | 'plateia'
  | 'fanfarra'
  | 'pretor'
  | 'jurado'
  | 'martelo'
  | 'vitoria'
  | 'derrota'
  // Duelo: um som para cada tipo de carta
  | 'leve'
  | 'pesada'
  | 'galope'
  | 'trombeta'
  | 'arco'
  | 'catapulta'
  | 'pedra'
  | 'escudoMetal'
  | 'risada'
  | 'senador'
  | 'gelo'
  | 'palmas'
  | 'pergunta'
  | 'refuta';

const CHAVE = 'coliseu.som.desligado';
const CHAVE_VOLUME = 'coliseu.som.volume';
/** Volume máximo do jogo (0 a 1 do controle vira 0 a 0,35 na saída). */
const VOLUME_MAXIMO = 0.35;

let ctx: AudioContext | null = null;
let saida: GainNode | null = null;
let ruidoBuffer: AudioBuffer | null = null;

/**
 * OS VOLUMES POR TIPO (20/12/2026): além do volume geral, a música, os efeitos e as vozes têm
 * cada um o seu controle (Configurações e menu de pausa). Cada tipo tem um "fio" próprio que
 * passa pelo volume geral antes de sair.
 */
export type TipoDeSom = 'efeitos' | 'musica' | 'vozes';
const TIPOS: TipoDeSom[] = ['efeitos', 'musica', 'vozes'];
const CHAVE_TIPO = (t: TipoDeSom) => `coliseu.som.volume.${t}`;
function lerVolumeTipo(t: TipoDeSom): number {
  try {
    const bruto = localStorage.getItem(CHAVE_TIPO(t));
    const v = Number(bruto);
    return bruto !== null && v >= 0 && v <= 1 ? v : 1;
  } catch {
    return 1;
  }
}
const volumesTipo: Record<TipoDeSom, number> = { efeitos: lerVolumeTipo('efeitos'), musica: lerVolumeTipo('musica'), vozes: lerVolumeTipo('vozes') };
const fiosTipo: Partial<Record<TipoDeSom, GainNode>> = {};
/** Alvo de agora dos sons do Arcade (o ganho próprio de cada som que está tocando). */
let alvo: AudioNode | null = null;
/** Variação de tom do som de agora (1 = o tom normal). */
let variacaoArcade = 1;
/** O começo do som de agora que é pulado (s): ver CORTE_ARCADE. */
let adiantaArcade = 0;

function lerDesligado(): boolean {
  try {
    return localStorage.getItem(CHAVE) === '1';
  } catch {
    return false;
  }
}

let desligado = lerDesligado();

function lerVolume(): number {
  try {
    const v = Number(localStorage.getItem(CHAVE_VOLUME));
    return localStorage.getItem(CHAVE_VOLUME) !== null && v >= 0 && v <= 1 ? v : 0.8;
  } catch {
    return 0.8;
  }
}

let volume = lerVolume();
const ouvintes = new Set<() => void>();

function contexto(): AudioContext | null {
  if (ctx) return ctx;
  const Ctor = typeof window !== 'undefined' ? (window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext) : undefined;
  if (!Ctor) return null;
  try {
    ctx = new Ctor();
    saida = ctx.createGain();
    saida.gain.value = VOLUME_MAXIMO * volume;
    // Um limitador no fim (20/12/2026): quando muitos sons batem juntos, abaixa só o pico em vez de estourar.
    const limite = ctx.createDynamicsCompressor?.();
    if (limite) {
      limite.threshold.value = -4;
      limite.knee.value = 2;
      limite.ratio.value = 16;
      limite.attack.value = 0.002;
      limite.release.value = 0.12;
      saida.connect(limite).connect(ctx.destination);
    } else saida.connect(ctx.destination);
    for (const t of TIPOS) {
      const g = ctx.createGain();
      g.gain.value = volumesTipo[t];
      g.connect(saida);
      fiosTipo[t] = g;
    }
    // Saiu da aba ou fechou o celular: o som para na hora (e volta quando voltar).
    if (typeof document !== 'undefined' && document.addEventListener) {
      document.addEventListener('visibilitychange', () => {
        if (!ctx) return;
        try {
          if (document.hidden) {
            pararTodosOsSons();
            void ctx.suspend?.();
          } else if (desbloqueado) void ctx.resume?.();
        } catch {
          /* enfeite */
        }
      });
    }
  } catch {
    ctx = null;
  }
  return ctx;
}

let desbloqueado = false;

/**
 * SOM MESMO NO SILENCIOSO (05/12/2026, o Lucas: "o som funcionasse mesmo se tivesse no silencioso"). No
 * iPhone e no iPad, a chave do silencioso cala o áudio dos jogos da web. Duas saídas, para funcionar em
 * todas as versões:
 * - nas novas (iOS 17+), dizer ao Safari que o jogo é "playback" (como um app de música, que toca mesmo
 *   no silencioso);
 * - nas antigas, tocar um somzinho mudo em loop por um <audio> (que não obedece a chave): enquanto ele
 *   toca, o resto do som do jogo também passa.
 */
function tocarMesmoNoSilencioso() {
  try {
    const sessao = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (sessao) sessao.type = 'playback';
  } catch {
    /* sem audioSession: fica o <audio> mudo */
  }
  if (mudo || typeof document === 'undefined') return;
  try {
    // meio segundo de silêncio, num WAV pequenininho feito aqui mesmo
    const n = 4000;
    const b = new Uint8Array(44 + n);
    const v = new DataView(b.buffer);
    const txt = (o: number, t: string) => { for (let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
    txt(0, 'RIFF'); v.setUint32(4, 36 + n, true); txt(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); txt(36, 'data'); v.setUint32(40, n, true);
    b.fill(128, 44);
    mudo = document.createElement('audio');
    mudo.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
    mudo.loop = true;
    mudo.setAttribute('playsinline', '');
    mudo.setAttribute('x-webkit-airplay', 'deny');
    void mudo.play().catch(() => undefined);
    document.addEventListener('visibilitychange', () => {
      if (!mudo) return;
      if (document.hidden) mudo.pause();
      else void mudo.play().catch(() => undefined);
    });
  } catch {
    mudo = null;
  }
}
let mudo: HTMLAudioElement | null = null;

/** Chame dentro de um toque/clique: cria e acorda o áudio (exigência do iPad e dos navegadores). */
export function desbloquear() {
  const c = contexto();
  if (!c) return;
  if (!desbloqueado) tocarMesmoNoSilencioso();
  desbloqueado = true;
  if (c.state === 'suspended') void c.resume();
}

// qualquer primeiro toque na tela já acorda o som (não só os botões que chamam desbloquear)
if (typeof window !== 'undefined') {
  const acordar = () => {
    desbloquear();
    if (desbloqueado) for (const e of ['touchend', 'pointerdown', 'keydown'] as const) window.removeEventListener(e, acordar, true);
  };
  for (const e of ['touchend', 'pointerdown', 'keydown'] as const) window.addEventListener(e, acordar, true);
}

export function somLigado(): boolean {
  return !desligado;
}

export function alternarSom() {
  desligado = !desligado;
  try {
    localStorage.setItem(CHAVE, desligado ? '1' : '0');
  } catch {
    /* sem armazenamento: vale só nesta visita */
  }
  if (!desligado) desbloquear();
  ouvintes.forEach((f) => f());
}

export function useSomLigado(): boolean {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    somLigado,
    somLigado,
  );
}

// ---------- Peças do sintetizador ----------

interface Tom {
  freq: number;
  ate?: number;
  dur: number;
  tipo?: OscillatorType;
  vol?: number;
  atraso?: number;
}

function tom(c: AudioContext, { freq, ate, dur, tipo = 'square', vol = 0.3, atraso = 0 }: Tom) {
  const t = c.currentTime + atraso - adiantaArcade;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(freq * variacaoArcade, t);
  if (ate) osc.frequency.exponentialRampToValueAtTime(ate * variacaoArcade, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(alvo ?? saida!);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

interface Ruido {
  dur: number;
  vol?: number;
  atraso?: number;
  filtro?: BiquadFilterType;
  freq?: number;
  freqAte?: number;
  /** Sobe o volume aos poucos em vez de começar forte (multidão, vento). */
  crescer?: boolean;
}

function ruido(c: AudioContext, { dur, vol = 0.3, atraso = 0, filtro = 'lowpass', freq = 1200, freqAte, crescer }: Ruido) {
  if (!ruidoBuffer) {
    ruidoBuffer = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = ruidoBuffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = c.currentTime + atraso - adiantaArcade;
  const src = c.createBufferSource();
  src.buffer = ruidoBuffer;
  src.loop = true;
  const f = c.createBiquadFilter();
  f.type = filtro;
  f.frequency.setValueAtTime(freq * variacaoArcade, t);
  if (freqAte) f.frequency.exponentialRampToValueAtTime(freqAte * variacaoArcade, t + dur);
  const g = c.createGain();
  if (crescer) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.4);
  } else {
    g.gain.setValueAtTime(vol, t);
  }
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(alvo ?? saida!);
  src.start(t);
  src.stop(t + dur + 0.02);
}

/** Sequência de notas, uma depois da outra. */
function melodia(c: AudioContext, notas: number[], passo: number, extra: Partial<Tom> = {}) {
  notas.forEach((freq, i) => tom(c, { dur: passo * 1.1, ...extra, atraso: (extra.atraso ?? 0) + i * passo, freq }));
}

// Notas (Hz)
const N = { C4: 262, E4: 330, F4: 349, G4: 392, A4: 440, C5: 523, D5: 587, E5: 659, G5: 784, A5: 880, B5: 988, C6: 1047, E6: 1319, G3: 196, Fs4: 370 };

const SONS: Record<NomeSom, (c: AudioContext) => void> = {
  clique: (c) => tom(c, { freq: 660, dur: 0.05, vol: 0.18 }),
  passarMouse: (c) => tom(c, { freq: 990, dur: 0.03, vol: 0.06, tipo: 'triangle' }),
  // a moeda clássica de fliperama: duas notas agudas
  moeda: (c) => {
    tom(c, { freq: N.B5, dur: 0.08, vol: 0.22 });
    tom(c, { freq: N.E6, dur: 0.45, vol: 0.22, atraso: 0.08 });
    ruido(c, { dur: 0.12, vol: 0.12, filtro: 'highpass', freq: 3000, atraso: 0.35 });
  },
  // zumbido da máquina ligando + estalos + jingle subindo
  ligar: (c) => {
    tom(c, { freq: 40, ate: 120, dur: 0.9, tipo: 'sawtooth', vol: 0.18 });
    ruido(c, { dur: 0.08, vol: 0.25, filtro: 'bandpass', freq: 2500, atraso: 0.15 });
    ruido(c, { dur: 0.05, vol: 0.2, filtro: 'bandpass', freq: 3500, atraso: 0.4 });
    melodia(c, [N.C5, N.E5, N.G5, N.C6], 0.07, { atraso: 0.7, vol: 0.16 });
  },
  // a tela "bugando": chiado e bipes quebrados
  falha: (c) => {
    [0, 0.18, 0.32, 0.55, 0.7].forEach((a, i) => {
      ruido(c, { dur: 0.07, vol: 0.18, filtro: 'bandpass', freq: 1500 + i * 700, atraso: a });
      tom(c, { freq: 200 + Math.random() * 900, dur: 0.05, vol: 0.08, atraso: a + 0.04 });
    });
  },
  start: (c) => {
    melodia(c, [N.G4, N.C5, N.E5, N.G5], 0.06, { vol: 0.18 });
    tom(c, { freq: N.C6, dur: 0.5, vol: 0.18, atraso: 0.24 });
    tom(c, { freq: N.G5, dur: 0.5, vol: 0.1, atraso: 0.24 });
  },
  // troca de personagem: "vuuush" + bipe subindo
  selecionar: (c) => {
    ruido(c, { dur: 0.25, vol: 0.18, filtro: 'bandpass', freq: 400, freqAte: 3000 });
    tom(c, { freq: N.E5, ate: N.E6, dur: 0.15, vol: 0.14, atraso: 0.12, tipo: 'triangle' });
  },
  portao: (c) => {
    ruido(c, { dur: 0.8, vol: 0.35, filtro: 'lowpass', freq: 260 });
    tom(c, { freq: 55, ate: 40, dur: 0.8, tipo: 'sawtooth', vol: 0.12 });
    tom(c, { freq: 70, dur: 0.15, tipo: 'sine', vol: 0.35, atraso: 0.75 });
  },
  roleta: (c) => tom(c, { freq: 1200, dur: 0.025, vol: 0.08 }),
  // seis passos de marcha
  passos: (c) => {
    for (let i = 0; i < 6; i++) {
      tom(c, { freq: 95, ate: 50, dur: 0.09, tipo: 'sine', vol: 0.4, atraso: i * 0.2 });
      ruido(c, { dur: 0.04, vol: 0.08, filtro: 'lowpass', freq: 600, atraso: i * 0.2 });
    }
  },
  vs: (c) => {
    tom(c, { freq: 140, ate: 35, dur: 0.6, tipo: 'sine', vol: 0.6 });
    ruido(c, { dur: 0.4, vol: 0.3, filtro: 'lowpass', freq: 900 });
    tom(c, { freq: N.A4, dur: 0.3, tipo: 'sawtooth', vol: 0.08 });
  },
  // espadas: metal agudo que vibra
  espadas: (c) => {
    [1530, 2290, 3170].forEach((f, i) => tom(c, { freq: f, dur: 0.5 - i * 0.1, vol: 0.12, tipo: 'square' }));
    ruido(c, { dur: 0.2, vol: 0.25, filtro: 'highpass', freq: 4000 });
  },
  plateia: (c) => ruido(c, { dur: 1.8, vol: 0.22, filtro: 'bandpass', freq: 700, freqAte: 1100, crescer: true }),
  fanfarra: (c) => {
    melodia(c, [N.G4, N.C5, N.E5], 0.12, { tipo: 'sawtooth', vol: 0.12 });
    tom(c, { freq: N.G5, dur: 0.6, tipo: 'sawtooth', vol: 0.12, atraso: 0.36 });
    tom(c, { freq: N.E5, dur: 0.6, tipo: 'sawtooth', vol: 0.08, atraso: 0.36 });
  },
  // entrada solene do Pretor: acorde grave e lento
  pretor: (c) => {
    melodia(c, [N.C4, N.G4, N.C5], 0.22, { tipo: 'sawtooth', vol: 0.1 });
    tom(c, { freq: N.E5, dur: 0.9, tipo: 'triangle', vol: 0.14, atraso: 0.66 });
  },
  jurado: (c) => tom(c, { freq: 500, ate: 950, dur: 0.09, tipo: 'sine', vol: 0.22 }),
  // martelo na madeira: pancada grave + "toc"
  martelo: (c) => {
    [0, 0.32].forEach((a) => {
      tom(c, { freq: 90, ate: 40, dur: 0.25, tipo: 'sine', vol: 0.6, atraso: a });
      tom(c, { freq: 320, dur: 0.04, tipo: 'square', vol: 0.15, atraso: a });
      ruido(c, { dur: 0.1, vol: 0.2, filtro: 'lowpass', freq: 800, atraso: a });
    });
  },
  // ---------- Duelo: um som para cada tipo de carta ----------
  // tropa leve: passinhos rápidos
  leve: (c) => [0, 0.08, 0.16].forEach((a) => ruido(c, { dur: 0.05, vol: 0.18, filtro: 'bandpass', freq: 1800, atraso: a })),
  // tropa pesada: tambor grave
  pesada: (c) => {
    tom(c, { freq: 110, ate: 50, dur: 0.35, tipo: 'sine', vol: 0.55 });
    ruido(c, { dur: 0.15, vol: 0.2, filtro: 'lowpass', freq: 400 });
  },
  // cavalo: galope (ta-ca-tum)
  galope: (c) => [0, 0.1, 0.2, 0.36, 0.46, 0.56].forEach((a) => tom(c, { freq: 220, ate: 120, dur: 0.06, tipo: 'triangle', vol: 0.3, atraso: a })),
  // elefante: trombeta
  trombeta: (c) => {
    tom(c, { freq: 300, ate: 520, dur: 0.5, tipo: 'sawtooth', vol: 0.2 });
    tom(c, { freq: 520, ate: 380, dur: 0.4, tipo: 'sawtooth', vol: 0.15, atraso: 0.45 });
  },
  // arqueiro: a corda do arco
  arco: (c) => tom(c, { freq: 180, ate: 90, dur: 0.18, tipo: 'triangle', vol: 0.3 }),
  // catapulta e balista: rangido e estrondo
  catapulta: (c) => {
    tom(c, { freq: 80, ate: 160, dur: 0.25, tipo: 'sawtooth', vol: 0.15 });
    ruido(c, { dur: 0.35, vol: 0.35, filtro: 'lowpass', freq: 500, atraso: 0.2 });
  },
  // muralha: bloco de pedra caindo
  pedra: (c) => {
    tom(c, { freq: 70, ate: 40, dur: 0.3, tipo: 'sine', vol: 0.6 });
    ruido(c, { dur: 0.25, vol: 0.3, filtro: 'lowpass', freq: 300 });
  },
  // contra-argumento: escudo de metal
  escudoMetal: (c) => {
    tom(c, { freq: 900, ate: 700, dur: 0.25, tipo: 'square', vol: 0.12 });
    tom(c, { freq: 1350, dur: 0.2, tipo: 'triangle', vol: 0.1 });
  },
  // piada: risadinha (ha-ha-ha)
  risada: (c) => [0, 0.12, 0.24].forEach((a, i) => tom(c, { freq: 520 - i * 40, ate: 420 - i * 40, dur: 0.1, tipo: 'square', vol: 0.15, atraso: a })),
  // citação de autoridade: pequena fanfarra solene
  senador: (c) => melodia(c, [N.G4, N.C5, N.E5], 0.12, { vol: 0.15, tipo: 'triangle' }),
  // pausa dramática: gelo estalando e congelando
  gelo: (c) => {
    [0, 0.05, 0.11, 0.18].forEach((a, i) => tom(c, { freq: 2600 - i * 300, ate: 1800 - i * 200, dur: 0.12, tipo: 'sine', vol: 0.12, atraso: a }));
    ruido(c, { dur: 0.5, vol: 0.12, filtro: 'highpass', freq: 5000, freqAte: 2000 });
  },
  // aplauso: palmas batendo
  palmas: (c) =>
    [0, 0.11, 0.2, 0.32, 0.41, 0.53, 0.62].forEach((a) => ruido(c, { dur: 0.05, vol: 0.35, filtro: 'bandpass', freq: 1400 + Math.random() * 600, atraso: a })),
  // pergunta retórica: "hmm?" subindo
  pergunta: (c) => {
    tom(c, { freq: 300, dur: 0.18, tipo: 'triangle', vol: 0.2 });
    tom(c, { freq: 300, ate: 600, dur: 0.25, tipo: 'triangle', vol: 0.2, atraso: 0.2 });
  },
  // refutação: "BUM" seco de discordância
  refuta: (c) => {
    tom(c, { freq: 150, ate: 60, dur: 0.3, tipo: 'square', vol: 0.25 });
    ruido(c, { dur: 0.2, vol: 0.3, filtro: 'lowpass', freq: 600 });
  },
  vitoria: (c) => {
    melodia(c, [N.C5, N.E5, N.G5, N.C6], 0.1, { vol: 0.18 });
    melodia(c, [N.G5, N.A5, N.C6], 0.12, { atraso: 0.5, vol: 0.18 });
    tom(c, { freq: N.E6, dur: 0.8, vol: 0.16, atraso: 0.86 });
    tom(c, { freq: N.C6, dur: 0.8, vol: 0.1, atraso: 0.86 });
    ruido(c, { dur: 1.6, vol: 0.15, filtro: 'bandpass', freq: 900, crescer: true, atraso: 0.3 });
  },
  // derrota: "uó uó uó uóóó" descendo
  derrota: (c) => {
    [N.G4, N.Fs4, N.F4].forEach((f, i) => tom(c, { freq: f, ate: f * 0.97, dur: 0.32, tipo: 'triangle', vol: 0.25, atraso: i * 0.35 }));
    tom(c, { freq: N.E4, ate: N.E4 * 0.85, dur: 0.9, tipo: 'triangle', vol: 0.25, atraso: 1.05 });
  },
};

/**
 * O AJUSTE DE VOLUME de cada som (20/12/2026, desenhado com desenharSom num OfflineAudioContext e medido em LUFS): cada som foi
 * desenhado e medido (LUFS) e ganhou um multiplicador para ficar parecido com os do mesmo grupo:
 * cliques baixinhos, golpes no meio, vitória e fanfarra mais altos.
 */
const GANHO_ARCADE: Partial<Record<NomeSom, number>> = { arco: 1.51, catapulta: 4.0, clique: 0.91, derrota: 2.35, escudoMetal: 1.7, espadas: 0.85, falha: 1.88, fanfarra: 3.35, galope: 2.26, gelo: 1.39, jurado: 0.77, leve: 4.0, ligar: 4.0, martelo: 0.82, moeda: 0.41, palmas: 2.53, passarMouse: 2.05, passos: 0.96, pedra: 0.82, pergunta: 2.37, pesada: 0.72, plateia: 2.83, portao: 2.48, pretor: 3.98, refuta: 1.1, risada: 2.22, roleta: 1.79, selecionar: 1.47, senador: 3.02, start: 0.41, trombeta: 2.92, vitoria: 1.7, vs: 0.58 };
/** Quanto tempo (s) cada som fica tocando (para contar quantos iguais tocam juntos). */
const DURA_ARCADE: Partial<Record<NomeSom, number>> = { arco: 0.118, catapulta: 0.4, clique: 0.045, derrota: 1.595, escudoMetal: 0.165, espadas: 0.262, falha: 0.787, fanfarra: 0.775, galope: 0.609, gelo: 0.313, jurado: 0.069, leve: 0.205, ligar: 0.973, martelo: 0.462, moeda: 0.442, palmas: 0.663, passarMouse: 0.036, passos: 1.063, pedra: 0.177, pergunta: 0.367, pesada: 0.202, plateia: 0.783, portao: 0.845, pretor: 1.246, refuta: 0.186, risada: 0.318, roleta: 0.032, selecionar: 0.231, senador: 0.338, start: 0.568, trombeta: 0.702, vitoria: 1.431, vs: 0.329 };
/** O começo quase mudo de cada som que é pulado (s). */
const CORTE_ARCADE: Partial<Record<NomeSom, number>> = { plateia: 0.618 };

function desenharArcade(nome: NomeSom, c: BaseAudioContext, g: GainNode, ganho: number) {
  const t = c.currentTime;
  const dura = DURA_ARCADE[nome];
  // entra em 6 ms (sem estalo) e some em 10 ms no fim (o resto era só cauda quase muda)
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(ganho, t + 0.006);
  if (dura) {
    g.gain.setValueAtTime(ganho, t + Math.max(0.016, dura - 0.01));
    g.gain.linearRampToValueAtTime(0, t + Math.max(0.026, dura));
  }
  alvo = g;
  adiantaArcade = Math.min(CORTE_ARCADE[nome] ?? 0, c.currentTime);
  try {
    SONS[nome](c as AudioContext);
  } finally {
    alvo = null;
    adiantaArcade = 0;
  }
}

const tocandoArcade = new Map<NomeSom, number[]>();
const ativos = new Set<GainNode>();
/** No máximo tantos sons iguais ao mesmo tempo (golpes repetidos viram barulho). */
export const MAX_SONS_IGUAIS = 3;

/** Quem mais tem sons para parar (o banco do modo História e a música se registram aqui). */
const paradores = new Set<() => void>();
export function aoPararTudo(f: () => void) {
  paradores.add(f);
}

/** Para na hora todos os efeitos que estão tocando (pausa, sair da tela, sair da aba). */
export function pararTodosOsSons() {
  const c = ctx;
  for (const g of ativos) silenciar(c, g);
  ativos.clear();
  tocandoArcade.clear();
  paradores.forEach((f) => {
    try {
      f();
    } catch {
      /* enfeite */
    }
  });
}

/** Abaixa um ganho bem rápido (sem estalo) e desliga. */
export function silenciar(c: BaseAudioContext | null, g: GainNode) {
  try {
    if (c && g.gain.cancelScheduledValues) {
      const t = c.currentTime;
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(g.gain.value, t);
      g.gain.linearRampToValueAtTime(0, t + 0.03);
      window.setTimeout(() => g.disconnect(), 60);
    } else g.disconnect();
  } catch {
    /* enfeite */
  }
}

/**
 * Prepara um som: devolve o ganho dele (já ligado no tipo certo) e a variação de tom, ou null
 * se já tem MAX_SONS_IGUAIS iguais tocando. Repetido ganha uma variação pequena de tom, para
 * não soar como a mesma gravação colada.
 */
export function abrirVoz<T extends string>(c: BaseAudioContext, lista: Map<T, number[]>, nome: T, dura: number, ganho: number, destino: AudioNode): { g: GainNode; variacao: number } | null {
  const agora = c.currentTime;
  const vivos = (lista.get(nome) ?? []).filter((f) => f > agora);
  if (vivos.length >= MAX_SONS_IGUAIS) {
    lista.set(nome, vivos);
    return null;
  }
  vivos.push(agora + dura);
  lista.set(nome, vivos);
  const g = c.createGain();
  g.gain.value = ganho;
  g.connect(destino);
  ativos.add(g);
  window.setTimeout(() => {
    if (ativos.delete(g)) g.disconnect();
  }, (dura + 1.5) * 1000);
  const variacao = vivos.length > 1 ? 1 + (Math.random() * 2 - 1) * 0.045 : 1 + (Math.random() * 2 - 1) * 0.012;
  return { g, variacao };
}

export function tocar(nome: NomeSom) {
  if (desligado) return;
  const c = contexto();
  // Antes do primeiro toque o navegador não deixa tocar: nada é agendado, para
  // não sair tudo de uma vez quando o áudio for liberado.
  if (!c || !saida || (!desbloqueado && c.state !== 'running')) return;
  try {
    const voz = abrirVoz(c, tocandoArcade, nome, DURA_ARCADE[nome] ?? 0.5, GANHO_ARCADE[nome] ?? 1, fiosTipo.efeitos ?? saida);
    if (!voz) return;
    variacaoArcade = voz.variacao;
    desenharArcade(nome, c, voz.g, GANHO_ARCADE[nome] ?? 1);
  } catch {
    /* áudio é enfeite: nunca pode quebrar o jogo */
  } finally {
    variacaoArcade = 1;
  }
}

/** Para medir os sons (desenhar num OfflineAudioContext e medir): desenha um som do Arcade num contexto qualquer. */
export function desenharSomArcade(nome: NomeSom, c: BaseAudioContext, destino: AudioNode, comAjuste = true) {
  const g = c.createGain();
  g.connect(destino);
  if (comAjuste) return desenharArcade(nome, c, g, GANHO_ARCADE[nome] ?? 1);
  alvo = g;
  try {
    SONS[nome](c as AudioContext);
  } finally {
    alvo = null;
  }
}
export const NOMES_SONS_ARCADE = Object.keys(SONS) as NomeSom[];

// ---------- Volume (aba Configurações) ----------

export function mudarVolume(v: number) {
  volume = Math.max(0, Math.min(1, v));
  if (saida) saida.gain.value = VOLUME_MAXIMO * volume;
  try {
    localStorage.setItem(CHAVE_VOLUME, String(volume));
  } catch {
    /* vale só nesta visita */
  }
  ouvintes.forEach((f) => f());
}

export function useVolume(): number {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => volume,
    () => volume,
  );
}

/**
 * Para outros bancos de som (os sons próprios do modo História, em somHistoria.ts):
 * devolve o áudio e a saída só se puder tocar agora (som ligado e áudio liberado),
 * para o botão de som e o volume valerem para tudo.
 */
export function saidaDeAudio(tipo: TipoDeSom = 'efeitos'): { c: AudioContext; saida: GainNode } | null {
  if (desligado) return null;
  const c = contexto();
  if (!c || !saida || (!desbloqueado && c.state !== 'running')) return null;
  return { c, saida: fiosTipo[tipo] ?? saida };
}

/** O volume de um tipo de som (0 a 1). */
export function volumeDoTipo(t: TipoDeSom): number {
  return volumesTipo[t];
}

export function mudarVolumeDoTipo(t: TipoDeSom, v: number) {
  volumesTipo[t] = Math.max(0, Math.min(1, v));
  const g = fiosTipo[t];
  if (g) g.gain.value = volumesTipo[t];
  try {
    localStorage.setItem(CHAVE_TIPO(t), String(volumesTipo[t]));
  } catch {
    /* vale só nesta visita */
  }
  ouvintes.forEach((f) => f());
}

export function useVolumeDoTipo(t: TipoDeSom): number {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => volumesTipo[t],
    () => volumesTipo[t],
  );
}
