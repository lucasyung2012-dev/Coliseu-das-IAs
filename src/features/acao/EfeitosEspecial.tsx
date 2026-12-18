import { useEffect, useState, type CSSProperties } from 'react';

/**
 * OS DESENHOS DOS ESPECIAIS (18/12/2026, o Lucas: "refazer os especiais, a animação, o dano, como funciona").
 * - a MURALHA DE LIVROS: livros de verdade (lombada, faixa, título), que caem do céu um por um e tremem quando apanham;
 * - o PLANO B: o barril em pixel, o alvo vermelho piscando no chão e as tábuas voando com a água;
 * - o ECLIPSE: a arena azul-escura com estrelas e o sol preto com a coroa de luz.
 */

const CORES_LIVRO = ['#c0283c', '#2a6aa0', '#e0782c', '#3a8a4a', '#8a3aa0', '#d0a040', '#5a3a2a', '#2a8a8a'];

/** Um livro deitado: capa colorida, faixas douradas na lombada e uma etiqueta clara. */
export function Livro({ cor, largura = 100, style }: { cor: string; largura?: number; style?: CSSProperties }) {
  return (
    <span className="relative block flex-1 border-[0.35vmin] border-black" style={{ background: cor, width: `${largura}%`, marginInline: 'auto', boxShadow: 'inset 0 -0.5vmin 0 #0004, inset 0 0.4vmin 0 #fff3', ...style }}>
      <span className="absolute inset-y-[18%] left-[10%] w-[6%] bg-[#f2c14e]" />
      <span className="absolute inset-y-[18%] right-[10%] w-[6%] bg-[#f2c14e]" />
      <span className="absolute inset-y-[30%] left-[30%] right-[30%] bg-[#f4ecd0]" />
    </span>
  );
}

/**
 * Uma pilha da muralha: `n` livros que caem do alto em sequência (k = segundos desde o especial) e tremem quando
 * algo bate (`treme` de 0 a 1).
 */
export function PilhaLivros({ n, k, semente, treme, some }: { n: number; k: number; semente: number; treme: number; some: number }) {
  return (
    <span className="flex h-full w-full flex-col-reverse" style={{ opacity: some }}>
      {Array.from({ length: n }, (_, j) => {
        const cai = Math.max(0, Math.min(1, (k - 0.05 * j - 0.03 * semente) / 0.22));
        const larg = 78 + ((semente * 7 + j * 13) % 22);
        const torto = (((semente + j) * 37) % 9) - 4;
        return (
          <Livro
            key={j}
            cor={CORES_LIVRO[(semente * 3 + j) % CORES_LIVRO.length]!}
            largura={larg}
            style={{ translate: `${torto * 0.6 + Math.sin(j * 3 + semente) * treme * 18}% ${-(1 - cai) * 900}%`, rotate: `${torto * 0.5 * (1 - treme)}deg`, opacity: cai > 0 ? 1 : 0 }}
          />
        );
      })}
    </span>
  );
}

/** Os livros desabando para a frente no fim da muralha (k de 0 a 1). */
export function LivrosDesabando({ k, dir, forte }: { k: number; dir: number; forte: boolean }) {
  const n = forte ? 9 : 5;
  return (
    <span className="relative block h-full w-full">
      {Array.from({ length: n }, (_, j) => {
        const x = j * (forte ? 11 : 16) * dir * k;
        const y = Math.max(0, (1 - k * 1.6) * (20 + j * 8));
        return <Livro key={j} cor={CORES_LIVRO[j % CORES_LIVRO.length]!} style={{ position: 'absolute', left: `${40 + x}%`, bottom: `${y}%`, width: '22%', height: '14%', flex: 'none', rotate: `${dir * k * (80 + j * 25)}deg`, opacity: 1 - Math.max(0, k - 0.75) * 4 }} />;
      })}
    </span>
  );
}

/** O barril do Plano B, em pixel (aros de ferro, tábuas e a tampa). */
export function BarrilPixel({ girando }: { girando: number }) {
  return (
    <svg viewBox="0 0 12 14" className="block h-full w-full" shapeRendering="crispEdges" style={{ rotate: `${girando}deg` }} aria-hidden>
      <rect x="2" y="0" width="8" height="14" fill="#000" />
      <rect x="1" y="1" width="10" height="12" fill="#000" />
      <rect x="2" y="1" width="8" height="12" fill="#8a5a2a" />
      <rect x="3" y="1" width="1" height="12" fill="#a8743a" />
      <rect x="6" y="1" width="1" height="12" fill="#6a4220" />
      <rect x="8" y="1" width="1" height="12" fill="#a8743a" />
      <rect x="1" y="3" width="10" height="1" fill="#3a3a44" />
      <rect x="1" y="10" width="10" height="1" fill="#3a3a44" />
      <rect x="2" y="3" width="2" height="1" fill="#8a8aa0" />
      <rect x="2" y="10" width="2" height="1" fill="#8a8aa0" />
      <rect x="3" y="0" width="6" height="1" fill="#c8964a" />
    </svg>
  );
}

/** O alvo vermelho piscando no chão, onde o barril vai cair (perto = mais forte). */
export function AlvoBarril({ t, perto }: { t: number; perto: number }) {
  const pisca = 0.55 + 0.45 * Math.abs(Math.sin(t * (10 + perto * 16)));
  return (
    <span className="absolute inset-0 block rounded-[50%] border-[0.6vmin] border-[#ff3a2a]" style={{ opacity: pisca, background: 'radial-gradient(ellipse, #ff3a2a66 0 18%, transparent 20% 46%, #ff3a2a44 48% 56%, transparent 58%)', scale: `${1.25 - perto * 0.35}` }} />
  );
}

/** O barril arrebentando: tábuas voando para os lados, aros e a água espirrando (k de 0 a 1). */
export function TabuasVoando({ k }: { k: number }) {
  return (
    <span className="relative block h-full w-full">
      {Array.from({ length: 8 }, (_, j) => {
        const lado = j % 2 ? 1 : -1;
        const vx = lado * (20 + ((j * 17) % 30));
        const altura = Math.sin(Math.min(1, k) * Math.PI) * (30 + ((j * 23) % 40));
        return <span key={j} className="absolute block border-[0.3vmin] border-black bg-[#a8743a]" style={{ left: `${50 + vx * k}%`, bottom: `${altura}%`, width: '9%', height: '22%', rotate: `${lado * k * (200 + j * 40)}deg`, opacity: 1 - Math.max(0, k - 0.7) * 3.3 }} />;
      })}
      {Array.from({ length: 10 }, (_, j) => {
        const a = (j / 10) * Math.PI;
        return <span key={`g${j}`} className="absolute block aspect-square w-[4%] bg-[#9fd8ff]" style={{ left: `${50 + Math.cos(a) * 55 * k}%`, bottom: `${Math.sin(a) * 60 * Math.sin(Math.min(1, k) * Math.PI)}%`, opacity: 1 - k }} />;
      })}
    </span>
  );
}

/** A noite do eclipse: escurece em 0,3 s, dura até `resta` acabar e clareia no último meio segundo. */
export function NoiteEclipse({ desde, resta, t }: { desde: number; resta: number; t: number }) {
  const forca = Math.min(1, desde / 0.3) * Math.min(1, resta / 0.5);
  return (
    <div className="pointer-events-none absolute inset-0 z-[35]" style={{ opacity: forca }} aria-hidden>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 70% 18%, #0000 0 5%, #fff6c044 6%, #0a1438cc 14%, #050a20dd 70%)' }} />
      {Array.from({ length: 22 }, (_, j) => (
        <span key={j} className="absolute block aspect-square w-[0.6vmin] bg-white" style={{ left: `${(j * 41) % 97 + 1}%`, top: `${(j * 29) % 55 + 3}%`, opacity: 0.35 + 0.65 * Math.abs(Math.sin(t * 2 + j)) }} />
      ))}
      <span className="absolute left-[70%] top-[18%] block aspect-square w-[11%] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ boxShadow: `0 0 ${3 + Math.sin(t * 3)}vmin 1.4vmin #fff6c0, 0 0 7vmin 3vmin #ffd04a66` }} />
      <span className="absolute left-[70%] top-[18%] block aspect-square w-[10%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#05040c]" />
    </div>
  );
}

/**
 * A ARENA GANHA FUNDURA (18/12/2026, o Lucas: "integrar melhor o de lado com o das Ondas"): no começo das Ondas,
 * o chão visto de lado deita para trás até virar o chão com fundura, com as linhas da areia correndo para longe.
 * (k de 0 a 1; só desenho, não segura a luta.)
 */
export function TransicaoFundura() {
  // o relógio é o de verdade (a luta pode estar parada na apresentação dos inimigos)
  const [k, setK] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    let id = 0;
    const passo = () => {
      const kk = Math.min(1, (performance.now() - t0) / 1400);
      setK(kk);
      if (kk < 1) id = requestAnimationFrame(passo);
    };
    id = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(id);
  }, []);
  if (k >= 1) return null;
  const deita = Math.min(1, k / 0.7);
  const e = deita * deita * (3 - 2 * deita);
  return (
    <div className="pointer-events-none absolute inset-0 z-[63] overflow-hidden" style={{ opacity: 1 - Math.max(0, k - 0.7) / 0.3, perspective: '60vmin' }} aria-hidden>
      <div className="absolute inset-0 bg-[#120c08]" style={{ opacity: 1 - e * 0.6 }} />
      <div
        className="absolute inset-x-[-30%] bottom-0 h-[70%]"
        style={{
          transform: `rotateX(${e * 62}deg)`,
          transformOrigin: '50% 100%',
          background: 'repeating-linear-gradient(90deg, #d8b878 0 9.5%, #b89858 9.5% 10%), linear-gradient(#e8c888, #c8a060)',
          backgroundBlendMode: 'multiply',
          boxShadow: 'inset 0 2vmin 4vmin #0006',
        }}
      />
      <span className="absolute left-1/2 top-[22%] -translate-x-1/2 whitespace-nowrap font-pixel text-[3.6vmin] text-[#f2c14e]" style={{ textShadow: '0.4vmin 0.4vmin 0 #000', opacity: Math.min(1, k * 3) }}>
        AS ONDAS DO COLISEU
      </span>
    </div>
  );
}
