import { contaRecorde, dificuldadeLuta } from '@/game/acao/dificuldade';
import { useEffect, useRef, useState } from 'react';
import Icone from '@/ui/pixel/Icones';
import { golpeLonge, pertoDoInimigo } from '@/game/historia/golpeLonge';
import { nomeDaRara } from '@/game/historia/arvore';
import type { EstadoAcao } from '@/game/acao/motor';
import type { Quem } from '@/game/acao/golpes';
import { novaLutaHistoria } from '@/game/acao/motor';
import { INIMIGOS } from '@/game/historia/inimigos';
import type { AtributosLuta, EventoLuta } from '@/game/historia/luta';
import { CORES_NOTA, FRASES_NOTA, NOMES_NOTA, notaDosPontos, pontosDaLuta } from '@/game/historia/notas';
import type { Fala, Falante, Lugar } from '@/game/historia/roteiro';
import { Falas, Palco } from '../coliseu/Cenas';
import { ArenaAcao } from './LutaAcao';
import { AULA_ENGRENAGEM, AULA_LUTA, aulasQueFaltam, marcarAula, type AulaLuta } from '@/game/historia/tutoriais';

/**
 * AS LUTAS DA HISTÓRIA NA LUTA DE AÇÃO (28/11/2026, o Lucas: "levar para a história"). As falas de antes, a
 * luta de ação no cenário do lugar, e as falas de depois. Os treinos viram objetivos ("faça 2 defesas
 * perfeitas") e não dá para perder neles. Dá para voltar à luta clássica no MENU, em OPÇÕES.
 */
const EVENTOS_DO_TREINO: Partial<Record<EventoLuta['tipo'], string[]>> = {
  pagina: ['perfeito'],
  bloqueio: ['perfeito', 'bloqueio'],
  luz: ['perfeito'],
  reflexo: ['perfeito', 'reflexo'],
  tropeco: ['perfeito'],
  esquiva: ['esquivou', 'perfeito'],
  riposta: ['golpe:devolver'],
  quebra: ['golpe:forte'],
  especial: ['especial'],
  muralha: ['especial'],
  planob: ['especial'],
  eclipse: ['especial'],
  // a CITAÇÃO saiu (21/12/2026): quem ainda tiver esse treino conta o golpe carregado
  citacao: ['golpe:forte'],
  arremate: ['acerto'],
  lampejo: ['golpe:forte'],
  revezamento: ['troca'],
};

const TRES: Quem[] = ['cassius', 'octavius', 'helios'];

export function LutaAcaoHistoria({
  lugar,
  inimigo,
  heroi,
  equipe,
  atributos,
  antes,
  depois,
  treino,
  vidaInicial,
  quedasAntes = 0,
  onVitoria,
  onFim,
  arvore,
  rarasJa,
  vestidas,
  professor,
  comeco,
}: {
  lugar: Lugar;
  inimigo: string;
  heroi: Falante;
  equipe: Quem[];
  atributos: AtributosLuta;
  antes?: Fala[];
  depois?: Fala[];
  treino?: { evento: EventoLuta['tipo']; quantos: number; rotulo: string };
  /** Duelo do chefão: ele começa já enfraquecido (a armadura caiu na primeira etapa). */
  vidaInicial?: number;
  /** Quantas vezes caiu na primeira etapa (entra na nota da plateia). */
  quedasAntes?: number;
  onVitoria?: (pecas: number, nota?: number, quedas?: number) => void;
  onFim: () => void;
  /** Os níveis e poderes da árvore da forja (poderesDe do save). */
  arvore?: EstadoAcao['arvore'];
  /** As peças raras que o save já tem (a do chefão aparece na conta do fim só na primeira vitória). */
  rarasJa?: string[];
  /** A peça do chefão que cada gladiador veste. */
  vestidas?: Partial<Record<'cassius' | 'octavius' | 'helios', string>>;
  /** OS PROFESSORES dos Atos 1 e 2 (professores.ts): a Lívia, a Sibila ou o Vovô Pistão ensinando no canto. */
  professor?: AulaLuta;
  /** A primeira luta da História (motor.ts: COMECO): mais curta e mais calma. */
  comeco?: boolean;
}) {
  const [fase, setFase] = useState<'antes' | 'luta' | 'nota' | 'depois'>(antes?.length ? 'antes' : 'luta');
  const [nota, setNota] = useState<number | null>(null);
  const [quedas, setQuedas] = useState(quedasAntes);
  // OS TUTORIAIS: a primeira luta de verdade (o básico) e a primeira engrenagem
  // (o professor do capítulo fala primeiro; quem já ouviu, ou tocou em JÁ SEI, não ouve de novo)
  const [aulas] = useState(() => aulasQueFaltam([...(professor ? [professor] : []), ...(treino ? [AULA_ENGRENAGEM] : [AULA_LUTA, AULA_ENGRENAGEM])]));
  const def = INIMIGOS[inimigo];
  const premio = def?.chefao && rarasJa && !rarasJa.includes(inimigo) ? nomeDaRara(inimigo) : undefined;
  const quem: Quem = (TRES as string[]).includes(heroi) ? (heroi as Quem) : 'cassius';
  // O GOLPE NO AR (20/12/2026, golpeLonge.ts): no treino de bater, golpe de longe mostra CHEGUE MAIS PERTO e uma
  // seta para o lado do inimigo. A arena chama `dica` a cada quadro: aqui só anota (não mostra nada lá dentro).
  const longeRef = useRef<{ lado: 1 | -1; ate: number } | null>(null);
  const [longe, setLonge] = useState<1 | -1 | null>(null);
  const contaAcerto = !!treino && (EVENTOS_DO_TREINO[treino.evento] ?? ['acerto']).includes('acerto');
  const olharGolpe = contaAcerto
    ? (s: EstadoAcao) => {
        const lado = golpeLonge(s);
        if (lado) longeRef.current = { lado, ate: s.t + 2.5 };
        else if (longeRef.current && (s.t > longeRef.current.ate || pertoDoInimigo(s))) longeRef.current = null;
        return null;
      }
    : undefined;
  useEffect(() => {
    if (!contaAcerto || fase !== 'luta') return;
    let id = 0;
    const olhar = () => {
      const agora = longeRef.current?.lado ?? null;
      setLonge((antes) => (antes === agora ? antes : agora));
      id = window.requestAnimationFrame(olhar);
    };
    id = window.requestAnimationFrame(olhar);
    return () => window.cancelAnimationFrame(id);
  }, [contaAcerto, fase]);

  if (fase === 'antes' && antes?.length)
    return (
      <Palco lugar={lugar}>
        <Falas falas={antes} onFim={() => setFase('luta')} />
      </Palco>
    );
  // A NOTA DA PLATEIA (só nos chefões): a vida que sobrou, a rapidez, as defesas perfeitas e as quedas.
  if (fase === 'nota' && nota !== null)
    return (
      <Palco lugar={lugar}>
        <button
          type="button"
          className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-2 bg-black/60 p-4 text-center"
          onClick={() => (depois?.length ? setFase('depois') : onFim())}
        >
          <span className="font-pixel text-[10px] text-white/70 sm:text-xs">A PLATEIA</span>
          <span className="font-pixel text-xl sm:text-4xl" style={{ color: CORES_NOTA[nota - 1], textShadow: '3px 3px 0 #000' }}>
            {NOMES_NOTA[nota - 1]}
          </span>
          <span className="max-w-md text-sm text-white/85">{FRASES_NOTA[nota - 1]}</span>
          <span className="font-pixel text-[9px] text-[#f2c14e]">toque para continuar ▶</span>
        </button>
      </Palco>
    );
  if (fase === 'depois' && depois?.length)
    return (
      <Palco lugar={lugar}>
        <Falas falas={depois} onFim={onFim} />
      </Palco>
    );
  return (
    <>
    {longe && (
      <div className="aviso-perto pointer-events-none fixed inset-x-0 top-[30%] z-[600] flex justify-center" role="status">
        <div className={`flex items-center gap-2 rounded border-2 border-[#f2c14e] bg-black/85 px-3 py-2 ${longe < 0 ? 'flex-row-reverse' : ''}`}>
          <span className="flex flex-col items-center text-center">
            <span className="font-pixel text-[11px] text-[#f2c14e] sm:text-sm">CHEGUE MAIS PERTO!</span>
            <span className="mt-1 font-pixel text-[7px] leading-relaxed text-[#f4e2b4] sm:text-[9px]">ARRASTE O JOYSTICK PARA ANDAR ATÉ ELE</span>
          </span>
          <span className="dica-mao block w-6 sm:w-8" aria-hidden>
            <Icone nome={longe > 0 ? 'dir' : 'esq'} className="w-full" />
          </span>
        </div>
      </div>
    )}
    <ArenaAcao
      dica={olharGolpe}
      inicial={() =>
        novaLutaHistoria({
          quem,
          equipe: equipe.length ? equipe : [quem],
          inimigos: def ? [def] : [],
          vida: atributos.vida,
          forca: atributos.forca,
          defesa: atributos.defesa,
          treino: !!treino,
          escuro: !!def?.escuro,
          vidaInicial,
          lugar,
          arvore,
          comeco,
        })
      }
      onCaiu={() => setQuedas((q) => q + 1)}
      aulas={aulas}
      premio={premio}
      premioRara={premio ? inimigo : undefined}
      vestidas={vestidas}
      lugar={lugar}
      objetivo={treino ? { eventos: EVENTOS_DO_TREINO[treino.evento] ?? ['acerto'], quantos: treino.quantos, rotulo: treino.rotulo } : undefined}
      onFim={(r) => {
        // terminou a luta do professor: a aula fica como aprendida (não repete), mesmo se acabou antes do último passo
        if (professor) marcarAula(professor.id);
        if (treino) return depois?.length ? setFase('depois') : onFim();
        const n = def?.chefao ? notaDosPontos(pontosDaLuta({ vidaPct: r.vidaPct, segundos: r.segundos, perfeitas: r.perfeitas, quedas })) : undefined;
        // no FÁCIL, a nota da plateia aparece mas não fica guardada (a DIFICULDADE DAS LUTAS)
        onVitoria?.(r.pecas, contaRecorde(r.dificuldade ?? dificuldadeLuta()) ? n : undefined, quedas);
        if (n) {
          setNota(n);
          setFase('nota');
        } else if (depois?.length) setFase('depois');
        else onFim();
      }}
    />
    </>
  );
}
