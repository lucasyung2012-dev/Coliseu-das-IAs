/**
 * Qual minigame abrir para cada cena de desafio da história. Tirado do ColiseuHistoria.tsx (20/12/2026)
 * para o arquivo principal ficar menor; nada mudou no jogo.
 */
import { type Cena, type Falante } from '@/game/historia/roteiro';
import { CarrocaDesgovernada } from './minigames/Carroca';
import { LabirintoPenas } from './minigames/LabirintoPenas';
import { MesaEstrategista } from './minigames/MesaEstrategista';
import { Manivela } from './minigames/Manivela';
import { Sombras } from './minigames/Sombras';
import { Naumaquia } from './minigames/Naumaquia';
import { Bordada } from './minigames/Bordada';
import { RotaOstia } from './minigames/RotaOstia';
import { FugaSubura } from './minigames/FugaSubura';
import { MapaCeu } from './minigames/MapaCeu';
import { MeioMuralha } from './minigames/MeioMuralha';
import { BonecosEscuro } from './minigames/BonecosEscuro';
import { VaralVento } from './minigames/VaralVento';
import { PedrasAqueduto } from './minigames/PedrasAqueduto';
import { LuzFarol } from './minigames/LuzFarol';
import { SombrasChamines } from './minigames/SombrasChamines';
import { RodaSol } from './minigames/RodaSol';
import { EspelhosPovo } from './minigames/EspelhosPovo';
import { ComportaTum } from './minigames/ComportaTum';
import { SaltosHelios } from './minigames/SaltosHelios';
import { PortasSibila } from './minigames/PortasSibila';
import { FeixeSol } from './minigames/FeixeSol';
import { Luneta } from './minigames/Luneta';
import { MarteloDois } from './minigames/MarteloDois';
import { CorrenteLivros } from './minigames/CorrenteLivros';
import { DancaEspetos } from './minigames/DancaEspetos';
import { MuralhaPalha } from './minigames/MuralhaPalha';
import { TunelTrancas } from './minigames/TunelTrancas';
import { EscudoTribuna } from './minigames/EscudoTribuna';
import { MemoriaGolpes } from './minigames/MemoriaGolpes';
import { CorridaPatio } from './minigames/CorridaPatio';
import { TorreCaixotes } from './minigames/TorreCaixotes';
import { TamborFeitor } from './minigames/TamborFeitor';
import { Tempestade } from './minigames/Tempestade';

/** Um minigame da história (usado no jogo e na tela de teste dos minigames). */
export function TelaDesafio({ cena, heroi, todos, onFim }: { cena: Extract<Cena, { tipo: 'desafio' }>; heroi: Falante; todos: boolean; onFim: () => void }) {
  if (cena.desafio === 'trio-meio') return <MeioMuralha lugar={cena.lugar} heroi={heroi} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'trio-escuro') return <BonecosEscuro lugar={cena.lugar} heroi={heroi} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'varal') return <VaralVento lugar={cena.lugar} heroi={heroi} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'pedras-aqueduto') return <PedrasAqueduto lugar={cena.lugar} heroi={heroi} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'farol') return <LuzFarol lugar={cena.lugar} heroi={heroi} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'chamines') return <SombrasChamines lugar={cena.lugar} heroi={heroi} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'roda-sol') return <RodaSol lugar={cena.lugar} heroi={heroi} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'espelhos-povo') return <EspelhosPovo lugar={cena.lugar} heroi={heroi} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'comporta') return <ComportaTum lugar={cena.lugar} heroi={heroi} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'furtivo')
    return (
      <Sombras lugar={cena.lugar} heroi={heroi} antes={cena.antes} depois={cena.depois ?? []} vigia={cena.vigia ?? 'a guarda'} onFim={onFim} />
    );
  if (cena.desafio === 'ritmo')
    return (
      <Manivela
        lugar={cena.lugar}
        heroi={heroi}
        antes={cena.antes}
        depois={cena.depois ?? []}
        objetivo={cena.objetivo ?? 'Gire a manivela.'}
        quantos={cena.quantos ?? 8}
        onFim={onFim}
      />
    );
  if (cena.desafio === 'proteger') return <EscudoTribuna lugar={cena.lugar} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'armadilhas') return <DancaEspetos lugar={cena.lugar} heroi={heroi} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'forja') return <MarteloDois lugar={cena.lugar} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'memoria') return <MemoriaGolpes lugar={cena.lugar} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'corrida') return <CorridaPatio lugar={cena.lugar} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'torre') return <TorreCaixotes lugar={cena.lugar} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'revezamento') return <TunelTrancas lugar={cena.lugar} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'trio') return <MuralhaPalha lugar={cena.lugar} heroi={heroi} todos={todos} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'remar') return <TamborFeitor lugar={cena.lugar} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'tempestade') return <Tempestade lugar={cena.lugar} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'telescopio') return <Luneta lugar={cena.lugar} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'saltos') return <SaltosHelios lugar={cena.lugar} antes={cena.antes} depois={cena.depois ?? []} nivel={cena.nivel} onFim={onFim} />;
  if (cena.desafio === 'espelhos')
    return <FeixeSol lugar={cena.lugar} antes={cena.antes} depois={cena.depois ?? []} nivel={cena.nivel} titulo={cena.objetivo} onFim={onFim} />;
  if (cena.desafio === 'mapa-ceu') return <MapaCeu lugar={cena.lugar} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'enigmas') return <PortasSibila lugar={cena.lugar} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'perseguicao') return <FugaSubura lugar={cena.lugar} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'canhoes') return <Bordada lugar={cena.lugar} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'estrelas') return <RotaOstia lugar={cena.lugar} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'barcos') return <Naumaquia lugar={cena.lugar} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'ler-marcas') return <LabirintoPenas lugar={cena.lugar} antes={cena.antes} onFim={onFim} />;
  if (cena.desafio === 'escolher-plano') return <MesaEstrategista lugar={cena.lugar} antes={cena.antes} depois={cena.depois ?? []} onFim={onFim} />;
  if (cena.desafio === 'segurar-carroca') return <CarrocaDesgovernada lugar={cena.lugar} antes={cena.antes} onFim={onFim} />;
  return <CorrenteLivros lugar={cena.lugar} antes={cena.antes} depois={cena.depois} onFim={onFim} />;
}
