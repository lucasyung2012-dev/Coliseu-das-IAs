import { memo, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { LANTERNA_MAX, PARTES_1, VOO, acesa, alcance, forcaDa, novoJogo, passo, rachando, telhados, type Falha, type Jogo } from '@/game/historia/minigames/saltos';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { BotaoSegurar } from './Controles';
import { BotaoDeNovo } from './PixelTreino';

/**
 * OS SALTOS DO HELIOS (refeito em 03/12/2026). De lado, a câmera anda junto. Segure (a força sobe e
 * desce), solte e o Helios pula em arco. Vento empurra; a lanterna do vigia ilumina alguns telhados.
 * Lógica em game/historia/minigames/saltos.ts.
 */
const TOPO_PC = 62; // % da altura onde fica o telhado de altura 0
const TOPO_TOQUE = 55; // no toque, mais alto: o botão fica embaixo e não cobre o telhado

/** Uma seta de vento em pixel (aponta para a direita; espelhe para a esquerda). */
function SetaVento({ esq }: { esq: boolean }) {
  return (
    <svg viewBox="0 0 7 7" className="inline-block h-full w-auto" shapeRendering="crispEdges" style={{ transform: esq ? 'scaleX(-1)' : undefined }} aria-hidden>
      <rect x="0" y="3" width="5" height="1" fill="#000" />
      <rect x="0" y="2.5" width="4" height="2" fill="#9fd0ff" />
      <rect x="4" y="1" width="1" height="5" fill="#9fd0ff" />
      <rect x="5" y="2" width="1" height="3" fill="#9fd0ff" />
      <rect x="6" y="3" width="1" height="1" fill="#9fd0ff" />
    </svg>
  );
}

/** As pedras do aqueduto quebrado: um pilar de blocos, com o topo molhado. */
function PilarPedra({ inteiro, racha }: { inteiro: boolean; racha: number | null | false }) {
  return (
    <div className="absolute inset-0">
      <div
        className="absolute inset-0 border-x-2 border-[#3a3028] bg-[#7a6a58]"
        style={{
          backgroundImage: 'linear-gradient(#4a3e34 2px, transparent 2px), linear-gradient(90deg, #4a3e34 2px, transparent 2px)',
          backgroundSize: '100% 12px, 22px 24px',
        }}
      />
      {/* o topo: no trecho inteiro, o canal com água; nas pedras soltas, a pedra molhada */}
      {inteiro ? (
        <>
          <span className="absolute inset-x-0 -top-1 h-2 bg-[#5a4c40]" />
          <span className="absolute inset-x-[6%] -top-1 h-1 bg-[#4a9ad8]" />
          <span
            className="absolute inset-x-[18%] bottom-0 top-[38%] bg-[#0a0c1a]"
            style={{
              clipPath: 'polygon(0 30%, 10% 12%, 25% 4%, 50% 0, 75% 4%, 90% 12%, 100% 30%, 100% 100%, 0 100%)',
            }}
          />
        </>
      ) : (
        <>
          <span className="absolute inset-x-0 -top-1 h-2" style={{ background: racha !== false ? '#c8b89a' : '#8a7a66' }} />
          <span className="absolute inset-x-[10%] -top-1 h-0.5 bg-[#bfe6ff]/70" />
          <span className="absolute left-[30%] top-1 h-[30%] w-1 bg-[#4a9ad8]/60" />
          <span className="absolute right-[22%] top-2 h-[20%] w-1 bg-[#4a9ad8]/50" />
        </>
      )}
      {racha !== false && <Rachaduras racha={racha} />}
    </div>
  );
}

/** As rachaduras da telha (ou pedra) solta: crescem enquanto ela cede; caem pedacinhos. */
function Rachaduras({ racha }: { racha: number | null }) {
  const cede = racha === null ? 0 : 1 - racha;
  return (
    <svg viewBox="0 0 20 10" preserveAspectRatio="none" className="absolute inset-x-0 -top-2 h-7 w-full overflow-visible sm:h-9" shapeRendering="crispEdges" aria-hidden>
      {/* telhas faltando (buracos escuros) */}
      <rect x="3" y="0" width="2" height="2" fill="#140a08" />
      <rect x="15" y="0" width="2" height="2" fill="#140a08" />
      <g fill="#1a0e0a">
        <rect x="5" y="0" width="1" height="2" />
        <rect x="6" y="2" width="1" height="2" />
        <rect x="5" y="4" width="1" height="2" />
        <rect x="13" y="0" width="1" height="3" />
        <rect x="12" y="3" width="1" height="2" />
        {cede > 0.3 && <rect x="7" y="4" width="2" height="1" />}
        {cede > 0.3 && <rect x="14" y="3" width="2" height="1" />}
        {cede > 0.6 && <rect x="9" y="1" width="1" height="4" />}
        {cede > 0.6 && <rect x="16" y="1" width="1" height="3" />}
        {cede > 0.8 && <rect x="2" y="2" width="3" height="1" />}
      </g>
      {cede > 0 &&
        [3, 8, 11, 15].map((x, k) => {
          const y = 6 + ((cede * 40 + k * 3) % 8) * (0.5 + cede);
          return <rect key={x} x={x} y={y} width="1" height="1" fill="#d8b090" />;
        })}
    </svg>
  );
}

/** A força do pulo: barra de pé ao lado do Helios, com o risco do último pulo. */
function BarraForca({ forca, ultima }: { forca: number; ultima: number | null }) {
  return (
    <div className="absolute bottom-0 right-full mr-1.5 h-[115%] w-3.5 border-2 border-black bg-black/70 sm:mr-2 sm:w-5" aria-label="Força do pulo">
      <div
        className="absolute inset-x-0 bottom-0"
        style={{
          height: `${forca * 100}%`,
          background: forca > 0.75 ? '#ff8a4a' : forca > 0.4 ? '#ffc04a' : '#ffe08a',
        }}
      />
      {[0.25, 0.5, 0.75].map((m) => (
        <span key={m} className="absolute inset-x-0 h-px bg-white/25" style={{ bottom: `${m * 100}%` }} />
      ))}
      {ultima !== null && <span className="absolute -left-1.5 -right-1.5 h-1 bg-white" style={{ bottom: `calc(${ultima * 100}% - 2px)` }} />}
    </div>
  );
}

const FALHA: Record<Falha, { titulo: string; dica: string }> = {
  caiu: { titulo: 'CURTO DEMAIS!', dica: 'MAIS FORÇA' },
  passou: { titulo: 'LONGE DEMAIS!', dica: 'MENOS FORÇA' },
  visto: { titulo: 'O VIGIA VIU!', dica: 'ESPERE A LUZ APAGAR' },
  quebrou: { titulo: 'A TELHA QUEBROU!', dica: 'NA RACHADA, PULE LOGO' },
  pego: { titulo: 'AS LANTERNAS PEGARAM!', dica: 'NÃO FIQUE PARADO' },
};

/** Um pseudo-sorteio fixo por telhado (o desenho de cada um não muda enquanto a câmera anda). */
const dado = (k: number, n: number) => ((k * 7919 + n * 104729) % 97) / 97;

/**
 * Um telhado de Roma em pixel (1 unidade do jogo = 10 pixels do desenho): as telhas de barro com a
 * cumeeira, a parede com fiadas de pedra e janelas (umas acesas, outras com veneziana), e por cima
 * o que cada casa tem: chaminé soltando vapor, ânfora, vaso de planta, varal, pombo.
 * `alt`: quanto da parede aparece (em unidades). `fragil`: telhas claras e soltas.
 */
function TelhadoPx({ k, w, alt, fragil, marco, t }: { k: number; w: number; alt: number; fragil: boolean; marco: boolean; t: number }) {
  const W = Math.max(8, Math.round(w * 10));
  const H = Math.max(10, Math.round(alt * 10));
  const TOPO = 22; // espaço acima do telhado para a chaminé e as coisas
  const chamine = !marco && W >= 14 && dado(k, 1) < 0.6;
  const xc = Math.round(W * (0.55 + dado(k, 2) * 0.25));
  const coisa = marco ? -1 : Math.floor(dado(k, 3) * 5); // 0 ânfora, 1 vaso, 2 pombo, 3 varal, 4 nada
  const telha = fragil ? ['#e8d0a0', '#c8a878', '#6a5040'] : ['#c86a3a', '#a04a2a', '#7a3420'];
  const janelas: { x: number; y: number; acesa: boolean; veneziana: boolean }[] = [];
  for (let y = 7; y + 7 < H; y += 14)
    for (let x = 3; x + 6 < W - 2; x += 10) if (dado(k * 13 + x, y) < 0.55) janelas.push({ x, y, acesa: dado(k + x, y + 3) < 0.45, veneziana: dado(k + y, x) < 0.3 });
  return (
    <svg viewBox={`0 ${-TOPO} ${W} ${H + TOPO}`} className="absolute left-0 w-full" style={{ top: `-${(TOPO / H) * 100}%`, height: `${((H + TOPO) / H) * 100}%` }} preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden>
      {/* a parede: fiadas de pedra, a quina mais escura */}
      <rect x="0" y="0" width={W} height={H} fill="#3a2a2a" />
      {Array.from({ length: Math.floor(H / 6) }, (_, r) => (
        <rect key={`f${r}`} x="0" y={5 + r * 6} width={W} height="1" fill="#2e2020" />
      ))}
      {Array.from({ length: Math.floor(H / 6) * 3 }, (_, r) => (
        <rect key={`p${r}`} x={((r * 7 + (Math.floor(r / 3) % 2) * 4) % (W - 1)) + 0} y={Math.floor(r / 3) * 6} width="1" height="5" fill="#2e2020" />
      ))}
      <rect x="0" y="0" width="1" height={H} fill="#2a1c1c" />
      <rect x={W - 1} y="0" width="1" height={H} fill="#4a3434" />
      {/* as janelas */}
      {janelas.map((q, n) => (
        <g key={`j${n}`}>
          <rect x={q.x - 1} y={q.y - 1} width="7" height="8" fill="#1a1010" />
          <rect x={q.x} y={q.y} width="5" height="6" fill={q.acesa ? '#ffd07a' : '#141020'} />
          {q.acesa && <rect x={q.x} y={q.y} width="5" height="2" fill="#ffe8a8" />}
          {q.acesa && <rect x={q.x + 2} y={q.y} width="1" height="6" fill="#8a5a2a" />}
          {q.veneziana && (
            <>
              <rect x={q.x - 3} y={q.y} width="2" height="6" fill="#4a6a3a" />
              <rect x={q.x + 6} y={q.y} width="2" height="6" fill="#4a6a3a" />
            </>
          )}
          <rect x={q.x - 1} y={q.y + 6} width="7" height="1" fill="#6a5040" />
        </g>
      ))}
      {/* a chaminé, com o vapor subindo */}
      {chamine && (
        <g>
          <rect x={xc} y={-13} width="5" height="11" fill="#5a4a48" />
          <rect x={xc} y={-13} width="1" height="11" fill="#7a6a66" />
          <rect x={xc - 1} y={-15} width="7" height="2" fill="#3a3030" />
          <rect x={xc - 1} y={-9} width="7" height="1" fill="#3a3030" />
          {[0, 1, 2].map((n) => {
            const f = (t * 0.9 + n / 3 + dado(k, 4)) % 1;
            return <rect key={n} x={xc + 1 + Math.round(Math.sin(f * 6 + n) * 1.5)} y={-17 - Math.round(f * 14)} width={2 + Math.round(f * 2)} height="2" fill="#b8b8c8" opacity={0.55 * (1 - f)} />;
          })}
        </g>
      )}
      {/* o que tem em cima */}
      {coisa === 0 && (
        <g transform={`translate(${Math.round(W * 0.2)} 0)`}>
          <rect x="1" y="-8" width="3" height="1" fill="#6a3a1a" />
          <rect x="0" y="-7" width="5" height="4" fill="#b8683a" />
          <rect x="1" y="-6" width="3" height="1" fill="#e0a070" />
        </g>
      )}
      {coisa === 1 && (
        <g transform={`translate(${Math.round(W * 0.22)} 0)`}>
          <rect x="1" y="-9" width="1" height="2" fill="#4a9a4a" />
          <rect x="3" y="-10" width="1" height="3" fill="#5ab85a" />
          <rect x="0" y="-8" width="2" height="1" fill="#3a8a3a" />
          <rect x="0" y="-6" width="5" height="3" fill="#8a4a2a" />
        </g>
      )}
      {coisa === 2 && (
        <g transform={`translate(${Math.round(W * 0.3)} 0)`}>
          {/* o pombo, dormindo no beiral */}
          <rect x="0" y="-6" width="4" height="2" fill="#8a8aa0" />
          <rect x="3" y="-7" width="2" height="2" fill="#a0a0b8" />
          <rect x="5" y="-6" width="1" height="1" fill="#e0a040" />
          <rect x="1" y="-4" width="1" height="1" fill="#e0a040" />
        </g>
      )}
      {coisa === 3 && W >= 16 && (
        <g>
          {/* o varal: dois paus e a roupa */}
          <rect x="2" y="-11" width="1" height="8" fill="#6a4426" />
          <rect x={W - 3} y="-11" width="1" height="8" fill="#6a4426" />
          <rect x="2" y="-11" width={W - 4} height="1" fill="#c8b8a0" opacity="0.6" />
          <rect x={Math.round(W * 0.3)} y="-10" width="3" height="4" fill="#c83a3a" />
          <rect x={Math.round(W * 0.55)} y="-10" width="4" height="3" fill="#e8e0c8" />
        </g>
      )}
      {/* o ponto de volta: o estandarte da parte */}
      {marco && (
        <g>
          <rect x="3" y="-20" width="1" height="18" fill="#c8962a" />
          <rect x="4" y="-20" width="6" height="5" fill="#2a6ac8" />
          <rect x="4" y="-16" width="6" height="1" fill="#ffe08a" />
          <rect x="6" y="-19" width="2" height="2" fill="#ffe08a" />
        </g>
      )}
      {/* as telhas de barro: a cumeeira, as canaletas, a sombra embaixo */}
      <rect x="0" y="-4" width={W} height="4" fill={telha[1]} />
      <rect x="0" y="-4" width={W} height="1" fill={telha[0]} />
      {Array.from({ length: Math.ceil(W / 4) }, (_, n) => (
        <rect key={`t${n}`} x={n * 4 + (fragil ? 0 : 1)} y="-3" width="1" height="3" fill={telha[2]} />
      ))}
      <rect x="0" y="0" width={W} height="1" fill="#1a0e0a" />
    </svg>
  );
}

/** Um guarda correndo com a lanterna (as lanternas que vêm atrás do Helios), em pixel. */
/** O telhado só redesenha 8 vezes por segundo (a fumaça da chaminé) e quando muda de tamanho. */
const TelhadoMemo = memo(TelhadoPx);

function GuardaLanterna({ passo }: { passo: number }) {
  const p = passo % 2;
  return (
    <svg viewBox="0 0 14 18" className="w-full overflow-visible" shapeRendering="crispEdges" aria-hidden>
      {/* o brilho da lanterna, em degraus */}
      <rect x="7" y="0" width="10" height="10" fill="#ffd07a" opacity="0.12" />
      <rect x="9" y="2" width="6" height="6" fill="#ffd07a" opacity="0.22" />
      {/* capacete e corpo */}
      <rect x="3" y="1" width="5" height="2" fill="#8a8aa0" />
      <rect x="2" y="2" width="1" height="1" fill="#c83a2a" />
      <rect x="3" y="3" width="4" height="3" fill="#c89070" />
      <rect x="6" y="4" width="1" height="1" fill="#1a1010" />
      <rect x="2" y="6" width="6" height="6" fill="#7a2a2a" />
      <rect x="2" y="9" width="6" height="1" fill="#3a2a1a" />
      {/* o braço levantando a lanterna */}
      <rect x="8" y="6" width="3" height="1" fill="#c89070" />
      <rect x="11" y="3" width="1" height="3" fill="#3a3a3a" />
      <rect x="10" y="4" width="3" height="3" fill="#ffd07a" />
      <rect x="11" y="5" width="1" height="1" fill="#ffffff" />
      {/* as pernas correndo */}
      <rect x={p ? 2 : 4} y="12" width="2" height="5" fill="#3a2a2a" />
      <rect x={p ? 6 : 4} y="12" width="2" height="5" fill="#2a1e1e" />
      <rect x={p ? 1 : 4} y="17" width="3" height="1" fill="#1a1010" />
      <rect x={p ? 6 : 5} y="17" width="3" height="1" fill="#1a1010" />
    </svg>
  );
}

/** A sombra de onde o pulo vai cair (com a força de agora, sem o vento): a marca amarela em cima. */
function SombraPouso({ chao = true }: { chao?: boolean }) {
  return (
    <svg viewBox="0 0 10 7" className="w-full overflow-visible" shapeRendering="crispEdges" aria-hidden>
      <rect x="1" y="0" width="8" height="1" fill="#000" />
      <rect x="2" y="1" width="6" height="1" fill="#000" />
      <rect x="3" y="2" width="4" height="1" fill="#000" />
      <rect x="4" y="3" width="2" height="1" fill="#000" />
      <rect x="1" y="-1" width="8" height="1" fill="#ffe08a" />
      <rect x="2" y="0" width="6" height="1" fill="#ffe08a" />
      <rect x="3" y="1" width="4" height="1" fill="#ffe08a" />
      <rect x="4" y="2" width="2" height="1" fill="#ffe08a" />
      {chao && (
        <>
          <rect x="2" y="5" width="6" height="1" fill="#000" opacity="0.55" />
          <rect x="1" y="6" width="8" height="1" fill="#000" opacity="0.7" />
          <rect x="3" y="6" width="4" height="1" fill="#ffe08a" opacity="0.55" />
        </>
      )}
    </svg>
  );
}

/** Um pedaço de telhado (para as dicas do fim), no desenho de 40x16. */
function TelhadoDica({ x, w, y = 10, rachado = false }: { x: number; w: number; y?: number; rachado?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={16 - y} fill="#3a2a2a" />
      <rect x={x} y={y + 3} width={w} height="0.5" fill="#2e2020" />
      <rect x={x} y={y - 1.5} width={w} height="1.5" fill={rachado ? '#c8a878' : '#a04a2a'} />
      <rect x={x} y={y - 1.5} width={w} height="0.5" fill={rachado ? '#e8d0a0' : '#c86a3a'} />
      {Array.from({ length: Math.floor(w / 1.5) }, (_, n) => (
        <rect key={n} x={x + 0.5 + n * 1.5} y={y - 1} width="0.5" height="1" fill={rachado ? '#6a5040' : '#7a3420'} />
      ))}
      {w > 6 && <rect x={x + w / 2 - 1} y={y + 1.5} width="2" height="2" fill="#ffd07a" />}
    </g>
  );
}

/** O arco do pulo, pontilhado em pixel: de (x0,y0) até (x1,y1), subindo `alto`. */
function ArcoDica({ x0, y0, x1, y1, alto, cor = '#ffffff' }: { x0: number; y0: number; x1: number; y1: number; alto: number; cor?: string }) {
  return (
    <g fill={cor}>
      {Array.from({ length: 9 }, (_, n) => {
        const k = (n + 0.5) / 9;
        return <rect key={n} x={Math.round((x0 + (x1 - x0) * k) * 2) / 2} y={Math.round((y0 + (y1 - y0) * k - Math.sin(Math.PI * k) * alto) * 2) / 2} width="0.5" height="0.5" />;
      })}
    </g>
  );
}

/** Uma figura (Helios, guarda) em cima do desenho da dica: x e base em unidades do desenho de 40x16. */
function FiguraDica({ x, base, w, children, opacidade = 1 }: { x: number; base: number; w: number; children: ReactNode; opacidade?: number }) {
  return (
    <div className="absolute -translate-x-1/2" style={{ left: `${(x / 40) * 100}%`, bottom: `${((16 - base) / 16) * 100}%`, width: `${(w / 40) * 100}%`, opacity: opacidade }}>
      {children}
    </div>
  );
}

/** A dica do fim: o que deu errado, desenhado (o Helios, os telhados, a sombra de onde devia cair). */
function DicaFalha({ falha, vento = 0 }: { falha: Falha; vento?: number }) {
  const helios = (x: number, base: number, op = 1) => (
    <FiguraDica x={x} base={base} w={4.2} opacidade={op}>
      <Retrato quem="helios" />
    </FiguraDica>
  );
  const sombra = (x: number) => (
    <FiguraDica x={x} base={9} w={3}>
      <SombraPouso />
    </FiguraDica>
  );
  let fundo: ReactNode = null;
  let figuras: ReactNode = null;
  if (falha === 'caiu') {
    fundo = (
      <>
        <TelhadoDica x={0} w={13} />
        <TelhadoDica x={26} w={14} />
        <ArcoDica x0={11} y0={6} x1={20} y1={11} alto={4} cor="#ff8a6a" />
        <ArcoDica x0={11} y0={6} x1={32} y1={7} alto={6} cor="#9fe8a0" />
      </>
    );
    figuras = (
      <>
        {sombra(32)}
        {helios(20.5, 16.5, 0.85)}
      </>
    );
  } else if (falha === 'passou') {
    fundo = (
      <>
        <TelhadoDica x={0} w={11} />
        <TelhadoDica x={17} w={8} />
        <TelhadoDica x={34} w={6} />
        <ArcoDica x0={9} y0={6} x1={29} y1={11} alto={6} cor="#ff8a6a" />
        <ArcoDica x0={9} y0={6} x1={21} y1={7} alto={4} cor="#9fe8a0" />
      </>
    );
    figuras = (
      <>
        {sombra(21)}
        {helios(29.5, 16.5, 0.85)}
      </>
    );
  } else if (falha === 'pego') {
    fundo = (
      <>
        <TelhadoDica x={0} w={24} />
        <TelhadoDica x={30} w={10} />
        <rect x="11" y="3" width="11" height="6" fill="#ffb84a" opacity="0.16" />
        <rect x="14" y="4" width="7" height="5" fill="#ffd07a" opacity="0.2" />
        <ArcoDica x0={21} y0={6} x1={35} y1={7} alto={4} cor="#9fe8a0" />
      </>
    );
    figuras = (
      <>
        {[3, 7.5, 12].map((x, n) => (
          <FiguraDica key={n} x={x} base={8.5} w={3.6} opacidade={n === 2 ? 1 : 0.85}>
            <GuardaLanterna passo={n} />
          </FiguraDica>
        ))}
        {helios(19, 8.5)}
      </>
    );
  } else if (falha === 'quebrou') {
    fundo = (
      <>
        <TelhadoDica x={0} w={8} />
        <TelhadoDica x={13} w={6} rachado />
        <TelhadoDica x={22} w={5} rachado />
        <TelhadoDica x={32} w={8} />
        {/* os cacos caindo do buraco */}
        <rect x="19.5" y="12" width="1" height="1" fill="#c8a878" />
        <rect x="21" y="14" width="1" height="1" fill="#e8d0a0" />
        <rect x="18.5" y="15" width="1" height="0.5" fill="#c8a878" />
        <ArcoDica x0={17} y0={6} x1={36} y1={7} alto={5} cor="#9fe8a0" />
      </>
    );
    figuras = helios(20.5, 15.5, 0.85);
  } else {
    fundo = (
      <>
        <TelhadoDica x={0} w={12} />
        <TelhadoDica x={17} w={12} />
        <TelhadoDica x={33} w={7} />
        <rect x="30" y="0" width="3" height="16" fill="#2a2430" />
        {Array.from({ length: 11 }, (_, r) => (
          <rect key={r} x={28 - r * 0.9} y={2 + r * 0.7} width={2 + r * 0.9} height="0.7" fill="#ffe08a" opacity={0.25 + r * 0.03} />
        ))}
      </>
    );
    figuras = (
      <>
        <FiguraDica x={31.5} base={1.5} w={3.4}>
          <Retrato quem="guarda" espelhar />
        </FiguraDica>
        {helios(22, 8.5)}
      </>
    );
  }
  return (
    <div className="relative w-full" style={{ aspectRatio: '40 / 16' }}>
      <svg viewBox="0 0 40 16" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" shapeRendering="crispEdges">
        <rect x="0" y="0" width="40" height="16" fill="#0c1024" />
        <rect x="5" y="2" width="1" height="0.5" fill="#ffffff" opacity="0.5" />
        <rect x="27" y="1" width="1" height="0.5" fill="#ffffff" opacity="0.4" />
        <rect x="36" y="3" width="0.5" height="0.5" fill="#ffffff" opacity="0.5" />
        {fundo}
      </svg>
      {figuras}
      {vento !== 0 && (falha === 'caiu' || falha === 'passou') && (
        <span className="absolute left-1/2 top-[4%] flex h-[16%] -translate-x-1/2 items-center gap-0.5" aria-hidden>
          {Array.from({ length: Math.ceil(Math.abs(vento) * 3) }, (_, k) => (
            <SetaVento key={k} esq={vento < 0} />
          ))}
        </span>
      )}
    </div>
  );
}

/** Onde volta: as três partes do caminho, com o estandarte na parte de onde recomeça. */
function VoltaBandeira({ parte }: { parte: number }) {
  return (
    <div className="mt-[6cqh] flex items-end gap-[2cqh]" aria-label={`Volta para a bandeira da parte ${parte + 1}`}>
      {[0, 1, 2].map((p) => (
        <div key={p} className="relative h-[5cqh] min-h-3 w-[13cqh] min-w-10 border-t-4 border-[#c86a3a] bg-[#3a2a2a]" style={{ opacity: p <= parte ? 1 : 0.35 }}>
          {p === parte && (
            <svg viewBox="0 0 8 12" className="absolute bottom-full left-[8%] w-[5cqh] min-w-4" shapeRendering="crispEdges" aria-hidden>
              {/* o mesmo estandarte do telhado de volta */}
              <rect x="0" y="0" width="1" height="12" fill="#c8962a" />
              <rect x="1" y="0" width="7" height="5" fill="#2a6ac8" />
              <rect x="1" y="4" width="7" height="1" fill="#ffe08a" />
              <rect x="3" y="1" width="2" height="2" fill="#ffe08a" />
            </svg>
          )}
          {p < parte && <span className="absolute inset-x-[20%] top-[30%] h-1 bg-[#9fe8a0]/70" />}
        </div>
      ))}
    </div>
  );
}

export function SaltosHelios({ lugar, antes, depois, nivel = 1, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; nivel?: number; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'chegou' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo(nivel));
  const jogoRef = useRef(jogo);
  /** nível 1: o começo da parte mais longe que já alcançou (perdeu: volta para lá) */
  const marco = useRef(0);
  const segura = useRef(false);
  const pausado = usePausado();
  const toque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
  const caixa = useRef<HTMLDivElement>(null);
  const [tela, setTela] = useState({ w: 800, h: 450 });
  const pedra = lugar === 'aqueduto';
  const TOPO = toque ? TOPO_TOQUE : TOPO_PC;

  useEffect(() => {
    const el = caixa.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const medir = () => el.clientWidth > 0 && setTela({ w: el.clientWidth, h: el.clientHeight });
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [etapa]);

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      if (![' ', 'arrowup', 'w'].includes(ev.key.toLowerCase())) return;
      ev.preventDefault();
      if (ev.repeat) return;
      desbloquear();
      segura.current = true;
    };
    const cima = (ev: KeyboardEvent) => {
      if ([' ', 'arrowup', 'w'].includes(ev.key.toLowerCase())) segura.current = false;
    };
    window.addEventListener('keydown', baixo);
    window.addEventListener('keyup', cima);
    return () => {
      window.removeEventListener('keydown', baixo);
      window.removeEventListener('keyup', cima);
    };
  }, []);

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, segura.current, dt);
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'pulou') tocar('esquiva');
        if (av.tipo === 'pousou') tocar('passos');
        if (av.tipo === 'caiu' || av.tipo === 'passou') tocar('falha');
        if (av.tipo === 'quebrou') tocar('quebra');
        if (av.tipo === 'visto') tocar('refuta');
        if (av.tipo === 'pego') tocar('guarda');
        if (av.tipo === 'parte') tocar('fase');
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.nivel === 1) marco.current = Math.max(marco.current, ...PARTES_1.filter((p) => novo.telhado >= p));
      if (novo.fim === 'ganhou') {
        tocar('fanfarra');
        setEtapa('chegou');
        return;
      }
      if (novo.fim === 'perdeu') {
        tocar('derrota');
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  // a chegada: um instante de festa antes da conversa
  useEffect(() => {
    if (etapa !== 'chegou') return;
    const id = window.setTimeout(() => setEtapa('fim'), 1800);
    return () => window.clearTimeout(id);
  }, [etapa]);

  const j = jogo;
  const jogando = etapa === 'jogo';
  const ts = telhados(j);
  const racha = rachando(j);
  // a escala vem da altura: cabem ~9 unidades de altura; de lado, o que couber
  const u = Math.min(tela.h / 9, tela.w / 11.5);
  const VIS = tela.w / u;
  // no toque, o Helios fica mais para a direita: o botão SEGURE (embaixo, à esquerda) não cobre o telhado dele
  const camX = Math.max(-1, j.x - VIS * (toque ? 0.4 : 0.32));
  const px = (x: number) => `${((x - camX) / VIS) * 100}%`;
  const larg = (w: number) => `${(w / VIS) * 100}%`;
  const topoDe = (y: number) => TOPO - y * 7;
  const forca = j.carga !== null ? forcaDa(j.carga) : 0;
  const aqui = ts[j.telhado]!;
  const vento = aqui.vento ?? 0;
  // a última queda foi num pulo com vento? (a dica do fim mostra o vento)
  const ventoFalha = j.ultimaFalha === 'caiu' || j.ultimaFalha === 'passou' ? vento : 0;
  const recente = (tipo: string, s: number) => jogando && j.avisos.some((a) => a.tipo === tipo && j.t - a.t < s);

  // a altura do Helios: no telhado, no arco do pulo, ou caindo
  let hy = topoDe(aqui.y);
  if (j.pulo) {
    const k = Math.min(1, (j.t - j.pulo.t0) / VOO);
    const prox = ts[j.telhado + 1]!;
    // o arco acompanha o tamanho do pulo: pulinho é baixo, pulão é alto
    const dist = Math.abs(j.pulo.ate - j.pulo.de);
    hy = topoDe(aqui.y + (prox.y - aqui.y) * k) - Math.sin(Math.PI * k) * (3 + dist * 2.8);
  }
  // pego pelas lanternas: não cai, pisca (escapou por pouco); nas outras falhas, cai
  const pego = j.caindo > 0 && j.ultimaFalha === 'pego';
  if (j.caindo && !pego) hy += j.caindo * j.caindo * 90;

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[9px] text-[#ffe08a] sm:text-[10px]">
            {pedra ? 'O AQUEDUTO' : 'OS TELHADOS'} - {j.telhado}/{ts.length - 1}
          </p>
          <span className="inline-flex shrink-0 items-center gap-0.5" aria-label={`${j.vidas} corações`}>
            {[0, 1, 2].map((k) => (
              <span key={k} className={k < j.vidas ? '' : 'opacity-25'}>
                <Icone nome="coracao" className="inline-block w-3.5 align-middle" />
              </span>
            ))}
          </span>
        </div>
      )}
      <Palco lugar={lugar} className={recente('visto', 0.4) ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(jogando || etapa === 'chegou' || etapa === 'perdeu') && (
          <div
            ref={caixa}
            className="absolute inset-0 z-[5] overflow-hidden"
            style={{
              background: 'linear-gradient(#060818cc, #101a3acc 60%, #05060fee)',
            }}
          >
            {/* as luzes da cidade, longe (andam devagar: parece fundo) */}
            {Array.from({ length: 24 }, (_, k) => (
              <span
                key={k}
                className="absolute h-1 w-1 bg-[#ffd07a]/50"
                style={{
                  left: `${((((k * 61 - camX * 6) % 140) + 140) % 140) - 20}%`,
                  top: `${TOPO + 4 + ((k * 37) % 30)}%`,
                }}
                aria-hidden
              />
            ))}
            {/* o aqueduto: o rio lá embaixo e a cachoeira que cai do canal quebrado */}
            {pedra && (
              <>
                <div className="absolute inset-x-0 bottom-0 h-[9%] bg-[#1a4a7a]" aria-hidden>
                  {Array.from({ length: 10 }, (_, k) => (
                    <span
                      key={k}
                      className="absolute top-[30%] h-1 w-[5%] bg-[#bfe6ff]/50"
                      style={{
                        left: `${((((k * 23 - camX * 9 + j.t * 6) % 110) + 110) % 110) - 5}%`,
                      }}
                    />
                  ))}
                </div>
                <div
                  className="absolute bottom-0 overflow-hidden"
                  style={{
                    left: px(ts[0]!.x + ts[0]!.w - 0.05),
                    width: larg(0.7),
                    top: `${topoDe(ts[0]!.y)}%`,
                  }}
                  aria-hidden
                >
                  <div className="absolute inset-0 bg-[#4a9ad8]/85" />
                  {Array.from({ length: 6 }, (_, k) => (
                    <span
                      key={k}
                      className="absolute h-[14%] w-[22%] bg-[#dff4ff]/70"
                      style={{
                        left: `${(k * 37) % 80}%`,
                        top: `${((k * 17 + j.t * 70) % 110) - 12}%`,
                      }}
                    />
                  ))}
                  <span className="absolute inset-x-0 bottom-0 h-[8%] bg-white/70" />
                </div>
              </>
            )}
            {/* o vigia: numa torre atrás do trecho, com a lanterna. Virado para cá, a luz acende. */}
            {ts.map((t, k) =>
              t.lanterna ? (
                <div
                  key={`v${k}`}
                  className="absolute bottom-0"
                  style={{
                    left: px(t.x + t.w / 2 - 0.45),
                    width: larg(0.9),
                    top: `${topoDe(t.y) - 22}%`,
                  }}
                  aria-hidden
                >
                  <div
                    className="absolute inset-x-[15%] bottom-0 top-0 bg-[#2a2430]"
                    style={{
                      backgroundImage: 'linear-gradient(#1a1620 2px, transparent 2px)',
                      backgroundSize: '100% 12px',
                    }}
                  />
                  <div className="absolute inset-x-0 top-0 h-2 bg-[#3a3040]" />
                  <div className="absolute bottom-full left-[-10%] w-[80%]" style={{ minWidth: '1.6rem' }}>
                    <Retrato quem="guarda" espelhar={!acesa(t, j.t)} />
                  </div>
                </div>
              ) : null,
            )}
            {/* chegou numa bandeira (ponto de volta): a tela pisca dourado um instante */}
            {j.avisos.some((a) => a.tipo === 'parte' && j.t - a.t < 0.6) && <div className="piscar pointer-events-none absolute inset-0 z-[7]" style={{ boxShadow: 'inset 0 0 0 6px #ffd04a, inset 0 0 0 12px #c8901a80' }} aria-hidden />}
            {/* os telhados (ou as pedras do aqueduto) */}
            {ts.map((t, k) => (t.x + t.w < camX - 1 || t.x > camX + VIS + 1) ? null : (
              <div
                key={k}
                className="absolute bottom-0"
                style={{
                  left: px(t.x),
                  width: larg(t.w),
                  top: `${topoDe(t.y)}%`,
                }}
                aria-hidden
              >
                {pedra ? (
                  <PilarPedra inteiro={k === 0 || k === ts.length - 1} racha={t.fragil ? (k === j.telhado ? racha : null) : false} />
                ) : (
                  <div className={`absolute inset-0 ${t.fragil && k === j.telhado && racha !== null ? 'tremer' : ''}`}>
                    <TelhadoMemo k={k} w={t.w} alt={((100 - topoDe(t.y)) / 100) * (tela.h / u)} fragil={!!t.fragil} marco={nivel === 1 && PARTES_1.includes(k) && k > 0} t={Math.floor(j.t * 8) / 8} />
                    {t.fragil && <Rachaduras racha={k === j.telhado ? racha : null} />}
                  </div>
                )}
                {k === ts.length - 1 && (
                  <span className="absolute -top-10 right-[10%] w-8 sm:-top-12 sm:w-10">
                    <Icone nome="bandeira" className="w-full" />
                  </span>
                )}
              </div>
            ))}
            {/* a lanterna na mão do vigia: acesa, o facho cai em cima do trecho */}
            {ts.map((t, k) =>
              t.lanterna ? (
                <div
                  key={`l${k}`}
                  className="absolute"
                  style={{
                    left: px(t.x + t.w / 2 - 0.45),
                    width: larg(0.9),
                    top: `${topoDe(t.y) - 29}%`,
                    height: '29%',
                  }}
                  aria-hidden
                >
                  {acesa(t, j.t) && (
                    <svg viewBox="0 0 20 12" preserveAspectRatio="none" className="absolute inset-x-[-60%] bottom-0 top-[6%] h-[94%] w-[220%]" shapeRendering="crispEdges">
                      {Array.from({ length: 12 }, (_, r) => {
                        const w = 2 + (r * 18) / 11;
                        return <rect key={r} x={12.5 - (r * 12.5) / 11 - 1} y={r} width={w} height={1} fill="#ffe08a" opacity={0.18 + r * 0.03} />;
                      })}
                    </svg>
                  )}
                  <span
                    className="absolute left-[55%] top-0 w-[38%]"
                    style={{
                      minWidth: '0.9rem',
                      opacity: acesa(t, j.t) ? 1 : 0.45,
                      filter: acesa(t, j.t) ? undefined : 'grayscale(1)',
                    }}
                  >
                    <Icone nome="lanterna" className="w-full" />
                  </span>
                </div>
              ) : null,
            )}
            {/* o vento: a bandeira e as setas no telhado de agora, e riscos de vento passando na tela */}
            {vento !== 0 &&
              Array.from({ length: Math.round(Math.abs(vento) * 8) + 2 }, (_, k) => (
                <span
                  key={`r${k}`}
                  className="absolute h-0.5 w-[6%] bg-white/30"
                  style={{
                    top: `${18 + ((k * 29) % 40)}%`,
                    left: `${((((k * 41 + j.t * 40 * vento) % 120) + 120) % 120) - 10}%`,
                  }}
                  aria-hidden
                />
              ))}
            {vento !== 0 && !j.pulo && (
              <div
                className="absolute flex items-center gap-1"
                style={{
                  left: px(aqui.x + 0.2),
                  top: `${topoDe(aqui.y) - 27}%`,
                }}
                aria-label={`Vento ${vento > 0 ? 'a favor' : 'contra'}`}
              >
                <span className="w-6 sm:w-8" style={{ transform: vento < 0 ? 'scaleX(-1)' : undefined }}>
                  <Icone nome="bandeira" className="w-full" />
                </span>
                <span className="flex h-5 items-center gap-0.5 rounded bg-black/60 px-1 py-0.5 sm:h-7">
                  {Array.from({ length: Math.ceil(Math.abs(vento) * 3) }, (_, k) => (
                    <SetaVento key={k} esq={vento < 0} />
                  ))}
                </span>
              </div>
            )}
            {/* as lanternas dos guardas, correndo atrás (fora da tela: o brilho na beirada) */}
            {j.lanternas !== null &&
              (() => {
                const perto = j.x - j.lanternas;
                const naTela = j.lanternas > camX - 0.6;
                // em cima de um telhado, corre; num vão, espera na beira e só pula (num arco curto) quando dá
                const SALTO = 0.8;
                const chao = (x: number, n: number): { x: number; top: number } => {
                  const sob = ts.find((t) => x >= t.x && x <= t.x + t.w);
                  if (sob) return { x, top: topoDe(sob.y) };
                  if (x < ts[0]!.x) return { x, top: topoDe(ts[0]!.y) };
                  const a = [...ts].reverse().find((t) => t.x + t.w < x) ?? ts[0]!;
                  const b = ts.find((t) => t.x > x) ?? a;
                  const g0 = a.x + a.w;
                  const g1 = b.x;
                  if (x < g1 - SALTO) return { x: g0 - 0.2 - n * 0.3, top: topoDe(a.y) };
                  const k = Math.min(1, (x - (g1 - SALTO)) / SALTO);
                  return {
                    x: g0 - 0.2 - n * 0.3 + (g1 + 0.3 - (g0 - 0.2 - n * 0.3)) * k,
                    top: topoDe(a.y) + (topoDe(b.y) - topoDe(a.y)) * k - Math.sin(Math.PI * k) * 9,
                  };
                };
                return (
                  <>
                    {naTela &&
                      [0, 0.9, 1.7].map((d, n) => {
                        const g = chao(j.lanternas! - d, n);
                        return (
                        <div
                          key={`g${n}`}
                          className="absolute -translate-x-1/2 -translate-y-full"
                          style={{
                            left: px(g.x),
                            top: `${g.top - (Math.floor(j.t * 8 + n) % 2) * 0.6}%`,
                            width: `${(0.95 / VIS) * 100}%`,
                            minWidth: '2rem',
                            opacity: n ? 0.8 : 1,
                          }}
                          aria-hidden
                        >
                          <GuardaLanterna passo={Math.floor(j.t * 8 + n)} />
                        </div>
                        );
                      })}
                    {/* a beirada esquerda: o brilho das lanternas chegando (mais forte quanto mais perto) */}
                    {jogando && !naTela && (
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex w-[6%]" aria-hidden>
                        {[0, 1, 2].map((n) => (
                          <span
                            key={n}
                            className="h-full flex-1"
                            style={{
                              background: perto < 3 && Math.floor(j.t * 6) % 2 ? '#ff5a3a' : '#ffb84a',
                              opacity: Math.max(0, (1.15 - perto / LANTERNA_MAX) * (0.3 - n * 0.1)),
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </>
                );
              })()}
            {/* carregando: a sombra de onde ele cai com esta força (sem o vento: o vento empurra, veja as setas) */}
            {jogando && j.carga !== null &&
              (() => {
                const cx = j.x + alcance(forca);
                const prox = ts[j.telhado + 1];
                const sob = ts.find((t) => cx >= t.x && cx <= t.x + t.w);
                return (
                  <div
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-full"
                    style={{ left: px(cx), top: `${topoDe((sob ?? prox ?? aqui).y) + 0.8}%`, width: `${(1.15 / VIS) * 100}%`, minWidth: '2.2rem' }}
                    aria-hidden
                  >
                    {vento !== 0 && (
                      <span className="absolute bottom-full left-1/2 mb-1 flex h-4 -translate-x-1/2 items-center gap-0.5 sm:h-5">
                        {Array.from({ length: Math.ceil(Math.abs(vento) * 3) }, (_, k) => (
                          <SetaVento key={k} esq={vento < 0} />
                        ))}
                      </span>
                    )}
                    <SombraPouso chao={!!sob} />
                  </div>
                );
              })()}
            {/* o Helios */}
            <div
              className="absolute -translate-x-1/2 -translate-y-full"
              style={{
                left: px(j.x),
                top: `${hy}%`,
                width: `${(1.1 / VIS) * 100}%`,
                minWidth: '2.6rem',
                opacity: pego ? (Math.floor(j.caindo * 10) % 2 ? 0.25 : 1) : j.caindo ? Math.max(0, 1 - j.caindo) : 1,
              }}
              aria-hidden
            >
              <div
                style={{
                  transform: j.carga !== null ? `scaleY(${1 - forca * 0.18})` : undefined,
                  transformOrigin: 'bottom',
                }}
                className={etapa === 'chegou' ? 'respirar' : j.pulo || j.carga !== null ? '' : 'respirar'}
              >
                <Retrato quem="helios" />
              </div>
              {jogando && !j.pulo && !j.caindo && <BarraForca forca={forca} ultima={j.ultimaForca} />}
              {/* o que aconteceu, numa palavra, em cima da cabeça */}
              {(() => {
                const f = recente('caiu', 1.4) ? 'caiu' : recente('passou', 1.4) ? 'passou' : recente('visto', 1.4) ? 'visto' : recente('quebrou', 1.4) ? 'quebrou' : recente('pego', 1.4) ? 'pego' : null;
                const boa = !f && recente('pousou', 0.7);
                if ((!f && !boa) || j.pulo) return null;
                return (
                  <span
                    className="absolute bottom-full left-1/2 mb-1 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap bg-black/80 px-1.5 py-0.5 font-pixel text-[10px] sm:text-xs"
                    style={{ color: boa ? '#9fe8a0' : '#ff8a6a' }}
                  >
                    {f === 'visto' && <Icone nome="olho" className="w-4" />}
                    {boa ? 'BOA!' : f === 'caiu' ? 'CURTO!' : f === 'passou' ? 'LONGE!' : f === 'visto' ? 'VISTO!' : f === 'pego' ? 'PEGO!' : 'QUEBROU!'}
                  </span>
                );
              })()}
            </div>
            {etapa === 'chegou' && (
              <div className="pointer-events-none absolute inset-x-0 top-[14%] flex justify-center">
                <div className="surgir flex items-center gap-3 border-2 border-[#ffe08a] bg-black/85 px-5 py-3">
                  <Icone nome="bandeira" className="w-10 sm:w-16" />
                  <span className="font-pixel text-xl text-[#ffe08a] sm:text-4xl" style={{ textShadow: '3px 3px 0 #000' }}>
                    CHEGOU!
                  </span>
                  <Icone nome="estrela" className="w-8 sm:w-12" />
                </div>
              </div>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-[3.5cqh] bg-[#07060c] p-3 text-center" style={{ containerType: 'size' }}>
                <p className="font-pixel text-sm text-[#ff8a6a] sm:text-xl">{FALHA[j.ultimaFalha ?? 'caiu'].titulo}</p>
                <div className="w-[min(72%,100cqh)]" aria-hidden>
                  <DicaFalha falha={j.ultimaFalha ?? 'caiu'} vento={ventoFalha} />
                </div>
                <p className="font-pixel text-[9px] text-white/80 sm:text-xs">{ventoFalha ? 'O VENTO EMPURRA' : FALHA[j.ultimaFalha ?? 'caiu'].dica}</p>
                {nivel === 1 && <VoltaBandeira parte={PARTES_1.indexOf(marco.current)} />}
                <BotaoDeNovo
                  onClick={() => {
                    // volta do começo da parte que já alcançou
                    const n = novoJogo(nivel, undefined, nivel === 1 ? marco.current : 0);
                    jogoRef.current = n;
                    segura.current = false;
                    setJogo(n);
                    setEtapa('jogo');
                  }}
                />
              </div>
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {jogando && (
        <div className={`flex items-end gap-3 ${toque ? 'justify-start' : 'justify-end'}`}>
          <BotaoSegurar
            aria="Pular: segure para carregar, solte para pular"
            onDown={() => (segura.current = true)}
            onUp={() => (segura.current = false)}
            className="controle-toque flex select-none flex-col items-center justify-center gap-1 rounded-xl border-4 border-[#f2c14e] bg-black/60 px-5 font-pixel text-[10px] text-[#f2c14e] active:bg-[#c8962a]/40 sm:text-xs"
            style={{
              touchAction: 'none',
              minHeight: toque ? 'clamp(3.8rem, 17vh, 8rem)' : '4rem',
              minWidth: toque ? 'clamp(7rem, 15vw, 12rem)' : '8rem',
            }}
          >
            <Icone nome="pular" className={toque ? 'w-9 lg:w-14' : 'w-8'} />
            SEGURE
          </BotaoSegurar>
        </div>
      )}
      {!toque && jogando && <p className="text-center text-[10px] text-muted">Teclado: segure espaço (ou seta p/ cima) para carregar e solte para pular</p>}
    </div>
  );
}
