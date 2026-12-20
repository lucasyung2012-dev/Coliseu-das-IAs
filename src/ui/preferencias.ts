import { useSyncExternalStore } from 'react';

export type TamanhoTexto = 'normal' | 'grande';
export type VelocidadeTexto = 'rapida' | 'normal' | 'lenta';

/** Preferências do jogador neste aparelho (aba Configurações). Não fazem parte do save. */
export interface Preferencias {
  /** Mostrar a sala de fliperama (moeda, liga, zoom) ao entrar no Arcade. */
  entradaFliperama: boolean;
  /** Reduzir animações (além do "reduzir movimento" do próprio aparelho). */
  menosMovimento: boolean;
  /** Letras maiores nas falas, dicas e HUD. */
  tamanhoTexto: TamanhoTexto;
  /** Avisos com forma e listras (não só cor) e cores azul/laranja. */
  daltonico: boolean;
  /** Sem clarões brancos na tela. */
  semFlashes: boolean;
  /** Quão rápido as letras das falas aparecem. */
  velocidadeTexto: VelocidadeTexto;
  /** A fala segue sozinha depois de um tempo. */
  avancoAuto: boolean;
  /** Botões de toque maiores. */
  botoesGrandes: boolean;
  /** Joystick na direita e botões na esquerda. */
  ladosTrocados: boolean;
}

const CHAVE = 'coliseu.preferencias';
/** A chave antiga do botão AUTO das cenas (vira o padrão de "avanço automático"). */
const CHAVE_AUTO_ANTIGA = 'coliseu.cutscene.auto';

export const PADRAO: Preferencias = {
  entradaFliperama: true,
  menosMovimento: false,
  tamanhoTexto: 'normal',
  daltonico: false,
  semFlashes: false,
  velocidadeTexto: 'normal',
  avancoAuto: false,
  botoesGrandes: false,
  ladosTrocados: false,
};

/** Arruma o que veio do aparelho: campo estranho ou de tipo errado volta ao padrão. */
export function normalizarPreferencias(bruto: unknown, padrao: Preferencias = PADRAO): Preferencias {
  const o = bruto && typeof bruto === 'object' ? (bruto as Record<string, unknown>) : {};
  const bool = (k: keyof Preferencias) => (typeof o[k] === 'boolean' ? (o[k] as boolean) : (padrao[k] as boolean));
  return {
    entradaFliperama: bool('entradaFliperama'),
    menosMovimento: bool('menosMovimento'),
    tamanhoTexto: o.tamanhoTexto === 'grande' || o.tamanhoTexto === 'normal' ? o.tamanhoTexto : padrao.tamanhoTexto,
    daltonico: bool('daltonico'),
    semFlashes: bool('semFlashes'),
    velocidadeTexto: o.velocidadeTexto === 'rapida' || o.velocidadeTexto === 'lenta' || o.velocidadeTexto === 'normal' ? o.velocidadeTexto : padrao.velocidadeTexto,
    avancoAuto: bool('avancoAuto'),
    botoesGrandes: bool('botoesGrandes'),
    ladosTrocados: bool('ladosTrocados'),
  };
}

/** Lê do aparelho (sem armazenamento ou com lixo: o padrão). */
export function lerPreferencias(): Preferencias {
  try {
    const padrao = { ...PADRAO, avancoAuto: localStorage.getItem(CHAVE_AUTO_ANTIGA) === '1' };
    return normalizarPreferencias(JSON.parse(localStorage.getItem(CHAVE) ?? '{}'), padrao);
  } catch {
    return PADRAO;
  }
}

let atual = lerPreferencias();
const ouvintes = new Set<() => void>();

/** As classes no <html> mudam o jogo pelo CSS (styles/index.css). */
function aplicar() {
  if (typeof document === 'undefined') return;
  const c = document.documentElement.classList;
  c.toggle('menos-movimento', atual.menosMovimento);
  c.toggle('texto-grande', atual.tamanhoTexto === 'grande');
  c.toggle('daltonico', atual.daltonico);
  c.toggle('sem-flashes', atual.semFlashes);
  c.toggle('botoes-grandes', atual.botoesGrandes);
  c.toggle('lados-trocados', atual.ladosTrocados);
}
aplicar();

export function obterPreferencias(): Preferencias {
  return atual;
}

export function mudarPreferencia<K extends keyof Preferencias>(k: K, v: Preferencias[K]) {
  atual = { ...atual, [k]: v };
  try {
    localStorage.setItem(CHAVE, JSON.stringify(atual));
  } catch {
    /* vale só nesta visita */
  }
  aplicar();
  ouvintes.forEach((f) => f());
}

/** Lê de novo do aparelho (para os testes). */
export function recarregarPreferencias() {
  atual = lerPreferencias();
  aplicar();
  ouvintes.forEach((f) => f());
}

export function usePreferencias(): Preferencias {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => atual,
    () => atual,
  );
}

/** Quanto multiplicar o tempo de cada letra das falas. */
export function fatorVelocidadeTexto(v: VelocidadeTexto = atual.velocidadeTexto): number {
  return v === 'rapida' ? 0.45 : v === 'lenta' ? 1.8 : 1;
}

/** Quanto tempo a fala completa fica na tela antes de seguir sozinha (avanço automático). */
export function esperaAvancoAuto(texto: string, v: VelocidadeTexto = atual.velocidadeTexto): number {
  return Math.round((1400 + texto.length * 22) * (v === 'rapida' ? 0.7 : v === 'lenta' ? 1.5 : 1));
}

/** Sem tremor nem clarão: "menos movimento" desliga os dois; "sem flashes", só os clarões. */
export function semClaroes(): boolean {
  return atual.semFlashes || atual.menosMovimento;
}

/** As cores dos avisos: a paleta de sempre ou a segura (azul/laranja) do modo para daltônicos. */
export type TipoAviso = 'perigo' | 'cuidado' | 'bom' | 'ruim';
const CORES_AVISO: Record<'normal' | 'daltonico', Record<TipoAviso, string>> = {
  normal: { perigo: '#ff3a3a', cuidado: '#ffd04a', bom: '#4ad46a', ruim: '#ff5a5a' },
  daltonico: { perigo: '#ff8a1a', cuidado: '#5ac8ff', bom: '#3a8cff', ruim: '#ff8a1a' },
};
export function corAviso(tipo: TipoAviso, daltonico: boolean = atual.daltonico): string {
  return CORES_AVISO[daltonico ? 'daltonico' : 'normal'][tipo];
}
