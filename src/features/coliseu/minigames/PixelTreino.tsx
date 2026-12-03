import type { CSSProperties, ReactNode } from 'react';
import type { Paleta } from '@/ui/pixel/Sprite';
import { gradeGladiador, paletaGladiador } from '@/ui/pixel/sprites';
import { PERSONAGENS, type IaId } from '@/game/personagens';

/**
 * Peças de desenho dos treinos do Ludus (Martelo a Dois, Memória dos Golpes, Corrida do Pátio, Torre de
 * Caixotes, Túnel das Três Trancas). Tudo em pixel, dentro de um <svg> só por cena: assim o personagem, o
 * que ele segura e o cenário escalam juntos e nada se desencontra.
 */

/** Junta pixels vizinhos da mesma cor numa faixa só (como o Sprite). */
function faixas(grade: string[], paleta: Paleta) {
  const out: { x: number; y: number; w: number; cor: string }[] = [];
  grade.forEach((linha, y) => {
    let x = 0;
    while (x < linha.length) {
      const c = linha[x]!;
      let fim = x + 1;
      while (fim < linha.length && linha[fim] === c) fim++;
      const cor = paleta[c];
      if (cor) out.push({ x, y, w: fim - x, cor });
      x = fim;
    }
  });
  return out;
}

/** Um sprite dentro de um <svg>: canto de cima à esquerda em (x, y), cada pixel vale `escala`. */
export function SpriteG({ grade, paleta, x, y, escala = 1, espelhar = false, opacidade }: { grade: string[]; paleta: Paleta; x: number; y: number; escala?: number; espelhar?: boolean; opacidade?: number }) {
  const largura = Math.max(...grade.map((l) => l.length));
  const t = espelhar ? `translate(${x + largura * escala} ${y}) scale(${-escala} ${escala})` : `translate(${x} ${y}) scale(${escala})`;
  return (
    <g transform={t} opacity={opacidade}>
      {faixas(grade, paleta).map((f) => (
        <rect key={`${f.x}-${f.y}`} x={f.x} y={f.y} width={f.w + 0.03} height={1.03} fill={f.cor} />
      ))}
    </g>
  );
}

/** Apaga um retângulo da grade (a espada, o tridente): quem treina segura outra coisa. */
export function apagar(grade: string[], x0: number, y0: number, x1: number, y1: number): string[] {
  return grade.map((l, y) => (y < y0 || y > y1 ? l : [...l].map((c, x) => (x >= x0 && x <= x1 ? '.' : c)).join('')));
}

const cache = new Map<string, string[]>();
/** O gladiador sem a arma da mão direita (a do lado de fora do desenho). 46 x 52. */
export function gladiadorSemArma(ia: IaId): string[] {
  if (!cache.has(ia)) {
    const g = gradeGladiador(ia);
    // Cassius: a espada fica em x 35+ (linhas 19 a 38). Octavius: o tridente em x 30+ (todas as linhas).
    cache.set(ia, ia === 'chatgpt' ? apagar(g, 30, 0, 45, 51) : ia === 'claude' ? apagar(g, 35, 19, 45, 38) : g);
  }
  return cache.get(ia)!;
}
export function paletaDe(ia: IaId): Paleta {
  return paletaGladiador(PERSONAGENS[ia].cor, 'padrao', ia);
}

/** Um <svg> de cena em pixel (crispEdges), que cabe inteiro no espaço que tiver. */
export function CenaPx({ vb, className, style, children }: { vb: string; className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <svg viewBox={vb} className={className} style={style} shapeRendering="crispEdges" preserveAspectRatio="xMidYMax meet" aria-hidden>
      {children}
    </svg>
  );
}

/** Martelo de forja, deitado no eixo x a partir do punho (0,0); gire com `angulo` (graus). */
export function MarteloPx({ x, y, angulo, cabo = 18 }: { x: number; y: number; angulo: number; cabo?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angulo})`}>
      <rect x={-1} y={-1} width={cabo} height={2} fill="#6a4426" />
      <rect x={-1} y={-1} width={cabo} height={1} fill="#a06a3a" />
      <rect x={cabo - 2} y={-4} width={5} height={8} fill="#2a2a32" />
      <rect x={cabo - 2} y={-4} width={5} height={2} fill="#8a8a98" />
      <rect x={cabo - 1} y={-3} width={1} height={6} fill="#5a5a68" />
    </g>
  );
}

/** Faíscas saindo de (x, y), `idade` segundos depois da batida. */
export function FaiscasPx({ x, y, idade, n = 9 }: { x: number; y: number; idade: number; n?: number }) {
  if (idade < 0 || idade > 0.45) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, k) => {
        const ang = Math.PI * (1.05 + (k / (n - 1)) * 0.9);
        const v = 26 + ((k * 37) % 17);
        const px = x + Math.cos(ang) * v * idade;
        const py = y + Math.sin(ang) * v * idade + 40 * idade * idade;
        return <rect key={k} x={px} y={py} width={k % 3 ? 1 : 1.5} height={k % 3 ? 1 : 1.5} fill={k % 2 ? '#ffe08a' : '#ff8a3a'} opacity={1 - idade / 0.45} />;
      })}
    </g>
  );
}
