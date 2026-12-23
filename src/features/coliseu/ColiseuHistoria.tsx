import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { dica } from '@/ui/toque';
import { MARCA_LUDUS, marcarSeVazio } from '../roma/marca';
import { missaoDe } from '@/game/roma/missoes';
import { HudContexto } from './HudJogo';
import { AlbumRoma, GladiadoresDoSave, MissoesDoSave } from './AlbumRoma';
import { ganharRara, poderesDe, rarasDoPassado } from '@/game/historia/arvore';
import { Link, useLocation } from 'react-router-dom';
import { IAS, PERSONAGENS, type IaId } from '@/game/personagens';
import { apagarSaveHistoria, ganharSegredoHistoria, gravarSaveHistoria, obterProgresso, useProgresso } from '@/game/progresso';
import { ajustarOrdem, atributosDoSave, avancarSave, CAMINHOS_ABERTOS, criarSave, criarSaveSecreto, criarSaveUnica, ganharPecas, guardarNota, guardarQuedas, ganharEquipamento, aprender, achouEmRoma, acharForagido, pagarMissao, NOME_DO_CAMINHO, type SaveHistoria } from '@/game/historia/saves';
import { comLembranca } from '@/game/historia/lembrancas';
import { comecoPendente, lembrarVistos, marcarComecoPendente, ordenarSaves, saveIntocado, saveParaContinuar, tirarComecoPendente, vistosDaCena } from '@/game/historia/continuar';
import { cartaoAntesDe } from '@/game/historia/cartoesTempo';
import { LUTA_DO_COMECO, professorDaCena } from '@/game/historia/professores';
import { CartaoTempo } from './CartaoTempo';
import { ajustarUnica, chefoesVencidos, heroiDaCena, parte1, semTroca, TIME_DESDE_O_ATO } from '@/game/historia/historiaUnica';
import { BAIRROS, bairrosParaPassear, estadoRoma, mundoDePasseio, TOTAL_ROMA, type BairroId } from '@/game/historia/roma';
import { LegendaRoma } from './MapaRoma';
import { NOME_MINIGAME } from '@/game/historia/nomesCenas';
import { ESTILO_DO_HEROI, type AtributosLuta } from '@/game/historia/luta';
import { CAPITULOS, proximaCena, type Cena, type Falante, type Lugar } from '@/game/historia/roteiro';
import { capitulosDoSave, chaveCompleta, equipeDoSecreto, PEDACOS_DA_CHAVE, saveCompleto } from '@/game/historia/roteiro4';
import { GladiadorPixel } from '@/ui/pixel/Personagens';
import { desbloquear, pararTodosOsSons } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Cutscene, Explorar, Falas, Palco } from './Cenas';
import { CenarioHistoria } from './Cenarios';
import EntradaHistoria from './EntradaHistoria';
import Icone from '@/ui/pixel/Icones';
// A ROMA NOVA e o minimapa só baixam quando aparecem (a cidade é o pedaço mais pesado do site)
const RomaNova = lazy(carregarCidade);
import { carregarCidade, carregarRoma, preCarregarQuandoOcioso } from '@/ui/preCarregar';
import { MapaDaHistoriaLeve as MapaDaHistoria, MiniRomaLeve as MiniRoma } from '../roma/MiniRomaLeve';
import { HEROIS, type Heroi } from '@/game/roma/romaNova';
import { LinhaDoTempo } from './LinhaDoTempo';
import { FaseAberta } from './FaseAberta';
import { MenuPausa, PausaContexto } from './Pausa';
import { abafarMusica, temaDoLugar, useMusica, type TemaMusica } from '@/ui/musica';
import { INIMIGOS } from '@/game/historia/inimigos';
import { FASES } from '@/game/historia/fases';
import { MAPAS, MUNDOS, mundoDoExplorar } from '@/game/historia/mundos';
import { MundoAberto } from './MundoAberto';
import { lugarNaRoma, podeAndarPorRoma, type LugarDaCena } from '@/game/historia/cenasNaRoma';
import { faseDaBiblioteca } from '@/game/roma/versoes';
import { HudJogoNaRoma } from './HudJogo';
import { usePausado } from './Pausa';
import { FORAGIDOS, mundoDasRuas, mundoDasRuasNoite } from '@/game/historia/ruas';
import type { Mundo } from '@/game/historia/mundo';
import { LutaHistoria } from './Luta';
import { ChefaoNoMapa } from './ChefaoNoMapa';
import { ChefaoEmEtapas } from './ChefaoEmEtapas';
import { CHEFES } from '@/game/historia/chefoesDefs';

/** A habilidade de cada um na primeira etapa do chefão (rascunho: o Lucas pode reescrever). */
const FALA_HABILIDADE: Partial<Record<Falante, string>> = {
  cassius: 'E o botão ESCUDO segura quase tudo, mas eu ando devagar com ele.',
  octavius: 'E a REDE: de perto, prende ele na hora e some com as cópias.',
  helios: 'E o PASSO DE SOMBRA: sumo e apareço mais à frente, sem levar nada.',
};
const CarrocaDesgovernada = lazy(() => import('./minigames/Carroca').then((m) => ({ default: m.CarrocaDesgovernada })));
const LabirintoPenas = lazy(() => import('./minigames/LabirintoPenas').then((m) => ({ default: m.LabirintoPenas })));
const MesaEstrategista = lazy(() => import('./minigames/MesaEstrategista').then((m) => ({ default: m.MesaEstrategista })));
const Manivela = lazy(() => import('./minigames/Manivela').then((m) => ({ default: m.Manivela })));
const Sombras = lazy(() => import('./minigames/Sombras').then((m) => ({ default: m.Sombras })));
const Naumaquia = lazy(() => import('./minigames/Naumaquia').then((m) => ({ default: m.Naumaquia })));
import { Ludus } from './Ludus';
import { CasaLudus } from './CasaLudus';
import { ArvoreForja } from './ArvoreForja';
import { TreinoForja } from './TreinoForja';
import { OndasColiseu } from './OndasColiseu';
import { QuadroBrutus } from './QuadroBrutus';
import { RegistroLuta } from '../acao/registroLuta';
import { registrarLuta, type Contagem } from '@/game/historia/desafios';
import { PrologoNovo } from './PrologoNovo';
import { vitoriasDoSave } from '@/game/roma/vitoriasLudus';
import { LutaAcaoHistoria } from '../acao/LutaAcaoHistoria';
import { lutaAcaoLigada } from '../acao/modoLuta';
import type { Quem } from '@/game/acao/golpes';
import { EscolhaRota } from './EscolhaRota';
const Bordada = lazy(() => import('./minigames/Bordada').then((m) => ({ default: m.Bordada })));
const RotaOstia = lazy(() => import('./minigames/RotaOstia').then((m) => ({ default: m.RotaOstia })));
const FugaSubura = lazy(() => import('./minigames/FugaSubura').then((m) => ({ default: m.FugaSubura })));
const MapaCeu = lazy(() => import('./minigames/MapaCeu').then((m) => ({ default: m.MapaCeu })));
const MeioMuralha = lazy(() => import('./minigames/MeioMuralha').then((m) => ({ default: m.MeioMuralha })));
const BonecosEscuro = lazy(() => import('./minigames/BonecosEscuro').then((m) => ({ default: m.BonecosEscuro })));
const VaralVento = lazy(() => import('./minigames/VaralVento').then((m) => ({ default: m.VaralVento })));
const PedrasAqueduto = lazy(() => import('./minigames/PedrasAqueduto').then((m) => ({ default: m.PedrasAqueduto })));
const LuzFarol = lazy(() => import('./minigames/LuzFarol').then((m) => ({ default: m.LuzFarol })));
const SombrasChamines = lazy(() => import('./minigames/SombrasChamines').then((m) => ({ default: m.SombrasChamines })));
const RodaSol = lazy(() => import('./minigames/RodaSol').then((m) => ({ default: m.RodaSol })));
const EspelhosPovo = lazy(() => import('./minigames/EspelhosPovo').then((m) => ({ default: m.EspelhosPovo })));
const ComportaTum = lazy(() => import('./minigames/ComportaTum').then((m) => ({ default: m.ComportaTum })));
const SaltosHelios = lazy(() => import('./minigames/SaltosHelios').then((m) => ({ default: m.SaltosHelios })));
const PortasSibila = lazy(() => import('./minigames/PortasSibila').then((m) => ({ default: m.PortasSibila })));
const FeixeSol = lazy(() => import('./minigames/FeixeSol').then((m) => ({ default: m.FeixeSol })));
const Luneta = lazy(() => import('./minigames/Luneta').then((m) => ({ default: m.Luneta })));
const MarteloDois = lazy(() => import('./minigames/MarteloDois').then((m) => ({ default: m.MarteloDois })));
const CorrenteLivros = lazy(() => import('./minigames/CorrenteLivros').then((m) => ({ default: m.CorrenteLivros })));
const DancaEspetos = lazy(() => import('./minigames/DancaEspetos').then((m) => ({ default: m.DancaEspetos })));
const MuralhaPalha = lazy(() => import('./minigames/MuralhaPalha').then((m) => ({ default: m.MuralhaPalha })));
const TunelTrancas = lazy(() => import('./minigames/TunelTrancas').then((m) => ({ default: m.TunelTrancas })));
const EscudoTribuna = lazy(() => import('./minigames/EscudoTribuna').then((m) => ({ default: m.EscudoTribuna })));
const MemoriaGolpes = lazy(() => import('./minigames/MemoriaGolpes').then((m) => ({ default: m.MemoriaGolpes })));
const CorridaPatio = lazy(() => import('./minigames/CorridaPatio').then((m) => ({ default: m.CorridaPatio })));
const TorreCaixotes = lazy(() => import('./minigames/TorreCaixotes').then((m) => ({ default: m.TorreCaixotes })));
const TamborFeitor = lazy(() => import('./minigames/TamborFeitor').then((m) => ({ default: m.TamborFeitor })));
const Tempestade = lazy(() => import('./minigames/Tempestade').then((m) => ({ default: m.Tempestade })));

/**
 * O Coliseu: o modo História (docs/HISTORIA.md). Prólogo, saves (quantos quiser,
 * um gladiador por save) e o jogo, que roda as cenas do capítulo em ordem e salva
 * sozinho no começo de cada cena.
 */
const HEROI: Record<IaId, Falante> = { claude: 'cassius', chatgpt: 'octavius', gemini: 'helios' };
const CRIME: Record<IaId, string> = {
  claude: 'Guardião da Grande Biblioteca. Escondeu os livros que o Censor mandou queimar.',
  chatgpt: 'Comandante da frota do Porto. Desobedeceu à ordem de afundar um navio de refugiados.',
  gemini: 'Vigia do Observatório. Previu nas estrelas a queda do Censor.',
};

type Tela = { tipo: 'prologo'; id: string } | { tipo: 'saves' } | { tipo: 'escolher' } | { tipo: 'jogo'; id: string } | { tipo: 'teste'; n?: number };

/** A peça do chefão que o gladiador desta cena está vestindo (aparece no ombro dele). */
const pecaVestida = (s: SaveHistoria, f: Falante) => s.vestidas?.[f === 'octavius' || f === 'helios' ? f : 'cassius'];

export default function ColiseuHistoria() {
  const p = useProgresso();
  const saves = ordenarSaves(p.historia ?? []);
  // Das Configurações: abrir um save do modo teste ({ abrir: id }) ou a lista de todos os minigames ({ minigames: true }).
  const pedido = useLocation().state as { abrir?: string; minigames?: boolean } | null;
  const [tela, setTela] = useState<Tela>(() => (pedido?.abrir ? { tipo: 'jogo', id: pedido.abrir } : pedido?.minigames ? { tipo: 'teste' } : { tipo: 'saves' }));
  const [apagando, setApagando] = useState<string | null>(null);
  // Chegou pela tela inicial: os portões de pedra (fechados lá) se abrem aqui.
  const veioPeloPortao = !!(useLocation().state as { portao?: boolean } | null)?.portao;
  const [portao, setPortao] = useState(veioPeloPortao);

  // O aviso JOGO SALVO (20/12/2026, a Sofia: "o progresso não salvou"): aparece um instante a cada gravação.
  const [salvoEm, setSalvoEm] = useState(0);
  const avisarSalvo = useCallback(() => setSalvoEm(Date.now()), []);

  // Toda história nova começa pelo prólogo (pedido do Lucas).
  // Versão 2 (22/11/2026): a história é uma só (os três juntos). Depois do prólogo, ela começa direto.
  // (20/12/2026, a Sofia: jogou o começo e o treino do Brutus, voltou e estava "Nenhuma história ainda") O SAVE NASCE
  // AO TOCAR EM NOVA HISTÓRIA, e não no fim do começo: já aparece na lista ("Parte 1", no começo). Quem sai no meio
  // do começo volta para o começo (continuar.ts). Um save que ainda não saiu do lugar é usado de novo (a Dani: "dois
  // saves iguais").
  const fimDoPrologo = (id: string) => {
    tirarComecoPendente(id);
    const ja = obterProgresso().historia?.find((x) => x.id === id);
    const s = ja ? { ...ja, atualizadoEm: new Date().toISOString() } : criarSaveUnica();
    gravarSaveHistoria(s);
    setTela({ tipo: 'jogo', id: s.id });
  };
  /** "+ NOVA HISTÓRIA": grava o save novo na hora e começa pelo prólogo. */
  const novaHistoria = () => {
    desbloquear();
    tocar('selecionar');
    const parado = ordenarSaves(obterProgresso().historia ?? []).find(saveIntocado);
    const novo = parado ? { ...parado, atualizadoEm: new Date().toISOString() } : criarSaveUnica();
    gravarSaveHistoria(novo);
    marcarComecoPendente(novo.id);
    avisarSalvo();
    setTela({ tipo: 'prologo', id: novo.id });
  };
  /** O CONTINUAR de um save (e o cartão da Parte 1, com save no meio): abre do ponto onde parou. */
  const continuar = (s: SaveHistoria) => {
    desbloquear();
    tocar('start');
    // o começo (o filme e o treino do Brutus) ficou no meio: volta para ele
    if (s.unica && s.capitulo === 1 && s.cena === 0 && comecoPendente(s.id)) return setTela({ tipo: 'prologo', id: s.id });
    // Save de antes da ordem nova do capítulo 1: acha a cena equivalente.
    let ajustado = ajustarOrdem(ajustarUnica(s));
    // A forja nova (29/11/2026): os chefões já vencidos viram peças raras (uma vez só).
    if (ajustado.unica && !ajustado.raras) ajustado = rarasDoPassado(ajustado, chefoesVencidos(ajustado.capitulo, ajustado.cena));
    if (ajustado !== s) gravarSaveHistoria(ajustado);
    setTela({ tipo: 'jogo', id: s.id });
  };
  /** O cartão da Parte 1 (o Roberto: "tocar na PARTE 1 não faz nada"): com uma história no meio, continua a mais
   *  recente; sem nenhuma, faz o mesmo que o NOVA HISTÓRIA. */
  const tocarParte1 = () => {
    const meio = saveParaContinuar(saves, saveCompleto);
    if (meio) continuar(meio);
    else novaHistoria();
  };

  // O segredo: com os três pedaços da chave, aparece uma grade no chão do título. Três toques abrem.
  const temChave = chaveCompleta(p.historiaSegredos);
  const [toquesGrade, setToquesGrade] = useState(0);
  const tocarGrade = () => {
    desbloquear();
    const n = toquesGrade + 1;
    setToquesGrade(n);
    tocar(n >= 3 ? 'portao' : 'martelo');
    if (n < 3) return;
    setToquesGrade(0);
    const novo = criarSaveSecreto();
    gravarSaveHistoria(novo);
    setTela({ tipo: 'jogo', id: novo.id });
  };

  // O menu de pausa (MENU ou Esc): pausa a luta e a fase.
  const [pausado, setPausado] = useState(false);
  // O mapa de Roma aberto pelo minimapa do canto (a história fica parada enquanto isso).
  // Quantas telas estão mostrando o MENU e o minimapa DENTRO do quadro (HudJogo). Com alguma, a barra de cima some.
  const [hudNoQuadro, setHudNoQuadro] = useState(0);
  const registrarHud = useCallback(() => {
    setHudNoQuadro((n) => n + 1);
    return () => setHudNoQuadro((n) => n - 1);
  }, []);
  // Passeando por um bairro de Roma (a Roma livre), aberto pelo mapa grande.
  const [passeio, setPasseio] = useState<BairroId | null>(null);
  // O Ludus, a casa dos três (pátio e arena de revanche), aberto pelo mapa de Roma.
  const [ludusAberto, setLudusAberto] = useState(false);
  /** Tocou no mosaico de um chefão na Sala das Batalhas (Roma nova): a luta de novo, e depois volta para Roma. */
  const [revivendo, setRevivendo] = useState<string | null>(null);
  /** A forja aberta pelo ferreiro do Ludus, nas ruas de Roma (com quem estava andando). */
  const [forjaDe, setForjaDe] = useState<Heroi | null>(null);
  const [treinoDe, setTreinoDe] = useState<string | null>(null);
  const [quadroAberto, setQuadroAberto] = useState(false);
  /** Bateu no gongo da arena: as Ondas do Coliseu, com este gladiador. */
  const [ondasDe, setOndasDe] = useState<Heroi | null>(null);
  // A Roma caminhável (25/11/2026): começa na porta do lugar de agora; a Pintora muda de lugar a cada vez.
  // ANDAR PELAS RUAS de dia: a Roma nova (04/12/2026). De noite (Ato 4, os foragidos) continua a de antes.
  const [romaNova, setRomaNova] = useState(false);
  // ROMA (04/12/2026, o Lucas: o mapa antigo vira a Roma nova, que se chama só "Roma"): o minimapa do canto e o
  // mapa do menu abrem a cidade de andar direto.
  const abrirRoma = () => {
    desbloquear();
    tocar('passos');
    setRomaNova(true);
  };
  // (20/12/2026, o Lucas: o minimapa no meio da história levava para a cidade de andar) o minimapa abre só o MAPA
  // grande desta Roma; andar pela cidade fica no botão ANDAR POR ROMA (no mapa e no menu).
  const [mapaHistoria, setMapaHistoria] = useState(false);
  const abrirMapaHistoria = () => {
    desbloquear();
    tocar('clique');
    setMapaHistoria(true);
  };
  const [ruas, setRuas] = useState<{ inicio: BairroId; semente: number; noite?: boolean } | null>(null);
  const ruasMundo = useRef<{ chave: object; mundo: Mundo } | null>(null);
  useEffect(() => {
    if (tela.tipo !== 'jogo') return;
    const tecla = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setPausado((x) => !x);
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [tela.tipo]);

  const save = tela.tipo === 'jogo' ? saves.find((s) => s.id === tela.id) : undefined;
  // A história andou (o jogo salva no começo de cada cena): o aviso JOGO SALVO. Abrir um save não conta.
  const ultimoPonto = useRef<string | null>(null);
  useEffect(() => {
    const k = tela.tipo === 'jogo' && save ? `${save.id}:${save.capitulo}:${save.cena}` : null;
    const antes = ultimoPonto.current;
    if (k && antes && antes !== k && save && antes.startsWith(`${save.id}:`)) avisarSalvo();
    ultimoPonto.current = k;
  }, [tela.tipo, save?.id, save?.capitulo, save?.cena]);
  // jogando a história única (a que tem o minimapa): a cidade vai baixando enquanto ele está parado
  const temCidade = !!save?.unica;
  useEffect(() => (temCidade ? preCarregarQuandoOcioso(carregarRoma, 4000) : undefined), [temCidade]);

  // A música de fundo: o tema do lugar da cena (na luta, mais rápida; contra chefão, o tema dele).
  // Fica aqui (e não em cada cena) para não recomeçar a cada fala: só troca quando o tema muda.
  const musica: { tema: TemaMusica; luta: boolean } | null = (() => {
    if (tela.tipo === 'prologo') return { tema: 'rua', luta: false };
    if (tela.tipo !== 'jogo' || !save) return null;
    const c = capitulosDoSave(save)[save.capitulo - 1]?.cenas[save.cena];
    if (!c) return { tema: 'livre', luta: false };
    const luta = c.tipo === 'luta';
    if (luta && INIMIGOS[c.inimigo]?.chefao) return { tema: 'chefao', luta: true };
    return { tema: temaDoLugar(lugarDaCena(c)), luta };
  })();
  useMusica(musica?.tema ?? null, musica?.luta ?? false);
  useEffect(() => {
    abafarMusica(pausado);
    // abriu o menu de pausa: os efeitos que estavam tocando param na hora (a música só abaixa)
    if (pausado) pararTodosOsSons();
  }, [pausado]);
  // saiu da História: nada continua tocando
  useEffect(() => () => pararTodosOsSons(), []);
  // O save aberto sumiu (apagado em outro aparelho, por exemplo): volta para a lista em vez de ficar em branco.
  useEffect(() => {
    if (tela.tipo === 'jogo' && !save) setTela({ tipo: 'saves' });
  }, [tela, save]);

  // O QUADRO DO BRUTUS: cada luta de ação que termina soma no save aberto. Lê o save de agora um instante depois
  // (a luta grava as engrenagens primeiro; assim uma gravação não apaga a outra).
  const idAberto = tela.tipo === 'jogo' ? tela.id : null;
  const registrarNoQuadro = useMemo(
    () =>
      idAberto
        ? (c: Contagem) =>
            window.setTimeout(() => {
              const s = obterProgresso().historia?.find((x) => x.id === idAberto);
              if (s) gravarSaveHistoria(registrarLuta(s, c));
            }, 0)
        : null,
    [idAberto],
  );

  return (
    <RegistroLuta.Provider value={registrarNoQuadro}>
    <main data-area="coliseu" data-menu={tela.tipo === 'saves' || tela.tipo === 'escolher' || (tela.tipo === 'teste' && tela.n === undefined) ? 'jogo' : undefined} className="relative min-h-screen bg-[#0c0a10] text-fg" style={tela.tipo === 'jogo' && hudNoQuadro > 0 ? ({ '--topo-luta': '0.9rem' } as CSSProperties) : undefined}>
      {portao && <EntradaHistoria onFim={() => setPortao(false)} />}
      <AvisoSalvo em={salvoEm} />
      <div className="coliseu-conteudo relative mx-auto flex max-w-4xl flex-col gap-4 px-3 pb-16 pt-5 sm:px-6">
        {tela.tipo === 'teste' && tela.n !== undefined && hudNoQuadro === 0 && (
          <div className="topo-historia flex items-center justify-between">
            <button type="button" onClick={() => setTela({ tipo: 'teste' })} className="pixel-box px-3 py-1.5 font-pixel text-[10px] text-[#f2c14e]">
              ◀ MINIGAMES
            </button>
          </div>
        )}
        {!(tela.tipo === 'jogo' && hudNoQuadro > 0) && !(tela.tipo === 'teste' && tela.n !== undefined) && (
        <div className={`flex items-center justify-between ${tela.tipo === 'jogo' ? 'topo-historia' : ''}`}>
          {tela.tipo === 'teste' && pedido?.minigames ? (
            <Link to="/configuracoes" state={{ de: '/coliseu', aba: 'testes' }} className="font-pixel text-[10px] text-muted hover:text-accent">
              ◀ CONFIGURAÇÕES
            </Link>
          ) : tela.tipo === 'teste' ? (
            <button type="button" onClick={() => setTela({ tipo: 'saves' })} className="font-pixel text-[10px] text-muted hover:text-accent">
              ◀ HISTÓRIA
            </button>
          ) : tela.tipo === 'jogo' ? (
            <button
              type="button"
              onClick={() => {
                desbloquear();
                tocar('clique');
                setPausado(true);
              }}
              className="pixel-box px-3 py-1.5 font-pixel text-[10px] text-[#f2c14e]"
              aria-label="Abrir o menu (pausa)"
            >
              MENU
            </button>
          ) : (
            <Link to="/" className="font-pixel text-[10px] text-muted hover:text-accent">
              ◀ INÍCIO
            </Link>
          )}
          {tela.tipo === 'jogo' && save?.unica ? (
            // O MINIMAPA: Roma inteira, pequenininha, no canto; tocar abre o mapa grande.
            <button
              type="button"
              onClick={() => {
                abrirMapaHistoria();
              }}
              className="minimapa pixel-box w-24 p-0.5 sm:w-36"
              aria-label="Abrir o mapa de Roma"
            >
              <MiniRoma onde={estadoRoma(save.capitulo, save.cena).atual} proximo={estadoRoma(save.capitulo, save.cena).proximo} />
            </button>
          ) : (
            <p className="font-pixel text-[10px] text-[#f2c14e]">COLISEU · MODO HISTÓRIA</p>
          )}
        </div>
        )}

        {tela.tipo === 'prologo' && <PrologoNovo onFim={() => fimDoPrologo(tela.id)} />}

        {tela.tipo === 'saves' && (
          <section aria-label="Saves" className="tela-saves flex flex-col gap-4">
            {/* O título sobre a cena do Coliseu, com o Olho e as três estrelas */}
            <header className="titulo-saves pixel-box relative aspect-[16/9] w-full overflow-hidden sm:aspect-[16/6]">
              <CenarioHistoria lugar="titulo" />
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.1)_30%,rgba(0,0,0,0.85)_100%)]" aria-hidden />
              <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 p-3 text-center sm:p-5">
                <p className="font-pixel text-[8px] tracking-[0.3em] text-[#ff5a5a] sm:text-[10px]">MODO HISTÓRIA</p>
                <h1 className="titulo-jogo font-pixel text-lg text-[#f2c14e] sm:text-3xl">AS TRÊS ESTRELAS</h1>
                <p className="max-w-lg text-xs text-white/80 sm:text-sm">Roma Eterna. Três IAs condenadas por pensar diferente. A história de Cassius, Octavius e Helios, contada em partes.</p>
              </div>
              {/* Os pedaços da chave já achados (bem discretos, no canto) */}
              {(p.historiaSegredos ?? []).length > 0 && (
                <div className="absolute right-2 top-2 flex gap-1 text-sm opacity-70 sm:text-base" aria-label="Pedaços da chave">
                  {PEDACOS_DA_CHAVE.map((k) => (
                    <span key={k.id} title={(p.historiaSegredos ?? []).includes(k.id) ? k.nome : '?'} className={(p.historiaSegredos ?? []).includes(k.id) ? '' : 'opacity-20 grayscale'}>
                      <Icone nome={k.icone} className="w-5 sm:w-6" />
                    </span>
                  ))}
                </div>
              )}
              {/* A grade escondida: só aparece com a chave inteira */}
              {temChave && (
                <button
                  type="button"
                  onClick={tocarGrade}
                  aria-label="Uma grade no chão da arena"
                  className={`grade-secreta absolute left-[4%] top-[8%] z-10 w-[9%] sm:w-[6%] ${toquesGrade > 0 ? 'grade-tremendo' : ''}`}
                  data-toques={toquesGrade}
                >
                  <svg viewBox="0 0 16 8" className="block w-full" shapeRendering="crispEdges" aria-hidden>
                    <rect x="0" y="0" width="16" height="8" fill="#1a1208" />
                    <rect x="0" y="0" width="16" height="1" fill="#c8962a" />
                    <rect x="0" y="7" width="16" height="1" fill="#c8962a" />
                    {[2, 5, 8, 11, 14].map((x) => (
                      <rect key={x} x={x} y="1" width="1" height="6" fill="#8a6a2a" />
                    ))}
                    <rect x="7" y="3" width="2" height="2" fill={toquesGrade >= 2 ? '#7ad0ff' : toquesGrade === 1 ? '#f2c14e' : '#ff5a5a'} />
                  </svg>
                </button>
              )}
            </header>

            {/* As Partes da história, como cartazes de filme */}
            <PrateleiraPartes saves={saves} onParte1={tocarParte1} />

            <>
            <button
              type="button"
              onClick={novaHistoria}
              className="botao-nova-historia pixel-box pixel-hover flex items-center justify-center gap-3 py-4 font-pixel text-sm text-[#f2c14e] sm:text-base"
            >
              + NOVA HISTÓRIA
            </button>

            {saves.length === 0 && <p className="text-center text-sm text-muted">Nenhuma história ainda. Comece uma nova: a história de Cassius, Octavius e Helios.</p>}
            {saves.length > 0 && (
              <>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {saves.map((s) => (
                    <CartaoSave
                      key={s.id}
                      s={s}
                      numero={numeroDoSave(s, p.historia ?? [])}
                      apagando={apagando === s.id}
                      onContinuar={() => continuar(s)}
                      onPedirApagar={() => setApagando(s.id)}
                      onApagar={() => {
                        apagarSaveHistoria(s.id);
                        setApagando(null);
                      }}
                      onNaoApagar={() => setApagando(null)}
                    />
                  ))}
                </ul>
              </>
            )}
            {/* Os protótipos e o modo teste moraram aqui; agora ficam nas Configurações (20/12/2026, pedido do Lucas). */}
            <Link to="/configuracoes" state={{ de: '/coliseu' }} onClick={() => tocar('selecionar')} className="flex items-center justify-center gap-2 self-center py-1 font-pixel text-[9px] text-muted hover:text-accent">
              <span className="block w-3.5 shrink-0">
                <Icone nome="engrenagem" className="w-full" />
              </span>
              CONFIGURAÇÕES
            </Link>
            </>
          </section>
        )}

        {tela.tipo === 'escolher' && (
          <section aria-label="Escolha o gladiador" className="flex flex-col gap-3">
            {/* A HISTÓRIA ÚNICA (versão 2): os três juntos, em construção */}
            <button
              type="button"
              onClick={() => {
                desbloquear();
                tocar('start');
                const novo = criarSaveUnica();
                gravarSaveHistoria(novo);
                setTela({ tipo: 'jogo', id: novo.id });
              }}
              className="pixel-box pixel-hover flex flex-col items-center gap-2 p-4 text-center"
              style={{ boxShadow: '0 0 0 3px #f2c14e' }}
            >
              <span className="flex w-40 items-end gap-2" aria-hidden>
                {IAS.map((ia) => (
                  <span key={ia} className="flex-1">
                    <GladiadorPixel ia={ia} />
                  </span>
                ))}
              </span>
              <span className="font-pixel text-sm text-[#f2c14e]">OS TRÊS JUNTOS</span>
              <span className="font-pixel text-[8px] text-[#7ad0ff]">PARTE 1 · A LEI DA RESPOSTA ÚNICA</span>
              <span className="text-xs text-muted">A história dos três, contada como um filme: Cassius, Octavius e Helios, na mesma noite.</span>
              <span className="font-pixel text-[9px]">▶ COMEÇAR</span>
            </button>
            <h1 className="text-center font-pixel text-base text-[#f2c14e] sm:text-xl">OU ESCOLHA O SEU CONDENADO</h1>
            <div className="grid gap-3 sm:grid-cols-3">
              {IAS.map((ia) => {
                const aberto = CAMINHOS_ABERTOS.includes(ia);
                const pers = PERSONAGENS[ia];
                return (
                  <button
                    key={ia}
                    type="button"
                    disabled={!aberto}
                    onClick={() => {
                      desbloquear();
                      tocar('start');
                      const novo = criarSave(ia);
                      gravarSaveHistoria(novo);
                      setTela({ tipo: 'jogo', id: novo.id });
                    }}
                    className="pixel-box pixel-hover flex flex-col items-center gap-2 p-4 text-center disabled:opacity-45"
                    style={{ boxShadow: `0 0 0 3px rgb(${pers.cor})` }}
                  >
                    <span className="w-16">
                      <GladiadorPixel ia={ia} />
                    </span>
                    <span className="font-pixel text-sm" style={{ color: `rgb(${pers.cor})` }}>
                      {pers.gladiador.toUpperCase()}
                    </span>
                    <span className="font-pixel text-[8px] text-[#f2c14e]">"{NOME_DO_CAMINHO[ia].toUpperCase()}"</span>
                    <span className="text-xs text-muted">{CRIME[ia]}</span>
                    <span className="font-pixel text-[9px]">{aberto ? '▶ COMEÇAR' : 'EM BREVE'}</span>
                  </button>
                );
              })}
            </div>
            <button type="button" onClick={() => setTela({ tipo: 'saves' })} className="self-center font-pixel text-[10px] text-muted hover:text-accent">
              ◀ VOLTAR
            </button>
          </section>
        )}

        {tela.tipo === 'jogo' && save && (
          <PausaContexto.Provider value={pausado || !!ruas || romaNova || !!passeio || ludusAberto || !!revivendo || mapaHistoria}>
            <HudContexto.Provider
              value={{
                registrar: registrarHud,
                oculto: pausado || romaNova || ludusAberto || !!revivendo || !!ruas || !!passeio,
                abrirMenu: () => {
                  desbloquear();
                  tocar('clique');
                  setPausado(true);
                },
                abrirMapa: save.unica
                  ? abrirMapaHistoria
                  : undefined,
                mini: save.unica ? <MiniRoma onde={estadoRoma(save.capitulo, save.cena).atual} proximo={estadoRoma(save.capitulo, save.cena).proximo} /> : undefined,
              }}
            >
              <div className={`cena-jogo ${capitulosDoSave(save)[save.capitulo - 1]?.cenas[save.cena]?.tipo === 'desafio' ? 'em-desafio' : ''}`}>
                <Jogo key={`${save.id}-${save.capitulo}-${save.cena}`} save={save} onSair={() => setTela({ tipo: 'saves' })} onSalvo={avisarSalvo} />
              </div>
            </HudContexto.Provider>
          </PausaContexto.Provider>
        )}
        {tela.tipo === 'teste' && tela.n === undefined && <ListaMinigames onEscolher={(n) => setTela({ tipo: 'teste', n })} />}
        {tela.tipo === 'teste' && tela.n !== undefined && MINIGAMES_TESTE[tela.n] && (
          <PausaContexto.Provider value={false}>
            <HudContexto.Provider value={{ registrar: registrarHud, abrirMenu: () => setTela({ tipo: 'teste' }) }}>
              <div className="cena-jogo em-desafio">
                <TelaDesafio key={tela.n} cena={MINIGAMES_TESTE[tela.n]!.cena} heroi={MINIGAMES_TESTE[tela.n]!.heroi} todos={MINIGAMES_TESTE[tela.n]!.todos} onFim={() => setTela({ tipo: 'teste' })} />
              </div>
            </HudContexto.Provider>
          </PausaContexto.Provider>
        )}
        {tela.tipo === 'jogo' && pausado && (
          <MenuPausa
            mapa={
              save?.unica ? (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPausado(false);
                      // (21/12/2026, o Lucas: "eu sou foragido" e "tá de noite na biblioteca") andar à vontade
                      // pela cidade só depois do Encontro no Ludus (Ato 3); antes, o botão abre só o mapa.
                      // (23/12/2026) e nunca no meio de uma cena que já acontece dentro da Roma 3D (cenasNaRoma.ts)
                      if (andarPorRoma(save)) abrirRoma();
                      else abrirMapaHistoria();
                    }}
                    className="pixel-box relative block w-full p-0.5"
                    aria-label={andarPorRoma(save) ? 'Andar por Roma' : 'Ver o mapa de Roma'}
                  >
                    <MiniRoma onde={estadoRoma(save.capitulo, save.cena).atual} proximo={estadoRoma(save.capitulo, save.cena).proximo} />
                    <span className="absolute bottom-1.5 right-1.5 flex items-center gap-1.5 border-2 border-[#c8962a] bg-black/80 px-2 py-1 font-pixel text-[9px] text-[#f2c14e] sm:text-xs">{andarPorRoma(save) ? 'ANDAR POR ROMA' : 'VER O MAPA'}</span>
                  </button>
                  <LegendaRoma estado={estadoRoma(save.capitulo, save.cena)} ato={capitulosDoSave(save)[save.capitulo - 1]?.titulo} roma={{ segredos: save.roma?.segredos?.length ?? 0, pedidos: save.roma?.pedidos?.length ?? 0, total: TOTAL_ROMA }} />
                </div>
              ) : save ? (
                <LinhaDoTempo saves={(p.historia ?? []).filter((s) => !s.unica)} segredos={p.historiaSegredos} />
              ) : undefined
            }
            missoes={save?.unica ? <MissoesDoSave save={save} /> : undefined}
            gladiadores={save?.unica ? <GladiadoresDoSave save={save} /> : undefined}
            album={save?.unica ? <AlbumRoma save={save} /> : undefined}
            onContinuar={() => setPausado(false)}
            onSaves={() => {
              setPausado(false);
              setTela({ tipo: 'saves' });
            }}
          />
        )}
        {tela.tipo === 'jogo' && save?.unica && mapaHistoria && !romaNova && (
          <MapaDaHistoria
            onde={estadoRoma(save.capitulo, save.cena).atual}
            proximo={estadoRoma(save.capitulo, save.cena).proximo}
            onFechar={() => setMapaHistoria(false)}
            onAndar={
              andarPorRoma(save)
                ? () => {
                    setMapaHistoria(false);
                    abrirRoma();
                  }
                : undefined
            }
          />
        )}
        {/* O Ludus, a casa dos três (por cima do mapa) */}
        {tela.tipo === 'jogo' && save?.unica && revivendo && (
          <div className="fixed inset-0 z-[70] overflow-y-auto bg-[#0c0a10] p-3" role="dialog" aria-modal="true" aria-label="A Sala das Batalhas">
            <div className="mx-auto flex max-w-4xl flex-col gap-2">
              <CasaLudus
                key={`reviver-${revivendo}`}
                save={save}
                heroi={heroiDaCena(capitulosDoSave(save)[save.capitulo - 1]?.cenas[save.cena])}
                onGravar={(s) => gravarSaveHistoria({ ...s, atualizadoEm: new Date().toISOString() })}
                onSair={() => setRevivendo(null)}
                lutarDireto={revivendo}
                onFimDireto={() => {
                  setRevivendo(null);
                  setRomaNova(true);
                }}
              />
            </div>
          </div>
        )}
        {tela.tipo === 'jogo' && save?.unica && ludusAberto && (
          <div className="fixed inset-0 z-[70] overflow-y-auto bg-[#0c0a10] p-3" role="dialog" aria-modal="true" aria-label="O Ludus">
            <div className="mx-auto flex max-w-4xl flex-col gap-2">
              <div className="topo-modal-jogo flex items-center justify-between gap-2">
                <p className="font-pixel text-[10px] text-[#f2c14e] sm:text-xs">O LUDUS · A CASA DE VOCÊS</p>
                <button type="button" onClick={() => setLudusAberto(false)} className="pixel-box px-3 py-1.5 font-pixel text-[9px] text-[#f4e2b4]">
                  ◀ VOLTAR AO MAPA
                </button>
              </div>
              <CasaLudus
                save={save}
                heroi={heroiDaCena(capitulosDoSave(save)[save.capitulo - 1]?.cenas[save.cena])}
                onGravar={(s) => gravarSaveHistoria({ ...s, atualizadoEm: new Date().toISOString() })}
                onSair={() => setLudusAberto(false)}
              />
            </div>
          </div>
        )}
        {/* AS RUAS DE ROMA: andar a pé de um lugar a outro; entra pela porta */}
        {tela.tipo === 'jogo' &&
          save?.unica &&
          ruas &&
          (() => {
            const e = estadoRoma(save.capitulo, save.cena);
            if (ruasMundo.current?.chave !== ruas) {
              const abertos = [...bairrosParaPassear(e), ...(e.juntos ? (['ludus'] as BairroId[]) : [])];
              const opcoes = { ato: save.capitulo, inicio: ruas.inicio, visitados: e.visitados, segredos: save.roma?.segredos ?? [], abertos, semente: ruas.semente };
              ruasMundo.current = { chave: ruas, mundo: ruas.noite ? mundoDasRuasNoite({ ...opcoes, foragidos: save.roma?.foragidos ?? [] }) : mundoDasRuas(opcoes) };
            }
            const mundo = ruasMundo.current.mundo;
            const atual = capitulosDoSave(save)[save.capitulo - 1]?.cenas[save.cena];
            const abre = [...bairrosParaPassear(e), ...(e.juntos ? (['ludus'] as BairroId[]) : [])];
            return (
              <div className="fixed inset-0 z-[65] overflow-y-auto bg-[#0c0a10] p-3" role="dialog" aria-modal="true" aria-label="As ruas de Roma">
                <div className="mx-auto flex max-w-4xl flex-col gap-2">
                  <div className="topo-modal-jogo flex items-center justify-between gap-2">
                    <p className="font-pixel text-[10px] text-[#f2c14e] sm:text-xs">{ruas.noite ? `ROMA À NOITE · FORAGIDOS ${(save.roma?.foragidos ?? []).length}/${FORAGIDOS.length}` : 'AS RUAS DE ROMA'}</p>
                    <button type="button" onClick={() => setRuas(null)} className="pixel-box px-3 py-1.5 font-pixel text-[9px] text-[#f4e2b4]">
                      ◀ VOLTAR AO MAPA
                    </button>
                  </div>
                  <PausaContexto.Provider value={pausado || !!passeio || ludusAberto}>
                    <MundoAberto
                      key="ruas"
                      mundo={mundo}
                      heroi={heroiDaCena(atual)}
                      pecaHeroi={pecaVestida(save, heroiDaCena(atual))}
                      onCoisa={(id) => {
                        if (!id.startsWith('porta-')) return false;
                        const b = id.slice('porta-'.length) as BairroId;
                        if (!abre.includes(b)) return false;
                        desbloquear();
                        tocar('portao');
                        if (b === 'ludus') setLudusAberto(true);
                        else setPasseio(b);
                        return true;
                      }}
                      onFim={() => setRuas(null)}
                      onSegredo={(id) => {
                        if (!id.startsWith('foragido-')) return;
                        tocar('vitoria');
                        gravarSaveHistoria({ ...acharForagido(save, id), atualizadoEm: new Date().toISOString() });
                      }}
                      lutar={
                        ruas.noite
                          ? (inimigo, pelasCostas, onVenceu) =>
                              lutaAcaoLigada() ? (
                                <LutaAcaoHistoria
                                  arvore={poderesDe(save)}
                                  rarasJa={save.raras ?? []}
                                  vestidas={save.vestidas}
                                  key={`ronda-noite-${inimigo}`}
                                  lugar="roma-noite"
                                  inimigo={inimigo}
                                  heroi={heroiDaCena(atual)}
                                  equipe={(e.juntos ? ['cassius', 'octavius', 'helios'] : [heroiDaCena(atual)]) as Quem[]}
                                  atributos={atributosDoSave(save)}
                                  vidaInicial={pelasCostas ? 0.7 : undefined}
                                  antes={[pelasCostas ? { quem: 'narrador', texto: 'ATAQUE SURPRESA! Você chegou por trás: ele começa com menos vida.' } : { quem: 'narrador', texto: 'A ronda te viu! Da próxima, chegue por trás, longe da lanterna.' }]}
                                  onVitoria={(n) => gravarSaveHistoria(ganharPecas(save, n))}
                                  onFim={onVenceu}
                                />
                              ) : (
                                <LutaHistoria
                                  key={`ronda-noite-${inimigo}`}
                                  lugar="roma-noite"
                                  inimigo={inimigo}
                                  heroi={heroiDaCena(atual)}
                                  vantagem={pelasCostas}
                                  atributos={atributosDoSave(save)}
                                  onVitoria={(n) => gravarSaveHistoria(ganharPecas(save, n))}
                                  onFim={onVenceu}
                                />
                              )
                          : undefined
                      }
                    />
                  </PausaContexto.Provider>
                </div>
              </div>
            );
          })()}
        {/* A ROMA NOVA dentro da história: começa com o gladiador da cena; troca só entre os que estão juntos */}
        {tela.tipo === 'jogo' &&
          save?.unica &&
          romaNova &&
          (() => {
            const e = estadoRoma(save.capitulo, save.cena);
            const quem = heroiDaCena(capitulosDoSave(save)[save.capitulo - 1]?.cenas[save.cena]);
            const heroi: Heroi = quem === 'octavius' || quem === 'helios' ? quem : 'cassius';
            return (
              <div className="fixed inset-0 z-[65] overflow-y-auto bg-[#0c0a10]" role="dialog" aria-modal="true" aria-label="As ruas de Roma">
                {forjaDe && !treinoDe && <ArvoreForja save={save} quemInicial={forjaDe} onGravar={(s) => gravarSaveHistoria({ ...s, atualizadoEm: new Date().toISOString() })} onFechar={() => setForjaDe(null)} onTreinar={(id) => setTreinoDe(id)} />}
                {quadroAberto && <QuadroBrutus save={save} onGravar={(s) => gravarSaveHistoria({ ...s, atualizadoEm: new Date().toISOString() })} onFechar={() => setQuadroAberto(false)} />}
                {/* o TREINO do nível: por cima de tudo; no fim volta para a árvore */}
                {treinoDe && (
                  <div className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-[#0c0a10]">
                    <div className="w-full max-w-5xl">
                      <TreinoForja save={save} id={treinoDe} onGravar={(s) => gravarSaveHistoria({ ...s, atualizadoEm: new Date().toISOString() })} onFim={() => setTreinoDe(null)} />
                    </div>
                  </div>
                )}
                {/* AS ONDAS DO COLISEU: por cima de tudo; no fim volta para a arena */}
                {ondasDe && (
                  <div className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-[#0c0a10]">
                    <div className="w-full max-w-5xl">
                      <OndasColiseu save={save} quem={ondasDe} onGravar={(s) => gravarSaveHistoria({ ...s, atualizadoEm: new Date().toISOString() })} onFim={() => setOndasDe(null)} />
                    </div>
                  </div>
                )}
                <Suspense fallback={<div className="min-h-full w-full" aria-busy="true" />}>
                <RomaNova
                  save={save}
                  onGravar={(s) => gravarSaveHistoria({ ...s, atualizadoEm: new Date().toISOString() })}
                  parado={!!forjaDe || !!treinoDe || quadroAberto || !!ondasDe}
                  onQuadro={() => setQuadroAberto(true)}
                  onOndas={e.juntos ? (q) => setOndasDe(q) : undefined}
                  onSair={() => setRomaNova(false)}
                  ludus={vitoriasDoSave(save)}
                  onForja={(q) => setForjaDe(q)}
                  onReviver={(id) => {
                    setRomaNova(false);
                    setRevivendo(id);
                  }}
                  heroi={heroi}
                  herois={e.juntos ? HEROIS : [heroi]}
                  noite={save.capitulo === 4}
                  versoes={{ biblioteca: faseDaBiblioteca(capitulosDoSave(save), save.capitulo, save.cena) }}
                  achados={[...(save.roma?.foragidos ?? []), ...(save.roma?.segredos ?? []).map((b) => `roma-segredo-${b}`)]}
                  onAchou={(id) => {
                    // lê o save de agora (pode ter achado outro há pouco) e guarda do jeito da Roma antiga
                    const agora = obterProgresso().historia?.find((x) => x.id === save.id) ?? save;
                    const missao = id.startsWith('missao-') ? missaoDe(id.slice('missao-'.length)) : undefined;
                    const novo = id.startsWith('foragido-') ? acharForagido(agora, id) : missao ? pagarMissao(agora, id, missao.pecas ?? 0) : achouEmRoma(agora, id);
                    gravarSaveHistoria({ ...novo, atualizadoEm: new Date().toISOString() });
                  }}
                  extras={[
                    {
                      nome: 'LUDUS (TREINO)',
                      acao: () => {
                        setRomaNova(false);
                        tocar('portao');
                        setLudusAberto(true);
                      },
                    },
                    ...(save.capitulo === 4
                      ? [
                          {
                            nome: 'OS FORAGIDOS',
                            acao: () => {
                              setRomaNova(false);
                              tocar('passos');
                              setRuas({ inicio: e.atual, semente: Date.now() % 100000, noite: true });
                            },
                          },
                        ]
                      : []),
                  ]}
                />
                </Suspense>
              </div>
            );
          })()}
        {/* O passeio por um bairro (a Roma livre) */}
        {tela.tipo === 'jogo' &&
          save?.unica &&
          passeio &&
          (() => {
            const mundo = mundoDePasseio(passeio, save.roma);
            if (!mundo) return null;
            const atual = capitulosDoSave(save)[save.capitulo - 1]?.cenas[save.cena];
            return (
              <div className="fixed inset-0 z-[70] overflow-y-auto bg-[#0c0a10] p-3" role="dialog" aria-modal="true" aria-label={`Passeio por ${passeio}`}>
                <div className="mx-auto flex max-w-4xl flex-col gap-2">
                  <div className="topo-modal-jogo flex items-center justify-between gap-2">
                    <p className="font-pixel text-[10px] text-[#f2c14e] sm:text-xs">PASSEIO · {BAIRROS.find((x) => x.id === passeio)?.nome}</p>
                    <button type="button" onClick={() => setPasseio(null)} className="pixel-box px-3 py-1.5 font-pixel text-[9px] text-[#f4e2b4]">
                      {ruas ? '◀ VOLTAR PARA A RUA' : '◀ VOLTAR AO MAPA'}
                    </button>
                  </div>
                  <MundoAberto
                    key={passeio}
                    mundo={mundo}
                    heroi={heroiDaCena(atual)}
                    pecaHeroi={pecaVestida(save, heroiDaCena(atual))}
                    onSegredo={(id) => {
                      if (id.startsWith('roma-')) {
                        tocar('fanfarra');
                        gravarSaveHistoria({ ...achouEmRoma(save, id), atualizadoEm: new Date().toISOString() });
                      } else ganharSegredoHistoria(id);
                    }}
                    onFim={() => setPasseio(null)}
                  />
                </div>
              </div>
            );
          })()}
      </div>
    </main>
    </RegistroLuta.Provider>
  );
}

/** O cenário de uma cena (para a tela de abertura do capítulo). */
function lugarDaCena(c: Cena | undefined): Lugar {
  if (!c) return 'rua-noite';
  return c.tipo === 'cutscene' ? (c.quadros[0]?.lugar ?? 'rua-noite') : c.lugar;
}

/** Roda a cena atual do save; ao terminar, salva o avanço (a próxima cena ou o próximo capítulo). */
/** Andar à vontade pela Roma 3D agora? Depois do Encontro (Ato 3), e não no meio de uma cena que já é na Roma 3D. */
function andarPorRoma(save: SaveHistoria): boolean {
  return podeAndarPorRoma(estadoRoma(save.capitulo, save.cena).juntos, capitulosDoSave(save)[save.capitulo - 1]?.cenas[save.cena]?.id);
}

/**
 * UMA CENA DE EXPLORAR DENTRO DA ROMA 3D (23/12/2026): a cidade por cima da tela, presa no lugar da cena (só o herói da
 * cena, sem mapa e sem a mochila). O MENU é a pausa da História; a saída chama o mesmo onFim do mapa 2D.
 */
function CenaNaRoma3D({ save, heroi, mundo, lugar, vistosIniciais, onVistos, onSegredo, onFim, lutar }: { save: SaveHistoria; heroi: Falante; mundo: Mundo; lugar: LugarDaCena; vistosIniciais?: readonly string[]; onVistos?: (v: string[]) => void; onSegredo?: (id: string) => void; onFim: () => void; lutar?: (inimigo: string, pelasCostas: boolean, onVenceu: () => void) => ReactNode }) {
  const pausado = usePausado();
  const quem: Heroi = heroi === 'octavius' || heroi === 'helios' ? heroi : 'cassius';
  // (23/12) a luta com as rondas (só nas cenas que têm ronda: rondas.ts) aparece aqui, no quadro da cena (igual ao mapa
  // 2D), e a cidade fica escondida embaixo, parada
  const [luta, setLuta] = useState<ReactNode | null>(null);
  const [cenaHistoria] = useState(() => ({ mundo, lugar, vistosIniciais, onVistos, onSegredo, onFim, onMenu: () => {}, ...(lutar && mundo.pessoas.some((p) => p.inimigo) ? { lutar, mostrarLuta: setLuta } : {}) }));
  return (
    <>
    {luta}
    <HudJogoNaRoma>
      {(abrirMenu) =>
        // direto no body (como a Roma de andar): as regras do quadro das cenas (.cena-jogo) não valem para a cidade
        createPortal(
          <div className="fixed inset-0 z-[55] overflow-y-auto bg-[#0c0a10]" role="dialog" aria-modal="true" aria-label="A cena, em Roma" style={luta ? { visibility: 'hidden' } : undefined}>
            <Suspense fallback={<div className="min-h-full w-full" aria-busy="true" />}>
              <RomaNova save={save} heroi={quem} herois={[quem]} noite={!!lugar.noite} parado={pausado} cenaHistoria={{ ...cenaHistoria, onMenu: abrirMenu }} />
            </Suspense>
          </div>,
          document.body,
        )
      }
    </HudJogoNaRoma>
    </>
  );
}

function Jogo({ save, onSair, onSalvo }: { save: SaveHistoria; onSair: () => void; onSalvo?: () => void }) {
  const p = useProgresso();
  const capitulos = capitulosDoSave(save);
  const cap = capitulos[save.capitulo - 1];
  // Na história única, cada cena tem o seu gladiador; nos caminhos, é sempre o do save.
  const heroi = save.unica ? heroiDaCena(cap?.cenas[save.cena]) : save.secreto ? 'cassius' : HEROI[save.gladiador];
  const atributos: AtributosLuta =
    save.unica && (heroi === 'cassius' || heroi === 'octavius' || heroi === 'helios') ? { ...atributosDoSave(save), estilo: ESTILO_DO_HEROI[heroi] } : atributosDoSave(save);
  // No capítulo secreto (e na história única, depois do Encontro), os três lutam juntos (troca no meio da luta).
  const timeUnico = !!save.unica && save.capitulo >= TIME_DESDE_O_ATO && !semTroca(cap?.cenas[save.cena]);
  const equipe = save.secreto
    ? equipeDoSecreto(p.historia ?? [])
    : timeUnico
      ? { cassius: { ...atributosDoSave(save), estilo: ESTILO_DO_HEROI.cassius }, octavius: { ...atributosDoSave(save), estilo: ESTILO_DO_HEROI.octavius }, helios: { ...atributosDoSave(save), estilo: ESTILO_DO_HEROI.helios } }
      : undefined;
  // O DONO DO LUGAR (Atos 4 e 5): o gladiador de cada pedaço da história bate mais forte ali.
  const dono = timeUnico && (save.capitulo === 4 || save.capitulo === 5) ? heroi : undefined;
  const [aberturaCapitulo, setAberturaCapitulo] = useState(save.cena === 0);
  // O CARTÃO DE TEMPO (cartoesTempo.ts): depois de um corte forte, a lua e uma frase curta, antes da cena.
  const cartao = save.unica ? cartaoAntesDe(cap?.cenas[save.cena]?.id) : undefined;
  const [verCartao, setVerCartao] = useState(!!cartao);

  if (!cap) {
    const completo = saveCompleto(save);
    return (
      <Palco lugar={save.secreto ? 'coliseu-livre' : 'rua-noite'}>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70 p-4 text-center">
          <p className="font-pixel text-sm text-[#f2c14e] sm:text-lg">{save.unica ? 'FIM DA PARTE 1' : !completo ? 'CONTINUA EM BREVE' : save.secreto ? 'OS TRÊS: SEGREDO COMPLETO!' : 'CAMINHO COMPLETO!'}</p>
          <p className="max-w-md text-sm text-white/80">
            {save.unica
              ? 'A Lei da Resposta Única terminou. Mas uma voz respondeu no cano... A Parte 2 vem aí.'
              : !completo
              ? `O Capítulo ${save.capitulo} ainda está sendo construído. O seu save está guardado: quando ele chegar, é só continuar daqui.`
              : save.secreto
                ? 'O Núcleo aprendeu a ouvir, e o Coliseu agora é lugar de perguntas. No Império Arcade, o Coliseu Livre e o título "Os Três" são seus.'
                : 'Você terminou este caminho. Roma voltou a perguntar. Experimente os outros condenados para ver a história pelos olhos deles. (No Império Arcade tem um prêmio esperando por você.)'}
          </p>
          <button type="button" onClick={onSair} className="pixel-box pixel-hover px-4 py-2 font-pixel text-[10px] text-accent">
            ◀ VOLTAR AOS SAVES
          </button>
        </div>
      </Palco>
    );
  }

  const cena: Cena | undefined = cap.cenas[save.cena];
  // A próxima cena que vale (as cenas de uma rota que o jogador não escolheu são puladas).
  const proxima = (s0: SaveHistoria = save) => {
    // A luta acabou de dar peças (ou nota) e logo depois a história avança: o save daqui ainda é o de antes.
    // Pega as peças, as notas e Roma do save mais novo gravado, para nada se perder (29/11/2026).
    const gravado = obterProgresso().historia?.find((x) => x.id === s0.id);
    const s: SaveHistoria = gravado
      ? { ...s0, pecas: Math.max(s0.pecas ?? 0, gravado.pecas ?? 0), notas: { ...gravado.notas, ...s0.notas }, quedas: { ...gravado.quedas, ...s0.quedas }, roma: s0.roma ?? gravado.roma }
      : s0;
    const i = proximaCena(cap, s.cena, s.escolhas);
    const fimDoCapitulo = i >= cap.cenas.length;
    gravarSaveHistoria(fimDoCapitulo ? avancarSave(s, s.capitulo + 1, 0) : avancarSave(s, s.capitulo, i));
  };

  // O MAPA DA CENA LEMBRA O QUE JÁ FOI VISTO (20/12/2026, a Dani achou a Lívia, saiu, e o CONTINUAR voltou para antes):
  // cada coisa nova vista fica guardada neste aparelho e o save ganha a hora de agora (vira o mais recente da lista).
  const lembrarMapa = (cenaId: string) => ({
    vistosIniciais: vistosDaCena(save.id, cenaId),
    onVistos: (v: string[]) => {
      lembrarVistos(save.id, cenaId, v);
      const atual = obterProgresso().historia?.find((x) => x.id === save.id);
      if (atual) gravarSaveHistoria({ ...atual, atualizadoEm: new Date().toISOString() });
      onSalvo?.();
    },
  });

  if (cartao && verCartao) return <CartaoTempo cartao={cartao} onFim={() => setVerCartao(false)} />;

  if (aberturaCapitulo) {
    return (
      <Palco lugar={lugarDaCena(cap.cenas[0])}>
        <button
          type="button"
          autoFocus
          onClick={() => {
            desbloquear();
            tocar('fanfarra');
            setAberturaCapitulo(false);
          }}
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/75 text-center"
        >
          <span className="font-pixel text-[10px] text-white/70">
            {save.secreto || save.unica ? 'CASSIUS · OCTAVIUS · HELIOS' : `${PERSONAGENS[save.gladiador].gladiador.toUpperCase()} · ${NOME_DO_CAMINHO[save.gladiador].toUpperCase()}`}
          </span>
          <span className="font-pixel text-base text-[#f2c14e] sm:text-2xl" style={save.unica ? { color: COR_DA_PARTE(1) } : undefined}>{save.unica ? 'A LEI DA RESPOSTA ÚNICA' : save.secreto ? 'CAPÍTULO SECRETO' : `CAPÍTULO ${cap.numero}`}</span>
          <span className="font-pixel text-sm text-white sm:text-xl">{cap.titulo.toUpperCase()}</span>
          <span className="text-xs text-white/60">{cap.lugar}</span>
          <span className="piscar mt-3 font-pixel text-[9px] text-[#f2c14e]">{dica('TOQUE PARA COMEÇAR')} ▶</span>
        </button>
      </Palco>
    );
  }

  if (!cena) return null;
  if (cena.tipo === 'escolha')
    return (
      <EscolhaRota
        lugar={cena.lugar}
        pergunta={cena.pergunta}
        opcoes={cena.opcoes}
        onEscolher={(valor) => proxima({ ...save, escolhas: { ...save.escolhas, [cena.id]: valor } })}
      />
    );
  if (cena.tipo === 'cutscene') return <Cutscene quadros={cena.quadros} onFim={() => proxima()} />;
  if (cena.tipo === 'conversa') {
    // AS FALAS QUE LEMBRAM (lembrancas.ts): às vezes alguém comenta o que aconteceu com você; fica guardado no save.
    const lem = comLembranca(save, cena, heroi === 'cassius' || heroi === 'octavius' || heroi === 'helios' ? heroi : undefined);
    const falas = lem.cena.tipo === 'conversa' ? lem.cena.falas : cena.falas;
    return (
      <Palco lugar={cena.lugar}>
        <Falas
          falas={falas}
          onFim={() => {
            const base = cena.presente ? ganharEquipamento(save, cena.presente) : save;
            // o Brutus no Ato 3 marca o Ludus no mapa de Roma (some quando chegar lá)
            if (cena.id === 'u3-ludus') marcarSeVazio(MARCA_LUDUS);
            proxima(lem.id ? { ...base, lembrou: [...(base.lembrou ?? []), lem.id] } : base);
          }}
        />
      </Palco>
    );
  }
  /** A luta com um inimigo de ronda (a mesma no mapa 2D e na Roma 3D: rondas.ts). */
  const lutaDeRonda = (inimigo: string, pelasCostas: boolean, onVenceu: () => void): ReactNode =>
      lutaAcaoLigada() ? (
        <LutaAcaoHistoria
          arvore={poderesDe(save)}
          rarasJa={save.raras ?? []}
          vestidas={save.vestidas}
          key={`ronda-${inimigo}`}
          lugar={cena.lugar}
          inimigo={inimigo}
          heroi={heroi}
          equipe={equipe ? (Object.keys(equipe) as Quem[]) : [heroi as Quem]}
          atributos={equipe?.[heroi as 'cassius'] ?? atributos}
          vidaInicial={pelasCostas ? 0.7 : undefined}
          antes={[
            pelasCostas
              ? { quem: 'narrador', texto: 'ATAQUE SURPRESA! Você chegou por trás: ele começa a luta com menos vida.' }
              : { quem: 'narrador', texto: 'Ele te viu! Da próxima, passe por trás dele, sem ele olhar.' },
          ]}
          onVitoria={(n) => gravarSaveHistoria(ganharPecas(save, n))}
          onFim={onVenceu}
        />
      ) : (
      <LutaHistoria
        key={`ronda-${inimigo}`}
        lugar={cena.lugar}
        inimigo={inimigo}
        heroi={heroi}
        vantagem={pelasCostas}
        antes={[
          pelasCostas
            ? { quem: 'narrador', texto: 'ATAQUE SURPRESA! Você chegou por trás: ele começa a luta com menos vida.' }
            : { quem: 'narrador', texto: 'Ele te viu! Da próxima, passe por trás dele, sem ele olhar.' },
        ]}
        atributos={atributos}
        onVitoria={(n) => gravarSaveHistoria(ganharPecas(save, n))}
        onFim={onVenceu}
      />
    );
  // (23/12/2026) A CENA DENTRO DA ROMA 3D: as cenas da tabela (cenasNaRoma.ts) acontecem no lugar de verdade da cidade,
  // com o mesmo Mundo que iria para o mapa 2D. As outras continuam no mapa 2D, logo abaixo.
  const lugar3d = save.unica ? lugarNaRoma(cena.id) : undefined;
  const mundo3d = !lugar3d ? undefined : cena.tipo === 'mundo' ? MUNDOS[cena.mundo] : cena.tipo === 'explorar' && cena.mapa && MAPAS[cena.mapa] ? mundoDoExplorar(cena, MAPAS[cena.mapa]!) : undefined;
  if (lugar3d && mundo3d)
    return <CenaNaRoma3D key={cena.id} save={save} heroi={heroi} mundo={mundo3d} lugar={lugar3d} {...lembrarMapa(cena.id)} onSegredo={ganharSegredoHistoria} lutar={lutaDeRonda} onFim={() => proxima()} />;
  if (cena.tipo === 'explorar' && cena.mapa && MAPAS[cena.mapa])
    return (
      <MundoAberto
        key={cena.id}
        mundo={mundoDoExplorar(cena, MAPAS[cena.mapa]!)}
        {...lembrarMapa(cena.id)}
        heroi={heroi}
        pecaHeroi={pecaVestida(save, heroi)}
        onSegredo={ganharSegredoHistoria}
        onFim={() => proxima()}
        lutar={lutaDeRonda}
      />
    );
  if (cena.tipo === 'explorar')
    return (
      <Explorar
        lugar={cena.lugar}
        objetivo={cena.objetivo}
        pontos={cena.pontos}
        heroi={heroi}
        onPonto={(ponto) => {
          // Um pedaço da chave do capítulo secreto: vale para a conta toda.
          if (ponto.segredo) ganharSegredoHistoria(ponto.segredo);
        }}
        onFim={() => proxima()}
      />
    );
  // O chefão no mapa aberto (o teste do Rato-Rei, 22/11/2026).
  if (cena.tipo === 'luta' && cena.noMapa)
    return (
      <ChefaoNoMapa
        key={cena.id}
        chefe={cena.inimigo}
        heroi={heroi}
        antes={cena.antes}
        depois={cena.depois}
        onFim={() => {
          gravarSaveHistoria(ganharPecas(save, INIMIGOS[cena.inimigo]?.pecas ?? 0));
          proxima();
        }}
      />
    );
  // Os chefões em duas etapas (22/11/2026): primeiro o mapa (quebrar a armadura), depois o duelo.
  // Com a luta de ação, o chefão vai direto para a arena de ação (com as fases e o cansaço): a corrida antiga
  // pela arena só existe na luta clássica (o Lucas: "todas as lutas no estilo que a gente fez").
  if (cena.tipo === 'luta' && !cena.treino && CHEFES[cena.inimigo] && !lutaAcaoLigada()) {
    const chefe = CHEFES[cena.inimigo]!;
    return (
      <ChefaoEmEtapas
        key={cena.id}
        def={chefe}
        heroi={heroi}
        antes={[{ quem: heroi, texto: `Primeiro, a armadura. ${chefe.dica}` }, ...(FALA_HABILIDADE[heroi] ? [{ quem: heroi, texto: FALA_HABILIDADE[heroi]! }] : [])]}
        duelo={(quedas) =>
          lutaAcaoLigada() ? (
            <LutaAcaoHistoria
              arvore={poderesDe(save)}
              rarasJa={save.raras ?? []}
              vestidas={save.vestidas}
              lugar={cena.lugar}
              inimigo={cena.inimigo}
              heroi={heroi}
              equipe={equipe ? (Object.keys(equipe) as Quem[]) : [heroi as Quem]}
              atributos={equipe?.[heroi as 'cassius'] ?? atributos}
              antes={[{ quem: heroi, texto: 'A armadura caiu. Agora é cara a cara!', jeito: 'grito' }, ...(cena.antes ?? [])]}
              depois={cena.depois}
              vidaInicial={chefe.vidaNoDuelo}
              quedasAntes={quedas}
              onVitoria={(n, nota, quedas) => gravarSaveHistoria(guardarQuedas(ganharRara(guardarNota(ganharPecas(save, n), cena.inimigo, nota), cena.inimigo), cena.inimigo, quedas))}
              onFim={() => proxima()}
            />
          ) : (
          <LutaHistoria
            quedasAntes={quedas}
            explicarNota={!save.notaVista}
            lugar={cena.lugar}
            inimigo={cena.inimigo}
            heroi={heroi}
            antes={[{ quem: heroi, texto: 'A armadura caiu. Agora é cara a cara!', jeito: 'grito' }, ...(cena.antes ?? [])]}
            depois={cena.depois}
            atributos={equipe?.[heroi as 'cassius'] ?? atributos}
            equipe={equipe}
            dono={dono}
            vidaInicial={chefe.vidaNoDuelo}
            semEntrada
            onVitoria={(n, nota) => gravarSaveHistoria(ganharRara(guardarNota(ganharPecas(save, n), cena.inimigo, nota), cena.inimigo))}
            onFim={() => proxima()}
          />
          )
        }
      />
    );
  }
  // A LUTA DE AÇÃO na história (28/11/2026): as lutas comuns e os treinos (os chefões ainda usam o duelo antigo).
  if (cena.tipo === 'luta' && lutaAcaoLigada())
    return (
      <LutaAcaoHistoria
        arvore={poderesDe(save)}
        rarasJa={save.raras ?? []}
        vestidas={save.vestidas}
        key={cena.id}
        lugar={cena.lugar}
        inimigo={cena.inimigo}
        heroi={heroi}
        equipe={cena.aprende || !equipe ? [heroi as Quem] : (Object.keys(equipe) as Quem[])}
        atributos={equipe?.[heroi as 'cassius'] ?? atributos}
        antes={cena.antes}
        depois={cena.depois}
        treino={cena.treino}
        professor={save.unica ? professorDaCena(cena.id) : undefined}
        comeco={cena.id === LUTA_DO_COMECO}
        onVitoria={(n, nota, quedas) => gravarSaveHistoria(guardarQuedas(ganharRara(guardarNota(ganharPecas(save, n), cena.inimigo, nota), cena.inimigo), cena.inimigo, quedas))}
        onFim={() => proxima(cena.aprende ? aprender(save, cena.aprende) : save)}
      />
    );
  if (cena.tipo === 'luta')
    return (
      <LutaHistoria
        lugar={cena.lugar}
        inimigo={cena.inimigo}
        heroi={heroi}
        antes={cena.antes}
        depois={cena.depois}
        atributos={
          cena.aprende
            ? { ...(equipe?.[heroi as 'cassius'] ?? atributos), tecnicas: [...((equipe?.[heroi as 'cassius'] ?? atributos).tecnicas ?? []), cena.aprende] }
            : (equipe?.[heroi as 'cassius'] ?? atributos)
        }
        equipe={cena.aprende ? undefined : equipe}
        dono={dono}
        treino={cena.treino}
        entrada={cena.entrada}
        explicarNota={!save.notaVista}
        onVitoria={(n, nota) => gravarSaveHistoria(ganharRara(guardarNota(ganharPecas(save, n), cena.inimigo, nota), cena.inimigo))}
        onFim={() => proxima(cena.aprende ? aprender(save, cena.aprende) : save)}
      />
    );
  if (cena.tipo === 'mundo') {
    const mundo = MUNDOS[cena.mundo];
    return mundo ? <MundoAberto key={cena.id} mundo={mundo} {...lembrarMapa(cena.id)} heroi={heroi} pecaHeroi={pecaVestida(save, heroi)} onSegredo={ganharSegredoHistoria} onFim={() => proxima()} /> : null;
  }
  if (cena.tipo === 'fase') {
    const fase = FASES[cena.fase];
    return fase ? <FaseAberta key={cena.id} fase={fase} heroi={heroi} onFim={() => proxima()} /> : null;
  }
  if (cena.tipo === 'ludus')
    return (
      <Ludus
        save={save}
        heroi={heroi}
        lugar={cena.lugar}
        objetivo={cena.objetivo}
        conversas={cena.conversas}
        obrigatorio={cena.obrigatorio}
        presente={cena.presente}
        onGravar={(s) => gravarSaveHistoria({ ...s, atualizadoEm: new Date().toISOString() })}
        onFim={() => proxima()}
      />
    );
  if (cena.tipo === 'desafio') return <TelaDesafio cena={cena} heroi={heroi} todos={!!save.secreto || timeUnico} onFim={() => proxima()} />;
  return null;
}

/** O aviso pequeno JOGO SALVO (20/12/2026): aparece um instante, em cima no meio, sem pegar toque. */
function AvisoSalvo({ em }: { em: number }) {
  const [vivo, setVivo] = useState(false);
  useEffect(() => {
    if (!em) return;
    setVivo(true);
    const id = window.setTimeout(() => setVivo(false), 1800);
    return () => window.clearTimeout(id);
  }, [em]);
  if (!vivo) return null;
  return (
    <div className="aviso-salvo pointer-events-none fixed z-[900] flex items-center gap-1.5 rounded border-2 border-[#f2c14e] bg-black/85 px-2.5 py-1 font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]" role="status">
      <span className="block w-3 shrink-0" aria-hidden>
        <Icone nome="estrela" className="w-full" />
      </span>
      JOGO SALVO
    </div>
  );
}

/** Qual história deste gladiador é (pela ordem em que foi criada): "História nº 2 do Octavius". */
function numeroDoSave(s: SaveHistoria, todos: SaveHistoria[]): number {
  return todos.filter((x) => x.gladiador === s.gladiador && !!x.secreto === !!s.secreto && x.criadoEm <= s.criadoEm).length;
}

/**
 * AS PARTES DA HISTÓRIA (22/11/2026): cada Parte é um "filme", com o seu cartaz e a sua cor.
 * A Parte 1 está aberta; a Parte 2 fica escura, com cadeado, até alguém terminar a Parte 1;
 * a Parte 3 fica escondida. Uma Parte 4 no futuro é só mais um cartaz aqui.
 */
const PARTES: { n: number; nome: string; cor: string; lugar: Lugar }[] = [
  { n: 1, nome: 'A LEI DA RESPOSTA ÚNICA', cor: '#ff5a5a', lugar: 'titulo' },
  { n: 2, nome: '???', cor: '#5ab0ff', lugar: 'rua-noite' },
  { n: 3, nome: '???', cor: '#c8a0ff', lugar: 'coliseu-noite' },
];
const COR_DA_PARTE = (n: number) => PARTES.find((x) => x.n === n)?.cor ?? '#f2c14e';

function PrateleiraPartes({ saves, onParte1 }: { saves: SaveHistoria[]; onParte1: () => void }) {
  const terminouParte1 = saves.some((s) => s.unica && saveCompleto(s));
  // o mesmo save que o toque no cartão continua (continuar.ts)
  const temSave = !!saveParaContinuar(saves, saveCompleto);
  return (
    <ul className="grid grid-cols-3 gap-2" aria-label="As partes da história">
      {PARTES.map((pt) => {
        const aberta = pt.n === 1;
        const destravada = pt.n === 1 || (pt.n === 2 && terminouParte1);
        return (
          <li key={pt.n} className={`cartao-parte pixel-box relative aspect-[3/4] overflow-hidden bg-black ${aberta ? 'pixel-hover cursor-pointer' : ''}`} style={{ boxShadow: `0 0 0 2px ${destravada ? pt.cor : '#2a2630'}` }}>
            <div className={`absolute inset-0 ${destravada ? '' : 'brightness-[0.25] grayscale'}`} aria-hidden>
              <CenarioHistoria lugar={pt.lugar} />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgba(0,0,0,0.9)_100%)]" aria-hidden />
            {!destravada && (
              <div className="absolute inset-0 flex items-center justify-center" aria-hidden>
                {/* o cadeado em pixel */}
                <svg viewBox="0 0 10 12" className="cadeado w-[28%]" shapeRendering="crispEdges">
                  <rect x="2" y="0" width="6" height="1" fill="#8a8276" />
                  <rect x="1" y="1" width="1" height="4" fill="#8a8276" />
                  <rect x="8" y="1" width="1" height="4" fill="#8a8276" />
                  <rect x="0" y="5" width="10" height="7" fill="#c8b890" />
                  <rect x="4" y="7" width="2" height="3" fill="#2a2630" />
                </svg>
              </div>
            )}
            <div className="absolute inset-x-1 bottom-1 flex flex-col items-center text-center sm:inset-x-2 sm:bottom-2">
              <span className="font-pixel text-[7px] sm:text-[10px]" style={{ color: destravada ? pt.cor : '#8a8276' }}>
                PARTE {pt.n}
              </span>
              <span className="font-pixel text-[6px] leading-tight text-white sm:text-[9px]">{destravada ? pt.nome : '???'}</span>
              <span className="mt-0.5 text-[8px] text-white/60 sm:text-[10px]">
                {aberta ? (terminouParte1 ? 'terminada: jogue de novo' : temSave ? 'toque para continuar' : 'jogue já: nova história') : destravada ? 'chega em breve' : pt.n === 2 ? 'abre quando terminar a Parte 1' : 'abre depois da Parte 2'}
              </span>
            </div>
            {/* O CARTÃO DA PARTE 1 É UM BOTÃO (20/12/2026, a Karina e o Roberto: "tocar no cartão da Parte 1 não fez
                nada"). Com uma história no meio, continua a mais recente; sem nenhuma, faz o mesmo que o NOVA HISTÓRIA. */}
            {aberta && <button type="button" className="absolute inset-0 z-[2] cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f2c14e]" aria-label={`Parte ${pt.n}, ${pt.nome}: ${temSave ? 'continuar' : 'nova história'}`} onClick={onParte1} />}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Um save na lista: a cena onde ele parou (com o gladiador), o capítulo, a barra de
 * progresso, o número da história, o dia e a hora em que salvou e os atributos.
 * Feito para dar para diferenciar dois saves do mesmo gladiador.
 */
function CartaoSave({
  s,
  numero,
  apagando,
  onContinuar,
  onPedirApagar,
  onApagar,
  onNaoApagar,
}: {
  s: SaveHistoria;
  numero: number;
  apagando: boolean;
  onContinuar: () => void;
  onPedirApagar: () => void;
  onApagar: () => void;
  onNaoApagar: () => void;
}) {
  const pers = PERSONAGENS[s.gladiador];
  const cor = s.secreto ? '#f2c14e' : `rgb(${pers.cor})`;
  const caps = capitulosDoSave(s);
  const completo = saveCompleto(s);
  const cap = caps[s.capitulo - 1];
  const lugar: Lugar = completo ? (s.secreto ? 'coliseu-livre' : 'biblioteca-salao') : lugarDaCena(cap?.cenas[s.cena]);
  if (s.secreto || s.unica) return <CartaoSecreto s={s} cor={s.unica ? '#7ad0ff' : cor} lugar={lugar} completo={completo} apagando={apagando} onContinuar={onContinuar} onPedirApagar={onPedirApagar} onApagar={onApagar} onNaoApagar={onNaoApagar} />;
  const quando = new Date(s.atualizadoEm);
  const at = atributosDoSave(s);
  return (
    <li className="pixel-box flex flex-col overflow-hidden" style={{ boxShadow: `0 0 0 3px ${cor}` }}>
      {/* Onde a história parou */}
      <div className="relative aspect-[16/7] w-full overflow-hidden">
        <CenarioHistoria lugar={lugar} />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.75)_0%,transparent_55%)]" aria-hidden />
        <div className="absolute bottom-[8%] right-[8%] w-[16%]" aria-hidden>
          <div className="respirar">
            <GladiadorPixel ia={s.gladiador} espelhar />
          </div>
        </div>
        <div className="absolute left-2 top-2 flex flex-col gap-1 sm:left-3 sm:top-3">
          <span className="w-fit border-2 border-black px-1.5 py-0.5 font-pixel text-[8px] text-black sm:text-[9px]" style={{ background: cor }}>
            {pers.gladiador.toUpperCase()} · {s.teste ? 'TESTE' : `HISTÓRIA Nº ${numero}`}
          </span>
          <span className="font-pixel text-[8px] text-[#f2c14e] [text-shadow:1px_1px_0_#000] sm:text-[9px]">"{NOME_DO_CAMINHO[s.gladiador].toUpperCase()}"</span>
        </div>
        <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3">
          <span className="block font-pixel text-[11px] text-white [text-shadow:2px_2px_0_#000] sm:text-sm">
            {completo ? 'CAMINHO COMPLETO' : `CAPÍTULO ${s.capitulo}`}
          </span>
          {!completo && <span className="block text-xs text-white/85 [text-shadow:1px_1px_0_#000] sm:text-sm">{cap ? cap.titulo : 'em breve'}</span>}
        </div>
      </div>
      {/* Progresso: um quadradinho por capítulo (o 7 é o final) */}
      <div className="flex flex-col gap-2 p-3">
        <div className="flex items-center gap-1" aria-label={`Progresso: capítulo ${Math.min(s.capitulo, 7)} de 7`}>
          {Array.from({ length: 7 }, (_, k) => (
            <span
              key={k}
              className="h-2.5 flex-1 border border-black"
              style={{ background: k + 1 < s.capitulo ? cor : k + 1 === s.capitulo ? '#f2c14e' : '#2a2630' }}
              title={k === 6 ? 'Final' : `Capítulo ${k + 1}`}
            />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
          <span>
            {quando.toLocaleDateString('pt-BR')} às {quando.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
          </span>
          {s.capitulo >= 3 && (
            <span>
              VIDA {at.vida} · FORÇA {at.forca} · DEFESA {at.defesa} · PEÇAS {s.pecas ?? 0}
            </span>
          )}
        </div>
        {apagando ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-accent-2">Apagar a História nº {numero} do {pers.gladiador}? Não dá para desfazer.</span>
            <button type="button" onClick={onApagar} className="pixel-box px-2 py-1 font-pixel text-[8px] text-accent-2">
              APAGAR
            </button>
            <button type="button" onClick={onNaoApagar} className="pixel-box px-2 py-1 font-pixel text-[8px]">
              NÃO
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button type="button" onClick={onContinuar} className="pixel-box pixel-hover flex-1 py-2.5 font-pixel text-[10px] text-accent sm:text-xs" style={{ boxShadow: `0 0 0 2px ${cor}` }}>
              ▶ CONTINUAR
            </button>
            <button type="button" onClick={onPedirApagar} aria-label="Apagar save" className="px-3 py-2 text-base text-muted hover:text-accent-2">
              APAGAR
            </button>
          </div>
        )}
      </div>
    </li>
  );
}

/** O cartão do save secreto: dourado, com os três gladiadores e a barra de cenas. */
function CartaoSecreto({
  s,
  cor,
  lugar,
  completo,
  apagando,
  onContinuar,
  onPedirApagar,
  onApagar,
  onNaoApagar,
}: {
  s: SaveHistoria;
  cor: string;
  lugar: Lugar;
  completo: boolean;
  apagando: boolean;
  onContinuar: () => void;
  onPedirApagar: () => void;
  onApagar: () => void;
  onNaoApagar: () => void;
}) {
  const quando = new Date(s.atualizadoEm);
  // Na história única, a barra conta as cenas de todos os atos.
  const atos = capitulosDoSave(s);
  const total = s.unica ? atos.reduce((n, a) => n + a.cenas.length, 0) : (atos[0]?.cenas.length ?? 1);
  const feitas = completo ? total : s.unica ? atos.slice(0, s.capitulo - 1).reduce((n, a) => n + a.cenas.length, 0) + s.cena : s.cena;
  const atoAtual = s.unica ? atos[s.capitulo - 1] : undefined;
  return (
    <li className="pixel-box cartao-secreto flex flex-col overflow-hidden sm:col-span-2" style={{ boxShadow: `0 0 0 3px ${cor}` }}>
      <div className="relative aspect-[16/6] w-full overflow-hidden">
        <CenarioHistoria lugar={lugar} />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.8)_0%,transparent_60%)]" aria-hidden />
        <div className="absolute bottom-[8%] right-[4%] flex w-[36%] items-end gap-[4%]" aria-hidden>
          {(['claude', 'chatgpt', 'gemini'] as IaId[]).map((ia) => (
            <div key={ia} className="respirar flex-1">
              <GladiadorPixel ia={ia} espelhar />
            </div>
          ))}
        </div>
        <div className="absolute left-2 top-2 flex flex-col gap-1 sm:left-3 sm:top-3">
          <span className="w-fit border-2 border-black px-1.5 py-0.5 font-pixel text-[8px] text-black sm:text-[9px]" style={{ background: cor }}>{s.teste ? 'TESTE · ' : ''}{s.unica ? 'PARTE 1' : 'CAPÍTULO SECRETO'}</span>
          <span className="font-pixel text-[8px] text-[#7ad0ff] [text-shadow:1px_1px_0_#000] sm:text-[9px]">{s.unica ? '"A LEI DA RESPOSTA ÚNICA"' : '"OS TRÊS"'}</span>
        </div>
        <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3">
          <span className="block font-pixel text-[11px] text-white [text-shadow:2px_2px_0_#000] sm:text-sm">{s.unica ? (completo ? 'FIM DA PARTE 1' : (atoAtual?.titulo.toUpperCase() ?? '')) : completo ? 'SEGREDO COMPLETO' : (LUGAR_SECRETO[lugar] ?? 'O HIPOGEU')}</span>
          <span className="block text-xs text-white/85 [text-shadow:1px_1px_0_#000] sm:text-sm">Cassius, Octavius e Helios juntos</span>
        </div>
      </div>
      <div className="flex flex-col gap-2 p-3">
        <div className="h-2.5 w-full border border-black bg-[#2a2630]" aria-label={`Progresso: cena ${feitas} de ${total}`}>
          <div className="h-full bg-[#f2c14e]" style={{ width: `${Math.round((feitas / total) * 100)}%` }} />
        </div>
        <span className="text-[11px] text-muted">
          {quando.toLocaleDateString('pt-BR')} às {quando.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
        </span>
        {apagando ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-accent-2">{s.unica ? 'Apagar a história única? Não dá para desfazer.' : 'Apagar o capítulo secreto? A chave continua com você: dá para abrir de novo pela grade.'}</span>
            <button type="button" onClick={onApagar} className="pixel-box px-2 py-1 font-pixel text-[8px] text-accent-2">
              APAGAR
            </button>
            <button type="button" onClick={onNaoApagar} className="pixel-box px-2 py-1 font-pixel text-[8px]">
              NÃO
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button type="button" onClick={onContinuar} className="pixel-box pixel-hover flex-1 py-2.5 font-pixel text-[10px] text-[#f2c14e] sm:text-xs" style={{ boxShadow: `0 0 0 2px ${cor}` }}>
              ▶ CONTINUAR
            </button>
            <button type="button" onClick={onPedirApagar} aria-label="Apagar save" className="px-3 py-2 text-base text-muted hover:text-accent-2">
              APAGAR
            </button>
          </div>
        )}
      </div>
    </li>
  );
}

/** O nome do lugar onde o capítulo secreto parou (no cartão do save). */
const LUGAR_SECRETO: Partial<Record<Lugar, string>> = {
  'coliseu-noite': 'O COLISEU À NOITE',
  'ludus-patio-noite': 'O LUDUS DE MADRUGADA',
  'coliseu-arena': 'A GRADE DA ARENA',
  hipogeu: 'O HIPOGEU',
  'nucleo-camara': 'A CÂMARA DO NÚCLEO',
  'coliseu-livre': 'O COLISEU LIVRE',
};

/** Um minigame da história (usado no jogo e na tela de teste dos minigames). */
/** Os minigames baixam um por um, quando o desafio começa (o fundo escuro segura o lugar enquanto isso). */
export function TelaDesafio(p: { cena: Extract<Cena, { tipo: 'desafio' }>; heroi: Falante; todos: boolean; onFim: () => void }) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] w-full bg-[#0c0a10]" aria-busy="true" />}>
      <MinigameDoDesafio {...p} />
    </Suspense>
  );
}

function MinigameDoDesafio({ cena, heroi, todos, onFim }: { cena: Extract<Cena, { tipo: 'desafio' }>; heroi: Falante; todos: boolean; onFim: () => void }) {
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

/**
 * TESTE DOS MINIGAMES (03/12/2026, pedido do Lucas): todos os minigames da história numa lista,
 * como os botões de protótipo. Abre direto, com as falas de verdade da cena, e não grava nada em save.
 */
const REFEITOS = ['ler-marcas', 'furtivo', 'barcos', 'escolher-plano', 'telescopio', 'segurar-carroca', 'tempestade', 'ritmo', 'trio', 'perseguicao', 'espelhos', 'enigmas', 'estrelas', 'canhoes', 'remar', 'saltos', 'forja', 'esconder-livros', 'armadilhas', 'revezamento', 'proteger', 'memoria', 'corrida', 'torre', 'mapa-ceu', 'trio-meio', 'trio-escuro', 'varal', 'pedras-aqueduto', 'farol', 'chamines', 'roda-sol', 'espelhos-povo', 'comporta'];

type CenaDesafio = Extract<Cena, { tipo: 'desafio' }>;
const MINIGAMES_TESTE: { cena: CenaDesafio; heroi: Falante; todos: boolean; onde: string }[] = (() => {
  const out: { cena: CenaDesafio; heroi: Falante; todos: boolean; onde: string }[] = [];
  const visto = new Set<string>();
  const juntar = (caps: { titulo?: string; cenas: Cena[] }[], heroiDe: (c: Cena) => Falante, todos: boolean, quem: string) =>
    caps.forEach((cap, k) =>
      cap.cenas.forEach((c) => {
        if (c.tipo !== 'desafio') return;
        const chave = `${c.desafio}|${c.nivel ?? ''}|${c.lugar}`;
        if (visto.has(chave)) return;
        visto.add(chave);
        out.push({ cena: c, heroi: heroiDe(c), todos, onde: `${quem} · CAP ${k + 1}` });
      }),
    );
  juntar(parte1(), (c) => heroiDaCena(c), true, 'HISTÓRIA');
  (Object.keys(CAPITULOS) as IaId[]).forEach((ia) => juntar(CAPITULOS[ia], () => HEROI[ia], false, HEROI[ia].toUpperCase()));
  const ordem = (c: CenaDesafio) => (REFEITOS.includes(c.desafio) ? 0 : 1);
  return out.sort((a, b) => ordem(a.cena) - ordem(b.cena) || a.cena.desafio.localeCompare(b.cena.desafio));
})();

function ListaMinigames({ onEscolher }: { onEscolher: (n: number) => void }) {
  return (
    <section aria-label="Minigames" className="flex flex-col gap-3">
      <h1 className="font-pixel text-sm text-[#ffb0e0] sm:text-base">TODOS OS MINIGAMES</h1>
      <p className="text-xs text-muted">{dica('Toque num para jogar.')} Nada aqui mexe nos saves. Os marcados NOVO já foram refeitos.</p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {MINIGAMES_TESTE.map((m, n) => (
          <li key={n}>
            <button
              type="button"
              onClick={() => {
                desbloquear();
                tocar('start');
                onEscolher(n);
              }}
              className="pixel-box pixel-hover flex w-full items-center justify-between gap-2 px-3 py-2 text-left"
            >
              <span className="flex flex-col">
                <span className="font-pixel text-[10px] text-[#f2c14e] sm:text-[11px]">
                  {NOME_MINIGAME[m.cena.desafio] ?? m.cena.desafio}
                  {m.cena.nivel ? ` · NÍVEL ${m.cena.nivel}` : ''}
                </span>
                <span className="text-[10px] text-muted">
                  {m.onde} · {m.cena.lugar}
                </span>
              </span>
              {REFEITOS.includes(m.cena.desafio) && <span className="shrink-0 rounded bg-[#ffb0e0] px-1.5 py-0.5 font-pixel text-[8px] text-black">NOVO</span>}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
