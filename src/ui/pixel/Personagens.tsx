import Sprite from './Sprite';
import { gradeGladiador, JURADOS_PIXEL, PRETOR, paletaBusto, paletaGladiador, type Armadura, type QuadroGolpe } from './sprites';
import type { Expressao } from './expressoes';
import { PERSONAGENS, type IaId } from '@/game/personagens';
import { JURADOS, type JuradoId } from '@/game/jurados';

interface Base {
  className?: string;
  escala?: number;
  espelhar?: boolean;
}

// As grades mudam pouco (3 IAs × 5 ligas × 9 expressões): guardadas depois de desenhadas.
const cache = new Map<string, string[]>();
function grade(ia: IaId, liga: number, expressao: Expressao, quadro?: QuadroGolpe, vivo = 0) {
  const k = `${ia}-${liga}-${expressao}-${quadro ?? ''}-${vivo}`;
  if (!cache.has(k)) cache.set(k, gradeGladiador(ia, liga, expressao, quadro, vivo));
  return cache.get(k)!;
}

/** Gladiador em pixel. `liga` (0 a 4) muda o equipamento; `armadura` vem da Maestria. */
export function GladiadorPixel({ ia, armadura, liga = 0, className, escala, espelhar, expressao = 'normal', quadro, vivo = 0 }: Base & { ia: IaId; armadura?: Armadura; liga?: number; expressao?: Expressao; quadro?: QuadroGolpe; vivo?: number }) {
  const p = PERSONAGENS[ia];
  return (
    <span className={`relative block ${className ?? ''}`} style={escala ? { width: 23 * escala } : undefined}>
      <Sprite
        grade={grade(ia, liga, expressao, quadro, vivo)}
        vista={quadro ? [Math.max(...grade(ia, liga, expressao).map((l) => l.length)), grade(ia, liga, expressao).length] : undefined}
        paleta={paletaGladiador(p.cor, armadura, ia)}
        titulo={`${p.gladiador}, ${p.titulo}`}
        espelhar={espelhar}
      />
    </span>
  );
}

export function JuradoPixel({ jurado, ...resto }: Base & { jurado: JuradoId }) {
  const j = JURADOS[jurado];
  const paleta = paletaBusto({ toga: j.toga, cabelo: j.cabelo, acessorio: j.corAcessorio, objeto: j.corObjeto });
  return <Sprite grade={JURADOS_PIXEL[jurado]} paleta={paleta} titulo={`Jurado ${j.nome}`} {...resto} />;
}

export function PretorPixel(props: Base) {
  return (
    <Sprite
      grade={PRETOR}
      paleta={paletaBusto({ toga: '#c0283c', cabelo: '#ececec', acessorio: '#f2c14e', objeto: '#f2c14e' })}
      titulo="Pretor Supremo"
      {...props}
    />
  );
}
