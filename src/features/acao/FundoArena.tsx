import type { CSSProperties, ReactNode } from 'react';

/**
 * O FUNDO DAS ARENAS DE AÇÃO (28/11/2026, o Lucas: "todas as lutas no estilo que a gente fez, ficou maravilhoso").
 * O mesmo estilo do protótipo (céu, uma camada lá longe, coisas no meio que andam mais devagar que o chão, e o chão)
 * com o jeito de cada lugar da história: Ludus, Coliseu, Biblioteca, porto, navio, telhados, subterrâneo, ruas,
 * Fórum, Templo e Aqueduto.
 */
export type TemaArena = 'ludus' | 'coliseu' | 'biblioteca' | 'porto' | 'navio' | 'telhados' | 'subterraneo' | 'rua' | 'forum' | 'templo' | 'aqueduto';

export function temaDoLugar(lugar?: string): TemaArena {
  const l = lugar ?? '';
  if (/coliseu|arena|camarote/.test(l)) return 'coliseu';
  if (/biblioteca/.test(l)) return 'biblioteca';
  if (/navio|galera|frota|mar-|conves/.test(l)) return 'navio';
  if (/porto|cais|docas|praia/.test(l)) return 'porto';
  if (/observatorio|telhado/.test(l)) return 'telhados';
  if (/catacumba|hipogeu|esgoto|tunel|cofre|cela|porao/.test(l)) return 'subterraneo';
  if (/templo|oraculo/.test(l)) return 'templo';
  if (/aqueduto/.test(l)) return 'aqueduto';
  if (/forum|tribuna/.test(l)) return 'forum';
  if (/rua|beco|mercado|subura|roma|jaula|praca/.test(l)) return 'rua';
  return 'ludus';
}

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

/** O fundo inteiro: céu, lá longe, o meio (com profundidade) e o chão. */
export function FundoArena({ tema, cam, vista, t, chuva, fogo }: { tema: TemaArena; cam: number; vista: number; t: number; chuva?: boolean; fogo?: boolean }) {
  const v = VISUAIS[tema];
  return (
    <>
      <div className="absolute inset-0" style={{ background: v.ceu }} />
      <div className="absolute inset-x-0 top-[22%] h-[38%]" style={{ ...v.longe, backgroundPosition: `${-cam * 3}% 0` }} />
      {Array.from({ length: 9 }, (_, k) => k * 3.2).map((x, k) => (
        <div key={x} className="absolute bottom-[17%] h-[58%]" style={{ width: `${(0.5 / vista) * 100}%`, left: `${((x - cam * 0.6) / vista) * 100}%` }}>
          {v.meio(k)}
        </div>
      ))}
      <div className="absolute inset-x-0 bottom-0 h-[19%]" style={{ background: v.chao }} />
      {v.riscos && <div className="absolute inset-x-0 bottom-0 h-[19%] opacity-60" style={{ backgroundImage: v.riscos, backgroundPosition: `${-cam * 10}% 0` }} />}
      <div className="absolute inset-x-0 bottom-[17%] h-[2%] bg-black/25" />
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
    </>
  );
}
