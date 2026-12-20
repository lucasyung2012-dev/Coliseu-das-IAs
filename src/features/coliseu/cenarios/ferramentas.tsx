/**
 * Ferramentas de desenho dos cenários da história (capitulos.tsx a capitulos6.tsx).
 * Antes cada arquivo tinha a sua cópia igual destas funções; agora ficam aqui uma vez só.
 * Mudar algo aqui muda o desenho de todos os capítulos.
 */
import type { CSSProperties } from 'react';

/** Ponto (x, y) em unidades do desenho. */
export type Ponto = readonly [number, number];

/** Junta os elementos de um desenho; a chave de cada um é a sua posição na lista. */
export interface Pincel {
  itens: JSX.Element[];
  /** Retângulo simples. */
  r(x: number, y: number, w: number, h: number, fill: string, opacity?: number): void;
  /** Retângulo animado (classe e estilo próprios, sem opacity fixa). */
  ra(x: number, y: number, w: number, h: number, fill: string, className: string | undefined, style?: CSSProperties): void;
  /** Grupo, com classe e estilo opcionais, desenhado por outro pincel. */
  g(className: string | undefined, style: CSSProperties | undefined, desenhar: (s: Pincel) => void): void;
  /** Polígono (usar pouco). */
  p(pontos: string, fill: string, opacity?: number): void;
  /** Qualquer outro elemento. */
  el(criar: (key: number) => JSX.Element): void;
}

export function pincel(): Pincel {
  const itens: JSX.Element[] = [];
  return {
    itens,
    r(x, y, w, h, fill, opacity) {
      itens.push(<rect key={itens.length} x={x} y={y} width={w} height={h} fill={fill} opacity={opacity} />);
    },
    ra(x, y, w, h, fill, className, style) {
      itens.push(<rect key={itens.length} x={x} y={y} width={w} height={h} fill={fill} className={className} style={style} />);
    },
    g(className, style, desenhar) {
      const sub = pincel();
      desenhar(sub);
      itens.push(
        <g key={itens.length} className={className} style={style}>
          {sub.itens}
        </g>,
      );
    },
    p(pontos, fill, opacity) {
      itens.push(<polygon key={itens.length} points={pontos} fill={fill} opacity={opacity} />);
    },
    el(criar) {
      itens.push(criar(itens.length));
    },
  };
}

/** Número "aleatório" fixo entre 0 e 1 a partir de uma semente: o desenho sai igual em toda renderização. */
export function sorte(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Inteiro fixo entre a e b (inclusive) a partir de uma semente. */
export function entre(n: number, a: number, b: number): number {
  return a + Math.floor(sorte(n) * (b - a + 1));
}

/** Item da lista pela posição, dando a volta. */
export function de(lista: readonly string[], n: number): string {
  const i = ((Math.round(n) % lista.length) + lista.length) % lista.length;
  return lista[i] ?? '#000000';
}

export function atraso(ms: number): CSSProperties {
  return { animationDelay: `${ms}ms` };
}

/** Linha (cordas, cabos, cabos de remo); largura em unidades do desenho. */
export function linha(t: Pincel, x1: number, y1: number, x2: number, y2: number, cor: string, largura = 1): void {
  t.el((k) => <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={cor} strokeWidth={largura} />);
}

/** Contorno de elipse (anéis do planetário, rosa dos ventos no piso). */
export function elipse(t: Pincel, cx: number, cy: number, rx: number, ry: number, cor: string): void {
  t.el((k) => <ellipse key={k} cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={cor} strokeWidth={1} />);
}

/** Padrão de textura (telha, pedra, laje, plateia) que se repete pelo desenho todo; o id deve começar com o prefixo do capítulo (ex.: "c5-"). */
export function padrao(t: Pincel, id: string, w: number, h: number, desenhar: (s: Pincel) => void): void {
  const sub = pincel();
  desenhar(sub);
  t.el((k) => (
    <defs key={k}>
      <pattern id={id} x={0} y={0} width={w} height={h} patternUnits="userSpaceOnUse">
        {sub.itens}
      </pattern>
    </defs>
  ));
}

/** Céu em faixas (degradê em degraus) de y0 até y1. */
export function ceu(t: Pincel, cores: readonly string[], y0: number, y1: number): void {
  const h = Math.ceil((y1 - y0) / cores.length);
  cores.forEach((c, i) => t.r(0, y0 + i * h, 320, h, c));
}

/** Arco em degraus (semicírculo de raio r com o topo em y) e o corpo reto embaixo (altura base). */
export function arco(t: Pincel, cx: number, y: number, r: number, base: number, cor: string, passo = 2): void {
  for (let dy = 0; dy < r; dy += passo) {
    const h = Math.min(passo, r - dy);
    const meio = Math.round(Math.sqrt(Math.max(0, r * r - (r - dy - h / 2) ** 2)));
    if (meio > 0) t.r(cx - meio, y + dy, meio * 2, h, cor);
  }
  if (base > 0) t.r(cx - r, y + r, r * 2, base, cor);
}

/** Disco cheio em faixas de altura passo (o número de retângulos é 2r / passo). */
export function disco(t: Pincel, cx: number, cy: number, r: number, cor: string, passo = 2): void {
  for (let dy = -r; dy < r; dy += passo) {
    const h = Math.min(passo, r - dy);
    const meio = Math.round(Math.sqrt(Math.max(0, r * r - (dy + h / 2) ** 2)));
    if (meio > 0) t.r(cx - meio, cy + dy, meio * 2, h, cor);
  }
}

/** Halo de luz em pixel: três discos em degraus de 2 (a mesma grade do cenário), do maior e mais fraco ao menor.
 *  Antes eram cruzes de retângulos, que o Igor (artista de pixel) viu como "blocos translúcidos de outra grade". */
export function halo(t: Pincel, cx: number, cy: number, r: number, cor: string, op: number, className?: string, style?: CSSProperties): void {
  t.g(className, style, (s) => {
    for (const f of [1, 0.66, 0.36]) {
      const raio = Math.max(2, Math.round((r * f) / 2) * 2);
      for (let dy = -raio; dy < raio; dy += 2) {
        const meio = Math.round(Math.sqrt(Math.max(0, raio * raio - (dy + 1) * (dy + 1))) / 2) * 2;
        if (meio > 0) s.r(Math.round(cx) - meio, Math.round(cy) + dy, meio * 2, 2, cor, op);
      }
    }
  });
}
