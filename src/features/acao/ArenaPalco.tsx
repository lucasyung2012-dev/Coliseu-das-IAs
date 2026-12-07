import type { CSSProperties } from 'react';
import type { Degrau } from '@/game/acao/arenas';
import type { TemaArena } from '@/game/acao/temas';

/**
 * O PALCO DE CADA ARENA (29/11/2026, o Lucas testando a luta do Leão: "a plateia está muito mal desenvolvida,
 * nenhum detalhe"; "essas grades meio do nada, nem aparece leão"; "se eu deixar o bicho no canto, não consigo ver a
 * parede, o limite"). Aqui ficam:
 * - a ARQUIBANCADA do Coliseu: fileiras de gente de verdade (cabeças, roupas de cores diferentes, bandeiras, o
 *   camarote do Censor), que balança e pula quando você dá show, e joga flores quando a barra enche;
 * - as PAREDES nas duas pontas da arena (você vê onde acaba), e no Coliseu os PORTÕES DAS JAULAS dentro da parede,
 *   com a grade que sobe e desce e os olhos dos filhotes do Leão brilhando lá dentro;
 * - os DEGRAUS do chão (tribuna, tombadilho, telhados, altar), presos no chão;
 * - o MAPINHA da arena, desenhado (as paredes, os degraus, os portões, você e eles).
 */

/** Quanto a plateia está animada: de 0 a 100 (a barra) e se acabou de acontecer algo bonito. */
export function Arquibancada({ cam, t, animo, festa, escura, nome }: { cam: number; vista?: number; t: number; animo: number; festa: number; escura?: boolean; nome?: string }) {
  // A OLA (29/11/2026, "plateia mais viva"): com a plateia animada, uma onda de gente de pé corre pela arquibancada
  const ola = animo >= 55 || festa > 0.4 ? ((t * 38) % 170) - 35 : -999;
  const CARTAZES = [nome ? `${nome.toUpperCase()}!` : 'VAI!', 'BIS!', 'UAU!', 'DE NOVO!', nome ? `${nome.toUpperCase()} REI` : 'GLÓRIA'];
  // 4 fileiras, cada uma mais perto (maior e andando mais rápido com a câmera)
  const fileiras = [0, 1, 2, 3];
  const ROUPAS = ['#c0283c', '#e8c8a0', '#3a6aa8', '#f2c14e', '#6a3a8a', '#3a8a4a', '#d87a3a', '#e8e0d0', '#8a2a4a', '#4aa0c8'];
  const PELES = ['#f0c8a0', '#c8946a', '#8a5a3a', '#e8b890', '#a8743e'];
  const pula = Math.max(0, festa);
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[20%] h-[44%] overflow-hidden" style={{ filter: escura ? 'brightness(0.55)' : undefined }} aria-hidden>
      {/* a parede de cima, com os arcos do Coliseu */}
      <div className="absolute inset-x-0 top-0 h-[22%]" style={{ backgroundImage: 'radial-gradient(ellipse at 50% 100%, #1a0e14 0 42%, transparent 43%), linear-gradient(#6a4a3e, #4a3028)', backgroundSize: '7% 100%, 100% 100%', backgroundPosition: `${-cam * 2}% 0, 0 0` }} />
      {fileiras.map((f) => {
        const passo = 1.6 - f * 0.25; // espaço entre as pessoas (em % da tela)
        const tam = 1.2 + f * 0.35;
        const anda = cam * (0.35 + f * 0.1);
        const n = Math.ceil(100 / passo) + 4;
        const topo = 22 + f * 19;
        return (
          <div key={f} className="absolute inset-x-0" style={{ top: `${topo}%`, height: '19%' }}>
            {/* o degrau de pedra da fileira */}
            <div className="absolute inset-x-0 bottom-0 h-[38%]" style={{ background: `linear-gradient(#8a6a5a, #5a3e34)`, boxShadow: '0 -2px 0 #0004 inset', filter: `brightness(${0.55 + f * 0.12})` }} />
            {Array.from({ length: n }, (_, k) => {
              const corrido = anda * 4;
              const id = k + Math.floor(corrido / passo) + f * 97;
              const x = k * passo - (corrido % passo) - passo;
              const sorte = (id * 7919 + f * 31) % 97;
              if (sorte % 11 === 0) return null; // lugar vazio
              const roupa = ROUPAS[sorte % ROUPAS.length]!;
              const pele = PELES[(sorte >> 2) % PELES.length]!;
              // balança devagar; quando tem festa, pula e levanta os braços
              const naOla = Math.max(0, 1 - Math.abs(x - ola) / 7);
              const sobe = Math.max(0, Math.sin(t * (2 + (sorte % 5) * 0.4) + sorte)) * (animo / 100) * 0.9 + pula * Math.abs(Math.sin(t * 14 + sorte)) * 1.6 + naOla * 2.2;
              const bracos = pula > 0.2 || naOla > 0.3 || (animo > 70 && sorte % 3 === 0);
              // alguns seguram CARTAZES (nas fileiras de trás, de vez em quando levantam)
              const cartaz = f >= 1 && sorte % 19 === 0 ? CARTAZES[(sorte >> 1) % CARTAZES.length] : null;
              const estilo: CSSProperties = { left: `${x}%`, bottom: '30%', width: `${tam}%`, transform: `translateY(${-sobe * 18}%)` };
              return (
                <span key={k} className="absolute block" style={estilo}>
                  {bracos && <span className="absolute -top-[55%] left-[-15%] block h-[60%] w-[130%]" style={{ background: `linear-gradient(90deg, ${pele} 0 18%, transparent 18% 82%, ${pele} 82%)`, clipPath: 'polygon(0 100%, 10% 0, 22% 0, 25% 100%, 75% 100%, 78% 0, 90% 0, 100% 100%)' }} />}
                  {cartaz && (
                    <span className="absolute bottom-[115%] left-1/2 block -translate-x-1/2 whitespace-nowrap border border-black bg-[#f4e2b4] px-[0.3vmin] font-pixel text-[0.9vmin] leading-tight text-[#8a1a2a]" style={{ transform: `translate(-50%, ${-Math.max(0, Math.sin(t * 3 + sorte)) * 30}%) rotate(${Math.sin(t * 2 + sorte) * 6}deg)` }}>
                      {cartaz}
                    </span>
                  )}
                  <span className="relative mx-auto block aspect-square w-[70%] rounded-full" style={{ background: pele, boxShadow: '0 1px 0 #0006' }} />
                  <span className="mt-[-8%] block aspect-[1/1.1] w-full rounded-t-[40%]" style={{ background: roupa }} />
                </span>
              );
            })}
          </div>
        );
      })}
      {/* as bandeiras no alto, balançando */}
      {[8, 30, 52, 74, 96].map((x, k) => (
        <span key={`bandeira-${k}`} className="absolute top-[4%] block h-[16%] w-[2.6%]" style={{ left: `${((x - cam * 2.2) % 110 + 110) % 110 - 5}%`, background: k % 2 ? '#c0283c' : '#f2c14e', clipPath: 'polygon(0 0, 100% 0, 100% 75%, 50% 100%, 0 75%)', transform: `skewY(${Math.sin(t * 2 + k) * 8}deg)`, transformOrigin: 'top', boxShadow: '0 0 0 1px #0006' }} />
      ))}
      {/* o camarote do Censor, no meio da arquibancada (com o toldo) */}
      <div className="absolute top-[18%] h-[34%] w-[9%]" style={{ left: `${((50 - cam * 2.2) % 120 + 120) % 120 - 10}%` }}>
        <span className="absolute inset-x-0 top-0 block h-[30%]" style={{ background: 'repeating-linear-gradient(90deg, #c0283c 0 18%, #f4e2b4 18% 36%)', clipPath: 'polygon(0 0, 100% 0, 92% 100%, 8% 100%)' }} />
        <span className="absolute inset-x-[8%] bottom-0 top-[30%] block border-x-2 border-[#3a2410] bg-[#4a2030]" />
        <span className="absolute bottom-[10%] left-1/2 block aspect-square w-[34%] -translate-x-1/2 rounded-full bg-[#ff3a3a] shadow-[0_0_1vmin_#ff3a3a]" />
      </div>
      {/* O GRITO: quando você dá show, a plateia canta o seu nome (as letras pulam no ritmo) */}
      {nome && (festa > 0.25 || animo >= 80) && (
        <div className="absolute inset-x-0 top-[26%] flex justify-center gap-[3vmin]" style={{ opacity: Math.min(1, Math.max(festa, (animo - 70) / 30)) }}>
          {[0, 1].map((k) => (
            <span key={k} className="font-pixel text-[2.6vmin] text-[#fff2c0]" style={{ textShadow: '0.3vmin 0.3vmin 0 #8a1a2a, 0 0 2vmin #f2c14e', transform: `translateY(${-Math.abs(Math.sin(t * 6 + k * 1.6)) * 30}%) scale(${1 + 0.08 * Math.abs(Math.sin(t * 6 + k * 1.6))})` }}>
              {nome.toUpperCase()}!
            </span>
          ))}
        </div>
      )}
      {/* confete quando acontece algo bonito */}
      {festa > 0.1 &&
        Array.from({ length: 18 }, (_, n) => {
          const cor = ['#f2c14e', '#c0283c', '#ffffff', '#4aa0c8', '#ff6a9a'][n % 5]!;
          const x = (n * 53) % 100;
          const queda = (1 - festa) * 160 + ((n * 17) % 30);
          return <span key={`conf-${n}`} className="absolute block h-[1.2%] w-[0.5%]" style={{ left: `${x + Math.sin(t * 5 + n) * 2}%`, top: `${queda - 20}%`, background: cor, rotate: `${t * 400 + n * 40}deg`, opacity: festa }} />;
        })}
      {/* a sombra no pé da arquibancada (separa da areia) */}
      <div className="absolute inset-x-0 bottom-0 h-[12%] bg-gradient-to-b from-transparent to-black/50" />
    </div>
  );
}

/** As flores que a plateia joga quando a barra enche: saem da arquibancada e caem na areia, perto de você. */
export function FloresDaPlateia({ t, desde, alvo }: { t: number; desde: number; alvo: string }) {
  const k = (t - desde) / 1.4;
  if (k < 0 || k > 1) return null;
  return (
    <>
      {Array.from({ length: 14 }, (_, n) => {
        const de = (n * 37) % 100;
        const cor = ['#ff6a9a', '#f2c14e', '#ffffff', '#c0283c', '#ffb0c8'][n % 5]!;
        const x = `calc(${de}% + (${alvo} - ${de}%) * ${Math.min(1, k * 1.2)})`;
        const y = 70 - k * 52 + Math.sin(k * Math.PI) * 18;
        return <span key={n} className="pointer-events-none absolute z-[33] block aspect-square w-[1.2%] rounded-full" style={{ left: x, top: `${100 - y}%`, background: `radial-gradient(circle, #fff6c0 0 25%, ${cor} 30%)`, rotate: `${t * 300 + n * 40}deg`, opacity: 1 - Math.max(0, k - 0.8) * 5 }} />;
      })}
    </>
  );
}

/** As paredes das pontas da arena (o limite), com o jeito de cada lugar. No Coliseu, os portões das jaulas. */
export function ParedesArena({ tema, largura, emX, larg, chao }: { tema: TemaArena; largura: number; emX: (x: number) => string; larg: (u: number) => string; chao: number }) {
  const cor: Record<TemaArena, [string, string]> = {
    ludus: ['#8a6a4a', '#5a3e2a'],
    coliseu: ['#8a6a5a', '#4a3028'],
    biblioteca: ['#5a3418', '#2a140a'],
    porto: ['#5a3a1a', '#2a1a0a'],
    navio: ['#6a4222', '#2a160a'],
    telhados: ['#5a2a22', '#2a120e'],
    subterraneo: ['#3a3430', '#141010'],
    rua: ['#3a3444', '#1a1820'],
    forum: ['#d8d0c0', '#8a8276'],
    templo: ['#b8862a', '#5a3a12'],
    aqueduto: ['#a8968a', '#5a4e44'],
  };
  const [c1, c2] = cor[tema];
  const parede = (x0: number, lado: 'esq' | 'dir') => (
    <div key={lado} className="pointer-events-none absolute z-[7]" style={{ left: emX(x0), width: larg(3), bottom: `${chao - 17}%`, top: '8%' }}>
      <span className="absolute inset-0 block" style={{ background: `linear-gradient(${lado === 'esq' ? 90 : 270}deg, ${c2}, ${c1} 70%, ${c2})`, boxShadow: `inset ${lado === 'esq' ? -6 : 6}px 0 8px #0008` }} />
      <span className="absolute inset-0 block opacity-40" style={{ backgroundImage: 'repeating-linear-gradient(#0000 0 22px, #0006 22px 24px), repeating-linear-gradient(90deg, #0000 0 30px, #0004 30px 32px)' }} />
      {/* a beirada de pedra (a borda que diz "aqui acaba") */}
      <span className="absolute inset-y-0 block w-[10%]" style={{ [lado === 'esq' ? 'right' : 'left']: 0, background: `linear-gradient(90deg, #0006, ${c1}, #0006)` } as CSSProperties} />
    </div>
  );
  return (
    <>
      {parede(-3, 'esq')}
      {parede(largura, 'dir')}
    </>
  );
}

/**
 * O PORTÃO DA JAULA (a grade da luta do Leão), dentro da parede: o arco de pedra, a escuridão com os olhos dos
 * filhotes e a grade de ferro que fica lá em cima, pronta. Quando o Leão bate na parede embaixo dela, ela despenca.
 * `aberta` vai de 1 (lá em cima, pronta) a 0 (no chão, acabou de cair).
 */
export function PortaoJaula({ x, lado, aberta, pronta, avisar, olhos, t, emX, larg, noMuro }: { x: number; lado: 'esq' | 'dir'; aberta: number; pronta: boolean; avisar: boolean; olhos: boolean; t: number; emX: (x: number) => string; larg: (u: number) => string; noMuro?: { bottom: string; height: string } }) {
  const largura = 2.6;
  const centro = lado === 'esq' ? Math.max(largura / 2 - 0.3, x - 0.2) : x + 0.2;
  return (
    <div className="pointer-events-none absolute z-[9]" style={noMuro ? { left: emX(x), width: larg(largura * 0.9), translate: '-50% 0', bottom: noMuro.bottom, height: noMuro.height, transform: 'skewY(-29deg)', transformOrigin: 'bottom' } : { left: emX(centro), width: larg(largura), translate: '-50% 0', bottom: '17%', height: '46%' }}>
      {/* o arco de pedra */}
      <span className="absolute inset-0 block rounded-t-[50%]" style={{ background: 'linear-gradient(90deg, #4a3028, #8a6a5a 20%, #8a6a5a 80%, #4a3028)' }} />
      <span className="absolute inset-x-[12%] bottom-0 top-[10%] block rounded-t-[50%]" style={{ background: 'radial-gradient(ellipse at 50% 80%, #1a0a0a, #050304 70%)' }} />
      {/* a pedra do topo do arco */}
      <span className="absolute left-1/2 top-[1%] block h-[9%] w-[16%] -translate-x-1/2 bg-[#a8887a]" style={{ clipPath: 'polygon(15% 0, 85% 0, 100% 100%, 0 100%)' }} />
      {/* os olhos lá dentro (os filhotes do Leão esperando) */}
      {olhos &&
        [0.3, 0.62].map((ox, k) => {
          const pisca = Math.sin(t * 1.3 + k * 2 + (lado === 'esq' ? 0 : 1.7)) > 0.93;
          return (
            <span key={k} className="absolute block" style={{ left: `${ox * 100}%`, bottom: `${18 + k * 9}%`, width: '22%', height: '5%' }}>
              {!pisca && [0, 1].map((o) => <span key={o} className="absolute top-0 block h-full w-[30%] rounded-full bg-[#ff3a2a]" style={{ left: `${o * 60}%`, boxShadow: '0 0 1vmin #ff3a2a' }} />)}
            </span>
          );
        })}
      {/* a grade de ferro: desce do alto do arco */}
      <span
        className="absolute inset-x-[12%] top-[10%] block"
        style={{
          height: '90%',
          transform: `translateY(${-aberta * 82}%)`,
          backgroundImage: 'repeating-linear-gradient(90deg, #8a909e 0 9%, #3a3e48 9% 11%, transparent 11% 22%), repeating-linear-gradient(#0000 0 28%, #5a606e 28% 33%)',
          clipPath: 'polygon(0 0, 100% 0, 100% 94%, 94% 100%, 88% 94%, 78% 100%, 70% 94%, 60% 100%, 50% 94%, 40% 100%, 30% 94%, 22% 100%, 12% 94%, 6% 100%, 0 94%)',
          filter: pronta && avisar ? `drop-shadow(0 0 1vmin #f2c14e)` : undefined,
        }}
      />
      {/* a corrente que segura a grade */}
      <span className="absolute left-1/2 top-0 block w-[5%] -translate-x-1/2" style={{ height: `${10 + (1 - aberta) * 6}%`, backgroundImage: 'repeating-linear-gradient(#c8c0a8 0 4px, #3a3a44 4px 6px)' }} />
      {avisar && pronta && (
        // o aviso fica do lado de DENTRO da arena (não some atrás dos retratos do canto)
        <span className="absolute top-[38%] whitespace-nowrap rounded bg-black/75 px-[0.8vmin] py-[0.2vmin] font-pixel text-[1.4vmin] leading-snug text-[#f2c14e]" style={{ [lado === 'esq' ? 'left' : 'right']: '92%', opacity: 0.6 + 0.4 * Math.abs(Math.sin(t * 4)) } as CSSProperties}>
          GRADE PRONTA
          <br />
          FAÇA O LEÃO BATER AQUI
        </span>
      )}
    </div>
  );
}

/** Os degraus do chão (sempre presos no chão), desenhados com o jeito de cada um. */
export function DegrausArena({ degraus, emX, larg, altura }: { degraus: Degrau[]; emX: (x: number) => string; larg: (u: number) => string; altura: (u: number) => string }) {
  const FUNDO: Record<Degrau['desenho'], { bg: string; topo: string }> = {
    pedra: { bg: 'repeating-linear-gradient(90deg, #0000 0 18px, #0005 18px 20px), linear-gradient(#7a6a5e, #4a3e36)', topo: '#a8968a' },
    madeira: { bg: 'repeating-linear-gradient(#0000 0 30%, #0006 30% 34%), linear-gradient(#7a4a22, #4a2a12)', topo: '#a87a4a' },
    telhado: { bg: 'repeating-linear-gradient(90deg, #0000 0 10px, #0004 10px 12px), linear-gradient(#5a2a22, #3a1a14)', topo: '#c05a3a' },
    altar: { bg: 'linear-gradient(90deg, #8a5a1a, #c8962a 30%, #f2c14e 50%, #c8962a 70%, #8a5a1a)', topo: '#fff0a8' },
    cais: { bg: 'repeating-linear-gradient(90deg, #0000 0 45%, #0006 45% 50%), linear-gradient(#8a5a2a, #5a3a1a)', topo: '#b8885a' },
    tribuna: { bg: 'repeating-linear-gradient(90deg, #0000 0 22%, #0002 22% 24%), linear-gradient(#e8e0d0, #b8b0a0)', topo: '#fffaf0' },
    ilha: { bg: 'radial-gradient(ellipse at 50% 0, #8a8a7a, #4a4a44 70%)', topo: '#a8a898' },
  };
  return (
    <>
      {degraus.map((g, k) => {
        const f = FUNDO[g.desenho];
        return (
          <div key={k} className="pointer-events-none absolute z-[8]" style={{ left: emX(g.x0), width: larg(g.x1 - g.x0), bottom: 'calc(17% - 1.4vmin)', height: `calc(${altura(g.alt)} + 1.4vmin)` }}>
            <span className="absolute inset-0 block" style={{ background: f.bg, boxShadow: 'inset 0 -6px 8px #0006, 4px 0 0 #0004, -4px 0 0 #0004' }} />
            <span className="absolute inset-x-0 top-0 block h-[14%] min-h-[3px]" style={{ background: f.topo, boxShadow: '0 2px 0 #0006' }} />
            {g.desenho === 'altar' && <span className="absolute left-1/2 top-[30%] block aspect-square w-[16%] -translate-x-1/2 rounded-full bg-[#fff6c0] shadow-[0_0_1.4vmin_#fff0a8]" />}
            {g.desenho === 'tribuna' && <span className="absolute inset-x-[8%] top-[22%] block h-[50%] opacity-60" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #0000 0 14%, #8a8276 14% 18%)' }} />}
          </div>
        );
      })}
    </>
  );
}

/** O MAPINHA DA ARENA, desenhado: as paredes, os degraus, os portões, as coisas do cenário, você e os inimigos. */
export function MapaArena(p: {
  largura: number;
  degraus: Degrau[];
  cam: number;
  vista: number;
  nome?: string;
  heroi: { x: number; cor: string };
  inimigos: { id: string; x: number; chefe: boolean; boneco: boolean }[];
  coisas: { id: string; x: number; pronta: boolean; grade: boolean }[];
}) {
  const em = (x: number) => `${(x / p.largura) * 100}%`;
  const altMax = 1;
  return (
    <div className="pointer-events-none absolute left-1/2 top-[14.5%] z-50 w-[40%] -translate-x-1/2">
      {p.nome && <p className="mb-[0.3vmin] text-center font-pixel text-[1.25vmin] tracking-wider text-[#f4e2b4]/80">{p.nome}</p>}
      <div className="relative h-[3.6vmin] overflow-hidden rounded-md border-[0.3vmin] border-[#f4e2b4]/40 bg-gradient-to-b from-black/40 to-black/70">
        {/* o chão e os degraus (em pé, do tamanho certo) */}
        <span className="absolute inset-x-0 bottom-0 block h-[18%] bg-[#c8a060]/50" />
        {p.degraus.map((g, k) => (
          <span key={k} className="absolute bottom-[18%] block rounded-t-sm bg-[#c8a060]/70" style={{ left: em(g.x0), width: em(g.x1 - g.x0), height: `${(g.alt / altMax) * 45}%` }} />
        ))}
        {/* as paredes das pontas */}
        <span className="absolute inset-y-0 left-0 block w-[1.2%] bg-[#f4e2b4]/70" />
        <span className="absolute inset-y-0 right-0 block w-[1.2%] bg-[#f4e2b4]/70" />
        {/* o pedaço que aparece na tela */}
        <span className="absolute inset-y-[6%] block rounded border border-white/60 bg-white/10" style={{ left: em(p.cam), width: em(p.vista) }} />
        {/* as coisas do cenário (douradas quando prontas; os portões em arco) */}
        {p.coisas.map((c) =>
          c.grade ? (
            <span key={c.id} className="absolute bottom-[18%] block h-[70%] w-[4%] -translate-x-1/2 rounded-t-full border-[0.25vmin]" style={{ left: em(c.x), borderColor: c.pronta ? '#f2c14e' : '#6a6a6a', background: '#0008' }} />
          ) : (
            <span key={c.id} className="absolute bottom-[20%] block h-[0.9vmin] w-[0.9vmin] -translate-x-1/2 rotate-45" style={{ left: em(c.x), background: c.pronta ? '#f2c14e' : '#6a6a6a' }} />
          ),
        )}
        {/* eles */}
        {p.inimigos.map((i) => (
          <span key={i.id} className="absolute bottom-[22%] block -translate-x-1/2 rounded-sm border border-black" style={{ left: em(i.x), width: i.chefe ? '2.2vmin' : '1.2vmin', height: i.chefe ? '2.2vmin' : '1.2vmin', background: i.boneco ? '#d8b860' : '#ff3a3a', boxShadow: i.chefe ? '0 0 0.8vmin #ff3a3a' : undefined }} />
        ))}
        {/* você (uma setinha em cima do ponto) */}
        <span className="absolute bottom-[22%] block h-[1.5vmin] w-[1.5vmin] -translate-x-1/2 rounded-full border-[0.25vmin] border-black" style={{ left: em(p.heroi.x), background: p.heroi.cor }} />
        <span className="absolute top-[4%] block -translate-x-1/2 border-x-[0.6vmin] border-t-[0.8vmin] border-x-transparent" style={{ left: em(p.heroi.x), borderTopColor: p.heroi.cor }} />
      </div>
    </div>
  );
}
