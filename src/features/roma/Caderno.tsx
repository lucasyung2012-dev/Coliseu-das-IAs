import { BAIRROS, type BairroId } from '@/game/historia/roma';
import { FORAGIDOS } from '@/game/historia/ruas';
import { DESENHO_DA_PISTA, TITULO_DA_CURIOSIDADE, bairrosVistos, faltandoPorJeito } from '@/game/roma/caderno';
import { lerCenas } from '@/game/roma/cenas';
import { ORDEM_DA_TRILHA, PISTA_DA_TRILHA } from '@/game/roma/escondidos';
import { lerMissoes, missoesDe, situacaoDoForagido } from '@/game/roma/missoes';
import { lerTreinos } from '@/game/roma/treinos';
import { NOME_DO_HEROI } from '@/game/roma/romaNova';
import Icone from '@/ui/pixel/Icones';
import VerMais from '@/ui/pixel/VerMais';

/**
 * O CADERNO DO EXPLORADOR (06/12/2026): a trilha das estrelas com o desenho de cada pista, o Refúgio,
 * os foragidos e as missões, as curiosidades e os treinos. Tudo desenhado em pixel (sem emoji).
 */
const nomeDoBairro = (b: BairroId) => BAIRROS.find((x) => x.id === b)?.nome ?? b.toUpperCase();

function Titulo({ icone, texto, conta }: { icone: string; texto: string; conta?: string }) {
  return (
    <h3 className="mb-1 mt-3 flex items-center gap-1.5 font-pixel text-[9px] text-[#7a3a1a] first:mt-0 sm:text-[11px]">
      <span className="block w-3.5 sm:w-4">
        <Icone nome={icone} className="w-full" />
      </span>
      {texto}
      {conta && <span className="ml-auto text-[#8a6a3a]">{conta}</span>}
    </h3>
  );
}

export default function Caderno({ achados, onFechar }: { achados: string[]; onFechar: () => void }) {
  return (
    <div className="absolute inset-0 z-[497] flex items-center justify-center bg-black/60 p-2" role="dialog" aria-label="O caderno do explorador" onPointerDown={(ev) => ev.stopPropagation()}>
      <div className="relative flex max-h-full w-full max-w-[34rem] flex-col rounded-[4px] border-4 border-[#5a3a1a] bg-[#efe0bc] shadow-[inset_0_0_0_2px_#c8a870]">
        <div className="flex items-center gap-2 border-b-2 border-[#c8a870] px-3 py-2">
          <span className="block w-4 sm:w-5">
            <Icone nome="livro" className="w-full" />
          </span>
          <h2 className="font-pixel text-[10px] text-[#3a2410] sm:text-sm">O CADERNO DO EXPLORADOR</h2>
          <button type="button" autoFocus onClick={onFechar} className="pixel-hover ml-auto flex items-center gap-1 border-2 border-[#5a3a1a] bg-[#f8f0d8] px-2 py-0.5 font-pixel text-[8px] text-[#3a2410] sm:text-[10px]">
            <span className="block w-2.5">
              <Icone nome="xis" className="w-full" />
            </span>
            FECHAR
          </button>
        </div>
        <PaginasDoCaderno achados={achados} />
      </div>
    </div>
  );
}


/** As páginas do caderno (no caderno sozinho e na aba CADERNO da mochila). */
export function PaginasDoCaderno({ achados }: { achados: string[] }) {
  const tem = (id: string) => achados.includes(id);
  const marcas = ORDEM_DA_TRILHA.filter((b) => tem(`roma-segredo-${b}`)).length;
  const missoes = lerMissoes();
  const treinos = lerTreinos();
  const curiosas = Object.keys(TITULO_DA_CURIOSIDADE);
  const achadas = curiosas.filter(tem);
  const falta = faltandoPorJeito(achados);
  const bairros = bairrosVistos(lerCenas());
  const dica = [falta.noite && `${falta.noite} só de noite`, falta.manha && `${falta.manha} só de manhã`, falta.alto && `${falta.alto} lá no alto (só pulando)`, falta.outras && `${falta.outras} a qualquer hora`].filter(Boolean).join(', ');
  return (
  <div className="overflow-y-auto px-3 py-2 font-pixel text-[7px] leading-snug text-[#3a2410] sm:text-[9px]">
    <Titulo icone="estrela" texto="A TRILHA DAS ESTRELAS" conta={`${marcas}/9`} />
    <VerMais tema="papel" icone="mapa" className="mb-1 text-[#6a4a2a]" curto="A primeira mora no Fórum.">
      Nove marcas, uma em cada canto de Roma. Cada uma desenha onde fica a próxima. A primeira mora no Fórum.
    </VerMais>
    <div className="grid grid-cols-3 gap-1">
      {ORDEM_DA_TRILHA.map((b, k) => {
        const achou = tem(`roma-segredo-${b}`);
        return (
          <div key={b} className={`flex flex-col items-center gap-0.5 border-2 p-1 text-center ${achou ? 'border-[#8a5a2a] bg-[#f8f0d8]' : 'border-dashed border-[#c8a870]'}`}>
            <span className="text-[#8a6a3a]">{k + 1}. {achou ? nomeDoBairro(b) : '???'}</span>
            <span className="block w-6 sm:w-8">
              <Icone nome={achou ? DESENHO_DA_PISTA[b] ?? 'estrela' : 'interrogacao'} className="w-full" />
            </span>
            {achou && <span className="text-[6px] text-[#6a4a2a] sm:text-[8px]">{PISTA_DA_TRILHA[b]}</span>}
          </div>
        );
      })}
    </div>
    <p className="mt-1 flex items-center gap-1">
      <span className="block w-3">
        <Icone nome={tem('refugio-estrelas') ? 'chave' : 'cadeado'} className="w-full" />
      </span>
      {tem('refugio-estrelas') ? 'O REFÚGIO: achado. A última linha do caderno de lá é sua.' : 'O REFÚGIO: ainda fechado.'}
    </p>

    <Titulo icone="mapa" texto="OS BAIRROS" conta={`${bairros.filter((b) => b.visto).length}/${bairros.length}`} />
    <ul className="grid grid-cols-3 gap-x-2 gap-y-0.5">
      {bairros.map((b) => (
        <li key={b.id} className={`flex items-center gap-1 ${b.visto ? '' : 'text-[#a88a5a]'}`}>
          <span className="block w-2.5">
            <Icone nome={b.visto ? 'check' : 'interrogacao'} className="w-full" />
          </span>
          {b.visto ? b.nome : '???'}
        </li>
      ))}
    </ul>

    {/* UM DE CADA VEZ (20/12/2026): os foragidos só entram no caderno depois do primeiro achado. */}
    {FORAGIDOS.some((f) => tem(f.id)) && (<>
    <Titulo icone="olho" texto="OS FORAGIDOS" conta={`${FORAGIDOS.filter((f) => tem(f.id)).length}/${FORAGIDOS.length}`} />
    <ul className="flex flex-col gap-0.5">
      {FORAGIDOS.map((f) => {
        const achou = tem(f.id);
        return (
          <li key={f.id} className="flex items-center gap-1">
            <span className="block w-3">
              <Icone nome={achou ? 'check' : 'interrogacao'} className="w-full" />
            </span>
            <span className="w-20 sm:w-24">{achou ? f.nome.toUpperCase() : '???'}</span>
            <span className="text-[#6a4a2a]">{!achou ? 'só de noite, num beco escondido' : !missoesDe(f.id).length ? 'achado' : situacaoDoForagido(f.id, missoes)}</span>
          </li>
        );
      })}
    </ul>
    </>)}

    <Titulo icone="lupa" texto="CURIOSIDADES" conta={`${achadas.length}/${curiosas.length}`} />
    {dica && <p className="mb-1 text-[#6a4a2a]">Faltam: {dica}.</p>}
    {achadas.length ? (
      <ul className="grid grid-cols-2 gap-x-2 gap-y-0.5">
        {achadas.map((id) => (
          <li key={id} className="flex items-center gap-1">
            <span className="block w-2.5">
              <Icone nome="check" className="w-full" />
            </span>
            {TITULO_DA_CURIOSIDADE[id]}
          </li>
        ))}
      </ul>
    ) : (
      <VerMais tema="papel" icone="lupa" className="text-[#6a4a2a]" curto="Procure um brilho fraco.">
        Nenhuma ainda. Coisas estranhas não têm ponto de exclamação: só um brilho fraco, às vezes só de noite, às vezes lá no alto.
      </VerMais>
    )}

    {(['cassius', 'octavius', 'helios'] as const).some((h) => (treinos[h] ?? 0) > 0) && (
      <>
        <Titulo icone="gladio" texto="OS TREINOS NO LUDUS" />
        <p>
          {(['cassius', 'octavius', 'helios'] as const).map((h) => `${NOME_DO_HEROI[h].toUpperCase()}: ${treinos[h] ?? 0}`).join('   ')}
        </p>
      </>
    )}
  </div>
  );
}
