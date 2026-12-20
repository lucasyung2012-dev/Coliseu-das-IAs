import type { QuadroGolpe } from '@/ui/pixel/sprites';
import type { Falante, Lugar } from '@/game/historia/roteiro';
import type { Expressao } from '@/ui/pixel/expressoes';
import { ARAUTO, FEIRANTE, PALETA_ARAUTO, PALETA_FEIRANTE, PALETA_PINTORA, PALETA_POVO, PALETA_ZELADOR, PINTORA, POVO, ZELADOR } from '@/ui/pixel/povo';
import { CenaColiseu } from '../arcade/cenas/Cenarios';
import { desenhoCapitulo } from './cenarios/capitulos';
import { desenhoCapitulo2 } from './cenarios/capitulos2';
import { desenhoCapitulo3 } from './cenarios/capitulos3';
import { desenhoCapitulo4 } from './cenarios/capitulos4';
import { desenhoCapitulo5 } from './cenarios/capitulos5';
import { desenhoCapitulo6 } from './cenarios/capitulos6';
import { NUCLEO, paletaNucleo } from '@/ui/pixel/historia6';
import { desenhoPrologo } from './cenarios/prologo';
import { GladiadorPixel } from '@/ui/pixel/Personagens';
import Sprite from '@/ui/pixel/Sprite';
import {
  BRUTUS,
  CAPITAO_INCINERADOR,
  CENSOR,
  CRIANCA,
  DECURIAO,
  ECO,
  FIO,
  GLADIADOR_SUCATA,
  LIVIA,
  PALETA_BRUTUS,
  PALETA_CAPITAO,
  PALETA_CRIANCA,
  PALETA_ECO,
  PALETA_FIO,
  PALETA_LIVIA,
  PALETA_PRETORIANO,
  PALETA_SUCATA,
  paletaCensor,
  PRETORIANO,
  PRETORIANO_BATEDOR,
} from '@/ui/pixel/historia';
import {
  ALMIRANTE_FERRUGEM,
  ARQUIVISTA,
  COPISTA,
  LEAO_MECANICO,
  MARCO_REMO,
  MARINHEIRO_FERRO,
  PALETA_ALMIRANTE,
  PALETA_COPISTA,
  PALETA_MARCO_REMO,
  PALETA_MARINHEIRO,
  PALETA_PRETOR,
  paletaArquivista,
  paletaLeao,
  PRETOR_DE_ACO,
} from '@/ui/pixel/historia2';
import { CAPATAZ, COBRADOR, COZINHEIRO_BORDO, FEITOR_TAMBOR, GAIVOTA, PALETA_CAPATAZ, PALETA_COZINHEIRO, PALETA_FEITOR, PALETA_GAIVOTA, PALETA_PISTAO, paletaCobrador, PISTAO } from '@/ui/pixel/historia3';
import { CAIO, IMEDIATO_FERRO, PALETA_CAIO, PALETA_IMEDIATO } from '@/ui/pixel/historia4';
import { CACADOR_SOMBRAS, GUARDIAO_AQUEDUTO, LUMEN, PALETA_CACADOR, PALETA_LUMEN, PALETA_SACERDOTE, PALETA_SIBILA, paletaGuardiaoAqueduto, SACERDOTE_BRONZE, SIBILA } from '@/ui/pixel/historia5';

/**
 * Os cenários do modo História, em pixel (160 × 90, ampliados sem suavizar).
 * Cada lugar do roteiro tem o seu desenho.
 */
export function CenarioHistoria({ lugar, semEstatua = false }: { lugar: Lugar; semEstatua?: boolean }) {
  if (lugar === 'coliseu-calado') return <CenaColiseu corA="#8a5a3a" corB="#8a5a3a" arena="estatuas" />;
  // A arena de verdade: dia, plateia cheia e viva (no Capítulo 2 ela vaia e depois aplaude).
  if (lugar === 'coliseu-arena') return <CenaColiseu corA="#f08c50" corB="#8a8a98" arena="pedra" viva />;
  // A Grande Arena dos Jogos da Resposta Única: a arena imperial, lotada e em festa.
  if (lugar === 'coliseu-noite') return <CenaColiseu corA="#f08c50" corB="#c0283c" arena="imperial" viva festa />;
  // Os cenários novos, em 320 × 180 (o dobro de detalhe).
  const hd = desenhoPrologo(lugar) ?? desenhoCapitulo(lugar, semEstatua) ?? desenhoCapitulo2(lugar) ?? desenhoCapitulo3(lugar) ?? desenhoCapitulo4(lugar) ?? desenhoCapitulo5(lugar) ?? desenhoCapitulo6(lugar);
  if (hd)
    return (
      <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" className="absolute inset-0 h-full w-full" aria-hidden>
        {hd}
      </svg>
    );
  return (
    <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" className="absolute inset-0 h-full w-full" aria-hidden>
      {desenho(lugar)}
    </svg>
  );
}

function Estantes({ y0, cores }: { y0: number; cores: string[] }) {
  // Estantes altas com lombadas coloridas.
  const livros: JSX.Element[] = [];
  [8, 52, 96, 128].forEach((x0, e) => {
    livros.push(<rect key={`e${x0}`} x={x0} y={y0} width={28} height={58} fill="#4a2a16" />);
    for (let prat = 0; prat < 4; prat++) {
      const y = y0 + 3 + prat * 14;
      livros.push(<rect key={`p${x0}-${prat}`} x={x0} y={y + 11} width={28} height={2} fill="#2a160a" />);
      for (let i = 0; i < 9; i++) {
        const alt = 8 + ((i * 7 + prat * 3 + e) % 4);
        livros.push(<rect key={`l${x0}-${prat}-${i}`} x={x0 + 1 + i * 3} y={y + 11 - alt} width={2} height={alt} fill={cores[(i + prat + e) % cores.length]} />);
      }
    }
  });
  return <>{livros}</>;
}

const LOMBADAS = ['#a83a2a', '#3a6a9a', '#c8962a', '#4a8a3a', '#7a3a8a', '#d8c8a0'];

function desenho(lugar: Lugar) {
  switch (lugar) {
    case 'biblioteca-estantes':
      return (
        <>
          <rect width={160} height={90} fill="#2a1810" />
          <Estantes y0={10} cores={LOMBADAS} />
          {[40, 84, 118].map((x) => (
            <g key={x}>
              <rect x={x} y={0} width={1} height={8} fill="#5a3a2a" />
              <rect x={x - 2} y={8} width={5} height={3} fill="#ffd04a" className="tocha" />
            </g>
          ))}
          <rect y={68} width={160} height={22} fill="#6a4426" />
          {[72, 78, 85].map((y) => (
            <rect key={y} y={y} width={160} height={1} fill="#5a3418" />
          ))}
        </>
      );
    case 'biblioteca-salao':
    case 'biblioteca-chamas': {
      const fogo = lugar === 'biblioteca-chamas';
      return (
        <>
          <rect width={160} height={90} fill={fogo ? '#3a1410' : '#241a2a'} />
          {/* janelas em arco com o brilho do fogo lá fora */}
          {[14, 62, 110].map((x) => (
            <g key={x}>
              <rect x={x} y={10} width={30} height={34} fill="#140c18" />
              <rect x={x + 3} y={14} width={24} height={30} fill={fogo ? '#ff6a2a' : '#c8501a'} opacity={fogo ? 0.9 : 0.5} />
              <rect x={x + 14} y={14} width={2} height={30} fill="#140c18" />
            </g>
          ))}
          {/* colunas */}
          {[6, 52, 100, 148].map((x) => (
            <g key={x}>
              <rect x={x} y={4} width={7} height={64} fill="#b8ae98" />
              <rect x={x + 2} y={4} width={1} height={64} fill="#8a826e" />
              <rect x={x - 1} y={2} width={9} height={3} fill="#d8cfbb" />
            </g>
          ))}
          {/* estátua do Guardião Zero */}
          <rect x={76} y={40} width={8} height={28} fill="#8a6a3a" />
          <rect x={77} y={34} width={6} height={6} fill="#9a7a4a" />
          <rect x={79} y={36} width={2} height={1} fill="#3a1a10" />
          <rect y={68} width={160} height={22} fill={fogo ? '#4a2010' : '#3a2a2a'} />
          {fogo &&
            [10, 30, 60, 100, 130, 150].map((x, i) => (
              <g key={x} className="tocha" style={{ animationDelay: `${i * 120}ms` }}>
                <rect x={x} y={58} width={6} height={10} fill="#ff6a2a" />
                <rect x={x + 1} y={54} width={4} height={6} fill="#ffd04a" />
              </g>
            ))}
        </>
      );
    }
    case 'biblioteca-escada':
      return (
        <>
          <rect width={160} height={90} fill="#1a1418" />
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={20 + i * 14} y={30 + i * 5} width={140 - i * 14} height={5} fill={i % 2 ? '#4a3a40' : '#5a4a50'} />
          ))}
          {[30, 90].map((x) => (
            <g key={x}>
              <rect x={x} y={14} width={2} height={8} fill="#5a3418" />
              <rect x={x - 1} y={10} width={4} height={4} fill="#ff8a3c" className="tocha" />
            </g>
          ))}
          <rect x={4} y={60} width={24} height={8} fill="#2a1a10" />
          <rect x={6} y={62} width={20} height={4} fill="#140c08" />
          <rect y={68} width={160} height={22} fill="#2a2228" />
        </>
      );
    case 'rua-noite':
      return (
        <>
          <rect width={160} height={90} fill="#0e0c24" />
          <rect x={128} y={8} width={10} height={10} fill="#e8e0c0" />
          {[0, 34, 70, 104, 138].map((x, i) => (
            <g key={x}>
              <rect x={x} y={30 - (i % 2) * 8} width={30} height={40 + (i % 2) * 8} fill="#3a2a3a" />
              <rect x={x + 6} y={40} width={5} height={6} fill={i % 2 ? '#ffb04a' : '#2a1a2a'} />
              <rect x={x + 18} y={40} width={5} height={6} fill="#2a1a2a" />
            </g>
          ))}
          <rect y={68} width={160} height={22} fill="#4a4048" />
          {[0, 20, 40, 60, 80, 100, 120, 140].map((x) => (
            <rect key={x} x={x} y={72} width={18} height={1} fill="#3a3038" />
          ))}
        </>
      );
    case 'roma-noite':
      return (
        <>
          <rect width={160} height={90} fill="#0a0620" />
          {[10, 30, 55, 80, 120, 145].map((x, i) => (
            <rect key={x} x={x} y={4 + (i % 3) * 4} width={1} height={1} fill="#fff" />
          ))}
          <rect x={20} y={6} width={12} height={12} fill="#e8e0c0" />
          {/* engrenagens gigantes atrás da cidade */}
          {(
            [
              [40, 34, 22],
              [118, 30, 28],
            ] as [number, number, number][]
          ).map(([cx, cy, r]) => (
            <g key={cx} className="girar-devagar" style={{ transformOrigin: `${cx}px ${cy}px` }}>
              <circle cx={cx} cy={cy} r={r} fill="#2a1e30" />
              <circle cx={cx} cy={cy} r={r * 0.45} fill="#0a0620" />
              {Array.from({ length: 8 }, (_, k) => (
                <rect key={k} x={cx - 3} y={cy - r - 4} width={6} height={6} fill="#2a1e30" transform={`rotate(${k * 45} ${cx} ${cy})`} />
              ))}
            </g>
          ))}
          {/* silhueta do Coliseu */}
          <rect x={40} y={44} width={80} height={26} fill="#3a2a2a" />
          {Array.from({ length: 8 }, (_, k) => (
            <rect key={k} x={44 + k * 9} y={50} width={5} height={8} fill="#ffb04a" opacity={0.6} />
          ))}
          <rect y={70} width={160} height={20} fill="#1a1420" />
        </>
      );
    case 'camarote':
      return (
        <>
          <rect width={160} height={90} fill="#1a0610" />
          <rect x={30} y={10} width={100} height={6} fill="#6a2a8a" />
          <rect x={30} y={16} width={100} height={2} fill="#c8962a" />
          {[34, 120].map((x) => (
            <rect key={x} x={x} y={18} width={6} height={60} fill="#5a4a40" />
          ))}
          <rect x={0} y={70} width={160} height={20} fill="#2a1418" />
          <rect x={50} y={30} width={60} height={40} fill="#ff2a2a" opacity={0.08} />
        </>
      );
    case 'biblioteca-porta':
      return (
        <>
          <rect width={160} height={90} fill="#1e140e" />
          <Estantes y0={10} cores={LOMBADAS} />
          <rect x={60} y={10} width={40} height={58} fill="#5a3418" />
          <rect x={62} y={12} width={36} height={56} fill="#7a4a22" />
          <rect x={79} y={12} width={2} height={56} fill="#4a2a10" />
          <rect x={86} y={38} width={4} height={4} fill="#c8962a" />
          <rect y={68} width={160} height={22} fill="#4a3018" />
        </>
      );
    case 'porto':
      return (
        <>
          <rect width={160} height={50} fill="#0a1030" />
          <rect x={130} y={8} width={10} height={10} fill="#e8e0c0" />
          <rect y={50} width={160} height={40} fill="#102a50" />
          {[56, 62, 70].map((y) => (
            <rect key={y} y={y} width={160} height={1} fill="#2a4a80" />
          ))}
          {/* o Esperança: navio de refugiados */}
          <rect x={30} y={42} width={40} height={8} fill="#5a3418" />
          <rect x={48} y={18} width={2} height={24} fill="#3a2010" />
          <rect x={36} y={20} width={12} height={16} fill="#e8dcc0" />
          <rect x={50} y={22} width={10} height={14} fill="#e8dcc0" />
          {/* o navio de guerra do Censor */}
          <rect x={100} y={40} width={50} height={10} fill="#3a3a48" />
          <rect x={124} y={14} width={2} height={26} fill="#2a2a30" />
          <rect x={112} y={16} width={12} height={18} fill="#8a2a2a" />
        </>
      );
    case 'observatorio':
      return (
        <>
          <rect width={160} height={90} fill="#060418" />
          {[12, 26, 44, 66, 90, 104, 140, 150].map((x, i) => (
            <rect key={x} x={x} y={6 + (i % 4) * 5} width={1} height={1} fill="#fff" />
          ))}
          {/* as três estrelas alinhadas sobre o Coliseu */}
          {[70, 80, 90].map((x, i) => (
            <rect key={x} x={x} y={10 + i * 4} width={3} height={3} fill="#ffd04a" className="tocha" />
          ))}
          <rect x={40} y={40} width={40} height={30} fill="#5a5070" />
          <rect x={44} y={30} width={32} height={12} fill="#7a7090" />
          <rect x={70} y={26} width={18} height={4} fill="#3a3448" transform="rotate(-25 70 28)" />
          <rect y={70} width={160} height={20} fill="#1a1428" />
        </>
      );
    case 'olho':
      return (
        <>
          <rect width={160} height={90} fill="#050205" />
          <rect x={60} y={30} width={40} height={30} fill="#5a1010" />
          <rect x={66} y={34} width={28} height={22} fill="#ff2a2a" className="tocha" />
          <rect x={76} y={40} width={8} height={10} fill="#ffd0d0" />
        </>
      );
    case 'titulo':
      return (
        <>
          <rect width={160} height={90} fill="#050308" />
          <rect x={0} y={60} width={160} height={30} fill="#120a14" />
          {/* o Coliseu ao fundo, iluminado de baixo */}
          <rect x={30} y={52} width={100} height={20} fill="#2a1a20" />
          {Array.from({ length: 10 }, (_, k) => (
            <rect key={k} x={34 + k * 9.5} y={56} width={5} height={8} fill="#c8962a" opacity={0.5} />
          ))}
          <rect x={78} y={30} width={4} height={4} fill="#ff2a2a" className="tocha" />
        </>
      );
    case 'roma-chamas':
      return (
        <>
          <rect width={160} height={90} fill="#2a0a08" />
          <rect y={0} width={160} height={30} fill="#5a1a0a" />
          {[0, 26, 52, 80, 108, 134].map((x, i) => (
            <g key={x}>
              <rect x={x} y={34 - (i % 3) * 6} width={24} height={40 + (i % 3) * 6} fill="#1a0a0a" />
              <rect x={x + 4} y={28 - (i % 3) * 6} width={8} height={8} fill="#ff6a2a" className="tocha" style={{ animationDelay: `${i * 140}ms` }} />
              <rect x={x + 6} y={24 - (i % 3) * 6} width={4} height={5} fill="#ffd04a" className="tocha" />
            </g>
          ))}
          <rect y={74} width={160} height={16} fill="#140606" />
        </>
      );
    case 'jaula-carroca':
      return (
        <>
          {/* a rua passando lá fora */}
          <rect width={160} height={90} fill="#8ab8d8" />
          {[0, 34, 70, 104, 138].map((x, i) => (
            <g key={x}>
              <rect x={x} y={20 + (i % 2) * 6} width={30} height={50} fill={i % 2 ? '#c8a878' : '#b8906a'} />
              <rect x={x + 6} y={30 + (i % 2) * 6} width={6} height={8} fill="#5a3a2a" />
              <rect x={x + 18} y={30 + (i % 2) * 6} width={6} height={8} fill="#5a3a2a" />
              <rect x={x} y={18 + (i % 2) * 6} width={30} height={3} fill="#a84a2a" />
            </g>
          ))}
          <rect y={66} width={160} height={24} fill="#8a7a68" />
          {/* o chão de bronze da jaula e as grades */}
          <rect y={74} width={160} height={16} fill="#6a4a22" />
          <rect y={74} width={160} height={2} fill="#c8962a" />
          {Array.from({ length: 12 }, (_, k) => (
            <rect key={k} x={4 + k * 14} y={0} width={3} height={76} fill="#5a3a14" />
          ))}
          <rect y={0} width={160} height={4} fill="#5a3a14" />
        </>
      );
    case 'beco':
      return (
        <>
          <rect width={160} height={90} fill="#1a1420" />
          <rect x={0} y={0} width={50} height={70} fill="#3a2a30" />
          <rect x={110} y={0} width={50} height={70} fill="#3a2a30" />
          <rect x={50} y={0} width={60} height={8} fill="#6ab0d8" />
          {/* roupas no varal e canos */}
          <rect x={50} y={14} width={60} height={1} fill="#8a8a8a" />
          <rect x={60} y={15} width={8} height={8} fill="#c0384a" />
          <rect x={80} y={15} width={6} height={10} fill="#3a6ad0" />
          <rect x={96} y={15} width={8} height={7} fill="#d8c8a0" />
          <rect x={40} y={10} width={3} height={60} fill="#5a5a68" />
          <rect x={118} y={20} width={3} height={50} fill="#5a5a68" />
          <rect x={14} y={30} width={10} height={12} fill="#ffb04a" opacity={0.5} />
          <rect x={130} y={34} width={10} height={12} fill="#2a1a2a" />
          {/* caixotes */}
          <rect x={4} y={56} width={14} height={12} fill="#7a4a22" />
          <rect x={140} y={52} width={16} height={16} fill="#7a4a22" />
          <rect y={68} width={160} height={22} fill="#3a3038" />
        </>
      );
    case 'rua-mercado':
      return (
        <>
          <rect width={160} height={90} fill="#9ac8e8" />
          <rect x={120} y={6} width={10} height={10} fill="#fff0a0" />
          {[0, 40, 80, 120].map((x, i) => (
            <rect key={x} x={x} y={14} width={40} height={40} fill={['#c8a878', '#b8906a', '#d8b888', '#a8805a'][i]} />
          ))}
          {/* barracas com toldos listrados */}
          {[8, 58, 108].map((x, i) => (
            <g key={x}>
              {Array.from({ length: 6 }, (_, k) => (
                <rect key={k} x={x + k * 7} y={34} width={7} height={6} fill={k % 2 ? '#f0e0c0' : ['#c0384a', '#3a6ad0', '#4a8a3a'][i]} />
              ))}
              <rect x={x} y={40} width={2} height={26} fill="#5a3418" />
              <rect x={x + 40} y={40} width={2} height={26} fill="#5a3418" />
              <rect x={x + 2} y={52} width={38} height={6} fill="#7a4a22" />
              <rect x={x + 6} y={48} width={4} height={4} fill="#e04a3a" />
              <rect x={x + 14} y={48} width={4} height={4} fill="#f2c14e" />
              <rect x={x + 24} y={48} width={4} height={4} fill="#4ad46a" />
            </g>
          ))}
          <rect y={66} width={160} height={24} fill="#b0a088" />
          {[70, 78, 86].map((y) => (
            <rect key={y} y={y} width={160} height={1} fill="#988870" />
          ))}
        </>
      );
    case 'coliseu-tunel':
      return (
        <>
          <rect width={160} height={90} fill="#120c10" />
          {/* o arco do túnel e a luz da arena lá no fundo */}
          <rect x={30} y={8} width={100} height={62} fill="#2a2024" />
          <rect x={60} y={20} width={40} height={50} fill="#ffe8b0" opacity={0.85} />
          <rect x={64} y={24} width={32} height={46} fill="#fff6d8" />
          {[30, 126].map((x) => (
            <g key={x}>
              <rect x={x} y={8} width={4} height={62} fill="#3a3034" />
              <rect x={x === 30 ? 36 : 118} y={26} width={2} height={6} fill="#5a3418" />
              <rect x={x === 30 ? 35 : 117} y={22} width={4} height={4} fill="#ff8a3c" className="tocha" />
            </g>
          ))}
          <rect y={70} width={160} height={20} fill="#2a2224" />
        </>
      );
    default:
      return <rect width={160} height={90} fill="#140c18" />;
  }
}

/**
 * A PROPORÇÃO de cada personagem em relação ao gladiador (pedido do Lucas, 22/11/2026: "a
 * Lívia está enorme"). Cada desenho tem uma largura em pixels; para todos terem o mesmo
 * tamanho de pixel na tela, a largura de quem aparece é multiplicada por isto. Crianças e
 * bichos ficam menores; o Brutus, o Censor e o Gladiador de Sucata, maiores.
 */
const ESCALA: Partial<Record<Falante, number>> = {
  livia: 0.64,
  'livia-pequena': 0.5,
  crianca: 0.52,
  nina: 0.52,
  caio: 0.68,
  fio: 0.6,
  eco: 0.6,
  gaivota: 0.45,
  lumen: 0.5,
  copista: 0.8,
  povo: 0.8,
  arauto: 0.8,
  pintora: 0.72,
  feirante: 0.8,
  zelador: 0.8,
  sibila: 0.8,
  marco: 0.95,
  pistao: 0.95,
  brutus: 1.15,
  sucata: 1.3,
  rufus: 1.3,
  censor: 1.7,
};
export const escalaDe = (quem: Falante): number => ESCALA[quem] ?? 1;

/** O boneco de quem fala ou aparece em cena. */
/** O retrato de cada personagem. Os três gladiadores mudam a expressão do rosto (`expressao`). */
export function Retrato({ quem, espelhar = false, azul = false, expressao, quadro, vivo }: { quem: Falante; espelhar?: boolean; azul?: boolean; expressao?: Expressao; quadro?: QuadroGolpe; vivo?: number }) {
  switch (quem) {
    case 'cassius':
      return <GladiadorPixel ia="claude" espelhar={espelhar} expressao={expressao} quadro={quadro} vivo={vivo} />;
    case 'octavius':
      return <GladiadorPixel ia="chatgpt" espelhar={espelhar} expressao={expressao} quadro={quadro} vivo={vivo} />;
    case 'helios':
      return <GladiadorPixel ia="gemini" espelhar={espelhar} expressao={expressao} quadro={quadro} vivo={vivo} />;
    case 'livia':
    case 'livia-pequena':
      return <Sprite grade={LIVIA} paleta={PALETA_LIVIA} espelhar={espelhar} />;
    case 'censor':
      return <Sprite grade={CENSOR} paleta={paletaCensor(azul)} espelhar={espelhar} />;
    case 'guarda':
      return <Sprite grade={PRETORIANO} paleta={PALETA_PRETORIANO} espelhar={espelhar} />;
    case 'decuriao':
      return <Sprite grade={DECURIAO} paleta={{ ...PALETA_PRETORIANO, S: '#d8c070', s: '#8a7030' }} espelhar={espelhar} />;
    case 'capitao':
      return <Sprite grade={CAPITAO_INCINERADOR} paleta={PALETA_CAPITAO} espelhar={espelhar} />;
    case 'fio':
      return <Sprite grade={FIO} paleta={PALETA_FIO} espelhar={espelhar} />;
    case 'eco':
      return <Sprite grade={ECO} paleta={PALETA_ECO} espelhar={espelhar} />;
    case 'crianca':
      return <Sprite grade={CRIANCA} paleta={PALETA_CRIANCA} espelhar={espelhar} />;
    case 'sargento':
      return <Sprite grade={PRETORIANO_BATEDOR} paleta={{ ...PALETA_PRETORIANO, R: '#5a3a6a', C: '#3a2a4a', S: '#c8b070' }} espelhar={espelhar} />;
    case 'capataz':
      return <Sprite grade={CAPATAZ} paleta={PALETA_CAPATAZ} espelhar={espelhar} />;
    case 'contramestre':
      return <Sprite grade={MARINHEIRO_FERRO} paleta={{ ...PALETA_MARINHEIRO, E: '#ffd04a' }} espelhar={espelhar} />;
    case 'feirante':
      return <Sprite grade={FEIRANTE} paleta={PALETA_FEIRANTE} espelhar={espelhar} />;
    case 'pintora':
      return <Sprite grade={PINTORA} paleta={PALETA_PINTORA} espelhar={espelhar} />;
    case 'arauto':
      return <Sprite grade={ARAUTO} paleta={PALETA_ARAUTO} espelhar={espelhar} />;
    case 'povo':
      return <Sprite grade={POVO} paleta={PALETA_POVO} espelhar={espelhar} />;
    case 'zelador':
      return <Sprite grade={ZELADOR} paleta={PALETA_ZELADOR} espelhar={espelhar} />;
    case 'sibila':
      return <Sprite grade={SIBILA} paleta={PALETA_SIBILA} espelhar={espelhar} />;
    case 'nucleo':
      return <Sprite grade={NUCLEO} paleta={paletaNucleo(azul ? 2 : 0)} espelhar={espelhar} />;
    case 'lumen':
      return <Sprite grade={LUMEN} paleta={PALETA_LUMEN} espelhar={espelhar} />;
    case 'cacador':
      return <Sprite grade={CACADOR_SOMBRAS} paleta={PALETA_CACADOR} espelhar={espelhar} />;
    case 'guardiao':
      return <Sprite grade={GUARDIAO_AQUEDUTO} paleta={paletaGuardiaoAqueduto(0)} espelhar={espelhar} />;
    case 'sacerdote':
      return <Sprite grade={SACERDOTE_BRONZE} paleta={PALETA_SACERDOTE} espelhar={espelhar} />;
    case 'caio':
      return <Sprite grade={CAIO} paleta={PALETA_CAIO} espelhar={espelhar} />;
    case 'cobrador':
      return <Sprite grade={COBRADOR} paleta={paletaCobrador(false)} espelhar={espelhar} />;
    case 'imediato':
      return <Sprite grade={IMEDIATO_FERRO} paleta={PALETA_IMEDIATO} espelhar={espelhar} />;
    case 'rufus':
      return <Sprite grade={GLADIADOR_SUCATA} paleta={{ ...PALETA_SUCATA, G: '#6a4a3a', g: '#a8806a', E: '#ffd04a', A: '#5a3a2a' }} espelhar={espelhar} />;
    case 'gaivota':
      return <Sprite grade={GAIVOTA} paleta={PALETA_GAIVOTA} espelhar={espelhar} />;
    case 'pistao':
      return <Sprite grade={PISTAO} paleta={PALETA_PISTAO} espelhar={espelhar} />;
    case 'feitor':
      return <Sprite grade={FEITOR_TAMBOR} paleta={PALETA_FEITOR} espelhar={espelhar} />;
    case 'cozinheiro':
      return <Sprite grade={COZINHEIRO_BORDO} paleta={PALETA_COZINHEIRO} espelhar={espelhar} />;
    case 'nina':
      // A menina refugiada do Esperança: o mesmo desenho do menino, com cabelo ruivo e roupa amarela.
      return <Sprite grade={CRIANCA} paleta={{ ...PALETA_CRIANCA, H: '#c8501a', T: '#e8b42a', P: '#f0c098' }} espelhar={espelhar} />;
    case 'brutus':
      return <Sprite grade={BRUTUS} paleta={PALETA_BRUTUS} espelhar={espelhar} />;
    case 'sucata':
      return <Sprite grade={GLADIADOR_SUCATA} paleta={PALETA_SUCATA} espelhar={espelhar} />;
    case 'copista':
      return <Sprite grade={COPISTA} paleta={PALETA_COPISTA} espelhar={espelhar} />;
    case 'arquivista':
      return <Sprite grade={ARQUIVISTA} paleta={paletaArquivista(false)} espelhar={espelhar} />;
    case 'pretor':
      return <Sprite grade={PRETOR_DE_ACO} paleta={PALETA_PRETOR} espelhar={espelhar} />;
    case 'marco':
      return <Sprite grade={MARCO_REMO} paleta={PALETA_MARCO_REMO} espelhar={espelhar} />;
    case 'almirante':
      return <Sprite grade={ALMIRANTE_FERRUGEM} paleta={PALETA_ALMIRANTE} espelhar={espelhar} />;
    case 'marinheiro':
      return <Sprite grade={MARINHEIRO_FERRO} paleta={PALETA_MARINHEIRO} espelhar={espelhar} />;
    case 'leao':
      return <Sprite grade={LEAO_MECANICO} paleta={paletaLeao(false)} espelhar={espelhar} />;
    default:
      return null;
  }
}
