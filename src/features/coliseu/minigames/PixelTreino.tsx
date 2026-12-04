import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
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

/**
 * A tela de quando perde (treinos do Ludus e do Helios): opaca (nada do jogo aparece atrás), um título
 * curto, um desenho de dica e no máximo uma linha. O botão TENTAR DE NOVO já vem com o foco.
 */
export function DerrotaTreino({ titulo, linha, desenho, onDeNovo, cor = '#ffb84a' }: { titulo: string; linha?: string; desenho?: ReactNode; onDeNovo: () => void; cor?: string }) {
  return (
    <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-[3cqh] p-3 text-center" style={{ background: '#0c0a10', containerType: 'size' }}>
      <p className="font-pixel text-sm sm:text-base lg:text-xl" style={{ color: cor }}>
        {titulo}
      </p>
      {desenho && <div className="flex max-h-[42cqh] items-center justify-center">{desenho}</div>}
      {linha && <p className="max-w-md font-pixel text-[9px] leading-relaxed text-white/85 sm:text-[11px] lg:max-w-xl lg:text-sm">{linha}</p>}
      <BotaoDeNovo onClick={onDeNovo} className="pixel-box pixel-hover px-5 py-3 font-pixel text-[11px] text-accent lg:px-7 lg:py-4 lg:text-sm" />
    </div>
  );
}

/**
 * O botão TENTAR DE NOVO, já com o foco. Só vale um aperto NOVO depois que a tela de derrota apareceu:
 * a tecla que estava segurada quando perdeu (o espaço repete e, ao soltar, "clica" no botão focado) não
 * conta. Vale: uma tecla apertada de novo (keydown sem repeat) ou um toque/clique que começou no botão.
 */
export function BotaoDeNovo({ onClick, className, children = 'TENTAR DE NOVO' }: { onClick: () => void; className?: string; children?: ReactNode }) {
  const armado = useRef(false);
  const nasceu = useRef(0);
  useEffect(() => {
    nasceu.current = performance.now();
  }, []);
  return (
    <button
      type="button"
      autoFocus
      onKeyDown={(ev) => {
        // meio segundo de folga: quem estava martelando o espaço vê a tela de derrota antes de tentar de novo
        if (!ev.repeat && performance.now() - nasceu.current > 500) armado.current = true;
      }}
      onPointerDown={() => {
        if (performance.now() - nasceu.current > 500) armado.current = true;
      }}
      onClick={() => {
        if (!armado.current) return;
        armado.current = false;
        onClick();
      }}
      className={className ?? 'pixel-box pixel-hover px-5 py-3 font-pixel text-[11px] text-accent sm:px-7 sm:py-4 sm:text-sm'}
    >
      {children}
    </button>
  );
}

/** Uma cruz de pixel (brilho), para festas e dicas. */
export function BrilhoPx({ cor = '#ffe08a', className, style }: { cor?: string; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 5 5" className={className} style={style} shapeRendering="crispEdges" aria-hidden>
      <rect x={2} y={0} width={1} height={5} fill={cor} />
      <rect x={0} y={2} width={5} height={1} fill={cor} />
      <rect x={2} y={2} width={1} height={1} fill="#ffffff" />
    </svg>
  );
}

/**
 * O instante da vitória: um letreiro grande em pixel com brilhos, por `ms`, e então `onFim` (as falas).
 * Fica por cima da cena (que continua à vista, parada).
 */
export function VitoriaTreino({ titulo, onFim, ms = 1500, cor = '#ffe08a', alto = false, children }: { titulo: string; onFim: () => void; ms?: number; cor?: string; alto?: boolean; children?: ReactNode }) {
  const fim = useRef(onFim);
  fim.current = onFim;
  useEffect(() => {
    const id = window.setTimeout(() => fim.current(), ms);
    return () => window.clearTimeout(id);
  }, [ms]);
  return (
    <div className={`pointer-events-none absolute inset-0 z-[40] flex flex-col items-center gap-2 ${alto ? 'justify-start pt-[12%]' : 'justify-center'}`} style={{ background: 'rgba(8,6,12,0.35)' }}>
      {[
        [18, 22, 0],
        [80, 18, 1],
        [28, 70, 2],
        [74, 66, 3],
        [50, 12, 4],
      ].map(([x, y, k]) => (
        <span key={k} className="surgir absolute block w-[4%] min-w-4" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${k! * 90}ms` }}>
          <BrilhoPx cor={k! % 2 ? '#ffffff' : cor} className="pulos-vitoria w-full" />
        </span>
      ))}
      <p className="surgir rounded bg-black/75 px-4 py-2 font-pixel text-lg sm:text-2xl" style={{ color: cor, textShadow: '3px 3px 0 #000' }}>
        {titulo}
      </p>
      {children}
    </div>
  );
}
