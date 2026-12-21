import { contaRecorde, dificuldadeLuta } from '@/game/acao/dificuldade';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Quem } from '@/game/acao/golpes';
import type { EstadoAcao } from '@/game/acao/motor';
import { guardarOndas, montarOndas, premioDasOndas, type PremioOndas } from '@/game/historia/ondasColiseu';
import type { Fala } from '@/game/historia/roteiro';
import { criarSaveUnica, type SaveHistoria } from '@/game/historia/saves';
import { AULA_ENGRENAGEM, AULA_ONDAS, aulasQueFaltam } from '@/game/historia/tutoriais';
import { tocar } from '@/ui/somHistoria';
import { ArenaAcao } from '../acao/LutaAcao';
import { Falas, Palco } from './Cenas';

/**
 * AS ONDAS DO COLISEU (06/12/2026): tocou no gongo da arena. O Albino, o arauto, anuncia; a luta não acaba
 * até o gladiador cair; no fim, as ondas vencidas, o recorde e as peças. Falas em rascunho (o Lucas reescreve).
 */
const albino = (texto: string, jeito?: Fala['jeito']): Fala => ({ quem: 'arauto', nome: 'Albino', texto, ...(jeito ? { jeito } : {}) });

export function falasDoFim(ondas: number, p: PremioOndas): Fala[] {
  const f: Fala[] = [];
  if (ondas === 0) f.push(albino('Nenhuma onda? A plateia nem tinha sentado ainda. Bate o gongo de novo, vai.'));
  // RASCUNHO: o Lucas reescreve
  else if (p.semRecorde) f.push(albino(`${ondas} ${ondas === 1 ? 'onda' : 'ondas'} no FÁCIL! No FÁCIL o recorde não vale, mas a plateia aplaudiu de pé.`));
  else if (p.recordeNovo && p.recordeAntes > 0) f.push(albino(`${ondas} ONDAS! RECORDE NOVO! O antigo era ${p.recordeAntes}. Alguém escreve isso no muro!`, 'grito'));
  else if (p.recordeNovo) f.push(albino(`${ondas} ${ondas === 1 ? 'ONDA' : 'ONDAS'}! O primeiro recorde da arena é seu. Agora todo mundo vai querer bater.`, 'grito'));
  else f.push(albino(`${ondas} ${ondas === 1 ? 'onda' : 'ondas'}. O recorde continua ${p.recordeAntes}. A plateia gostou mesmo assim.`));
  if (p.pecas > 0) f.push({ quem: 'narrador', texto: `+${p.pecas} ${p.pecas === 1 ? 'ENGRENAGEM' : 'ENGRENAGENS'}${p.doDia && p.doRecorde ? ` (${p.doDia} das ondas, ${p.doRecorde} do recorde)` : p.doRecorde ? ' (pelo recorde)' : ''}.` });
  if (ondas > 0 && !p.pegasValeram) f.push({ quem: 'narrador', texto: 'As engrenagens das ondas já vieram hoje. Amanhã valem de novo; bater o recorde vale sempre.' });
  return f;
}

/** A ONDA DE TREINO: as dicas, uma depois da outra (rascunho). */
// 20/12/2026: dicas curtas; a primeira é a que ninguém tinha entendido (o golpe só pega na frente)
// 20/12/2026 (rodada 3, o Roberto: "aparece VIRE PARA O INIMIGO, mas eu não sabia como virar"): a primeira dica diz
// como (o golpe já vira sozinho para quem está perto); o jeito de andar muda no toque e no teclado. RASCUNHO
export const DICA_VIRAR = { toque: 'CHEGUE PERTO: ARRASTE A RODA PARA O LADO DO INIMIGO. O GOLPE VIRA SOZINHO PARA ELE.', teclado: 'CHEGUE PERTO: ANDE COM WASD OU AS SETAS. O GOLPE VIRA SOZINHO PARA O INIMIGO.' };
let dicaNoToque: boolean | null = null;
const noToque = () => (dicaNoToque ??= typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches);
export const DICAS_DO_TREINO = [
  DICA_VIRAR.teclado,
  'ONDA DE TREINO: ESTES ESTÃO FRACOS. APRENDA COM ELES.',
  'QUEM VAI ATACAR BRILHA ANTES. DEFENDA OU SAIA DA FRENTE.',
  'BATER ENCHE A ESTRELA. CHEIA: ESPECIAL!',
  'A ARENA TEM FUNDO: ANDE PARA CIMA E PARA BAIXO.',
  'PULAR E ESQUIVAR GASTAM FÔLEGO. PARE UM INSTANTE E ELE VOLTA.',
  'TROQUE DE GLADIADOR QUANDO QUISER. CADA UM TEM SEU JEITO.',
  'DE 5 EM 5 ONDAS VEM O INTERVALO: DESCANSE E ESCOLHA UMA VANTAGEM.',
];
/** A dica fica 4,5 s na tela e some por 2,5 s (a tela respira entre uma e outra). */
export const dicaDoTreino = (s: EstadoAcao) => {
  if (s.onda !== 0 || s.t % 7 >= 4.5) return null;
  const d = DICAS_DO_TREINO[Math.floor(s.t / 7) % DICAS_DO_TREINO.length]!;
  return d === DICA_VIRAR.teclado && noToque() ? DICA_VIRAR.toque : d;
};

export function OndasColiseu({ save, quem, onGravar, onFim }: { save: SaveHistoria; quem: Quem; onGravar: (s: SaveHistoria) => void; onFim: () => void }) {
  const [fase, setFase] = useState<'conversa' | 'luta' | 'fim'>('conversa');
  const resultado = useRef<{ ondas: number; premio: PremioOndas } | null>(null);
  const recorde = save.ondas?.recorde ?? 0;
  const [aulas] = useState(() => aulasQueFaltam([AULA_ONDAS, AULA_ENGRENAGEM]));

  if (fase === 'conversa')
    return (
      <Palco lugar="coliseu-arena">
        <Falas
          falas={[
            albino('O GONGO! Alguém bateu o gongo! Senhoras e senhores, AS ONDAS DO COLISEU!', 'grito'),
            albino('A primeira é de treino, para aquecer. Depois, uma onda atrás da outra, do mais fraco ao mais forte. E os chefões!'),
            albino('Entre uma e outra, um respiro. De cinco em cinco ondas, o INTERVALO: você descansa e escolhe uma vantagem. Quando chegam os chefões, de dez em dez.'),
            albino('Acaba quando você cair. Cada onda vencida vale uma engrenagem, e chefão vale mais. Uma vez por dia! Recorde novo vale sempre.'),
            ...(aulas.some((a) => a.id === 'ondas') ? [albino('Primeira vez? O Brutus fica ali na beira da arena e vai te explicando no treino. Escuta ele.')] : []),
            albino(recorde > 0 ? `O recorde da arena é ${recorde} ${recorde === 1 ? 'onda' : 'ondas'}. Vai lá.` : 'Ninguém tem recorde ainda. O primeiro é seu.'),
          ]}
          onFim={() => {
            tocar('trombeta');
            setFase('luta');
          }}
        />
      </Palco>
    );

  if (fase === 'fim' && resultado.current)
    return (
      <Palco lugar="coliseu-arena">
        <Falas falas={falasDoFim(resultado.current.ondas, resultado.current.premio)} onFim={onFim} />
      </Palco>
    );

  return (
    <ArenaAcao
      key="ondas"
      inicial={() => montarOndas(save, quem)}
      lugar="coliseu-arena"
      vestidas={save.vestidas}
      recorde={recorde}
      dica={dicaDoTreino}
      aulas={aulas}
      onFim={(r) => {
        const ondas = r.ondas ?? 0;
        // no FÁCIL o recorde não conta (a DIFICULDADE DAS LUTAS)
        const vale = contaRecorde(r.dificuldade ?? dificuldadeLuta());
        const premio = premioDasOndas(save, ondas, undefined, vale);
        resultado.current = { ondas, premio };
        onGravar(guardarOndas(save, ondas, undefined, vale));
        tocar(premio.recordeNovo ? 'fanfarra' : 'palmas');
        setFase('fim');
      }}
    />
  );
}

/**
 * AS ONDAS NO PROTÓTIPO (11/12/2026, o Lucas: "bota também de protótipo a onda, lembra?"): sem save da
 * história (a Roma nova de teste, o menu dos protótipos). A luta usa um save de teste que vive só na memória:
 * o recorde vale até sair, e nada é gravado no aparelho.
 */
export function OndasDoPrototipo({ quem = 'cassius', onFim }: { quem?: Quem; onFim: () => void }) {
  const [save, setSave] = useState<SaveHistoria>(() => ({ ...criarSaveUnica(), teste: true }));
  return <OndasColiseu save={save} quem={quem} onGravar={setSave} onFim={onFim} />;
}

/** A tela das Ondas no protótipo (#/ondas): do menu dos protótipos. No fim, volta para onde estava. */
export function TelaOndasDoPrototipo() {
  const navegar = useNavigate();
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-[#0c0a10]">
      <div className="w-full max-w-5xl">
        <OndasDoPrototipo onFim={() => (window.history.length > 1 ? navegar(-1) : navegar('/configuracoes'))} />
      </div>
    </div>
  );
}
