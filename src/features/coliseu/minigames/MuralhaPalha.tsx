import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Fala, Falante, Lugar } from '@/game/historia/roteiro';
import {
  ARMADILHA,
  ARMA_DE_NOVO,
  automatico,
  CLARAO_ALCANCE,
  CLARAO_RECARGA,
  ESCUDO,
  FAIXAS,
  MURO,
  novoJogo,
  passo,
  SEGURAR_PESADO,
  segurarDe,
  EMPURRA_DURA,
  VAZIO_FOLGA,
  type Boneco,
  type Entrada,
  type Heroi,
  type Jogo,
  type Motivo,
} from '@/game/historia/minigames/trio';
import Icone, { type NomeIcone } from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';

/**
 * A MURALHA DE PALHA (refeito em 03/12/2026; era o "trio"): três faixas de bonecos de treino.
 * Cassius segura com o escudo, Octavius dispara a armadilha no X, Helios acende o clarão no
 * escuro. Na história única você joga os três. Lógica em game/historia/minigames/trio.ts.
 */

const TOPO = [0, 34, 68]; // onde começa cada faixa (% da altura)
const ALTURA = 32;
const COR: Record<Heroi, string> = {
  cassius: '#f08c50',
  octavius: '#4ef0dc',
  helios: '#5ab0ff',
};
const ICONE: Record<Heroi, NomeIcone> = {
  cassius: 'escudo',
  octavius: 'corda',
  helios: 'sol',
};
const ACAO: Record<Heroi, string> = {
  cassius: 'ESCUDO',
  octavius: 'ARMADILHA',
  helios: 'CLARÃO',
};
const TECLAS: Record<Heroi, string[]> = {
  cassius: ['a', '1', 'q'],
  octavius: ['s', '2', 'w'],
  helios: ['d', '3', 'e'],
};

/** Um ladrilho em pixels (SVG em data URI): a areia do pátio, a cerca. Cada item: [x, y, l, a, cor]. */
function ladrilho(l: number, a: number, rects: [number, number, number, number, string][]) {
  const corpo = rects.map(([x, y, w, h, c]) => `<rect x='${x}' y='${y}' width='${w}' height='${h}' fill='${c}'/>`).join('');
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${l}' height='${a}' shape-rendering='crispEdges'>${corpo}</svg>`)}")`;
}
/** A areia batida do pátio de noite (luar azulado): pedrinhas, marcas de pé e palha solta. */
const AREIA = ladrilho(40, 24, [
  [0, 0, 40, 24, '#3c3a48'],
  [3, 4, 2, 1, '#2a2834'],
  [22, 2, 1, 1, '#54526a'],
  [30, 9, 2, 2, '#2a2834'],
  [31, 9, 1, 1, '#54526a'],
  [9, 14, 4, 1, '#484660'],
  [16, 19, 1, 1, '#2a2834'],
  [36, 18, 2, 1, '#54526a'],
  [5, 20, 3, 1, '#8a8058'],
  [6, 19, 1, 1, '#8a8058'],
  [26, 15, 1, 2, '#8a8058'],
  [14, 7, 2, 1, '#32303e'],
]);
/** O chão escuro da faixa do Helios (só umas pedras apagadas). */
const ESCURO = ladrilho(40, 24, [
  [0, 0, 40, 24, '#0c0e18'],
  [6, 6, 2, 1, '#161a2a'],
  [27, 15, 3, 1, '#161a2a'],
  [17, 20, 1, 1, '#1c2032'],
  [34, 4, 1, 1, '#1c2032'],
]);
/** A cerca de madeira no fundo de cada faixa (mourão e duas travessas). */
const CERCA = ladrilho(16, 12, [
  [0, 0, 16, 12, '#181a2a'],
  [0, 2, 16, 2, '#3a2a22'],
  [0, 3, 16, 1, '#221812'],
  [0, 7, 16, 2, '#3a2a22'],
  [0, 8, 16, 1, '#221812'],
  [1, 0, 3, 12, '#463428'],
  [1, 0, 1, 12, '#6a6078'],
  [3, 0, 1, 12, '#221812'],
]);

/** O monte de palha na entrada da faixa (os bonecos saem de trás dele). */
function MontePalha({ escuro }: { escuro?: boolean }) {
  return (
    <svg viewBox="0 0 22 20" preserveAspectRatio="xMaxYMax meet" className="h-full w-full" shapeRendering="crispEdges" aria-hidden style={{ filter: escuro ? 'brightness(0.28)' : undefined }}>
      <rect x="4" y="6" width="16" height="14" fill="#7a5a20" />
      <rect x="2" y="10" width="20" height="10" fill="#7a5a20" />
      <rect x="6" y="4" width="10" height="3" fill="#7a5a20" />
      <rect x="5" y="7" width="14" height="12" fill="#d8b860" />
      <rect x="3" y="11" width="18" height="8" fill="#d8b860" />
      <rect x="7" y="5" width="8" height="3" fill="#e8cc78" />
      {[
        [6, 9],
        [11, 8],
        [15, 10],
        [8, 13],
        [13, 14],
        [18, 13],
        [5, 16],
        [10, 17],
        [16, 17],
      ].map(([x, y]) => (
        <rect key={`${x}${y}`} x={x} y={y} width="2" height="1" fill="#a88a40" />
      ))}
      <rect x="1" y="19" width="21" height="1" fill="#3a2410" />
    </svg>
  );
}

/** O clarão em degraus (sem degradê): quatro faixas cada vez mais fracas. */
function Clarao({ forca, largura }: { forca: number; largura: number }) {
  return (
    <div className="pointer-events-none absolute inset-y-0 left-0 flex" style={{ width: `${largura}%` }} aria-hidden>
      {[1, 0.7, 0.45, 0.22].map((a, n) => (
        <div key={n} className="h-full flex-1" style={{ background: `rgba(255,240,170,${(0.05 + forca * 0.7) * a})` }} />
      ))}
    </div>
  );
}

/** Um boneco de palha (poste, saco de palha, cabeça com X nos olhos). O PESADO é largo, de palha
 * escura, com duas cintas de ferro e um saco de areia nas costas. */
function DesenhoBoneco({ apertado = 0, pesado = false }: { apertado?: number; pesado?: boolean }) {
  const a = apertado * (pesado ? 1 : 1.5);
  return (
    <svg viewBox="0 0 20 32" preserveAspectRatio="xMidYMax meet" className="h-full w-full overflow-visible" shapeRendering="crispEdges" aria-hidden>
      <rect x="9" y="22" width="2" height="10" fill="#5a3418" />
      {pesado && <rect x="7" y="29" width="6" height="3" fill="#3a3a44" />}
      <rect x="2" y="12" width="16" height="2" fill="#6a4420" />
      <rect x={(pesado ? 1 : 4) + a} y="10" width={(pesado ? 18 : 12) - a * 2} height="14" fill="#5a3418" />
      <rect x={(pesado ? 2 : 5) + a} y="11" width={(pesado ? 16 : 10) - a * 2} height="12" fill={pesado ? '#a8823a' : '#d8b860'} />
      {pesado ? (
        [13, 19].map((y) => <rect key={y} x={1 + a} y={y} width={18 - a * 2} height="2" fill="#7a8494" />)
      ) : (
        [14, 17, 20].map((y) => <rect key={y} x={6 + a} y={y} width={8 - a * 3} height="1" fill="#a88a40" />)
      )}
      {pesado && <rect x={13 - a} y="5" width="6" height="6" fill="#8a7a5a" />}
      <rect x="6" y="2" width="8" height="8" fill="#5a3418" />
      <rect x="7" y="3" width="6" height="6" fill="#e0c878" />
      <rect x="8" y="5" width="1" height="1" fill="#3a2010" />
      <rect x="11" y="5" width="1" height="1" fill="#3a2010" />
      <rect x="8" y="7" width="4" height="1" fill="#3a2010" />
      <rect x="7" y="0" width="1" height="2" fill="#d8b860" />
      <rect x="10" y="0" width="1" height="2" fill="#d8b860" />
      <rect x="12" y="0" width="1" height="2" fill="#d8b860" />
    </svg>
  );
}

/** O X da armadilha, desenhado em pixels (pronto: verde-água; enroscado: vermelho). */
function XPixel({ cor }: { cor: string }) {
  return (
    <svg viewBox="0 0 7 7" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      {[0, 1, 2, 3, 4, 5, 6].map((k) => (
        <g key={k} fill={cor}>
          <rect x={k} y={k} width="1" height="1" />
          <rect x={6 - k} y={k} width="1" height="1" />
        </g>
      ))}
    </svg>
  );
}

/** Os olhinhos no escuro (grandes: são a única pista de onde o boneco está). */
function Olhos({ forte }: { forte: boolean }) {
  return (
    <span className="flex gap-1.5 sm:gap-2.5" style={{ opacity: forte ? 1 : 0.45 }}>
      {[0, 1].map((n) => (
        <i key={n} className="relative block h-2.5 w-2.5 bg-[#ffe08a] sm:h-4 sm:w-4" style={{ boxShadow: '0 0 0 2px #6a4a10' }}>
          <i className="absolute bottom-0 right-0 block h-1/2 w-1/2 bg-[#2a1a08]" />
        </i>
      ))}
    </span>
  );
}

/** Os pinguinhos de suor (o Cassius cansou). */
function Suor() {
  return (
    <span className="pointer-events-none absolute -top-[6%] right-[8%] flex gap-1" aria-hidden>
      <i className="block h-2 w-1 bg-[#8ad8ff]" />
      <i className="mt-1.5 block h-2 w-1 bg-[#8ad8ff]" />
    </span>
  );
}

function Faixa({ j, k, minha, escudo, parado }: { j: Jogo; k: number; minha: boolean; escudo: boolean; parado: boolean }) {
  const quem = FAIXAS[k]!;
  const bs = j.bonecos.filter((b) => b.faixa === k);
  const clarao = quem === 'helios' ? Math.max(0, 1 - (j.t - j.claraoT) / 0.6) : 0;
  const armou = quem === 'octavius' ? Math.max(0, 1 - (j.t - j.armadilhaT) / 0.35) : 0;
  const enroscada = quem === 'octavius' && j.armadilhaPronta - j.t > ARMA_DE_NOVO;
  const pronta = quem === 'octavius' && j.t >= j.armadilhaPronta;
  const ofuscado = quem === 'helios' && j.claraoPronto - j.t > CLARAO_RECARGA;
  const derrubados = j.avisos.filter((a) => a.tipo === 'derrubou' && a.faixa === k && j.t - a.t < 0.7);
  const passou = j.avisos.find((a) => a.tipo === 'passou' && a.faixa === k && j.t - a.t < 0.6);
  // no escuro, o boneco só aparece com o clarão (bem perto do muro, só um vulto apagado)
  const mostra = (_b: Boneco) => quem !== 'helios' || clarao > 0.2;
  const vulto = (b: Boneco) => (quem === 'helios' && clarao <= 0.2 && b.x < 12 ? 0.3 : 0);
  const segurando = quem === 'cassius' && escudo && !j.cansado;
  // segurando no vazio além da folga: o escudo esquenta (vermelho) e o fôlego derrete
  const noVazio = segurando && j.vazioDesde >= 0 && j.t - j.vazioDesde > VAZIO_FOLGA;
  return (
    <div
      className={`absolute inset-x-[1%] overflow-hidden rounded border-2 ${minha ? '' : 'opacity-75'} ${passou ? 'tremer-forte' : ''}`}
      style={{
        top: `${TOPO[k]}%`,
        height: `${ALTURA}%`,
        borderColor: COR[quem],
      }}
    >
      {/* o chão do pátio (areia com pedrinhas e palha) e a cerca no fundo */}
      <div className="absolute inset-0" style={{ backgroundImage: quem === 'helios' ? ESCURO : AREIA, backgroundSize: '80px 48px' }} />
      <div className="absolute inset-x-0 top-0 h-[24%]" style={{ backgroundImage: CERCA, backgroundSize: 'auto 100%', filter: quem === 'helios' ? 'brightness(0.3)' : undefined }} />
      <div className="absolute inset-x-0 top-[24%] h-[3px] bg-black/25" />
      {/* o muro de cada faixa */}
      <div className="absolute inset-y-[8%] left-[1%] flex w-[2.5%] flex-col gap-[6%]">
        {Array.from({ length: MURO }, (_, m) => (
          <div key={m} className={`flex-1 rounded-sm border border-[#2a1408] ${m < j.muros[k]! ? 'bg-[#8a5a2a]' : 'bg-black/40'}`} />
        ))}
      </div>
      {/* a armadilha do Octavius: o alçapão no chão, com o X */}
      {quem === 'octavius' && (
        <div
          className="absolute inset-y-[6%]"
          style={{
            left: `${ARMADILHA[0]}%`,
            width: `${ARMADILHA[1] - ARMADILHA[0]}%`,
          }}
        >
          {/* armada: a moldura pisca em volta do alçapão */}
          {pronta && <div className="absolute -inset-x-[3px] -bottom-[3px] top-[calc(52%-3px)] animate-pulse border-[3px] border-[#4ef0dc]" />}
          <div
            className="absolute inset-x-0 bottom-[2%] h-[46%] border-[3px]"
            style={{
              borderColor: enroscada ? '#ff5a4a' : pronta ? '#4ef0dc' : '#4ef0dc55',
              background: enroscada ? '#ff5a4a2a' : pronta ? '#4ef0dc33' : '#00000044',
            }}
          >
            <div className="absolute inset-x-[10%] top-1/2 h-[3px] -translate-y-1/2 bg-black/30" />
          </div>
          <div
            className="absolute bottom-[8%] left-1/2 h-[34%] -translate-x-1/2"
            style={{
              aspectRatio: '1',
              opacity: enroscada || pronta ? 1 : 0.45,
            }}
          >
            <XPixel cor={enroscada ? '#ff5a4a' : '#4ef0dc'} />
          </div>
          {/* a corda enroscada (errou: demora para armar) */}
          {enroscada && (
            <div className="absolute bottom-[50%] left-[20%] right-[20%] flex h-[8%] gap-[6%]">
              {[0, 1, 2, 3].map((n) => (
                <i key={n} className="block flex-1 bg-[#c8a060]" style={{ translate: `0 ${n % 2 ? 60 : -60}%` }} />
              ))}
            </div>
          )}
          {armou > 0 && (
            <div
              className="absolute inset-x-0 bottom-[2%] bg-[#8a5a2a]"
              style={{
                height: `${armou * 85}%`,
                boxShadow: 'inset 0 0 0 2px #3a2010',
              }}
            />
          )}
        </div>
      )}
      {/* o alcance do clarão do Helios */}
      {quem === 'helios' && <Clarao forca={clarao} largura={CLARAO_ALCANCE} />}
      {/* o herói (o Cassius fica com o escudo encostado onde os bonecos param) */}
      <div
        className="absolute bottom-[3%] h-[94%] transition-transform duration-100"
        style={{
          ...(quem === 'cassius' ? { right: `${100 - ESCUDO + 3}%` } : { left: '5%' }),
          aspectRatio: '0.7',
          maxWidth: '11%',
          translate: segurando ? '14% 0' : quem === 'cassius' && j.cansado ? '-8% 6%' : '0 0',
          rotate: quem === 'cassius' && j.cansado ? '-6deg' : '0deg',
          filter: ofuscado ? 'brightness(0.55)' : noVazio ? 'sepia(1) saturate(4) hue-rotate(-40deg) brightness(0.9)' : segurando ? 'brightness(1.15)' : undefined,
        }}
      >
        <div className={`flex h-full items-end ${segurando ? 'tremer-t' : ''}`}>
          {/* o Cassius vira para os bonecos: o escudo fica na frente */}
          <Retrato quem={quem} espelhar={quem === 'cassius'} />
        </div>
        {quem === 'cassius' && j.cansado && <Suor />}
        {/* o fôlego do escudo */}
        {quem === 'cassius' && (
          <div className="absolute -top-[2%] left-[10%] right-[10%] flex h-[6%] gap-[4%] bg-black/60 p-[2%]">
            {[0, 1, 2, 3, 4].map((n) => (
              <i
                key={n}
                className="block flex-1"
                style={{
                  background: j.folego > n / 5 + 0.05 ? (j.cansado || (noVazio && Math.floor(j.t * 8) % 2) ? '#ff5a4a' : '#4ad46a') : '#ffffff22',
                }}
              />
            ))}
          </div>
        )}
      </div>
      {/* os bonecos */}
      {bs.map((b) => (
        <div
          key={b.id}
          className={`absolute bottom-[3%] -translate-x-1/2 ${b.pesado ? 'h-[94%]' : 'h-[82%]'}`}
          style={{
            left: `${b.x}%`,
            aspectRatio: '0.62',
            maxWidth: b.pesado ? '10%' : '8%',
            opacity: mostra(b) ? 1 : vulto(b),
          }}
        >
          <DesenhoBoneco pesado={b.pesado} apertado={quem === 'cassius' ? b.contato / segurarDe(b) : 0} />
          {/* Cassius: a barra de quanto segurar (o pesado tem barra dupla), enche encostado, zera se soltar */}
          {quem === 'cassius' && (
            <div
              className="absolute -top-[9%] left-1/2 flex h-[8%] min-h-1.5 -translate-x-1/2 gap-[2px] bg-black/70 p-[1px]"
              style={{ width: `${(segurarDe(b) / SEGURAR_PESADO) * 170}%` }}
            >
              <div className="relative h-full flex-1 bg-white/15">
                <div className="h-full bg-[#4ad46a]" style={{ width: `${Math.min(1, b.contato / segurarDe(b)) * 100}%` }} />
              </div>
              {b.empurrao > 0 && <div className="absolute inset-x-0 -bottom-[110%] h-full bg-[#ff5a4a]" style={{ width: `${Math.min(1, b.empurrao / EMPURRA_DURA) * 100}%` }} />}
            </div>
          )}
        </div>
      ))}
      {/* o monte de palha de onde eles saem */}
      <div className="pointer-events-none absolute bottom-[2%] right-0 h-[62%] w-[9%]">
        <MontePalha escuro={quem === 'helios'} />
      </div>
      {/* os olhinhos no escuro (a dica do Helios) */}
      {quem === 'helios' &&
        bs
          .filter((b) => !mostra(b))
          .map((b) => (
            <span key={`o${b.id}`} className="absolute top-[34%] -translate-x-1/2" style={{ left: `${b.x}%` }}>
              <Olhos forte={Math.floor(j.t * 3 + b.id) % 3 !== 0} />
            </span>
          ))}
      {!parado &&
        derrubados.map((a) => (
          <span
            key={`${a.t}${a.x}`}
            className="pointer-events-none absolute top-[6%] -translate-x-1/2 font-pixel text-[9px] sm:text-[11px] lg:text-sm"
            style={{
              left: `${a.x}%`,
              color: COR[quem],
              translate: `-50% ${-(j.t - a.t) * 80}%`,
            }}
          >
            PLOFT!
          </span>
        ))}
    </div>
  );
}

/** O instante da vitória: os três heróis em cima da muralha de pé, confete e o letreiro grande. */
function Vitoria({ muros, derrubados }: { muros: number[]; derrubados: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-[40] flex flex-col items-center justify-center gap-[3%] overflow-hidden bg-black/60">
      {Array.from({ length: 22 }, (_, k) => (
        <span
          key={k}
          className="comemora-cair absolute top-0 h-2 w-2"
          style={{ left: `${(k * 37 + 11) % 100}%`, animationDelay: `${(k * 173) % 1200}ms`, background: ['#f08c50', '#4ef0dc', '#5ab0ff', '#ffe08a'][k % 4] }}
          aria-hidden
        />
      ))}
      <div className="flex items-end gap-[4%]" style={{ width: 'min(70%, 34rem)' }}>
        {FAIXAS.map((h, k) => (
          <div key={h} className="surgir flex flex-1 flex-col items-center" style={{ animationDelay: `${k * 160}ms` }}>
            <div className="w-[62%]" style={{ aspectRatio: '0.7' }}>
              <div className="flex h-full items-end">
                <Retrato quem={h} />
              </div>
            </div>
            <div className="flex w-full flex-col-reverse gap-[3px]">
              {Array.from({ length: MURO }, (_, m) => (
                <i key={m} className="block h-[1.1rem] w-full border-2 border-[#2a1408] sm:h-7" style={{ background: m < muros[k]! ? COR[h] : '#ffffff22' }} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="surgir rounded bg-black/80 px-4 py-2 font-pixel text-lg text-[#ffe08a] sm:text-3xl" style={{ textShadow: '3px 3px 0 #000', animationDelay: '450ms' }}>
        MURALHA DE PÉ!
      </p>
      <p className="surgir rounded bg-black/80 px-3 py-1 font-pixel text-xs text-[#fff4c8] sm:text-xl" style={{ textShadow: '2px 2px 0 #000', animationDelay: '650ms' }}>
        {derrubados} BONECOS NO CHÃO
      </p>
    </div>
  );
}

const TITULO_FAIXA = ['A FAIXA DE CIMA CAIU!', 'A FAIXA DO MEIO CAIU!', 'A FAIXA DE BAIXO CAIU!'];
const EXPLICA: Record<Motivo, string> = {
  tarde: 'LEVANTE O ESCUDO ANTES DELE CHEGAR',
  soltou: 'SOLTOU CEDO: SEGURE ATÉ O BONECO CAIR',
  cansou: 'SEGUROU DEMAIS: SOLTE PARA O BRAÇO DESCANSAR',
  vazio: 'LEVANTE NA HORA: QUANDO ELE ESTÁ QUASE ENCOSTANDO',
  atrasou: 'TOQUE QUANDO O BONECO PISAR NO X',
  enroscou: 'ARMADILHA NO VAZIO ENROSCA A CORDA',
  escuro: 'ACENDA QUANDO OS OLHOS CHEGAREM PERTO',
  ofuscado: 'CLARÃO NO VAZIO OFUSCA O HELIOS',
};

/** A dica do fim, desenhada: uma faixa grande mostrando o que deu errado e o jeito certo. */
function Dica({ quem, motivo }: { quem: Heroi; motivo: Motivo }) {
  const pe = (left: string, h: string, filho: ReactNode, extra?: CSSProperties) => (
    <div className="absolute bottom-[4%]" style={{ left, height: h, aspectRatio: '0.62', ...extra }}>
      {filho}
    </div>
  );
  return (
    <div className="relative w-full overflow-hidden rounded border-[3px]" style={{ aspectRatio: '4 / 1', borderColor: COR[quem], backgroundImage: quem === 'helios' ? ESCURO : AREIA, backgroundSize: '80px 48px' }}>
      <div className="absolute inset-x-0 top-0 h-[22%]" style={{ backgroundImage: CERCA, backgroundSize: 'auto 100%', filter: quem === 'helios' ? 'brightness(0.3)' : undefined }} />
      {quem === 'helios' && motivo === 'escuro' && <Clarao forca={0.8} largura={48} />}
      {/* o herói */}
      <div
        className="absolute bottom-[4%] h-[90%]"
        style={{
          left: quem === 'cassius' ? '8%' : '4%',
          aspectRatio: '0.7',
          rotate: motivo === 'cansou' || motivo === 'vazio' ? '-8deg' : undefined,
          filter: motivo === 'ofuscado' ? 'brightness(0.5)' : undefined,
        }}
      >
        <div className="flex h-full items-end">
          <Retrato quem={quem} espelhar={quem === 'cassius'} />
        </div>
        {(motivo === 'cansou' || motivo === 'vazio') && <Suor />}
        {quem === 'cassius' && (
          <div className="absolute -top-[4%] left-[8%] right-[8%] flex h-[8%] gap-[4%] bg-black/70 p-[2%]">
            {[0, 1, 2, 3, 4].map((n) => (
              <i key={n} className="block flex-1" style={{ background: motivo === 'cansou' || motivo === 'vazio' ? (n === 0 ? '#ff5a4a' : '#ffffff22') : '#4ad46a' }} />
            ))}
          </div>
        )}
      </div>
      {quem === 'cassius' && (
        <>
          {motivo === 'tarde' ? pe('21%', '80%', <DesenhoBoneco pesado />) : motivo === 'vazio' ? pe('70%', '80%', <DesenhoBoneco pesado />) : pe('21%', '80%', <DesenhoBoneco pesado={motivo === 'soltou'} apertado={motivo === 'soltou' ? 0.8 : 0.3} />)}
          {motivo === 'tarde' && (
            <>
              {/* o empurrão (barra vermelha) e a seta: levante o escudo! */}
              <div className="absolute left-[23%] top-[7%] h-[8%] w-[10%] bg-black/70">
                <div className="h-full w-[80%] bg-[#ff5a4a]" />
              </div>
              <svg viewBox="0 0 7 8" shapeRendering="crispEdges" className="piscar-suave absolute left-[3%] top-[8%] h-[40%]" aria-hidden>
                <rect x="3" y="0" width="1" height="1" fill="#ffe08a" />
                <rect x="2" y="1" width="3" height="1" fill="#ffe08a" />
                <rect x="1" y="2" width="5" height="1" fill="#ffe08a" />
                <rect x="0" y="3" width="7" height="1" fill="#ffe08a" />
                <rect x="2" y="4" width="3" height="4" fill="#ffe08a" />
              </svg>
            </>
          )}
          {motivo === 'soltou' && (
            <div className="absolute left-[19%] top-[6%] h-[8%] w-[12%] bg-black/70">
              <div className="h-full w-[85%] bg-[#4ad46a]" />
            </div>
          )}
        </>
      )}
      {quem === 'octavius' && (
        <>
          <div className="absolute bottom-[4%] left-[36%] h-[40%] w-[22%] border-[3px]" style={{ borderColor: motivo === 'enroscou' ? '#ff5a4a' : '#4ef0dc', background: motivo === 'enroscou' ? '#ff5a4a2a' : '#4ef0dc33' }} />
          <div className="absolute bottom-[10%] left-[43%] h-[28%]" style={{ aspectRatio: '1' }}>
            <XPixel cor={motivo === 'enroscou' ? '#ff5a4a' : '#4ef0dc'} />
          </div>
          {motivo === 'enroscou' ? (
            <>
              <div className="absolute bottom-[46%] left-[38%] flex h-[8%] w-[18%] gap-[8%]">
                {[0, 1, 2, 3].map((n) => (
                  <i key={n} className="block flex-1 bg-[#c8a060]" style={{ translate: `0 ${n % 2 ? 60 : -60}%` }} />
                ))}
              </div>
              {pe('78%', '78%', <DesenhoBoneco />)}
            </>
          ) : (
            pe('43%', '78%', <DesenhoBoneco />, { bottom: '14%' })
          )}
        </>
      )}
      {quem === 'helios' && (
        <>
          {motivo === 'escuro' && pe('30%', '78%', <DesenhoBoneco />)}
          <span className="absolute top-[34%] scale-150" style={{ left: motivo === 'escuro' ? '70%' : '55%' }}>
            <Olhos forte />
          </span>
          {motivo === 'ofuscado' && (
            <span className="absolute left-[80%] top-[34%] scale-150">
              <Olhos forte />
            </span>
          )}
        </>
      )}
    </div>
  );
}

/** O botão de tentar de novo só vale depois de um instante (a tecla que estava apertada, solta, não clica nele). */
function useCarencia(ativo: boolean) {
  const pronto = useRef(false);
  useEffect(() => {
    pronto.current = false;
    if (!ativo) return;
    const id = window.setTimeout(() => (pronto.current = true), 400);
    return () => window.clearTimeout(id);
  }, [ativo]);
  return pronto;
}

export function MuralhaPalha({ lugar, heroi, todos, antes, depois, onFim }: { lugar: Lugar; heroi: Falante; todos: boolean; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const meu: Heroi = (FAIXAS as string[]).includes(heroi) ? (heroi as Heroi) : 'cassius';
  const controla = (k: number) => todos || FAIXAS[k] === meu;
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'ganhou' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo(undefined, !todos));
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const ent = useRef<Entrada>({
    escudo: false,
    armadilha: false,
    clarao: false,
  });
  const [escudo, setEscudo] = useState(false);
  const pausado = usePausado();
  const podeDeNovo = useCarencia(etapa === 'perdeu');
  const [toque, setToque] = useState(false);
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);

  const acionar = (quem: Heroi, baixo: boolean) => {
    if (!controla(FAIXAS.indexOf(quem))) return;
    if (quem === 'cassius') {
      ent.current.escudo = baixo;
      setEscudo(baixo);
    } else if (baixo) ent.current[quem === 'octavius' ? 'armadilha' : 'clarao'] = true;
  };

  useEffect(() => {
    const achar = (k: string) => FAIXAS.find((h) => TECLAS[h].includes(k.toLowerCase()));
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const h = achar(ev.key);
      if (!h || ev.repeat) return;
      ev.preventDefault();
      desbloquear();
      acionar(h, true);
    };
    const cima = (ev: KeyboardEvent) => {
      const h = achar(ev.key);
      if (h) acionar(h, false);
    };
    window.addEventListener('keydown', baixo);
    window.addEventListener('keyup', cima);
    return () => {
      window.removeEventListener('keydown', baixo);
      window.removeEventListener('keyup', cima);
    };
  });

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const e: Entrada = { ...ent.current };
      FAIXAS.forEach((_, k) => {
        if (!controla(k)) Object.assign(e, automatico(velho, k));
      });
      const novo = passo(velho, e, dt);
      ent.current.armadilha = false;
      ent.current.clarao = false;
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo && v.faixa === av.faixa)) continue;
        if (av.tipo === 'derrubou') tocar(av.faixa === 0 ? 'escudoMetal' : 'martelo');
        if (av.tipo === 'passou') tocar('dano');
        if (av.tipo === 'errou') tocar('falha');
        if (av.tipo === 'clarao') tocar('esquiva');
        if (av.tipo === 'cansou') tocar('cansado');
      }
      setJogo(novo);
      if (novo.fim === 'ganhou') {
        tocar('fanfarra');
        setEtapa('ganhou');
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

  // a vitória: um instante de festa antes das falas
  useEffect(() => {
    if (etapa !== 'ganhou') return;
    const id = window.setTimeout(() => setEtapa('fim'), 2400);
    return () => window.clearTimeout(id);
  }, [etapa]);

  const recarga = (quem: Heroi) => (quem === 'octavius' ? Math.max(0, (jogo.armadilhaPronta - jogo.t) / ARMA_DE_NOVO) : quem === 'helios' ? Math.max(0, (jogo.claraoPronto - jogo.t) / CLARAO_RECARGA) : 0);

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[10px] text-[#f2c14e] sm:text-xs lg:text-sm">
            {!toque && 'A MURALHA DE PALHA - '}
            {todos ? `${jogo.derrubados}/${jogo.entradas.length}` : `${jogo.derrubadosFaixa[FAIXAS.indexOf(meu)]}/${jogo.entradas.filter((e) => e.faixa === FAIXAS.indexOf(meu)).length}`}
          </p>
          <span className="inline-flex shrink-0 items-center gap-2 sm:gap-3">
            {FAIXAS.map((h, k) => (
              <span key={h} className="inline-flex items-center gap-0.5 sm:gap-1" aria-label={`Muro do ${h}: ${jogo.muros[k]}`}>
                {Array.from({ length: MURO }, (_, m) => (
                  <i
                    key={m}
                    className="block h-2.5 w-1.5 sm:h-3.5 sm:w-2"
                    style={{
                      background: m < jogo.muros[k]! ? COR[h] : '#ffffff22',
                    }}
                  />
                ))}
              </span>
            ))}
          </span>
        </div>
      )}
      <Palco lugar={lugar}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || etapa === 'ganhou') && (
          <div className="absolute inset-0 z-[5] bg-[#1a120c]/85">
            <div
              className="absolute inset-x-0"
              style={{
                top: toque ? 'max(2.5rem, 6.5%)' : '2.7rem',
                bottom: toque ? '4.4rem' : '2%',
              }}
            >
              {FAIXAS.map((h, k) => (
                <Faixa key={h} j={jogo} k={k} minha={controla(k)} escudo={escudo} parado={etapa !== 'jogo'} />
              ))}
            </div>
            {!todos && !toque && etapa === 'jogo' && <p className="pointer-events-none absolute bottom-[1%] left-1/2 -translate-x-1/2 font-pixel text-[9px] text-[#f4e2b4]/70">AS OUTRAS FAIXAS SÃO DOS COMPANHEIROS</p>}
            {etapa === 'ganhou' && <Vitoria muros={jogo.muros} derrubados={jogo.derrubados} />}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-[3%] bg-[#0c0a10] p-3 text-center">
                {(() => {
                  const k = jogo.causa?.faixa ?? Math.max(0, jogo.muros.findIndex((m) => m <= 0));
                  const motivo: Motivo = jogo.causa?.motivo ?? (['tarde', 'atrasou', 'escuro'] as const)[k]!;
                  return (
                    <>
                      <p className="font-pixel text-sm text-[#ff7a6a] sm:text-2xl">{TITULO_FAIXA[k]}</p>
                      <p className="font-pixel text-[10px] leading-relaxed text-[#f4e2b4] sm:text-base">{EXPLICA[motivo]}</p>
                      {/* a faixa que caiu, desenhada: o que aconteceu e o jeito certo */}
                      <div style={{ width: 'min(64%, 46rem)' }}>
                        <Dica quem={FAIXAS[k]!} motivo={motivo} />
                      </div>
                    </>
                  );
                })()}
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    if (!podeDeNovo.current) return;
                    setJogo(novoJogo(undefined, !todos));
                    acionar('cassius', false);
                    setEtapa('jogo');
                  }}
                  className="pixel-box pixel-hover px-5 py-3 font-pixel text-[11px] text-accent sm:px-8 sm:py-4 sm:text-base"
                >
                  TENTAR DE NOVO
                </button>
              </div>
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {etapa === 'jogo' && (
        <div className="flex items-stretch justify-center gap-2">
          {FAIXAS.map((h, k) =>
            controla(k) ? (
              <button
                key={h}
                type="button"
                aria-label={h === 'cassius' ? 'Escudo do Cassius (segure)' : h === 'octavius' ? 'Armadilha do Octavius' : 'Clarão do Helios'}
                className={`controle-toque relative flex min-w-[5.5rem] flex-1 select-none flex-col items-center justify-center gap-0.5 overflow-hidden rounded-lg border-2 px-2 font-pixel text-[9px] sm:max-w-[16rem] sm:text-[13px] lg:max-w-[20rem] lg:text-base ${h === 'cassius' && escudo ? 'scale-95 bg-[#f08c50]/45' : 'bg-black/55'}`}
                style={{
                  touchAction: 'none',
                  minHeight: toque ? '3.5rem' : '3.2rem',
                  borderColor: COR[h],
                  color: COR[h],
                }}
                onPointerDown={(ev) => {
                  ev.preventDefault();
                  ev.currentTarget.setPointerCapture?.(ev.pointerId);
                  desbloquear();
                  acionar(h, true);
                }}
                onPointerUp={() => acionar(h, false)}
                onPointerCancel={() => acionar(h, false)}
                onLostPointerCapture={() => acionar(h, false)}
                onContextMenu={(ev) => ev.preventDefault()}
              >
                <span
                  className="absolute inset-x-0 bottom-0"
                  style={{
                    height: `${Math.min(1, recarga(h)) * 100}%`,
                    background: recarga(h) > 1 || (h === 'cassius' && jogo.cansado) ? '#ff5a4a44' : '#ffffff26',
                  }}
                />
                {h === 'cassius' && jogo.cansado && <span className="absolute inset-0 bg-[#ff5a4a33]" />}
                <Icone nome={ICONE[h]} className="w-5 sm:w-7" />
                {ACAO[h]}
                {!toque && <span className="text-[9px] opacity-70">{TECLAS[h][0]!.toUpperCase()}</span>}
              </button>
            ) : null,
          )}
        </div>
      )}
      {!toque && etapa === 'jogo' && (
        <p className="text-center text-[10px] text-muted">{todos ? 'Teclado: A segura o escudo (Cassius) - S dispara a armadilha (Octavius) - D acende o clarão (Helios)' : 'Teclado: A, S ou D (a sua faixa)'}</p>
      )}
    </div>
  );
}
