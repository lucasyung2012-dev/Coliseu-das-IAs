import type { CSSProperties, ReactNode } from 'react';

/**
 * O FUNDO DAS ARENAS DE AÇÃO (28/11/2026, o Lucas: "todas as lutas no estilo que a gente fez, ficou maravilhoso").
 * O mesmo estilo do protótipo (céu, uma camada lá longe, coisas no meio que andam mais devagar que o chão, e o chão)
 * com o jeito de cada lugar da história: Ludus, Coliseu, Biblioteca, porto, navio, telhados, subterrâneo, ruas,
 * Fórum, Templo e Aqueduto.
 */
import type { TemaArena } from '@/game/acao/temas';
export { temaDoLugar, type TemaArena } from '@/game/acao/temas';

interface Visual {
  ceu: string;
  /** A camada lá longe (anda bem devagar). */
  longe: CSSProperties;
  /** As coisas do meio, uma a cada 3,2 de arena. */
  meio: (k: number) => ReactNode;
  chao: string;
  /** O desenho em cima do chão (tábuas, pedras). */
  riscos?: string;
}

const coluna = (cor1: string, cor2: string, luz?: string) => (
  <>
    <span className="absolute inset-0 rounded-t-sm border-x-2 border-black/40" style={{ background: `linear-gradient(90deg, ${cor1}, ${cor2} 40%, ${cor1})` }} />
    <span className="absolute -top-[4%] left-[-25%] h-[5%] w-[150%]" style={{ background: cor2, boxShadow: '0 2px 0 #0006' }} />
    {luz && <span className="absolute left-1/2 top-[18%] h-[6%] w-[70%] -translate-x-1/2 rounded-full opacity-90 blur-[2px]" style={{ background: luz }} />}
  </>
);

const VISUAIS: Record<TemaArena, Visual> = {
  ludus: {
    ceu: 'linear-gradient(#1a1440 0%, #5a3a6a 55%, #c87a5a 100%)',
    longe: { backgroundImage: 'repeating-linear-gradient(90deg, #6a4a46 0 7%, #3a2632 7% 9%), linear-gradient(#7a5a4a, #5a3a3a)', backgroundSize: '50% 100%, 100% 100%', opacity: 0.55 },
    meio: () => coluna('#a88a68', '#d8b888', '#ff9a3a'),
    chao: 'linear-gradient(#c8a060, #8a6a3a 60%, #5a3e22)',
  },
  coliseu: {
    ceu: 'linear-gradient(#05040e 0%, #1a1030 50%, #4a2030 100%)',
    longe: { backgroundImage: 'radial-gradient(circle, #e8c8a0 0 1.2px, transparent 1.6px), radial-gradient(circle, #c8786a 0 1.2px, transparent 1.6px), repeating-linear-gradient(90deg, #5a3a3a 0 8%, #2a1a22 8% 10%)', backgroundSize: '9px 7px, 11px 8px, 40% 100%', opacity: 0.7 },
    meio: () => coluna('#8a6a5a', '#b8987a', '#ff7a3a'),
    chao: 'linear-gradient(#b8905a, #7a5a32 60%, #4a3018)',
  },
  biblioteca: {
    ceu: 'linear-gradient(#1a0e0a 0%, #3a1e12 60%, #5a2a14 100%)',
    longe: { backgroundImage: 'repeating-linear-gradient(90deg, #8a2a2a 0 1.2%, #2a5a8a 1.2% 2.4%, #c8962a 2.4% 3.2%, #3a6a3a 3.2% 4.4%, #1a0e0a 4.4% 5%), repeating-linear-gradient(#0000 0 22%, #3a1e0e 22% 25%)', backgroundSize: '100% 100%, 100% 100%', opacity: 0.6 },
    meio: () => (
      <>
        <span className="absolute inset-0 border-x-[3px] border-[#2a140a]" style={{ background: 'repeating-linear-gradient(#5a3418 0 18%, #7a4a22 18% 20%)' }} />
        <span className="absolute left-1/2 top-[8%] h-[5%] w-[30%] -translate-x-1/2 rounded-full bg-[#ffcf6a] opacity-90 blur-[2px]" />
      </>
    ),
    chao: 'linear-gradient(#6a4220, #4a2a12 60%, #2a160a)',
    riscos: 'repeating-linear-gradient(90deg, #0000 0 7%, #0004 7% 7.4%)',
  },
  porto: {
    ceu: 'linear-gradient(#2a1a4a 0%, #8a4a6a 45%, #e8905a 75%, #2a5a8a 76%, #1a3a5a 100%)',
    longe: { backgroundImage: 'repeating-linear-gradient(90deg, #0000 0 30%, #1a1a2a 30% 31%, #0000 31% 45%, #1a1a2a 45% 46%), linear-gradient(#0000 55%, #1a2a3a 55%)', opacity: 0.7 },
    meio: () => (
      <>
        <span className="absolute bottom-0 left-[35%] h-full w-[30%] bg-[#4a3018] border-x-2 border-black/40" />
        <span className="absolute left-1/2 top-[10%] h-[8%] w-[90%] -translate-x-1/2 rounded-full bg-[#ffd86a] opacity-80 blur-[3px]" />
      </>
    ),
    chao: 'linear-gradient(#8a5a2a, #5a3a1a 60%, #3a2410)',
    riscos: 'repeating-linear-gradient(90deg, #0000 0 5%, #0005 5% 5.3%)',
  },
  navio: {
    ceu: 'linear-gradient(#05060e 0%, #101a30 55%, #1a2a4a 100%)',
    longe: { backgroundImage: 'repeating-linear-gradient(170deg, #0000 0 6px, #2a4a7a55 6px 8px), linear-gradient(#0000 50%, #0a1a30 50%)', opacity: 0.8 },
    meio: () => (
      <>
        <span className="absolute bottom-0 left-[45%] h-[120%] w-[10%] bg-[#3a2410]" />
        <span className="absolute left-[10%] top-[5%] h-[45%] w-[80%] rounded-b-[40%] bg-[#d8cfb4] opacity-70" />
      </>
    ),
    chao: 'linear-gradient(#6a4222, #4a2a14 60%, #2a160a)',
    riscos: 'repeating-linear-gradient(90deg, #0000 0 6%, #0005 6% 6.3%)',
  },
  telhados: {
    ceu: 'radial-gradient(circle at 80% 20%, #fff8d0 0 2%, #fff8d055 3%, transparent 6%), radial-gradient(circle, #fff 0 1px, transparent 1.4px) 0 0 / 23px 19px, linear-gradient(#05040e, #1a1438 70%, #2a1a40)',
    longe: { backgroundImage: 'repeating-linear-gradient(90deg, #120c1c 0 9%, #1a1228 9% 14%, #0e0a16 14% 20%), linear-gradient(#0000 40%, #120c1c 40%)', opacity: 0.95 },
    meio: () => (
      <>
        <span className="absolute bottom-0 left-[30%] h-[45%] w-[40%] bg-[#5a2a22] border-x-2 border-black/40" />
        <span className="absolute bottom-[45%] left-[38%] h-[8%] w-[24%] rounded-full bg-[#ffcf6a] opacity-50 blur-[3px]" />
      </>
    ),
    chao: 'linear-gradient(#7a3a2a, #5a2a1a 60%, #3a1a10)',
    riscos: 'repeating-linear-gradient(90deg, #0000 0 3%, #0003 3% 3.5%)',
  },
  subterraneo: {
    ceu: 'linear-gradient(#050404 0%, #141010 60%, #201814 100%)',
    longe: { backgroundImage: 'radial-gradient(ellipse at 50% 100%, #000 0 40%, transparent 41%), repeating-linear-gradient(90deg, #2a2420 0 12%, #1a1614 12% 14%)', backgroundSize: '18% 70%, 100% 100%', backgroundRepeat: 'repeat-x, repeat', backgroundPosition: '0 100%, 0 0', opacity: 0.8 },
    meio: () => coluna('#3a3430', '#5a524a', '#ff8a3a'),
    chao: 'linear-gradient(#3a3430, #241f1c 60%, #141010)',
    riscos: 'repeating-linear-gradient(90deg, #0000 0 9%, #0006 9% 9.4%)',
  },
  rua: {
    ceu: 'linear-gradient(#05040e 0%, #141028 70%, #241a30)',
    longe: { backgroundImage: 'radial-gradient(#ffcf6a 0 40%, transparent 45%), repeating-linear-gradient(90deg, #1a1424 0 10%, #241a2e 10% 18%)', backgroundSize: '22px 18px, 100% 100%', opacity: 0.85 },
    meio: () => (
      <>
        <span className="absolute bottom-0 left-[45%] h-full w-[10%] bg-[#2a2a34]" />
        <span className="absolute left-1/2 top-[2%] h-[12%] w-[60%] -translate-x-1/2 rounded-sm bg-[#ffd86a] opacity-90 blur-[1px]" />
        <span className="absolute left-1/2 top-[-6%] h-[30%] w-[160%] -translate-x-1/2 rounded-full bg-[#ffd86a] opacity-20 blur-[6px]" />
      </>
    ),
    chao: 'linear-gradient(#4a4450, #2e2a34 60%, #1a1820)',
    riscos: 'repeating-linear-gradient(90deg, #0000 0 4%, #0005 4% 4.4%), repeating-linear-gradient(#0000 0 30%, #0004 30% 34%)',
  },
  forum: {
    ceu: 'linear-gradient(#5a9ad8 0%, #a8d0f0 70%, #e8f0f0)',
    longe: { backgroundImage: 'repeating-linear-gradient(90deg, #e8e0d0 0 2%, #c8c0b0 2% 3%, #e8e0d0 3% 6%, #0000 6% 12%), linear-gradient(#0000 20%, #d8d0c0 20%)', opacity: 0.8 },
    meio: () => coluna('#d8d0c0', '#f4eee2'),
    chao: 'linear-gradient(#e8e0d0, #b8b0a0 60%, #8a8276)',
    riscos: 'repeating-linear-gradient(90deg, #0000 0 10%, #0002 10% 10.4%)',
  },
  templo: {
    ceu: 'linear-gradient(#2a1a08 0%, #5a3a12 60%, #8a5a1a)',
    longe: { backgroundImage: 'repeating-linear-gradient(90deg, #c8962a 0 3%, #8a5a1a 3% 5%, #0000 5% 12%), radial-gradient(ellipse at 50% 30%, #ffe08a55, transparent 60%)', opacity: 0.75 },
    meio: () => coluna('#b8862a', '#f2c14e', '#fff0a8'),
    chao: 'linear-gradient(#8a5a2a, #5a3a1a 60%, #3a2410)',
    riscos: 'repeating-conic-gradient(#0000 0 25%, #0003 0 50%) 0 0 / 22px 22px',
  },
  aqueduto: {
    ceu: 'linear-gradient(#3a4a7a 0%, #e8a87a 70%, #f8d8a0)',
    longe: { backgroundImage: 'radial-gradient(ellipse at 50% 100%, #0000 0 44%, #8a7a6a 45%)', backgroundSize: '16% 100%', opacity: 0.8 },
    meio: () => (
      <>
        <span className="absolute bottom-0 left-0 h-full w-full" style={{ background: 'radial-gradient(ellipse at 50% 100%, transparent 0 46%, #a8968a 47%)' }} />
      </>
    ),
    chao: 'linear-gradient(#8a7a6a, #5a4e44 50%, #2a5a8a 51%, #1a3a5a)',
  },
};

/**
 * A PROFUNDIDADE, NO ESTILO DO HOLLOW KNIGHT (29/11/2026, o Lucas: "o cenário atrás, a profundidade"): o horizonte
 * bem lá longe (anda quase nada), os detalhes perto da parede (estandartes, tochas com a luz tremendo, lampiões,
 * estátuas, correntes), neblina no chão, poeira no ar, raios de luz nos lugares fechados e, NA FRENTE dos lutadores,
 * silhuetas escuras que passam mais rápido que a câmera (é isso que dá a sensação de estar "dentro").
 */
type Detalhe = 'estandarte' | 'tocha' | 'lampiao' | 'estatua' | 'corrente' | 'caixas' | 'arco';
type Frente = 'coluna' | 'corrente' | 'folhagem' | 'corda' | 'grade' | 'estalactite';
const PROFUNDO: Record<TemaArena, { horizonte: string; morro: boolean; detalhe: Detalhe; cor: string; luz: string; neblina: string; poeira: string; raios?: boolean; frente: Frente }> = {
  ludus: { horizonte: '#3a2a3a', morro: true, detalhe: 'estandarte', cor: '#c0283c', luz: '#ff9a3a', neblina: '#c87a5a33', poeira: '#f4d8a0', frente: 'folhagem' },
  coliseu: { horizonte: '#1a0e1a', morro: false, detalhe: 'tocha', cor: '#c0283c', luz: '#ff8a3a', neblina: '#4a203055', poeira: '#ffcf8a', raios: true, frente: 'coluna' },
  biblioteca: { horizonte: '#140a08', morro: false, detalhe: 'tocha', cor: '#8a2a2a', luz: '#ff9a3a', neblina: '#5a2a1444', poeira: '#ffb04a', raios: true, frente: 'corrente' },
  porto: { horizonte: '#2a1a3a', morro: true, detalhe: 'caixas', cor: '#8a5a2a', luz: '#ffd86a', neblina: '#8ab0d044', poeira: '#e8f0ff', frente: 'corda' },
  navio: { horizonte: '#0a1428', morro: false, detalhe: 'lampiao', cor: '#3a2410', luz: '#ffd86a', neblina: '#2a4a7a55', poeira: '#c8e0ff', frente: 'corda' },
  telhados: { horizonte: '#0e0a1a', morro: false, detalhe: 'lampiao', cor: '#5a2a22', luz: '#ffcf6a', neblina: '#2a1a4044', poeira: '#fff8d0', frente: 'grade' },
  subterraneo: { horizonte: '#080606', morro: false, detalhe: 'tocha', cor: '#3a3430', luz: '#ff8a3a', neblina: '#2a242055', poeira: '#c8b8a0', raios: true, frente: 'estalactite' },
  rua: { horizonte: '#100c1c', morro: false, detalhe: 'lampiao', cor: '#2a2a34', luz: '#ffd86a', neblina: '#3a304844', poeira: '#ffe8b0', frente: 'grade' },
  forum: { horizonte: '#a8c0d8', morro: true, detalhe: 'estatua', cor: '#e8e0d0', luz: '#fff8e0', neblina: '#ffffff33', poeira: '#ffffff', frente: 'coluna' },
  templo: { horizonte: '#3a2408', morro: false, detalhe: 'estatua', cor: '#c8962a', luz: '#fff0a8', neblina: '#8a5a1a44', poeira: '#fff0a8', raios: true, frente: 'coluna' },
  aqueduto: { horizonte: '#6a6a9a', morro: true, detalhe: 'arco', cor: '#a8968a', luz: '#ffd8a0', neblina: '#8ad0ff33', poeira: '#ffffff', frente: 'folhagem' },
};

function DesenhoDetalhe({ tipo, cor, luz, t, k }: { tipo: Detalhe; cor: string; luz: string; t: number; k: number }) {
  const treme = 0.85 + 0.15 * Math.sin(t * 13 + k * 2.1) + 0.08 * Math.sin(t * 31 + k);
  switch (tipo) {
    case 'estandarte':
      return (
        <>
          <span className="absolute left-1/2 top-0 block h-[8%] w-[120%] -translate-x-1/2 bg-[#3a2410]" />
          <span className="absolute left-[10%] top-[8%] block h-[60%] w-[80%]" style={{ background: cor, clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 85%, 0 100%)', transform: `skewX(${Math.sin(t * 1.5 + k) * 4}deg)` }} />
          <span className="absolute left-[38%] top-[25%] block h-[12%] w-[24%] rounded-full bg-[#f2c14e]" />
        </>
      );
    case 'tocha':
    case 'lampiao':
      return (
        <>
          {/* a luz na parede: treme como fogo de verdade */}
          <span className="absolute left-1/2 top-[18%] block aspect-square w-[520%] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: `radial-gradient(circle, ${luz}55, ${luz}18 40%, transparent 70%)`, opacity: treme }} />
          <span className="absolute left-[40%] top-[22%] block h-[40%] w-[20%] bg-[#3a2410]" />
          {tipo === 'tocha' ? (
            <span className="absolute left-1/2 top-[6%] block h-[18%] w-[45%] -translate-x-1/2 rounded-[50%_50%_40%_40%]" style={{ background: `radial-gradient(circle at 50% 70%, #fff6c0, ${luz} 50%, #c0283c)`, transform: `scaleY(${treme}) scaleX(${2 - treme})` }} />
          ) : (
            <span className="absolute left-1/2 top-[8%] block h-[16%] w-[50%] -translate-x-1/2 rounded-sm border-2 border-[#1a1018]" style={{ background: luz, opacity: treme }} />
          )}
        </>
      );
    case 'estatua':
      return (
        <>
          <span className="absolute bottom-0 left-[15%] block h-[18%] w-[70%]" style={{ background: cor, filter: 'brightness(0.8)' }} />
          <span className="absolute bottom-[18%] left-[30%] block h-[45%] w-[40%] rounded-t-full" style={{ background: cor }} />
          <span className="absolute bottom-[60%] left-[36%] block aspect-square w-[28%] rounded-full" style={{ background: cor }} />
        </>
      );
    case 'corrente':
      return <span className="absolute left-1/2 top-0 block h-[70%] w-[12%] -translate-x-1/2" style={{ backgroundImage: 'repeating-linear-gradient(#5a5e6a 0 6px, #2a2a34 6px 9px)', transform: `rotate(${Math.sin(t + k) * 3}deg)`, transformOrigin: 'top' }} />;
    case 'caixas':
      return (
        <>
          <span className="absolute bottom-0 left-0 block h-[28%] w-[70%] border-2 border-black/50" style={{ background: cor }} />
          <span className="absolute bottom-[28%] left-[15%] block h-[22%] w-[55%] border-2 border-black/50" style={{ background: cor, filter: 'brightness(1.2)' }} />
        </>
      );
    default:
      return <span className="absolute inset-x-[-40%] top-0 block h-[60%]" style={{ background: `radial-gradient(ellipse at 50% 100%, transparent 0 48%, ${cor} 49%)` }} />;
  }
}

/** O fundo inteiro: céu, lá longe, o meio (com profundidade) e o chão. */
export function FundoArena({ tema, cam, vista, t, chuva, fogo, palco }: { tema: TemaArena; cam: number; vista: number; t: number; chuva?: boolean; fogo?: boolean; palco?: ReactNode }) {
  const v = VISUAIS[tema];
  const p = PROFUNDO[tema];
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0" style={{ background: v.ceu }} />
      {/* o horizonte bem lá longe: morros (ou a cidade) que quase não andam */}
      <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-[26%] h-[30%] w-[200%]" style={{ transform: `translateX(${-cam * 0.6}%)` }} aria-hidden>
        <path d={p.morro ? 'M0 100 L0 60 Q30 30 60 55 T130 45 T200 60 T270 40 T340 58 T400 50 L400 100 Z' : 'M0 100 L0 55 L20 55 L20 35 L34 35 L34 50 L60 50 L60 25 L70 20 L80 25 L80 52 L110 52 L110 38 L140 38 L140 58 L170 58 L170 30 L190 30 L190 48 L230 48 L230 22 L245 15 L260 22 L260 50 L300 50 L300 36 L330 36 L330 56 L360 56 L360 28 L380 28 L380 52 L400 52 L400 100 Z'} fill={p.horizonte} />
      </svg>
      <div className="absolute inset-x-0 top-[22%] h-[38%]" style={{ ...v.longe, backgroundPosition: `${-cam * 3}% 0` }} />
      {/* a arquibancada do Coliseu (ArenaPalco), entre o longe e as colunas */}
      {palco}
      {/* raios de luz entrando (nos lugares fechados) */}
      {p.raios && [0.15, 0.45, 0.78].map((x, k) => (
        <span key={`raio-${k}`} className="pointer-events-none absolute top-0 block h-[85%] w-[9%]" style={{ left: `${((x * 26 - cam * 0.3) % 26) * (100 / 26) + 5}%`, background: `linear-gradient(${p.luz}22, transparent 85%)`, transform: 'skewX(-18deg)', opacity: 0.6 + 0.25 * Math.sin(t * 0.7 + k) }} aria-hidden />
      ))}
      {Array.from({ length: 9 }, (_, k) => k * 3.2).map((x, k) => (
        <div key={x} className="absolute bottom-[17%] h-[58%]" style={{ width: `${(0.5 / vista) * 100}%`, left: `${((x - cam * 0.6) / vista) * 100}%` }}>
          {v.meio(k)}
        </div>
      ))}
      {/* os detalhes perto da parede: andam quase junto com o chão */}
      {Array.from({ length: 6 }, (_, k) => k * 4.6 + 2.2).map((x, k) => (
        <div key={`det-${x}`} className="pointer-events-none absolute bottom-[17%] h-[46%]" style={{ width: `${(0.55 / vista) * 100}%`, left: `${((x - cam * 0.85) / vista) * 100}%` }} aria-hidden>
          <DesenhoDetalhe tipo={p.detalhe} cor={p.cor} luz={p.luz} t={t} k={k} />
        </div>
      ))}
      <div className="absolute inset-x-0 bottom-0 h-[19%]" style={{ background: v.chao }} />
      {v.riscos && <div className="absolute inset-x-0 bottom-0 h-[19%] opacity-60" style={{ backgroundImage: v.riscos, backgroundPosition: `${-cam * 10}% 0` }} />}
      <div className="absolute inset-x-0 bottom-[17%] h-[2%] bg-black/25" />
      {/* a neblina no chão, andando devagar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[10%] h-[22%]" style={{ backgroundImage: `radial-gradient(ellipse at 20% 60%, ${p.neblina}, transparent 60%), radial-gradient(ellipse at 70% 50%, ${p.neblina}, transparent 55%)`, backgroundSize: '60% 100%', backgroundPosition: `${(t * 2 - cam * 4) % 100}% 0`, zIndex: 6 }} aria-hidden />
      {/* a poeira no ar */}
      {Array.from({ length: 14 }, (_, k) => (
        <span key={`po-${k}`} className="pointer-events-none absolute block aspect-square w-[0.5%] min-w-[2px] rounded-full" style={{ left: `${(k * 41 + 7 + Math.sin(t * 0.4 + k) * 3) % 100}%`, top: `${(k * 23 + 11 + t * (2 + (k % 3))) % 70 + 8}%`, background: p.poeira, opacity: 0.25 + 0.2 * Math.sin(t + k), zIndex: 6 }} aria-hidden />
      ))}
      {/* a chuva da tempestade e o fogo da biblioteca */}
      {chuva && <div className="pointer-events-none absolute inset-0 z-[5]" style={{ backgroundImage: 'repeating-linear-gradient(100deg, #0000 0 18px, #9fc8ff55 18px 19px)', backgroundPosition: `${t * 120}px ${t * 600}px`, opacity: 0.7 }} />}
      {fogo && (
        <>
          <div className="pointer-events-none absolute inset-0 z-[5]" style={{ background: `radial-gradient(ellipse at 50% 110%, #ff6a2a${Math.round(70 + 25 * Math.sin(t * 7)).toString(16)}, transparent 70%)` }} />
          {Array.from({ length: 10 }, (_, k) => (
            <span key={k} className="pointer-events-none absolute z-[6] block h-[0.8vmin] w-[0.8vmin] rounded-full bg-[#ffb04a]" style={{ left: `${(k * 37) % 100}%`, bottom: `${((t * 18 + k * 13) % 80) + 15}%`, opacity: 0.8 }} />
          ))}
        </>
      )}
    </div>
  );
}

/** NA FRENTE DOS LUTADORES: silhuetas escuras que passam mais rápido que a câmera (a sensação de estar dentro). */
export function FrenteArena({ tema, cam, vista, t }: { tema: TemaArena; cam: number; vista: number; t: number }) {
  const tipo = PROFUNDO[tema].frente;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 4 }, (_, k) => k * 8 + 3).map((x, k) => {
        const left = `${((x - cam * 1.35) / vista) * 100}%`;
        const base = 'pointer-events-none absolute block';
        const sombra: CSSProperties = { left, zIndex: 34, filter: 'blur(1px)', opacity: 0.7 };
        if (tipo === 'corrente' || tipo === 'estalactite' || tipo === 'corda')
          return (
            <span key={k} className={base} style={{ ...sombra, top: 0, width: `${(tipo === 'estalactite' ? 1.4 : 0.35) * (100 / vista)}%`, height: `${12 + (k % 2) * 8}%`, background: tipo === 'estalactite' ? '#050304' : tipo === 'corda' ? '#1a1008' : 'repeating-linear-gradient(#0a0a0e 0 8px, #000 8px 12px)', clipPath: tipo === 'estalactite' ? 'polygon(0 0, 100% 0, 50% 100%)' : undefined, transform: tipo === 'estalactite' ? undefined : `rotate(${Math.sin(t * 0.8 + k) * 4}deg)`, transformOrigin: 'top' }} aria-hidden />
          );
        if (tipo === 'folhagem')
          return <span key={k} className={base} style={{ ...sombra, bottom: 0, width: `${2.4 * (100 / vista)}%`, height: '15%', background: 'radial-gradient(ellipse at 30% 100%, #06100a 40%, transparent 41%), radial-gradient(ellipse at 70% 100%, #06100a 45%, transparent 46%)', transform: `skewX(${Math.sin(t * 1.2 + k) * 5}deg)` }} aria-hidden />;
        if (tipo === 'grade')
          return <span key={k} className={base} style={{ ...sombra, bottom: 0, width: `${1.6 * (100 / vista)}%`, height: '16%', backgroundImage: 'repeating-linear-gradient(90deg, #050308 0 5px, transparent 5px 16px)', borderTop: '6px solid #050308' }} aria-hidden />;
        return <span key={k} className={base} style={{ ...sombra, bottom: 0, width: `${0.9 * (100 / vista)}%`, height: `${14 + (k % 2) * 6}%`, background: 'linear-gradient(90deg, #050304, #120c10 50%, #050304)', clipPath: 'polygon(0 100%, 0 12%, 30% 0, 60% 8%, 100% 3%, 100% 100%)' }} aria-hidden />;
      })}
    </div>
  );
}
