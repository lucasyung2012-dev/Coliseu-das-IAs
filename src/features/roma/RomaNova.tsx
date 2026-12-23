import { GladiadorVestido } from '../coliseu/PecaVestida';
import { dica } from '@/ui/toque';
import { prefereMenosMovimento } from '@/ui/movimento';
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MutableRefObject, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { Direcao, EntradaMundo } from '@/game/historia/mundo';
import type { Fala } from '@/game/historia/roteiro';
import { BAIXO, ladrilho, HEROIS, NOME_DA_HORA, NOME_DO_HEROI, abrirObstaculo, pular, heroiDe, trocarHeroi, type Heroi, VISIVEL, atravessar, baseDe, dentroDe, ehSala, entrarNaSala, entrarNoPredio, fracaoDoDia, horaDe, livreRoma, aindaLa, presente, luzDoDia, marcarVistoRoma, naSaida, novaRoma, passoRoma, pertoRoma, proximasHoras, relogioAte, sairDaSala, tamanhoDo, NOME_DO_TREINO, PULO_MS, falasDaCoisa, irDeElevador, passoNaEscada, ehEscadaDaCasa, TEMPO_DA_ESCADA, acordarNoLudus, diaDe, eMadrugada, nomeDoDia, DIA, type Treino, type ParadaBarco, type Elevador, type Passagem, type Andar, type AlvoRoma, type EstadoRoma, type Hora, type Roma } from '@/game/roma/romaNova';
import type { IdMirante } from '@/game/roma/lunetas';
import { romaNova } from '@/game/roma/criarRoma';
import { contarTreino, falaDoTreino } from '@/game/roma/treinos';
import { falaDoDesmaio } from '@/game/roma/desmaio';
import { papoAgora } from '@/game/roma/conversas';
import { anotar, lerCaderno, vaiProCaderno } from '@/game/roma/caderno';
import Mochila from './Mochila';
import Bau from './Bau';
import { abriuOBau } from '@/game/roma/bau';
import { marcaDoBau } from '@/game/roma/bauDoQuarto';
import { guardarMarca, lerMarca } from './marca';
import type { SaveHistoria } from '@/game/historia/saves';
import { falasDaMissao, falasDaVolta, falasDoGlauco, fazerMissao, foragidosQueVoltam, idDaMissao, jaPediu, lerMissoes, lerPedidas, missaoAgora, missaoDe, ouvirPedido, premioDaMissao } from '@/game/roma/missoes';
import { daPremio } from '@/game/roma/escondidos';
import { guardarTarefas, lerTarefas, tarefaComCoisa, tarefaComPessoa } from '@/game/roma/tarefas';
import { veuDaHora } from '@/game/roma/veu';
import { cenaAqui, falasDaCena, guardarCenas, lerCenas, type CenaCidade } from '@/game/roma/cenas';
import { brutusJaMostrou, licaoAqui, MARCA_BATALHAS } from '@/game/roma/licoesDoBrutus';
import { MARCA_COLISEU, MARCAS_DAS_ONDAS, ondasAqui, pedidoDasOndas } from '@/game/roma/dicaDasOndas';
import Icone from '@/ui/pixel/Icones';
import BarraPixel from '@/ui/pixel/BarraPixel';
// a gaveta aberta em 3D usa o three.js: só baixa quando abre (junto com a cidade 3D)
const AbrirGuardado = lazy(() => import('./AbrirGuardado'));
import DePerto from './DePerto';
import Luneta from './Luneta';
import { DONOS, aindaNoMovel, contexto, donoDoLugar, donoEmCasa, falarCom, guardarObjetos, lerObjetos, pegos, semOsPegos, tentarPegar, usarPonto, vistaDaLuneta, type DePerto as CoisaDePerto, type EstadoObjetos, type Resultado } from '@/game/roma/objetosDaHistoria';
import PainelElevador from './PainelElevador';
import { guardarPonteiro } from './ponteiroElevador';
const CaixaDeImagens = lazy(() => import('./CaixaDeImagens'));
const Xadrez = lazy(() => import('./Xadrez'));
import { Joystick } from '@/ui/Joystick';
// as Ondas no protótipo (sem save): só carrega quando bate no gongo
const OndasDoPrototipo = lazy(() => import('../coliseu/OndasColiseu').then((m) => ({ default: m.OndasDoPrototipo })));
import { desbloquear } from '@/ui/som';
import type { Projetor } from './Mundo3D';
import { comEquipamentoDeTeste, FaixaEquipamento } from '../coliseu/CartaoEquipamento';
import BrilhoDosObjetos from './BrilhoDosObjetos';
import { FALA_DA_CHEGADA, PARADAS, chegarDeBarco, paradaDe } from '@/game/roma/barco';
import { tocar } from '@/ui/somHistoria';
import FalaRoma from './FalaRoma';
import { Retrato } from '../coliseu/Cenarios';
import Sprite from '@/ui/pixel/Sprite';
import { montarPessoa, type Visual } from '@/ui/pixel/gente';
import { VISUAIS } from '@/game/roma/visuais';
import { rotaGps } from '@/game/roma/gps';
import { BandeiraMarca, LUGAR_NA_ROMA, LinhaGps, MapaRoma, ondeNaCidade, type MarcaRoma } from './MapaRoma';
import { DicaDaCidade } from './DicasDaCidade';
import { objetivoDaHistoria } from '@/game/roma/dicasCidade';
import { estadoRoma as lugaresDaHistoria } from '@/game/historia/roma';
import { PX, REAL, pintarPedacoDaFoto } from './desenhoRoma';
import { pintarPlanta } from './plantaNoMapa';
import { caixaDaCasa, comodoEm } from '@/game/roma/mapaDaCasa';
import { chaveDoAlvo, escolherAlvo, interativosPerto, rotuloDoAlvo } from '@/game/roma/interativos';
import IconesPerto from './IconesPerto';
import type { Mundo } from '@/game/historia/mundo';
import type { LugarDaCena } from '@/game/historia/cenasNaRoma';
import type { VersoesRoma } from '@/game/roma/versoes';
import { comVersoes } from '@/game/roma/versoesDosPredios';
import { barreiraDoAlvo, comecoDaCena, foraDaCena, idNaCidade, montarCena, novaCena, podeSairPelaSala, pontoDaCena, saidaAberta, tentarSair, verNaCena, type CenaMontada, type EstadoCena } from '@/game/roma/cenaNaRoma';
import { escondidoNaRoma, novasRondas, passoRondas, rondaQuePegou, rondasDe, vencerRonda, type EstadoRonda } from '@/game/roma/rondas';
import HudDaCena from './HudDaCena';

/**
 * A ROMA NOVA (03/12/2026). Lote 1: o motor (ruas, passar atrás dos prédios, casa em que o
 * telhado some, sala própria, telhados e túnel). Acabamento (pedido do Lucas no mesmo dia):
 * sem caixas de texto soltas na tela; o chão ligado ao mundo; o relógio de Roma passando devagar
 * (dá para esperar num banco); as sombras andando com o sol; entrar numa casa com destaque; e o
 * minimapa detalhado.
 */

/** Um canvas pintado uma vez (o desenho só muda se mudar o que ele recebe). */
function Tela({ largura, altura, pintar, className, style }: { largura: number; altura: number; pintar: (c: CanvasRenderingContext2D) => void; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext('2d');
    if (c) pintar(c);
  }, [pintar]);
  return <canvas ref={ref} width={largura} height={altura} className={`absolute block ${className ?? ''}`} style={{ imageRendering: 'pixelated', ...style }} aria-hidden />;
}

import { Acordou, SonoNaCama } from './Sono';
import { useEsperas } from './esperas';
import { entradaRelativa, travarGiro } from './camera3d';
import { cabeGirando, giroDoMapa, giroDoRotulo, janelaDaSalaGirando, marcaDoNorte, setaNaBorda } from './minimapaGiro';
import { comVitorias, textoDoMosaico, vitoriasDoSave, type VitoriasLudus } from '@/game/roma/vitoriasLudus';
import { obterProgresso } from '@/game/progresso';
import type { ChefeLudus, Guardado } from '@/game/roma/romaNova';
import { avisarMudancaRoma } from '@/game/dadosRoma';
const Mundo3D = lazy(() => import('./Mundo3D'));
/** O aparelho pediu menos movimento (a escada vira só o escurecer rápido de antes). */
// (20/12/2026) também a opção "Reduzir animações" das Configurações
const menosMovimento = () => {
  try {
    return prefereMenosMovimento();
  } catch {
    return false;
  }
};
/** As salas do esgoto que têm luz (as velas do Salão das Estrelas, a galeria do eco, a cisterna): menos escuro. */
const SALAS_CLARAS = new Set<number>([BAIXO.LAJE, BAIXO.MOSAICO, BAIXO.CISTERNA, BAIXO.OSSOS]);

/** Na câmera 3D girada, o controle segue a TELA: "para cima" é para o fundo da tela, seja qual for o giro. */
function girarEntrada(e: EntradaMundo, giro: number): EntradaMundo {
  if (Math.abs(giro) < 0.01) return e;
  const forca = Math.hypot(e.vx ?? 0, e.vy ?? 0);
  let ix = forca > 0.05 ? e.vx! : (e.dir ? 1 : 0) - (e.esq ? 1 : 0);
  let iy = forca > 0.05 ? e.vy! : (e.baixo ? 1 : 0) - (e.cima ? 1 : 0);
  if (!ix && !iy) return e;
  if (forca <= 0.05) {
    const n = Math.hypot(ix, iy);
    ix /= n;
    iy /= n;
  }
  return { cima: false, baixo: false, esq: false, dir: false, ...entradaRelativa(ix, iy, giro) };
}

/** Para onde o controle (já girado com a câmera) manda ir, no mapa (x, z), ou null solto. */
function rumoDe(e: EntradaMundo): { x: number; z: number } | null {
  const forca = Math.hypot(e.vx ?? 0, e.vy ?? 0);
  const x = forca > 0.05 ? e.vx! : (e.dir ? 1 : 0) - (e.esq ? 1 : 0);
  const z = forca > 0.05 ? e.vy! : (e.baixo ? 1 : 0) - (e.cima ? 1 : 0);
  return x || z ? { x, z } : null;
}

const CHAVE_CAMINHOS = 'coliseu.roma-nova.caminhos';
function lerCaminhos(): { quem?: Heroi; abertos: string[] } {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_CAMINHOS) ?? '{}') as { quem?: unknown; abertos?: unknown };
    const quem = v.quem === 'cassius' || v.quem === 'octavius' || v.quem === 'helios' ? v.quem : undefined;
    const abertos = Array.isArray(v.abertos) ? v.abertos.filter((x): x is string => typeof x === 'string') : [];
    return { quem, abertos };
  } catch {
    return { abertos: [] };
  }
}
/** O dia da semana fica guardado (chave própria, fora do save): a semana continua de onde parou. */
const CHAVE_DIA = 'coliseu.roma-nova.dia';
function lerDia(): number {
  try {
    const n = Number(localStorage.getItem(CHAVE_DIA) ?? 0);
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) % 7 : 0;
  } catch {
    return 0;
  }
}
function guardarDia(dia: number) {
  try {
    localStorage.setItem(CHAVE_DIA, String(((dia % 7) + 7) % 7));
    avisarMudancaRoma();
  } catch {
    // sem lugar para guardar
  }
}
function guardarCaminhos(quem: Heroi, abertos: string[]) {
  try {
    localStorage.setItem(CHAVE_CAMINHOS, JSON.stringify({ quem, abertos }));
    avisarMudancaRoma();
  } catch {
    // sem lugar para guardar: segue sem guardar
  }
}

/**
 * O MINIMAPA (estilo, não cópia, do GTA): o bairro em volta, desenhado com detalhe, e o gladiador
 * como uma seta que aponta para onde ele está olhando. As pessoas são pontinhos.
 *
 * (17/12/2026, o Lucas: "eu viro a câmera, só que o minimapa não vira junto") O minimapa GIRA com a câmera
 * (minimapaGiro.ts): a frente da câmera fica sempre para cima, igual ao "para cima" do joystick. O mapa fica
 * com ele no meio; o norte vira um "N" que anda pela borda. Os ícones (baú, gongo, bandeira) ficam em pé.
 * O giro é só um transform de CSS na camada (não pinta nada de novo), lido da câmera a cada quadro.
 */
const GIRO: Record<Direcao, number> = { cima: 0, dir: 90, baixo: 180, esq: 270 };
type RotaGps = ReturnType<typeof rotaGps>;

/** O "N" do norte, em pixel: a letra clara numa plaquinha escura com a borda dourada. */
function NortePixel() {
  const n = ['X...X', 'XX..X', 'X.X.X', 'X..XX', 'X...X'];
  return (
    <svg viewBox="0 0 9 9" className="block w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x={0} y={0} width={9} height={9} fill="#c8962a" />
      <rect x={1} y={1} width={7} height={7} fill="#1a1410" />
      {n.flatMap((l, y) => [...l].map((c, x) => (c === 'X' ? <rect key={`${x}-${y}`} x={x + 2} y={y + 2} width={1} height={1} fill="#ffe9b0" /> : null)))}
    </svg>
  );
}

function Minimapa({ ro, s, marca, onAbrir, rota, giroRef, semAbrir }: { ro: Roma; s: EstadoRoma; marca: MarcaRoma | null; onAbrir: () => void; rota: RotaGps | null; giroRef: MutableRefObject<number>; semAbrir?: boolean }) {
  const sala = ehSala(s.andar) ? ro.salas[s.andar.slice(5)] : undefined;
  const pintarSalaMini = useMemo(() => (sala ? (c: CanvasRenderingContext2D) => pintarPlanta(c, ro, sala) : null), [ro, sala]);
  // numa sala, o minimapa mostra a casa inteira (as paredes de fora em volta do chão, do tamanho que cabe em
  // qualquer giro); na rua, 34 × 23 quadradinhos em volta dele, com ele sempre no meio (o mapa gira em volta dele)
  const casa = useMemo(() => (sala ? caixaDaCasa(sala) : null), [sala]);
  const cw = casa ? casa.x1 - casa.x0 + 3 : 0;
  const ch = casa ? casa.y1 - casa.y0 + 3 : 0;
  const { JW, JH } = casa ? janelaDaSalaGirando(cw, ch) : { JW: 34, JH: 23 };
  const meioX = casa ? casa.x0 - 1 + cw / 2 : s.x;
  const meioY = casa ? casa.y0 - 1 + ch / 2 : s.y - 0.3;
  const cx = meioX - JW / 2;
  const cy = meioY - JH / 2;
  // (20/12/2026) na rua e no esgoto, a tela do minimapa tem só o pedaço da cidade em volta dele: o dobro da janela
  // (cabe em qualquer giro), preso de 4 em 4 quadradinhos (só repinta quando ele anda 4). Antes era a cidade inteira.
  const PASSO_MINI = 4;
  const pl = 2 * JW + PASSO_MINI;
  const pa = 2 * JH + PASSO_MINI;
  const px0 = Math.floor((cx - JW / 2) / PASSO_MINI) * PASSO_MINI;
  const py0 = Math.floor((cy - JH / 2) / PASSO_MINI) * PASSO_MINI;
  const pintarRua = useMemo(() => (c: CanvasRenderingContext2D) => pintarPedacoDaFoto(c, ro, 'rua', px0, py0, pl, pa), [ro, px0, py0, pl, pa]);
  const pintarBaixo = useMemo(() => (c: CanvasRenderingContext2D) => pintarPedacoDaFoto(c, ro, 'baixo', px0, py0, pl, pa), [ro, px0, py0, pl, pa]);
  const pedaco = (pintar: (c: CanvasRenderingContext2D) => void, style?: CSSProperties) => (
    <div className="absolute" style={{ left: `${((px0 - cx) / JW) * 100}%`, top: `${((py0 - cy) / JH) * 100}%`, width: `${(pl / JW) * 100}%`, height: `${(pa / JH) * 100}%` }}>
      <Tela largura={pl * REAL} altura={pa * REAL} pintar={pintar} className="inset-0 h-full w-full" style={style} />
    </div>
  );
  const camada = (largura: number, altura: number, pintar: (c: CanvasRenderingContext2D) => void, px = PX, style?: CSSProperties) => (
    <div className="absolute left-0 top-0" style={{ width: `${(largura / JW) * 100}%`, height: `${(altura / JH) * 100}%`, transform: `translate(${(-cx / largura) * 100}%, ${(-cy / altura) * 100}%)` }}>
      <Tela largura={largura * px} altura={altura * px} pintar={pintar} className="inset-0 h-full w-full" style={style} />
    </div>
  );
  const ponto = (x: number, y: number): CSSProperties => ({ left: `${((x - cx) / JW) * 100}%`, top: `${((y - cy) / JH) * 100}%` });
  // os ícones por cima do mapa girado giram ao contrário, para ficarem em pé
  const emPe: CSSProperties = { rotate: 'var(--rotulo, 0deg)' };
  const dentro = (x: number, y: number) => cabeGirando(x - meioX, y - meioY, JH);
  // o baú dele (só quando cai dentro do minimapa, em qualquer giro)
  const bm = s.andar === 'baixo' ? null : marcaDoBau(ro, heroiDe(s), s.andar);
  const bauMini = bm && dentro(bm.x, bm.y) ? bm : null;
  // a marca do destino: dentro do minimapa, a bandeirinha; longe, uma seta na borda apontando para ela
  const camadaAqui = sala ? null : s.andar === 'baixo' ? 'baixo' : 'rua';
  let marcaDentro: CSSProperties | null = null;
  let rumoDaSeta: { dx: number; dy: number } | null = null;
  if (marca) {
    if (marca.andar === camadaAqui && dentro(marca.x, marca.y)) marcaDentro = ponto(marca.x, marca.y);
    else {
      const de = ondeNaCidade(ro, s);
      if (de) rumoDaSeta = { dx: marca.x - de.x, dy: marca.y - de.y };
    }
  }

  // O GIRO, A CADA QUADRO: só mexe no transform (a camada do mapa, o N e a seta), sem desenhar de novo
  const caixaRef = useRef<HTMLButtonElement>(null);
  const giraRef = useRef<HTMLDivElement>(null);
  const norteRef = useRef<HTMLSpanElement>(null);
  const setaRef = useRef<HTMLSpanElement>(null);
  const setaAgora = useRef(rumoDaSeta);
  setaAgora.current = rumoDaSeta;
  const visto = useRef<number | null>(null);
  const aplicar = useRef((g: number) => {
    visto.current = g;
    caixaRef.current?.style.setProperty('--rotulo', `${giroDoRotulo(g)}deg`);
    if (giraRef.current) giraRef.current.style.transform = `rotate(${giroDoMapa(g)}deg)`;
    const n = norteRef.current;
    if (n) {
      const p = marcaDoNorte(g);
      n.style.left = `${p.x * 100}%`;
      n.style.top = `${p.y * 100}%`;
    }
    const sa = setaRef.current;
    const r = setaAgora.current;
    if (sa && r) {
      const p = setaNaBorda(r.dx, r.dy, g);
      sa.style.left = `${p.x * 100}%`;
      sa.style.top = `${p.y * 100}%`;
      sa.style.rotate = `${p.angulo}deg`;
    }
  });
  // depois de cada desenho (a seta pode ter acabado de aparecer): põe o giro de agora
  useLayoutEffect(() => aplicar.current(giroRef.current));
  useEffect(() => {
    let id = 0;
    const quadro = () => {
      const g = giroRef.current;
      if (visto.current === null || Math.abs(g - visto.current) > 0.0005) aplicar.current(g);
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [giroRef]);

  return (
    <button
      ref={caixaRef}
      type="button"
      onPointerDown={(ev) => ev.stopPropagation()}
      onClick={onAbrir}
      className="relative block aspect-[34/23] w-full overflow-hidden rounded-[3px] border-2 border-[#c8962a] bg-[#121826]"
      aria-label={semAbrir ? 'O mapa deste lugar' : 'Abrir o mapa de Roma'}
      disabled={semAbrir}
    >
      {/* a camada que gira (em volta do meio): o mapa, a linha do GPS, as pessoas e ele */}
      <div ref={giraRef} className="pointer-events-none absolute inset-0" style={{ transformOrigin: '50% 50%', willChange: 'transform' }}>
        {sala && pintarSalaMini ? (
          camada(sala.w, sala.h, pintarSalaMini)
        ) : s.andar === 'baixo' ? (
          <>
            {pedaco(pintarRua, { filter: 'brightness(0.3) saturate(0.3)' })}
            {pedaco(pintarBaixo)}
          </>
        ) : (
          pedaco(pintarRua)
        )}
        {/* a linha do GPS numa caixa três vezes maior: girando, os cantos também mostram a linha */}
        {rota && !sala && rota.andar === camadaAqui && (
          <div className="absolute" style={{ left: '-100%', top: '-100%', width: '300%', height: '300%' }}>
            <LinhaGps pontos={rota.pontos} caixa={[cx - JW, cy - JH, JW * 3, JH * 3]} grossura={2.5} />
          </div>
        )}
        {ro.pessoas
          .filter((p) => p.andar === s.andar && presente(p, s))
          .map((p, i) => {
            const at = s.pessoas[p.id]!;
            // (20/12) a mesma pessoa pode estar em mais de um lugar da lista (o horário dela): a chave leva o número
            // (23/12) a ronda (rondas.ts): um ponto vermelho
            return <span key={`${p.id}-${i}`} className={`absolute block aspect-square w-[3.5%] rounded-full border border-black/60 ${p.inimigo ? 'bg-[#ff5a3a]' : 'bg-[#e8f4ff]'}`} style={{ ...ponto(at.x, at.y - 0.3), translate: '-50% -50%' }} />;
          })}
        {/* ele: a seta aponta para onde ele olha no mapa; girando junto, fica certo em relação à câmera */}
        <span className="absolute block w-[9%]" style={{ ...ponto(s.x, s.y - 0.3), translate: '-50% -50%', rotate: `${GIRO[s.dir]}deg` }}>
          <svg viewBox="0 0 10 10" className="block w-full drop-shadow-[0_0_1px_#000]">
            <path d="M5 0 L9.5 9 L5 7 L0.5 9 Z" fill="#f2c14e" stroke="#1a1410" strokeWidth="0.8" />
          </svg>
        </span>
        {marcaDentro && (
          <span className="absolute block w-[8%]" style={{ ...marcaDentro, translate: '-15% -95%', transformOrigin: '15% 95%', ...emPe }} aria-hidden>
            <BandeiraMarca />
          </span>
        )}
        {/* as Ondas (dicaDasOndas.ts): no térreo do Coliseu, o arco da arena; na arena, o gongo */}
        {/* (16/12) SEU BAÚ (bauDoQuarto.ts): na rua, a porta da casa dele no Ludus; no térreo, a escada; no quarto, o baú */}
        {bauMini && (
          <span className="absolute block w-[7%] drop-shadow-[0_0_1px_#000]" style={{ ...ponto(bauMini.x, bauMini.y), translate: '-50% -50%', ...emPe }} aria-hidden>
            <Icone nome="bau" className="w-full" />
          </span>
        )}
        {sala && MARCAS_DAS_ONDAS[sala.id] && (
          <span className="absolute block w-[8%] drop-shadow-[0_0_1px_#000]" style={{ ...ponto(MARCAS_DAS_ONDAS[sala.id]!.x + 0.5, MARCAS_DAS_ONDAS[sala.id]!.y + 0.5), translate: '-50% -50%', ...emPe }} aria-hidden>
            <Icone nome="gongo" className="w-full" />
          </span>
        )}
      </div>
      {s.andar === 'telhado' && <span className="absolute inset-0 bg-[#9ab8ff]/10" aria-hidden />}
      {rumoDaSeta && (
        <span ref={setaRef} className="pointer-events-none absolute block w-[9%]" style={{ translate: '-50% -50%' }} aria-hidden>
          <svg viewBox="0 0 7 7" className="block w-full" shapeRendering="crispEdges">
            <rect x={3} y={0} width={1} height={1} fill="#1a1410" />
            <rect x={2} y={1} width={3} height={1} fill="#e8402a" />
            <rect x={1} y={2} width={5} height={1} fill="#e8402a" />
            <rect x={0} y={3} width={7} height={1} fill="#e8402a" />
            <rect x={2} y={4} width={3} height={3} fill="#e8402a" />
            <rect x={3} y={1} width={1} height={3} fill="#ff8a6a" />
          </svg>
        </span>
      )}
      {/* o norte: um N pequeno na borda, que anda quando o mapa gira */}
      <span ref={norteRef} className="pointer-events-none absolute block w-[8%] drop-shadow-[0_0_1px_#000]" style={{ translate: '-50% -50%' }} aria-hidden>
        <NortePixel />
      </span>
      {/* dentro da casa: o nome do cômodo onde você está */}
      {sala && comodoEm(sala, s.x, s.y) && (
        <span className="pointer-events-none absolute bottom-0 left-0 max-w-[82%] truncate bg-black/70 px-1 font-pixel text-[6px] leading-[10px] text-[#ffe9b0] sm:text-[8px] sm:leading-3" aria-hidden>
          {comodoEm(sala, s.x, s.y)}
        </span>
      )}
      {/* o canto que diz: dá para abrir (numa cena da história, o mapa não abre) */}
      {!semAbrir && (
        <span className="pointer-events-none absolute bottom-0 right-0 block w-[16%] bg-black/70 p-[1.5%]" aria-hidden>
          <Icone nome="mais" className="w-full" />
        </span>
      )}
    </button>
  );
}

/**
 * O RELÓGIO DE ROMA, embaixo do minimapa: um mostrador redondo dividido em manhã (dourado),
 * tarde (laranja) e noite (azul), com o sol e a lua desenhados e o ponteiro andando devagar.
 */
/**
 * O FÔLEGO (12/12/2026, o Lucas: "destacar mais o fôlego"): a barra grande em pixel com os pulmões, no meio de
 * baixo da tela (longe do minimapa e da MOCHILA). Cheia, fica apagadinha; correndo, acende; no fim pisca laranja;
 * acabou, fica vermelha e avisa SEM FÔLEGO.
 */
function Folego({ folego, cansado }: { folego: number; cansado: boolean }) {
  const cheio = folego >= 0.999;
  return (
    <div className="folego-roma flex min-w-0 flex-1 flex-col items-center gap-1 self-end pb-1 transition-opacity duration-500" style={{ opacity: cheio ? 0.45 : 1, pointerEvents: 'none' }}>
      <span className={`whitespace-nowrap rounded-sm bg-black/70 px-1.5 font-pixel text-[8px] leading-[1.7] lg:text-[11px] ${cansado ? 'text-[#ff7a5a]' : 'text-[#f4e2b4]'}`}>
        {cansado ? 'ANDE UM POUCO PARA RECUPERAR' : 'FÔLEGO'}
      </span>
      <div className="w-full max-w-[15rem] rounded-md bg-black/55 px-1.5 py-1 lg:max-w-[20rem]">
        <BarraPixel tipo="folego" valor={folego} max={1} cansado={cansado} alto="clamp(11px, 3vmin, 22px)" />
      </div>
    </div>
  );
}

function Relogio({ relogio, correndo }: { relogio: number; correndo: boolean }) {
  const f = fracaoDoDia(relogio);
  const ang = f * 360;
  const setor = (k: number, cor: string) => {
    const a0 = ((k * 120 - 90) * Math.PI) / 180;
    const a1 = (((k + 1) * 120 - 90) * Math.PI) / 180;
    return <path key={k} d={`M16 16 L${16 + 12 * Math.cos(a0)} ${16 + 12 * Math.sin(a0)} A12 12 0 0 1 ${16 + 12 * Math.cos(a1)} ${16 + 12 * Math.sin(a1)} Z`} fill={cor} />;
  };
  const hora = horaDe(relogio);
  return (
    <div className="flex items-center gap-1.5 rounded-[3px] border-2 border-[#c8962a] bg-black/60 px-1 py-0.5" aria-label={`Relógio de Roma: ${nomeDoDia(relogio)}, ${NOME_DA_HORA[hora]}`}>
      <svg viewBox="0 0 32 32" className={`block w-[38%] max-w-[2.6rem] ${correndo ? 'relogio-correndo' : ''}`} shapeRendering="crispEdges">
        <circle cx="16" cy="16" r="15" fill="#5a3a12" />
        <circle cx="16" cy="16" r="13.5" fill="#c8962a" />
        {setor(0, '#f4e2a0')}
        {setor(1, '#e89a58')}
        {setor(2, '#2a3a6e')}
        {/* o sol da manhã, o sol baixo da tarde e a lua */}
        <circle cx={16 + 7.5 * Math.cos((-30 * Math.PI) / 180)} cy={16 + 7.5 * Math.sin((-30 * Math.PI) / 180)} r="2" fill="#f2c14e" />
        <circle cx={16 + 7.5 * Math.cos((90 * Math.PI) / 180)} cy={16 + 7.5 * Math.sin((90 * Math.PI) / 180)} r="2" fill="#c84a2a" />
        <circle cx={16 + 7.5 * Math.cos((210 * Math.PI) / 180)} cy={16 + 7.5 * Math.sin((210 * Math.PI) / 180)} r="2" fill="#e8ecf4" />
        <circle cx={16 + 7.5 * Math.cos((210 * Math.PI) / 180) + 0.9} cy={16 + 7.5 * Math.sin((210 * Math.PI) / 180) - 0.6} r="1.6" fill="#2a3a6e" />
        {[0, 1, 2].map((k) => (
          <rect key={k} x="15.5" y="2.5" width="1" height="2.5" fill="#5a3a12" transform={`rotate(${k * 120} 16 16)`} />
        ))}
        <g transform={`rotate(${ang} 16 16)`}>
          <rect x="15.2" y="5" width="1.6" height="11.5" fill="#1a1410" />
          <rect x="15.6" y="5.5" width="0.8" height="9" fill="#f8f0d8" />
        </g>
        <circle cx="16" cy="16" r="1.8" fill="#1a1410" />
      </svg>
      <span className="flex flex-col gap-0.5">
        <span className="font-pixel text-[5px] leading-none text-[#c8b890] sm:text-[7px]">{nomeDoDia(relogio)}</span>
        <span className="font-pixel text-[7px] leading-none text-[#f4e2b4] sm:text-[9px]">{NOME_DA_HORA[hora]}</span>
      </span>
    </div>
  );
}

/**
 * O AVISO "TOQUE NO MAPA" (21/12/2026): só nas 3 primeiras vezes que a cidade abre (e nunca mais depois de abrir o
 * mapa). Guardado no aparelho, numa chave própria, fora do save.
 */
const CHAVE_AVISO_MAPA = 'coliseu.roma-nova.aviso-mapa';
function avisoDoMapaAgora(): boolean {
  try {
    const n = Number(localStorage.getItem(CHAVE_AVISO_MAPA) ?? 0) || 0;
    if (n >= 3) return false;
    localStorage.setItem(CHAVE_AVISO_MAPA, String(n + 1));
    return true;
  } catch {
    return true;
  }
}
function mapaJaAberto() {
  try {
    localStorage.setItem(CHAVE_AVISO_MAPA, '99');
  } catch {
    /* sem guardar: tudo bem */
  }
}

/** Esperando no banco: o relógio corre 240 vezes mais rápido (uma parte do dia em uns 5 segundos). */
const ACELERA = 240;

/**
 * A Roma nova. Sozinha (#/roma-nova) troca entre os três à vontade; dentro da história (onSair), começa com
 * o gladiador da cena e só troca entre os que estão juntos naquele momento.
 */
export interface ExtraRoma {
  nome: string;
  acao: () => void;
}

/** O equipamento de um gladiador no save: a peça vestida e os emblemas (só os das peças que ele tem). */
function equipamentoDe(save: Pick<SaveHistoria, 'raras' | 'vestidas' | 'emblemas'> | null | undefined, quem: Heroi): { peca?: string; emblemas: string[] } {
  const raras = save?.raras ?? [];
  const peca = save?.vestidas?.[quem];
  return { peca: peca && raras.includes(peca) ? peca : undefined, emblemas: (save?.emblemas?.[quem] ?? []).filter((r) => raras.includes(r)) };
}

/** O save da história única mexido por último (só leitura). */
function ultimoSave(): SaveHistoria | null {
  try {
    const saves = (obterProgresso().historia ?? []).filter((x) => x.unica);
    return saves.sort((a, b) => (a.atualizadoEm < b.atualizadoEm ? 1 : -1))[0] ?? null;
  } catch {
    return null;
  }
}
function vitoriasDoUltimoSave(): VitoriasLudus | null {
  const ultimo = ultimoSave();
  return ultimo ? vitoriasDoSave(ultimo) : null;
}

export interface PropsRoma {
  /** O save da história (a MOCHILA mostra as peças, os emblemas e o equipamento dele). */
  save?: SaveHistoria;
  /** Trocou um emblema na mochila: guardar. */
  onGravar?: (s: SaveHistoria) => void;
  /** Tocou no quadro do Brutus: abre os desafios da semana. */
  onQuadro?: () => void;
  /** Bateu no gongo da arena do Coliseu (os três juntos): as Ondas do Coliseu, com quem está andando. */
  onOndas?: (quem: Heroi) => void;
  /** Algo por cima (a forja, o treino): o teclado não mexe no gladiador da cidade. */
  parado?: boolean;
  onSair?: () => void;
  heroi?: Heroi;
  herois?: Heroi[];
  noite?: boolean;
  extras?: ExtraRoma[];
  /** Os foragidos e segredos já achados (do save): não aparecem de novo. */
  achados?: string[];
  /** Achou um foragido ("foragido-x") ou um segredo ("roma-segredo-x"): o jogo guarda no save. */
  onAchou?: (id: string) => void;
  /** Os chefões vencidos e as notas (do save): os troféus e os mosaicos do fundo do Ludus. */
  ludus?: VitoriasLudus;
  /** Tocou no mosaico de um chefão vencido e escolheu reviver a luta. */
  onReviver?: (chefe: string) => void;
  /** Tocou no ferreiro do Ludus: abre a árvore de bronze de quem está andando. */
  onForja?: (quem: Heroi) => void;
  /** (23/12/2026) A versão de cada prédio neste ponto da história (a Biblioteca em obra, reaberta...): versoes.ts. */
  versoes?: VersoesRoma;
  /**
   * (23/12/2026) UMA CENA DA HISTÓRIA DENTRO DA ROMA (historia/cenasNaRoma.ts): a cena de explorar que ia para o mapa
   * 2D acontece aqui, no lugar de verdade, presa nas salas dela. Sem a cidade em volta, sem mapa e sem a mochila.
   */
  cenaHistoria?: CenaHistoria;
}

/** A cena da história na Roma: o mesmo Mundo do mapa 2D, o lugar dela na cidade e o que avisar. */
export interface CenaHistoria {
  mundo: Mundo;
  lugar: LugarDaCena;
  vistosIniciais?: readonly string[];
  onVistos?: (vistos: string[]) => void;
  onSegredo?: (id: string) => void;
  /** Saiu pela saída da cena: o roteiro segue (chamado uma vez só). */
  onFim: () => void;
  /** O botão MENU (a pausa da História). */
  onMenu: () => void;
  /**
   * (23/12/2026) A luta com uma ronda (rondas.ts): a mesma do mapa 2D (o lutar do MundoAberto). Chama onVenceu quando
   * ganhar. Sem isso, a cena não tem ronda.
   */
  lutar?: (inimigo: string, pelasCostas: boolean, onVenceu: () => void) => ReactNode;
  /** Onde a luta aparece (a tela da História mostra no quadro dela, no lugar da cidade). Sem isso, por cima de tudo. */
  mostrarLuta?: (luta: ReactNode | null) => void;
}

/** Monta o mapa de Roma (uma vez só): a tela de carregamento (CidadeComCarga.tsx) chama antes de mostrar a cidade. */
export const prepararMapa = () => void romaNova();

export default function RomaNova({ onSair, heroi, herois = HEROIS, noite, extras, achados, onAchou, ludus, onReviver, onForja, onQuadro, onOndas, parado, save, onGravar, versoes, cenaHistoria }: PropsRoma = {}) {
  // sem save da história (o protótipo): lê o último save da história única, só para mostrar (não grava nada)
  const [vitorias] = useState<VitoriasLudus | null>(() => ludus ?? vitoriasDoUltimoSave());
  // (23/12) a cidade com os prédios na versão da história; numa cena da história, montada para a cena (cenaNaRoma.ts)
  const [montada] = useState<CenaMontada>(() => {
    const base = comVitorias(romaNova(), vitorias);
    return cenaHistoria ? montarCena(base, cenaHistoria.mundo, cenaHistoria.lugar) : { ro: comVersoes(base, versoes), pontos: [], segredos: {} };
  });
  const ro = montada.ro;
  const ch = cenaHistoria ?? null;
  const chRef = useRef(ch);
  chRef.current = ch;
  // o que já foi visto na cena e a saída (as regras do mapa 2D)
  const [estadoCena, setEstadoCena] = useState<EstadoCena | null>(() => (cenaHistoria ? novaCena(cenaHistoria.mundo, cenaHistoria.vistosIniciais) : null));
  const estadoCenaRef = useRef(estadoCena);
  estadoCenaRef.current = estadoCena;
  const navegar = useNavigate();
  // Para conferir um lugar direto: #/roma-nova?x=93&y=52&andar=telhado&hora=noite (começa ali).
  const [busca] = useSearchParams();
  const [s, setS] = useState<EstadoRoma>(() => {
    const guardado = lerCaminhos();
    const quem0 = heroi ?? (guardado.quem && herois.includes(guardado.quem) ? guardado.quem : herois[0]);
    let s0: EstadoRoma = { ...novaRoma(ro), quem: quem0, abertos: guardado.abertos, achados: achados ?? [], voltam: foragidosQueVoltam(achados ?? [], lerMissoes()), pegos: pegos(lerObjetos()) };
    const hora = (busca.get('hora') as Hora | null) ?? (noite ? 'noite' : null);
    if (hora === 'tarde' || hora === 'noite' || hora === 'manha') s0 = { ...s0, relogio: relogioAte(0, hora) + (hora === 'manha' ? 0.15 : 0.35) * 20 * 60 * 1000 };
    if (busca.get('hora') === 'madrugada') s0 = { ...s0, relogio: DIA * 0.928 }; // para conferir o desmaio (falta pouco)
    s0 = { ...s0, relogio: s0.relogio + lerDia() * DIA };
    const x = Number(busca.get('x'));
    const y = Number(busca.get('y'));
    if (cenaHistoria) {
      const c0 = comecoDaCena(s0, cenaHistoria.lugar);
      // (só no dev, para conferir) #/coliseu?x=24&y=27 começa a cena ali, dentro da sala dela
      if (!import.meta.env.DEV || !busca.get('x') || !Number.isFinite(x) || !Number.isFinite(y)) return c0;
      return livreRoma(ro, c0.andar, x + 0.5, y + 0.8) ? { ...c0, x: x + 0.5, y: y + 0.8, dir: (busca.get('dir') as EstadoRoma['dir'] | null) ?? c0.dir } : c0;
    }
    const andar = (busca.get('andar') ?? 'rua') as Andar;
    if (!busca.get('x') || !Number.isFinite(x) || !Number.isFinite(y)) return s0;
    const tenta = { ...s0, andar, x: x + 0.5, y: y + 0.8 };
    return livreRoma(ro, andar, tenta.x, tenta.y) ? tenta : s0;
  });
  const estado = useRef(s);
  const entrada = useRef<EntradaMundo>({ cima: false, baixo: false, esq: false, dir: false });
  /** As Ondas abertas no protótipo (bateu no gongo sem save da história): com quem está lutando. */
  const [ondasTeste, setOndasTeste] = useState<Heroi | null>(null);
  /**
   * (23/12/2026) AS RONDAS DA CENA (rondas.ts): onde cada uma está e a luta com a que encostou (primeiro o "!" em
   * cima dela, depois a luta por cima da cidade). As vencidas (o CONTINUAR lembra) já começam fora.
   */
  const [rondas] = useState(() => (cenaHistoria?.lutar ? rondasDe(ro) : []));
  const rondasRef = useRef<Record<string, EstadoRonda> | null>(null);
  rondasRef.current ??= novasRondas(rondas, (cenaHistoria?.vistosIniciais ?? []).map(idNaCidade));
  const tempoRondas = useRef(0);
  const [luta, setLuta] = useState<{ id: string; inimigo: string; pelasCostas: boolean; ja: boolean } | null>(null);
  const lutaRef = useRef(luta);
  lutaRef.current = luta;
  const paradoRef = useRef(!!parado);
  paradoRef.current = !!parado || !!ondasTeste || !!luta;
  useEffect(() => {
    if (parado || ondasTeste) entrada.current = { cima: false, baixo: false, esq: false, dir: false };
  }, [parado, ondasTeste]);
  const [conversa, setConversa] = useState<{ id: string; falas: Fala[]; quem?: string; visual?: Visual } | null>(null);
  const [aberto, setAberto] = useState<Guardado | null>(null);
  /** O BAÚ de um gladiador aberto (16/12/2026, bau.ts): de quem é o baú. */
  const [bauAberto, setBauAberto] = useState<Heroi | null>(null);
  /**
   * OS OBJETOS DA HISTÓRIA (10/12/2026): o que está na mochila, o que foi devolvido e os marcos (numa chave própria
   * do localStorage, fora do save). E as duas telas deles: olhar uma coisa de perto e olhar pela luneta.
   */
  const [objetos, setObjetos] = useState<EstadoObjetos>(lerObjetos);
  const objetosRef = useRef(objetos);
  objetosRef.current = objetos;
  const [dePerto, setDePerto] = useState<CoisaDePerto | null>(null);
  const [luneta, setLuneta] = useState<ReturnType<typeof vistaDaLuneta> | null>(null);
  const [caixaLigada, setCaixaLigada] = useState(false);
  // 20/12/2026: o xadrez da mesa (o nome de quem joga com você: o dono da casa)
  const [xadrez, setXadrez] = useState<string | null>(null);
  /** O painel do elevador aberto (o elevador e o andar em que embarcou). */
  const [elevador, setElevador] = useState<{ e: Elevador; de: number } | null>(null);
  /**
   * SUBINDO OU DESCENDO A ESCADA DA CASA (08/12/2026): `indo` no andar velho (anda até a escada e sobe os
   * degraus, ou desce pelo buraco), a tela escurece, e `chegando` no andar novo (sai da escada andando).
   * O jogo fica parado enquanto isso.
   */
  const [naEscada, setNaEscada] = useState<{ g: Passagem; ex: number; ey: number; fase: 'indo' | 'chegando'; t0: number; sobe: boolean; de: { x: number; y: number } } | null>(null);
  const [, setQuadroEscada] = useState(0);
  const conversaRef = useRef(conversa);
  /** Uma conversa de verdade aberta (não um móvel nem um painel): andar com o joystick fecha. */
  const conversaAberta = useRef(false);
  conversaAberta.current = !!conversa;
  // com um móvel aberto na tela (ou o painel do elevador, ou subindo a escada), o jogo para igual numa conversa
  conversaRef.current = conversa ?? (aberto || bauAberto || caixaLigada || xadrez !== null || elevador || naEscada || dePerto || luneta ? { id: 'aberto', falas: [] } : null);
  const [escuro, setEscuro] = useState(0);
  // esperar no banco: primeiro a escolha (até quando), depois o relógio correndo
  const [escolhendo, setEscolhendo] = useState<false | 'banco' | 'cama' | { barco: ParadaBarco } | { reviver: string }>(false);
  /** No barco do Glauco: a tela mostra o rio passando e depois desce na outra parada. */
  const [navegando, setNavegando] = useState<{ de: ParadaBarco; para: ParadaBarco } | null>(null);
  const navegandoRef = useRef(false);
  navegandoRef.current = !!navegando;
  /** Dormindo na cama: a tela escurece enquanto a hora passa. */
  const [dormindo, setDormindo] = useState(false);
  /** A cama em que deitou (o gladiador aparece deitado nela) e o acordar (o nome do dia, espreguiçando). */
  const camaRef = useRef<[number, number] | null>(null);
  const [acordando, setAcordando] = useState(false);
  const [sementeSono, setSementeSono] = useState(0);
  /** O caderno do explorador aberto (com o que já foi anotado). */
  const [caderno, setCaderno] = useState<string[] | null>(null);
  // a MOCHILA: o save de agora (ou, no protótipo, o último save só para ver)
  const [saveDaMochila, setSaveDaMochila] = useState<SaveHistoria | null>(null);
  // o save que mostra o equipamento do gladiador (no protótipo, o último save, lido uma vez, só para ver)
  // (só no dev: #/roma-nova?equip=1 mostra um equipamento de teste, na memória)
  const [ultimoParaVer] = useState(() => (save ? null : import.meta.env.DEV && /[?&]equip=1/.test(window.location.hash) ? comEquipamentoDeTeste<Pick<SaveHistoria, 'raras' | 'vestidas' | 'emblemas'>>({ raras: [] }) : ultimoSave()));
  const saveDoEquip = save ?? saveDaMochila ?? ultimoParaVer;
  const cadernoRef = useRef(false);
  cadernoRef.current = !!caderno;
  /** Treinando no pátio do Ludus: a hora passa e no fim o Brutus anota. */
  const [treinando, setTreinando] = useState<Treino | null>(null);
  /** Desmaiou de madrugada: a tela apaga e acorda no Ludus. */
  const [desmaio, setDesmaio] = useState(false);
  const desmaioRef = useRef(false);
  const escolhendoRef = useRef(escolhendo);
  escolhendoRef.current = escolhendo;
  const esperaAte = useRef<number | null>(null);
  // o mapa grande (tocar no minimapa ou a tecla M) e a marca do destino (guardada no aparelho)
  // AS CENAS DA CIDADE: a primeira chegada num bairro grande (a câmera vai até lá, o nome, uma fala)
  const [cena, setCena] = useState<{ c: CenaCidade; fase: 'indo' | 'falando' | 'voltando' } | null>(null);
  const cenaRef = useRef(cena);
  cenaRef.current = cena;
  const cenasVistas = useRef<string[]>(lerCenas());
  // o Brutus mostra a forja, as habilidades e a sala das batalhas no próprio Ludus (depois do Ato 3; no protótipo, sempre)
  const [brutusLiberado] = useState(() => brutusJaMostrou(save));
  // correr (segurar o botão ou o Shift) e pular (botão ou espaço)
  const correrRef = useRef(false);
  // as esperas (o pulo, o desmaio, o barco) param se o jogador sair da Roma antes do fim
  const aoTempo = useEsperas();
  const pularAgora = () => {
    if (mapaRef.current || cadernoRef.current || cenaRef.current || conversaRef.current || escolhendoRef.current) return;
    const antes = estado.current;
    const depois = pular(antes);
    // (20/12) só guardou o pulo para quando pisar (ver pular): sem som agora
    if (depois !== antes && depois.pulo === antes.pulo) estado.current = depois;
    else if (depois !== antes) {
      estado.current = depois;
      tocar('esquiva');
      // lá no alto (o ninho, a moeda no toldo...): pulando de frente para ela, no meio do pulo já dá para ver
      const noAlto = pertoRoma(ro, { ...depois, pulo: PULO_MS / 2 });
      if (noAlto?.tipo === 'coisa' && noAlto.c.noAlto) {
        const c = noAlto.c;
        aoTempo(() => {
          if (conversaRef.current) return;
          tocar('pagina');
          anotar(c.id);
          setConversa({ id: c.id, falas: falasDaCoisa(c, estado.current) });
        }, PULO_MS / 2);
      }
    }
  };
  // A TROCA DE GLADIADOR (04/12/2026, o Lucas: "uma animaçãozinha rápida"): o que sai gira e some numa
  // nuvem de poeira, o que entra gira de volta, e o nome dele aparece em cima
  // ROMA EM 3D (teste): o mundo desenhado em 3D com cara de pixel (Mundo3D.tsx)
  const projetorRef = useRef<Projetor | null>(null);
  const giroRef = useRef(0);
  // enquanto o dedo segura uma direção, o giro fica TRAVADO no de quando começou (sem fazer curvinha)
  const giroTravado = useRef<number | null>(null);
  const travaDaSala = useRef<{ giro: number; ang: number } | null>(null);
  // (10/12/2026) o dedo (ou o botão direito) gira a câmera: Mundo3D conta os arrastos; quando muda, o controle
  // pega a frente nova da câmera na hora, mesmo segurando o joystick ("para cima" é sempre a frente da câmera)
  const arrastoRef = useRef(0);
  const arrastoVisto = useRef(0);
  // para onde o jogador quer ir (no mapa), para a câmera de dentro de casa seguir sem balançar com a parede
  const rumoRef = useRef<{ x: number; z: number } | null>(null);
  const [troca, setTroca] = useState<{ n: number; de: Heroi } | null>(null);
  useEffect(() => {
    if (!troca) return;
    const id = window.setTimeout(() => setTroca(null), 900);
    return () => window.clearTimeout(id);
  }, [troca]);
  const [mapaAberto, setMapaAberto] = useState(false);
  const [avisoDoMapa, setAvisoDoMapa] = useState(() => avisoDoMapaAgora());
  useEffect(() => {
    if (!avisoDoMapa) return;
    const id = window.setTimeout(() => setAvisoDoMapa(false), 9000);
    return () => window.clearTimeout(id);
  }, [avisoDoMapa]);
  useEffect(() => {
    if (!mapaAberto) return;
    // abriu o mapa: já sabe como, o aviso não volta mais
    mapaJaAberto();
    setAvisoDoMapa(false);
  }, [mapaAberto]);
  const mapaRef = useRef(mapaAberto);
  mapaRef.current = mapaAberto;
  // o mirante do Observatório (só na Roma 3D): enquanto está aberto, o gladiador fica parado
  const [mirante, setMirante] = useState<false | IdMirante>(false);
  const miranteRef = useRef(mirante);
  miranteRef.current = mirante;
  // O OBJETIVO DA HISTÓRIA (20/12/2026): dentro da história, o próximo lugar dela; sem marca no aparelho, a
  // bandeira do minimapa já começa lá (o GPS mostra o caminho)
  const [destinoDaHistoria] = useState(() => {
    if (!save || cenaHistoria) return null;
    const proximo = lugaresDaHistoria(save.capitulo, save.cena).proximo;
    const lugar = proximo ? LUGAR_NA_ROMA[proximo] : undefined;
    const texto = objetivoDaHistoria(proximo);
    return lugar && texto ? { texto, x: lugar.x, y: lugar.y } : null;
  });
  const [marca, setMarca] = useState<MarcaRoma | null>(() => (cenaHistoria ? null : lerMarca() ?? (destinoDaHistoria ? { x: destinoDaHistoria.x, y: destinoDaHistoria.y, andar: 'rua' } : null)));
  // A APRESENTAÇÃO (20/12/2026): só na primeira vez que a rua aparece (saindo de uma casa, não repete)
  const [apresentar, setApresentar] = useState(true);
  const andarInicial = useRef(s.andar);
  useEffect(() => {
    if (s.andar !== andarInicial.current) setApresentar(false);
  }, [s.andar]);
  const marcar = (m: MarcaRoma | null) => {
    if (chRef.current) return;
    setMarca(m);
    guardarMarca(m);
    tocar(m ? 'pagina' : 'clique');
  };

  const palcoRef = useRef<HTMLDivElement>(null);
  // Quantos quadradinhos cabem na largura: 16 com a tela deitada; com a tela em pé (o celular na vertical),
  // 10, para o gladiador e as pessoas não ficarem pequenos demais.
  const [larguraVisivel, setLarguraVisivel] = useState(VISIVEL);
  const larguraRef = useRef(larguraVisivel);
  larguraRef.current = larguraVisivel;
  const [alturaVisivel, setAlturaVisivel] = useState(VISIVEL * 0.62);
  const alturaRef = useRef(alturaVisivel);
  alturaRef.current = alturaVisivel;
  useEffect(() => {
    const el = palcoRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const medir = () => {
      if (el.clientWidth <= 0) return;
      const larg = el.clientHeight > el.clientWidth * 1.1 ? 10 : VISIVEL;
      setLarguraVisivel(larg);
      setAlturaVisivel((el.clientHeight / el.clientWidth) * larg);
    };
    medir();
    const ro2 = new ResizeObserver(medir);
    ro2.observe(el);
    return () => ro2.disconnect();
  }, []);

  /** Trocou de andar ou de sala: escurece um instante. */
  const trocou = () => setEscuro((n) => n + 1);

  // A câmera segue com suavidade, sem sair do mapa (numa sala menor que a tela, fica no meio).
  const [camera, setCamera] = useState<[number, number]>([0, 0]);
  const cam = useRef<[number, number] | null>(null);
  const andarAnterior = useRef<Andar>(s.andar);
  useEffect(() => {
    let ultimo = performance.now();
    let id = 0;
    const quadro = (agora: number) => {
      const dt = Math.min(50, agora - ultimo);
      ultimo = agora;
      // (23/12) lutando com uma ronda: a cidade fica quieta embaixo da luta (nem anda, nem redesenha)
      if (lutaRef.current?.ja) {
        id = requestAnimationFrame(quadro);
        return;
      }
      const esperando = esperaAte.current !== null;
      const e0 = entrada.current;
      const segurando = e0.cima || e0.baixo || e0.esq || e0.dir || Math.hypot(e0.vx ?? 0, e0.vy ?? 0) > 0.05;
      if (arrastoRef.current !== arrastoVisto.current) {
        arrastoVisto.current = arrastoRef.current;
        if (travaDaSala.current) travaDaSala.current = { ...travaDaSala.current, giro: giroRef.current };
        if (segurando) giroTravado.current = giroRef.current;
      }
      if (ehSala(estado.current.andar)) {
        // dentro de casa a câmera vira atrás dele: o controle pega o giro novo quando o dedo muda de direção
        const forte = Math.hypot(e0.vx ?? 0, e0.vy ?? 0) > 0.05;
        const ix = forte ? e0.vx! : (e0.dir ? 1 : 0) - (e0.esq ? 1 : 0);
        const iy = forte ? e0.vy! : (e0.baixo ? 1 : 0) - (e0.cima ? 1 : 0);
        travaDaSala.current = travarGiro(travaDaSala.current, giroRef.current, segurando && (ix || iy) ? Math.atan2(iy, ix) : null);
        giroTravado.current = travaDaSala.current?.giro ?? null;
      } else if (!segurando) giroTravado.current = null;
      else if (giroTravado.current === null) giroTravado.current = giroRef.current;
      const entradaGirada = girarEntrada(e0, giroTravado.current ?? giroRef.current);
      rumoRef.current = rumoDe(entradaGirada);
      const pausaAgora = paradoRef.current || !!lutaRef.current || !!conversaRef.current || !!escolhendoRef.current || navegandoRef.current || esperando || desmaioRef.current || cadernoRef.current || mapaRef.current || !!miranteRef.current || !!cenaRef.current;
      let novo = passoRoma(ro, estado.current, entradaGirada, dt, pausaAgora, correrRef.current);
      // (23/12) numa cena da história, o relógio fica parado (a noite do Ato 1 não vira dia, nem madrugada)
      if (chRef.current) novo = { ...novo, relogio: estado.current.relogio };
      // (23/12) NA RUA (o Fórum): fora dos limites da cena, volta um passo e diz por quê
      const cenaLimite = chRef.current;
      if (cenaLimite?.lugar.limites && foraDaCena(cenaLimite.lugar, novo) && !foraDaCena(cenaLimite.lugar, estado.current)) {
        novo = { ...novo, x: estado.current.x, y: estado.current.y, vel: { x: 0, y: 0 }, andando: false };
        entrada.current = { cima: false, baixo: false, esq: false, dir: false };
        if (!conversaRef.current) {
          conversaRef.current = { id: 'cena-fechado', falas: [] };
          setConversa({ id: 'cena-fechado', falas: [{ quem: 'narrador', texto: cenaLimite.lugar.porque.rua }] });
        }
      }
      // (23/12) AS RONDAS: andam (com as regras do mapa 2D) e, se uma encostar nele, começa a luta
      if (rondas.length > 0) {
        if (!pausaAgora) {
          tempoRondas.current += dt;
          const h = { x: novo.x, y: novo.y, andar: novo.andar, escondido: escondidoNaRoma(ro, novo.andar, novo.x, novo.y, novo.andando) };
          rondasRef.current = passoRondas(ro, rondas, rondasRef.current!, h, tempoRondas.current, dt);
          const pegou = chRef.current?.lutar ? rondaQuePegou(rondas, rondasRef.current!, h) : null;
          if (pegou) {
            tocar(pegou.pelasCostas ? 'escudoMetal' : 'pergunta');
            entrada.current = { cima: false, baixo: false, esq: false, dir: false };
            const l = { ...pegou, ja: false };
            lutaRef.current = l;
            setLuta(l);
            aoTempo(() => setLuta((x) => (x && x.id === l.id ? { ...x, ja: true } : x)), 650);
          }
        }
        const pessoas = { ...novo.pessoas };
        for (const p of rondas) {
          const r = rondasRef.current![p.id];
          const at = pessoas[p.id];
          if (r && at) pessoas[p.id] = { ...at, x: r.vencida ? -99 : r.x, y: r.vencida ? -99 : r.y, dir: r.dir, andando: r.andando };
        }
        novo = { ...novo, pessoas };
      }
      if (esperando) {
        const alvo = esperaAte.current!;
        const relogio = Math.min(alvo, novo.relogio + dt * ACELERA);
        novo = { ...novo, relogio };
        if (relogio >= alvo) esperaAte.current = null;
      }
      // a madrugada chegou com o gladiador na rua (sem estar esperando): desmaia e acorda no Ludus
      if (!esperando && !desmaioRef.current && eMadrugada(novo.relogio) && !eMadrugada(estado.current.relogio)) {
        desmaioRef.current = true;
        setDesmaio(true);
        tocar('pagina');
        aoTempo(() => {
          const acordou = acordarNoLudus(estado.current);
          estado.current = acordou;
          setS(acordou);
          trocou();
          desmaioRef.current = false;
          setDesmaio(false);
          setConversa({ id: 'desmaio', falas: falaDoDesmaio(diaDe(acordou.relogio), NOME_DO_HEROI[heroiDe(acordou)]) });
        }, 1700);
      }
      if (naSaida(ro, novo)) {
        const cenaAgora = chRef.current;
        if (cenaAgora && !podeSairPelaSala(ro, cenaAgora.lugar, novo).pode) {
          // presa na cena: volta um passo para dentro e diz por quê (uma vez, até fechar a fala)
          novo = { ...novo, x: estado.current.x, y: Math.min(estado.current.y, Math.floor(novo.y - 0.1) - 0.05), vel: { x: 0, y: 0 }, andando: false };
          entrada.current = { cima: false, baixo: false, esq: false, dir: false };
          if (!conversaRef.current) {
            conversaRef.current = { id: 'cena-fechado', falas: [] };
            setConversa({ id: 'cena-fechado', falas: [{ quem: 'narrador', texto: cenaAgora.lugar.porque.rua }] });
          }
        } else {
          novo = sairDaSala(ro, novo);
          trocou();
        }
      }
      estado.current = novo;
      setS(novo);
      const [w, h] = tamanhoDo(ro, novo.andar);
      const alturaTela = alturaRef.current;
      const centro = (tam: number, vis: number, alvo: number) => (tam <= vis ? (tam - vis) / 2 : Math.max(0, Math.min(tam - vis, alvo)));
      // numa cena da cidade, a câmera vai até o lugar (e volta devagar depois)
      const foco = cenaRef.current && cenaRef.current.fase !== 'voltando' ? cenaRef.current.c.foco : null;
      const alvoX = centro(w, larguraRef.current, (foco ? foco[0] : novo.x) - larguraRef.current / 2);
      const alvoY = centro(h, alturaTela, (foco ? foco[1] : novo.y - 0.6) - alturaTela / 2);
      const pula = andarAnterior.current !== novo.andar;
      andarAnterior.current = novo.andar;
      const c = !pula && cam.current ? cam.current : [alvoX, alvoY];
      const k = Math.min(1, dt / (cenaRef.current ? 520 : 140));
      cam.current = [c[0]! + (alvoX - c[0]!) * k, c[1]! + (alvoY - c[1]!) * k];
      setCamera(cam.current);
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [ro]);

  // chegou num bairro grande pela primeira vez: começa a cena
  useEffect(() => {
    if (ch || cena || conversa || aberto || escolhendo || mapaAberto || esperaAte.current !== null) return;
    const c = cenaAqui(s.x, s.y, s.andar, cenasVistas.current) ?? licaoAqui(s.x, s.y, s.andar, cenasVistas.current, heroiDe(s), brutusLiberado) ?? ondasAqui(s.x, s.y, s.andar, cenasVistas.current, heroiDe(s), !!onOndas);
    if (!c) return;
    cenasVistas.current = [...cenasVistas.current, c.id];
    guardarCenas(cenasVistas.current);
    entrada.current = { cima: false, baixo: false, esq: false, dir: false };
    setCena({ c: { ...c, falas: falasDaCena(c, heroiDe(estado.current)) }, fase: 'indo' });
    tocar('trombeta');
  });
  // o nome do lugar da cena fica uns 2 segundos na faixa de cima
  const [tituloDaCena, setTituloDaCena] = useState<string | null>(null);
  const idDaCena = cena?.c.id ?? null;
  useEffect(() => {
    if (!idDaCena) return;
    setTituloDaCena(idDaCena);
    const id = window.setTimeout(() => setTituloDaCena(null), 2200);
    return () => window.clearTimeout(id);
  }, [idDaCena]);
  useEffect(() => {
    if (!cena) return;
    if (cena.fase === 'indo') {
      const id = window.setTimeout(() => setCena((v) => (v ? { ...v, fase: 'falando' } : v)), menosMovimento() ? 250 : 1600);
      return () => window.clearTimeout(id);
    }
    if (cena.fase === 'voltando') {
      // a última lição do Brutus deixa a porta da sala das batalhas marcada no mapa (se não tiver outra marca)
      if (cena.c.id === 'brutus-batalhas' && !lerMarca()) marcar(MARCA_BATALHAS);
      // a lição das Ondas deixa o Coliseu marcado (a porta grande)
      if (cena.c.id === 'brutus-ondas' && !lerMarca()) marcar(MARCA_COLISEU);
      const id = window.setTimeout(() => setCena(null), menosMovimento() ? 200 : 1000);
      return () => window.clearTimeout(id);
    }
  }, [cena]);

  // O GPS: o caminho até a marca, refeito a cada quadradinho andado (ou caminho aberto)
  const qx = Math.floor(s.x);
  const qy = Math.floor(s.y);
  const rota = useMemo(() => {
    if (!marca) return null;
    const de = ondeNaCidade(ro, s);
    return de ? rotaGps(ro, s, de, marca) : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ro, marca, qx, qy, s.andar, s.abertos]);

  // chegou na marca (ou na porta do prédio marcado): ela some sozinha
  useEffect(() => {
    if (!marca) return;
    const aqui = ondeNaCidade(ro, s);
    if (!aqui || aqui.andar !== marca.andar || s.andar.startsWith('sala:')) return;
    const fim = rota && !rota.troca ? rota.pontos[rota.pontos.length - 1] : undefined;
    const perto = Math.hypot(aqui.x - marca.x - 0.5, aqui.y - marca.y - 0.8) < 1.6 || (fim && Math.hypot(aqui.x - fim.x, aqui.y - 0.3 - fim.y) < 1.2);
    if (perto) {
      tocar('fanfarra');
      marcar(null);
    }
  });

  /** Guarda os objetos (fora do save) e tira da cidade o que já foi pego. */
  const mudarObjetos = (e: EstadoObjetos) => {
    objetosRef.current = e;
    setObjetos(e);
    guardarObjetos(e);
    estado.current = { ...estado.current, pegos: pegos(e) };
    setS(estado.current);
  };
  /** Quem é o dono da casa (ou do canto, como o da Lívia na Biblioteca) onde o gladiador está, e se está em casa agora. */
  const ctxAgora = () => {
    const d = donoDoLugar(ro, estado.current.andar, Math.floor(estado.current.x), Math.floor(estado.current.y));
    return contexto(heroiDe(estado.current), d, !!d && donoEmCasa(ro, estado.current, d), estado.current.relogio);
  };
  /** Mostra o que um objeto da história fez: a luneta, o "de perto" ou a conversa (com o retrato do dono). */
  const mostrar = (r: Resultado) => {
    if (r.e !== objetosRef.current) mudarObjetos(r.e);
    if (r.pegou) tocar('pegar');
    if (r.luneta) return void setLuneta(vistaDaLuneta(horaDe(estado.current.relogio), heroiDe(estado.current)));
    if (r.dePerto) return void setDePerto(r.dePerto);
    if (!r.falas.length) return;
    if (!r.pegou) tocar('pagina');
    const quem = r.pessoa ?? (r.dono ? DONOS[r.dono].pessoa : undefined);
    const p = quem ? ro.pessoas.find((q) => q.id === quem) : undefined;
    setConversa({ id: `objetos-${Date.now()}`, falas: r.falas, quem: p?.quem, visual: p?.visual });
  };

  /** O que o botão de usar está mostrando agora (o último desenho). */
  const alvoMostrado = useRef<AlvoRoma | null>(null);
  /** Usar o que está na frente. `outraDirecao`: na escada do andar do meio, o botão pequeno (DESCER). */
  const interagir = (outraDirecao = false) => {
    if (mapaRef.current || cenaRef.current) return;
    if (conversaRef.current || escolhendoRef.current || cadernoRef.current || navegandoRef.current || esperaAte.current !== null) return;
    // (21/12, a Sofia: "encostei numa porta e fui parar nos esgotos") o botão usa o que ele MOSTRA: num aparelho
    // lento, entre o desenho do botão e o toque, ele escorregava e a porta virava o bueiro do lado
    const alvo = escolherAlvo(ro, estado.current, alvoMostrado.current, pertoRoma(ro, estado.current));
    if (!alvo || (outraDirecao && !(alvo.tipo === 'passagem' && alvo.outra))) return;
    desbloquear();
    // (23/12) NUMA CENA DA HISTÓRIA: a saída da cena, ou um caminho fechado (com o porquê)
    const naCena = chRef.current;
    const barreira = naCena ? barreiraDoAlvo(naCena.lugar, estado.current, alvo) : null;
    if (naCena && barreira?.tipo === 'saida') {
      sairDaCena();
      return;
    }
    if (barreira?.tipo === 'fechado') {
      tocar('pagina');
      entrada.current = { cima: false, baixo: false, esq: false, dir: false };
      setConversa({ id: 'cena-fechado', falas: [{ quem: 'narrador', texto: barreira.texto }] });
      return;
    }
    // os objetos da história primeiro: devolver ou entregar a quem é dono, e os pontos da casa e do quarto da Lívia
    const daHistoria = alvo.tipo === 'pessoa' ? falarCom(alvo.p.id, objetosRef.current, heroiDe(estado.current), horaDe(estado.current.relogio)) : alvo.tipo === 'coisa' && alvo.c.historia && !alvo.c.guardado ? usarPonto(alvo.c.historia, objetosRef.current, ctxAgora()) : null;
    if (daHistoria) return void mostrar(daHistoria);
    // os pedidos da beira do rio (o Lino e as páginas, a Túlia e o pão do faroleiro): tarefas.ts
    const tarefa = alvo.tipo === 'pessoa' ? tarefaComPessoa(lerTarefas(), alvo.p.id) : alvo.tipo === 'coisa' && !alvo.c.guardado ? tarefaComCoisa(lerTarefas(), alvo.c.id) : null;
    if (tarefa) {
      guardarTarefas(tarefa.e);
      tocar(tarefa.fechou ? 'fanfarra' : 'pagina');
      const p = alvo.tipo === 'pessoa' ? alvo.p : undefined;
      setConversa({ id: `tarefa-${Date.now()}`, falas: tarefa.falas.map((f): Fala => (f.dela && p ? { quem: p.quem, nome: p.nome, texto: f.texto } : { quem: 'narrador', texto: f.texto })), quem: p?.quem, visual: p?.visual });
      return;
    }
    if (alvo.tipo === 'pessoa' && alvo.p.id === 'taurino' && onForja) {
      // o ferreiro do Ludus abre a ÁRVORE DE BRONZE na parede da forja
      tocar('martelo');
      onForja(heroiDe(estado.current));
    } else if (alvo.tipo === 'pessoa' && estado.current.voltam?.includes(alvo.p.id)) {
      // um foragido que voltou ao beco: agradece e pede a próxima missão (fica ouvida no aparelho)
      tocar('pagina');
      const proxima = missaoAgora(alvo.p.id, lerMissoes());
      if (proxima) ouvirPedido(idDaMissao(proxima));
      const falas = falasDaVolta(alvo.p.id, alvo.p.quem, alvo.p.nome, lerMissoes()) ?? alvo.p.falas;
      setConversa({ id: `volta-${alvo.p.id}`, falas, quem: alvo.p.quem, visual: alvo.p.visual });
    } else if (alvo.tipo === 'pessoa' && alvo.p.id === 'glauco') {
      // o Glauco muda de assunto depois que você ajuda a Garoa (ele leva os caixotes dela)
      tocar('pagina');
      setConversa({ id: alvo.p.id, falas: falasDoGlauco(lerMissoes(), alvo.p.falas).map((f) => (f.quem === alvo.p.quem ? { ...f, nome: alvo.p.nome } : f)), quem: alvo.p.quem, visual: alvo.p.visual });
    } else if (alvo.tipo === 'pessoa') {
      tocar('pagina');
      // o nome de quem fala aparece na própria caixa de fala (sem plaquinha solta em cima da pessoa)
      // o nome e o desenho de quem fala são os da própria pessoa (só nas falas dela)
      setConversa({ id: alvo.p.id, falas: alvo.p.falas.map((f) => (f.quem === alvo.p.quem ? { ...f, nome: alvo.p.nome } : f)), quem: alvo.p.quem, visual: alvo.p.visual });
    } else if (alvo.tipo === 'coisa' && alvo.c.id === 'gongo-ondas' && onOndas) {
      tocar('portao');
      onOndas(heroiDe(estado.current));
    } else if (alvo.tipo === 'coisa' && alvo.c.id === 'gongo-ondas' && !save) {
      // 11/12/2026 (o Lucas: "bota também de protótipo a onda"): no protótipo (sem save) o gongo abre as
      // Ondas com um save de teste, que não grava nada; no fim volta para a arena
      tocar('portao');
      setOndasTeste(heroiDe(estado.current));
    } else if (alvo.tipo === 'coisa' && alvo.c.id === 'quadro-brutus' && onQuadro) {
      tocar('pagina');
      onQuadro();
    } else if (alvo.tipo === 'coisa' && alvo.c.reviver && onReviver) {
      // o mosaico de um chefão vencido: escolhe se revive a luta
      tocar('selecionar');
      setEscolhendo({ reviver: alvo.c.reviver });
    } else if (alvo.tipo === 'coisa' && alvo.c.barco) {
      tocar('selecionar');
      setEscolhendo({ barco: alvo.c.barco });
    } else if (alvo.tipo === 'coisa' && alvo.c.treino) {
      tocar('selecionar');
      setTreinando(alvo.c.treino);
      setDormindo(false);
      esperaAte.current = relogioAte(estado.current.relogio, proximasHoras(estado.current.relogio)[0]!);
    } else if (alvo.tipo === 'coisa' && alvo.c.missao) {
      // a coisa que um foragido pediu: antes do pedido é só uma coisa estranha; depois, fecha a missão
      const m = missaoDe(alvo.c.missao);
      const feitas = lerMissoes();
      const conheceu = !!m && jaPediu(m, estado.current.achados ?? [], lerPedidas(), feitas);
      const feita = feitas.includes(alvo.c.missao);
      if (m && conheceu && !feita) {
        const agora = fazerMissao(alvo.c.missao);
        tocar('portao');
        // o foragido volta ao beco para pedir a próxima (ou some de vez, depois da 3ª)
        estado.current = { ...estado.current, voltam: foragidosQueVoltam(estado.current.achados ?? [], agora) };
        if (m.abre && !estado.current.abertos?.includes(m.abre)) {
          estado.current = { ...estado.current, abertos: [...(estado.current.abertos ?? []), m.abre] };
          guardarCaminhos(heroiDe(estado.current), estado.current.abertos ?? []);
        }
        setS(estado.current);
        const premio = premioDaMissao(m);
        if (premio) onAchou?.(premio);
      } else tocar('pagina');
      setConversa({ id: alvo.c.id, falas: m ? falasDaMissao(m, conheceu, feita) : alvo.c.falas });
    } else if (alvo.tipo === 'coisa' && alvo.c.caixaImagens) {
      setCaixaLigada(true);
    } else if (alvo.tipo === 'coisa' && alvo.c.jogo === 'xadrez') {
      tocar('selecionar');
      entrada.current = { cima: false, baixo: false, esq: false, dir: false };
      setXadrez(alvo.c.falas[0]?.texto ?? '');
    } else if (alvo.tipo === 'coisa' && alvo.c.mirante) {
      // A LUNETA DO MIRANTE (lunetas.ts): olha a cidade lá de cima, com zoom; o caderno anota como as outras coisas
      tocar('passos');
      if (vaiProCaderno(alvo.c.id)) anotar(alvo.c.id);
      entrada.current = { cima: false, baixo: false, esq: false, dir: false };
      setMirante(alvo.c.mirante);
    } else if (alvo.tipo === 'coisa' && alvo.c.bauDe) {
      // o baú do gladiador, no quarto dele: guardar, a coleção e o equipamento (bau.ts)
      tocar('portao');
      mudarObjetos(abriuOBau(objetosRef.current));
      setSaveDaMochila(save ?? ultimoSave());
      setBauAberto(alvo.c.bauDe);
    } else if (alvo.tipo === 'coisa' && alvo.c.guardado) {
      tocar('portao');
      setAberto(semOsPegos(alvo.c.guardado, objetosRef.current));
    } else if (alvo.tipo === 'coisa') {
      tocar('pagina');
      // (14/12) a coisa fechada das tarefas dos bairros abre com o que já está no caderno (as curiosidades achadas)
      const falas = falasDaCoisa(alvo.c, alvo.c.fechadaAte ? { ...estado.current, achados: [...(estado.current.achados ?? []), ...lerCaderno()] } : estado.current);
      // o caderno anota (o Refúgio só depois de aberto)
      if (vaiProCaderno(alvo.c.id) && falas === alvo.c.falas) anotar(alvo.c.id);
      setConversa({ id: alvo.c.id, falas });
    } else if (alvo.tipo === 'descanso') {
      tocar('selecionar');
      camaRef.current = alvo.d.cama ? [Math.floor(alvo.d.x), Math.floor(alvo.d.y)] : null;
      setEscolhendo(alvo.d.cama ? 'cama' : 'banco');
    } else if (alvo.tipo === 'obstaculo') {
      const r = abrirObstaculo(estado.current, alvo.o);
      tocar(r.abriu ? 'portao' : 'pagina');
      estado.current = r.s;
      setS(r.s);
      if (r.abriu) guardarCaminhos(heroiDe(r.s), r.s.abertos ?? []);
      if (r.falas.length) setConversa({ id: alvo.o.id, falas: r.falas });
    } else if (alvo.tipo === 'elevador') {
      entrada.current = { cima: false, baixo: false, esq: false, dir: false };
      if (alvo.e.foraDeServico) {
        tocar('pagina');
        setConversa({ id: alvo.e.id, falas: [{ quem: 'narrador', texto: alvo.e.foraDeServico }] });
      } else {
        tocar('clique');
        setElevador({ e: alvo.e, de: alvo.andar });
      }
    } else if (alvo.tipo === 'passagem' && ehEscadaDaCasa(ro, outraDirecao && alvo.outra ? alvo.outra.g : alvo.g) && !menosMovimento()) {
      // a escada da casa: ele anda até ela e sobe (ou desce) os degraus em 3D
      const g = outraDirecao && alvo.outra ? alvo.outra.g : alvo.g;
      const sobe = outraDirecao && alvo.outra ? alvo.outra.sobe : alvo.sobe;
      entrada.current = { cima: false, baixo: false, esq: false, dir: false };
      const pe = g.a.andar === estado.current.andar ? g.a : g.b;
      tocar('degrau');
      setNaEscada({ g, ex: pe.x, ey: pe.y - 1, fase: 'indo', t0: performance.now(), sobe, de: { x: estado.current.x, y: estado.current.y } });
    } else if (alvo.tipo === 'passagem') {
      tocar(alvo.g.tipo === 'bueiro' ? 'escudoMetal' : 'passos');
      const novo = atravessar(estado.current, outraDirecao && alvo.outra ? alvo.outra.g : alvo.g);
      estado.current = novo;
      setS(novo);
      trocou();
    } else {
      tocar('portao');
      const novo = alvo.predio.tipo === 'pequeno' ? entrarNoPredio(estado.current, alvo.predio) : entrarNaSala(ro, estado.current, alvo.predio);
      estado.current = novo;
      setS(novo);
      if (alvo.predio.tipo !== 'pequeno') trocou();
    }
  };
  // a escada: um quadro de cada vez; no fim do `indo`, troca de andar; no fim do `chegando`, devolve o jogo
  useEffect(() => {
    if (!naEscada) return;
    let id = 0;
    let passo = -1;
    const quadro = () => {
      const t = (performance.now() - naEscada.t0) / TEMPO_DA_ESCADA[naEscada.fase];
      // um toc em cada degrau pisado (de dois em dois, para não virar metralhadora)
      const nosDegraus = naEscada.fase === 'indo' ? (t - 0.22) / 0.78 : 1 - t / 0.75;
      const k = nosDegraus > 0 && nosDegraus < 1 ? Math.floor(nosDegraus * 6) : -1;
      if (k >= 0 && k !== passo) {
        passo = k;
        tocar('degrau');
      }
      if (t >= 1) {
        if (naEscada.fase === 'indo') {
          const novo = { ...atravessar(estado.current, naEscada.g), dir: 'baixo' as const };
          estado.current = novo;
          setS(novo);
          setNaEscada({ ...naEscada, fase: 'chegando', t0: performance.now() });
        } else setNaEscada(null);
        return;
      }
      setQuadroEscada(t);
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [naEscada]);
  /** Trocar de gladiador: a fila Cassius, Octavius, Helios. */
  const trocar = () => {
    if (conversaRef.current || escolhendoRef.current || cadernoRef.current || navegandoRef.current || esperaAte.current !== null) return;
    tocar('selecionar');
    if (herois.length < 2) return;
    const agora = herois.indexOf(heroiDe(estado.current));
    const novo = trocarHeroi(estado.current, herois[(agora + 1) % herois.length]);
    estado.current = novo;
    setS(novo);
    setTroca((t) => ({ n: (t?.n ?? 0) + 1, de: heroiDe({ ...novo, quem: herois[agora] }) }));
    tocar('esquiva');
    guardarCaminhos(heroiDe(novo), novo.abertos ?? []);
  };
  const interagirRef = useRef(interagir);
  interagirRef.current = interagir;
  /** O retrato de quem fala: o desenho da pessoa da rua (se é ela), o dos heróis e personagens, ou nada. */
  const retratoDe = (f: Fala) => {
    if (f.quem === 'narrador') return null;
    if (conversaRef.current?.visual && f.quem === conversaRef.current.quem) return <PessoaDesenhada v={conversaRef.current.visual} espelhar={false} />;
    if (f.quem === 'povo') return null;
    return <Retrato quem={f.quem} />;
  };
  /** (23/12) Ganhou a luta com a ronda: ela some e fica vencida (no CONTINUAR também), e a cidade volta a andar. */
  const venceuRonda = (id: string) => {
    rondasRef.current = vencerRonda(rondasRef.current!, id);
    entrada.current = { cima: false, baixo: false, esq: false, dir: false };
    const ponto = pontoDaCena(id);
    const naCena = chRef.current;
    const e = estadoCenaRef.current;
    if (ponto && naCena && e) {
      const depois = verNaCena(e, ponto);
      estadoCenaRef.current = depois;
      setEstadoCena(depois);
      naCena.onVistos?.([...depois.vistos]);
    }
    lutaRef.current = null;
    setLuta(null);
  };
  // a luta (feita uma vez por luta: a cidade redesenha, a luta não). A tela da História mostra no quadro dela; sem
  // isso, por cima de tudo
  const noDaLuta = useMemo(() => (luta?.ja && ch?.lutar ? ch.lutar(luta.inimigo, luta.pelasCostas, () => venceuRonda(luta.id)) : null), [luta?.ja, luta?.id]);
  useEffect(() => {
    chRef.current?.mostrarLuta?.(noDaLuta);
  }, [noDaLuta]);
  const telaDaLuta = noDaLuta && !ch?.mostrarLuta ? createPortal(<div className="fixed inset-0 z-[90] overflow-y-auto bg-[#0c0a10]" role="dialog" aria-modal="true" aria-label="Luta">{noDaLuta}</div>, document.body) : null;
  /** Usou a saída da cena: com o que precisava visto, o roteiro segue (uma vez só); antes, o objetivo de novo. */
  const sairDaCena = () => {
    const naCena = chRef.current;
    const e = estadoCenaRef.current;
    if (!naCena || !e) return;
    const r = tentarSair(naCena.mundo, e);
    if (!r.sai) {
      if (e.fim) return;
      tocar('pagina');
      entrada.current = { cima: false, baixo: false, esq: false, dir: false };
      // RASCUNHO
      setConversa({ id: 'cena-fechado', falas: [{ quem: 'narrador', texto: `Ainda não. ${naCena.mundo.objetivo}` }] });
      return;
    }
    estadoCenaRef.current = r.e;
    setEstadoCena(r.e);
    entrada.current = { cima: false, baixo: false, esq: false, dir: false };
    tocar('portao');
    trocou();
    aoTempo(() => naCena.onFim(), 500);
  };
  const fimDaConversa = () => {
    const c = conversaRef.current;
    // (23/12) um ponto da cena da história: fica visto (para a saída e para o CONTINUAR) e, se tem segredo, ganha
    const ponto = c ? pontoDaCena(c.id) : null;
    const naCena = chRef.current;
    if (ponto && naCena && montada.pontos.includes(ponto) && estadoCenaRef.current) {
      const antes = estadoCenaRef.current;
      const depois = verNaCena(antes, ponto);
      if (depois !== antes) {
        estadoCenaRef.current = depois;
        setEstadoCena(depois);
        naCena.onVistos?.([...depois.vistos]);
        if (montada.segredos[ponto]) naCena.onSegredo?.(montada.segredos[ponto]!);
        if (saidaAberta(naCena.mundo, depois) && !saidaAberta(naCena.mundo, antes)) tocar('fanfarra');
      }
    }
    if (c) {
      estado.current = marcarVistoRoma(estado.current, c.id);
      // achou um foragido ou um segredo: some da rua e vai para o save
      if (daPremio(c.id) && !estado.current.achados?.includes(c.id)) {
        estado.current = { ...estado.current, achados: [...(estado.current.achados ?? []), c.id] };
        tocar('vitoria');
        onAchou?.(c.id);
      }
      setS(estado.current);
    }
    setConversa(null);
  };
  const irDeBarco = (de: ParadaBarco, para: ParadaBarco) => {
    setEscolhendo(false);
    tocar('portao');
    setNavegando({ de, para });
    aoTempo(() => {
      estado.current = chegarDeBarco(estado.current, de, para);
      setS(estado.current);
      setNavegando(null);
      setConversa({ id: `barco-${para}`, falas: [{ quem: 'feirante', nome: 'Glauco, o barqueiro', texto: FALA_DA_CHEGADA[para] }], quem: 'feirante', visual: VISUAIS.glauco });
    }, 2400);
  };
  const esperar = (hora: Hora | null) => {
    const naCama = escolhendo === 'cama';
    setEscolhendo(false);
    if (!hora) return;
    tocar('pagina');
    setDormindo(naCama);
    if (naCama) setSementeSono((n) => n + 1);
    esperaAte.current = relogioAte(estado.current.relogio, hora);
  };

  // Teclado: setas ou WASD para andar; E, Z, espaço ou Enter para usar.
  useEffect(() => {
    const muda = (ev: KeyboardEvent, valor: boolean) => {
      if (paradoRef.current) return;
      const k = ev.key.toLowerCase();
      const mapa: Record<string, keyof EntradaMundo> = { arrowup: 'cima', w: 'cima', arrowdown: 'baixo', s: 'baixo', arrowleft: 'esq', a: 'esq', arrowright: 'dir', d: 'dir' };
      if (mapaRef.current) {
        entrada.current = { cima: false, baixo: false, esq: false, dir: false };
        return;
      }
      if (k === 'shift') {
        correrRef.current = valor;
        return;
      }
      if (valor && k === ' ' && !ev.repeat && !conversaRef.current && !escolhendoRef.current) {
        ev.preventDefault();
        pularAgora();
        return;
      }
      if (valor && k === 'm' && !ev.repeat && !conversaRef.current && !escolhendoRef.current && !cenaRef.current && !chRef.current) {
        setMapaAberto(true);
        return;
      }
      if (mapa[k]) {
        ev.preventDefault();
        entrada.current = { ...entrada.current, [mapa[k]!]: valor };
      } else if (valor && !conversaRef.current && !escolhendoRef.current && (k === 'e' || k === 'z' || k === 'enter')) {
        ev.preventDefault();
        interagirRef.current();
      } else if (valor && !conversaRef.current && !escolhendoRef.current && k === 'q') {
        // a outra direção da escada do andar do meio (o botão pequeno de DESCER)
        ev.preventDefault();
        interagirRef.current(true);
      }
    };
    const desce = (ev: KeyboardEvent) => muda(ev, true);
    const sobe = (ev: KeyboardEvent) => muda(ev, false);
    window.addEventListener('keydown', desce);
    window.addEventListener('keyup', sobe);
    return () => {
      window.removeEventListener('keydown', desce);
      window.removeEventListener('keyup', sobe);
    };
  }, []);

  const esperando = esperaAte.current !== null;
  const diaAgora = diaDe(s.relogio);
  useEffect(() => guardarDia(diaAgora), [diaAgora]);
  // acabou o treino: o Brutus anota no quadro
  useEffect(() => {
    if (!treinando || esperando) return;
    const quem = heroiDe(estado.current);
    const n = contarTreino(quem);
    tocar('pagina');
    setConversa({ id: `treino-${treinando}`, falas: falaDoTreino(treinando, n, NOME_DO_HEROI[quem]) });
    setTreinando(null);
  }, [treinando, esperando]);
  // acabou o sono: levanta, espreguiça e aparece o nome do dia
  useEffect(() => {
    if (!dormindo || esperando) return;
    setDormindo(false);
    setAcordando(true);
    tocar('selecionar');
  }, [dormindo, esperando]);
  useEffect(() => {
    if (!acordando) return;
    const t = window.setTimeout(() => setAcordando(false), 2600);
    return () => window.clearTimeout(t);
  }, [acordando]);
  const alvo = conversa || aberto || caixaLigada || xadrez !== null || elevador || naEscada || dePerto || luneta || escolhendo || esperando || acordando ? null : pertoRoma(ro, s);
  // na escada: onde o gladiador está agora (o 3D mostra ele nos degraus) e o escuro por cima da tela
  const passoEscada = naEscada ? passoNaEscada(naEscada.ex, naEscada.ey, naEscada.fase === 'indo', naEscada.fase === 'indo' ? naEscada.sobe : !naEscada.sobe, Math.min(1, (performance.now() - naEscada.t0) / TEMPO_DA_ESCADA[naEscada.fase]), naEscada.de) : null;
  // O EQUIPAMENTO de quem anda agora (16/12/2026): a peça vestida e os emblemas (do save; no protótipo, do último save, só para ver)
  const equipAgora = equipamentoDe(saveDoEquip, heroiDe(s));
  const sVisto = passoEscada ? { ...s, x: passoEscada.x, y: passoEscada.y, dir: passoEscada.dir, andando: true, correndo: false } : s;
  const rotulo = rotuloDoAlvo(ro, alvo, s);
  // (21/12) o botão usa o que ele mostra (ver interagir)
  alvoMostrado.current = alvo;
  // OS ÍCONES DO QUE DÁ PARA USAR (interativos.ts): as 1 a 3 coisas mais perto, a poucos passos
  const pertinhos = (conversa || aberto || caixaLigada || xadrez !== null || elevador || naEscada || dePerto || luneta || escolhendo || esperando || acordando || cena || mirante || mapaAberto || caderno) ? [] : interativosPerto(ro, s);
  const dentro = dentroDe(ro, s);
  // SÓ 3D (07/12/2026, o Lucas: "não vai ser mais 2D, é só 3D agora"): a rua, os telhados, o esgoto e as salas
  const em3D = true;
  const [vx0, vy0, vx1, vy1] = [camera[0] - 4, camera[1] - 4, camera[0] + larguraVisivel + 4, camera[1] + alturaVisivel + 4];
  const visivel = (x0: number, y0: number, x1: number, y1: number) => x1 > vx0 && x0 < vx1 && y1 > vy0 && y0 < vy1;
  const sala = ehSala(s.andar) ? ro.salas[s.andar.slice(5)] : undefined;
  const naRua = s.andar === 'rua' || s.andar === 'telhado';
  const luz = luzDoDia(s.relogio);
  // as três estrelas pintadas onde tem segredo (só as que ainda não foram achadas)
  const estrelas = s.andar === 'rua' && !dentro ? ro.coisas.filter((c) => c.segredo && c.andar === 'rua' && aindaLa(c, s)) : [];
  const centroDoFarol = useMemo<[number, number] | null>(() => {
    const f = ro.predios.find((p) => p.id === 'farol');
    return f ? [f.x + f.w / 2, (f.y + baseDe(f)) / 2] : null;
  }, [ro]);
  // as luzes da noite: os lampiões, as lanternas da loja das lamparinas e o fogo de Vesta
  const luzes: [number, number][] = [
    ...ro.enfeites.filter((e) => e.tipo === 'lampiao').map((e) => [e.x + 0.5, e.y - 1.4] as [number, number]),
    ...ro.predios.filter((p) => p.jeito === 'lamparinas').flatMap((p) => [0.25, 0.75].map((f) => [p.x + p.w * f, baseDe(p) - 1.6] as [number, number])),
    ...ro.predios.filter((p) => p.jeito === 'vesta').map((p) => [p.x + p.w / 2, baseDe(p) - 0.6] as [number, number]),
    // a lanterna ao lado de cada porta em que dá para entrar
    ...ro.predios.filter((p) => p.lanterna && p.porta !== undefined).map((p) => [p.porta! + 1.35, baseDe(p) - 1.2] as [number, number]),
  ];
  /** Onde um ponto do mapa aparece na tela (em %), e o quanto ele encolhe na câmera inclinada. */
  const naTelaAgora = (x: number, y: number) => projetorRef.current?.(x, y) ?? { x: -50, y: -50, s: 1 };
  const heroiNaTela = naTelaAgora(s.x, s.y - 0.6);
  // duas pessoas conversando perto do gladiador (um balão em cima de quem fala)
  const papo = conversa || cena || mirante || esperando || navegando ? null : papoAgora(ro, s);

  return (
    <main className="tela-jogo mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-2 p-2 sm:p-4">
      {/* (21/12, a Sofia: "fica o tempo todo no topo") o aviso do mapa só nas primeiras vezes, uns segundos */}
      {!onSair && !ch && !mirante && !elevador && !ondasTeste && avisoDoMapa && !mapaAberto && <p className="faixa-jogo font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">{dica('ROMA - TOQUE NO MAPA PARA ABRIR')}</p>}
      <div className="area-jogo relative flex flex-col gap-2">
        {/* AS ONDAS NO PROTÓTIPO: por cima de tudo; no fim volta para a arena */}
        {ondasTeste && (
          <div className="fixed inset-0 z-[900] flex items-center justify-center overflow-y-auto bg-[#0c0a10]">
            <div className="w-full max-w-5xl">
              <Suspense fallback={null}>
                <OndasDoPrototipo quem={ondasTeste} onFim={() => setOndasTeste(null)} />
              </Suspense>
            </div>
          </div>
        )}
        <div ref={palcoRef} className="pixel-box mundo-aberto relative w-full select-none overflow-hidden bg-[#141a26]" style={{ touchAction: 'none' }}>
          {em3D && (
            <Suspense fallback={null}>
              <Mundo3D key={s.andar === 'rua' ? 'rua' : s.andar} ro={ro} s={sVisto} trilha={rota && rota.andar === s.andar ? rota.pontos : null} naEscada={passoEscada?.alt ?? null} noElevador={!!elevador} alturaVisivel={alturaVisivel} projetorRef={projetorRef} giroRef={giroRef} arrastoRef={arrastoRef} rumoRef={rumoRef} mirante={mirante} onSairMirante={() => setMirante(false)} foco={cena && cena.fase !== 'voltando' ? cena.c.foco : null} conversando={!!conversa || !!aberto || !!elevador} deitado={dormindo && esperando ? camaRef.current : null} espreguica={acordando} troca={troca?.n ?? 0} equip={equipAgora} apresentar={apresentar} />
            </Suspense>
          )}
          {/* (21/12) o que dá para usar a poucos passos: um ícone pequeno em pixel em cima de cada coisa (IconesPerto.tsx) */}
          {em3D && !mirante && pertinhos.length > 0 && <IconesPerto itens={pertinhos} atual={alvo ? chaveDoAlvo(alvo) : null} projetorRef={projetorRef} />}
          {/* os objetos da história: um brilhinho dourado só de perto (BrilhoDosObjetos.tsx) */}
          {em3D && !mirante && !conversa && <BrilhoDosObjetos ro={ro} s={s} objetos={objetos} projetorRef={projetorRef} />}
          {/* os easter eggs: sem "!", só um brilho fraco piscando quando o gladiador chega perto */}
          {!mirante && !conversa &&
            ro.coisas
              .filter((c) => c.escondida && c.andar === s.andar && Math.hypot(c.x + 0.5 - s.x, c.y + 0.5 - s.y) < 4.5 && aindaLa(c, s))
              .map((c) => {
                const p = em3D ? projetorRef.current?.(c.x + 0.5, c.y + 0.5, c.noAlto ? 1.9 : 0.6) : naTelaAgora(c.x + 0.5, c.y - (c.noAlto ? 1.5 : 0));
                return p ? <span key={c.id} className="brilho-curioso pointer-events-none absolute z-[19] block h-[5px] w-[5px] bg-[#fff6c8]" style={{ left: `${p.x}%`, top: `${p.y}%`, transform: 'translate(-50%, -50%) rotate(45deg)' }} aria-hidden /> : null;
              })}
          {/* A TROCA DE GLADIADOR no 3D: o que saiu gira e some, a poeira sobe dos pés e o nome de quem entrou */}
          {troca && (() => {
            const pe = projetorRef.current?.(s.x, s.y, 0);
            const cabeca = projetorRef.current?.(s.x, s.y, 2.2);
            if (!pe || !cabeca) return null;
            const alto = Math.max(4, pe.y - cabeca.y);
            return (
              <div key={`troca-${troca.n}`} className="pointer-events-none absolute z-[18]" style={{ left: `${pe.x}%`, top: `${cabeca.y}%`, height: `${alto}%`, aspectRatio: '1 / 1', transform: 'translateX(-50%)' }} aria-hidden>
                <div className="roma-troca-sai absolute inset-0">
                  <GladiadorVestido quem={troca.de} espelhar={s.dir === 'esq'} />
                </div>
                {Array.from({ length: 10 }, (_, k) => (
                  <span
                    key={k}
                    className="roma-poeira absolute block aspect-square w-[14%] bg-[#efe6cf]"
                    style={{ left: '43%', bottom: '4%', ['--px' as string]: `${Math.cos((k / 10) * Math.PI * 2) * 160}%`, ['--py' as string]: `${Math.sin((k / 10) * Math.PI * 2) * 60 - 40}%` }}
                  />
                ))}
                <span className="roma-troca-nome absolute -top-[22%] left-1/2 whitespace-nowrap border-2 border-[#1a1410] bg-[#f2c14e] px-1 font-pixel text-[8px] leading-3 text-[#1a1410] sm:text-[10px]">
                  {NOME_DO_HEROI[heroiDe(s)]}
                </span>
              </div>
            );
          })()}
          {papo && (() => {
            const at = s.pessoas[papo.fala.id];
            if (!at) return null;
            const p = em3D ? projetorRef.current?.(at.x, at.y, 2.35) : naTelaAgora(at.x, at.y - 2.1);
            if (!p || p.x < -10 || p.x > 110 || p.y < -10 || p.y > 110) return null;
            return (
              <div
                className={`pointer-events-none absolute z-[21] w-max max-w-[34%] rounded-[3px] border-2 px-1.5 py-1 font-pixel text-[7px] leading-tight sm:text-[9px] ${papo.boato ? 'border-[#5a3a6a] bg-[#efe4f4] text-[#2a1a34]' : 'border-[#3a2a1a] bg-[#f8f0d8] text-[#2a1a0a]'}`}
                style={{ left: `${p.x}%`, top: `${p.y}%`, transform: 'translate(-50%, -100%)' }}
                aria-live="off"
              >
                {papo.texto}
                <span className={`absolute left-1/2 top-full block h-1.5 w-1.5 -translate-x-1/2 border-x-[3px] border-t-[4px] border-x-transparent ${papo.boato ? 'border-t-[#5a3a6a]' : 'border-t-[#3a2a1a]'}`} />
              </div>
            );
          })()}

          {/* A LUZ DO DIA: a cor de cada hora por cima da cidade (de noite, igual em todo lugar: o gladiador não brilha; só os lampiões e as lanternas clareiam) */}
          {naRua && (
            <div
              className="pointer-events-none absolute inset-0 z-[395]"
              style={veuDaHora(luz)}
              aria-hidden
            />
          )}
          {naRua &&
            luz.noite > 0.05 &&
            luzes
              .filter(([x, y]) => visivel(x - 3, y - 3, x + 3, y + 3))
              .map(([x, y]) => {
                const p = naTelaAgora(x, y);
                return (
                  <span
                    key={`luz-${x}-${y}`}
                    className="lampiao pointer-events-none absolute z-[397] block aspect-square rounded-full"
                    style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${((4.2 * p.s) / larguraVisivel) * 100}%`, translate: '-50% -50%', opacity: luz.noite, background: 'radial-gradient(circle, #ffd88aaa 0, #ffb04a44 35%, transparent 70%)', mixBlendMode: 'screen' }}
                    aria-hidden
                  />
                );
              })}
          {/* A LUZ DO FAROL DE LONGE (07/12/2026, o Lucas: o farol tem que aparecer de longe): o farol fica no mar,
              atrás da câmera; de noite, a luz dele gira e passa por cima da cidade como uma faixa clara */}
          {naRua && luz.noite > 0.05 && centroDoFarol && (() => {
            const a = s.tempo / 2600;
            const dx = Math.cos(a);
            const dz = Math.sin(a);
            const rx = s.x - centroDoFarol[0];
            const rz = s.y - centroDoFarol[1];
            const longe = Math.abs(-rx * dz + rz * dx);
            const ao = rx * dx + rz * dz;
            if (longe > 26 || Math.hypot(rx, rz) > 200) return null;
            const esq: string[] = [];
            const dir: string[] = [];
            for (let t = ao - 45; t <= ao + 45; t += 5) {
              const d = Math.abs(t);
              const w = 1.2 + d * 0.05;
              const cx = centroDoFarol[0] + dx * t;
              const cz = centroDoFarol[1] + dz * t;
              const p1 = projetorRef.current?.(cx - dz * w, cz + dx * w, 0.3);
              const p2 = projetorRef.current?.(cx + dz * w, cz - dx * w, 0.3);
              if (!p1 || !p2) continue;
              esq.push(`${p1.x.toFixed(1)},${p1.y.toFixed(1)}`);
              dir.unshift(`${p2.x.toFixed(1)},${p2.y.toFixed(1)}`);
            }
            if (esq.length < 2) return null;
            return (
              <svg className="pointer-events-none absolute inset-0 z-[396] h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ mixBlendMode: 'screen', opacity: luz.noite * 0.85 }} aria-hidden>
                <polygon points={[...esq, ...dir].join(' ')} fill="#4a4228" />
                <polygon points={[...esq, ...dir].join(' ')} fill="none" stroke="#2c2818" strokeWidth="3" />
              </svg>
            );
          })()}
          {/* as três estrelas pintadas no muro: ali tem um segredo de Roma */}
          {!mirante &&
            estrelas
              .filter((c) => visivel(c.x - 2, c.y - 2, c.x + 2, c.y + 2))
              .map((c) => {
                const p = c.noAlto ? projetorRef.current?.(c.x + 0.5, c.y + 0.5, 1.9) ?? naTelaAgora(c.x + 0.5, c.y - 1.5) : naTelaAgora(c.x + 0.5, c.y - 0.2);
                return (
                  <span
                    key={c.id}
                    className="respirar pointer-events-none absolute z-[398] block"
                    style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${((0.9 * p.s) / larguraVisivel) * 100}%`, translate: '-50% -100%' }}
                    aria-hidden
                  >
                    <svg viewBox="0 0 11 5" className="block w-full" shapeRendering="crispEdges">
                      {[0, 4, 8].map((x, k) => (
                        <g key={x} transform={`translate(${x} ${k === 1 ? 0 : 2})`}>
                          <rect x={1} y={0} width={1} height={3} fill="#f2c14e" />
                          <rect x={0} y={1} width={3} height={1} fill="#f2c14e" />
                          <rect x={1} y={1} width={1} height={1} fill="#fff4c8" />
                        </g>
                      ))}
                    </svg>
                  </span>
                );
              })}
          {s.andar === 'telhado' && <div className="pointer-events-none absolute inset-0 z-[396] bg-[linear-gradient(180deg,rgba(140,180,255,0.18),transparent_40%)]" aria-hidden />}
          {(s.andar === 'baixo' || sala?.embaixo) && (
            <div
              className="pointer-events-none absolute inset-0 z-[396]"
              style={{
                background: sala?.embaixo
                  ? `radial-gradient(circle at ${heroiNaTela.x}% ${heroiNaTela.y}%, transparent 0, transparent 22%, rgba(10,6,4,0.3) 40%, rgba(6,4,2,0.62) 70%)`
                  : SALAS_CLARAS.has(ladrilho(ro, 'baixo', s.x, s.y - 0.2))
                    ? `radial-gradient(circle at ${heroiNaTela.x}% ${heroiNaTela.y}%, transparent 0, transparent 30%, rgba(10,8,4,0.25) 52%, rgba(6,4,2,0.55) 80%)`
                    : `radial-gradient(circle at ${heroiNaTela.x}% ${heroiNaTela.y}%, transparent 0, transparent 18%, rgba(4,6,10,0.45) 36%, rgba(2,3,6,0.82) 60%)`,
              }}
              aria-hidden
            />
          )}
          {passoEscada && passoEscada.escuro > 0 && <div className="pointer-events-none absolute inset-0 z-[470] bg-black" style={{ opacity: passoEscada.escuro }} aria-hidden />}
          {escuro > 0 && <div key={`escuro-${escuro}`} className="roma-escurece pointer-events-none absolute inset-0 z-[470] bg-black" aria-hidden />}

          {/* O VOLTAR, o minimapa e o relógio, dentro da tela */}
          <button
            type="button"
            onPointerDown={(ev) => ev.stopPropagation()}
            onClick={(ev) => {
              // (23/12) numa cena da história, este botão é o MENU (a pausa da História): não sai da cena
              if (ch) {
                ev.currentTarget.blur();
                entrada.current = { cima: false, baixo: false, esq: false, dir: false };
                return ch.onMenu();
              }
              if (onSair) onSair();
              else navegar('/configuracoes', { state: { de: '/coliseu', aba: 'testes' } });
            }}
            className="hud-esq absolute left-[2%] top-[2.5%] z-[480] flex items-center gap-1 rounded border-2 border-[#c8962a] bg-black/60 px-1.5 py-1 font-pixel text-[8px] text-[#f2c14e] opacity-85 hover:opacity-100 sm:text-[10px]"
            aria-label={ch ? 'Abrir o menu (pausa)' : undefined}
          >
            <span className="block w-3 sm:w-3.5">
              <Icone nome={ch ? 'pausa' : 'voltar'} className="w-full" />
            </span>
            {ch ? 'MENU' : 'VOLTAR'}
          </button>
          {/* TROCAR: anda com outro gladiador (cada um abre um tipo de caminho) */}
          {herois.length > 1 && <button
            type="button"
            onClick={trocar}
            className="hud-esq absolute left-[2%] top-[11%] z-[480] flex items-center gap-1 rounded border-2 border-[#c8962a] bg-black/60 py-0.5 pl-0.5 pr-1.5 font-pixel text-[8px] text-[#f2c14e] opacity-85 hover:opacity-100 sm:text-[10px]"
            aria-label={`Trocar de gladiador (agora: ${NOME_DO_HEROI[heroiDe(s)]})`}
          >
            <span className="relative block w-5 overflow-hidden sm:w-6">
              <Retrato quem={heroiDe(s)} />
            </span>
            {NOME_DO_HEROI[heroiDe(s)].toUpperCase()}
            {/* o equipamento dele: a peça vestida e os 2 emblemas, brilhando */}
            {(equipAgora.peca || equipAgora.emblemas.length > 0) && <FaixaEquipamento peca={equipAgora.peca} emblemas={equipAgora.emblemas} className="ml-0.5 gap-0.5" tamanho="w-3.5 sm:w-4" />}
          </button>}
          {/* A MOCHILA: o caderno (marcas, pistas, foragidos, curiosidades), as peças, os emblemas e o equipamento */}
          {/* (23/12) numa cena da história, não: só a cena */}
          {!ch && <button
            type="button"
            onPointerDown={(ev) => ev.stopPropagation()}
            onClick={() => {
              if (conversa || escolhendo) return;
              setSaveDaMochila(save ?? ultimoSave());
              setCaderno([...new Set([...(estado.current.achados ?? []), ...lerCaderno()])]);
            }}
            aria-label="Abrir a mochila"
            className={`hud-esq absolute left-[2%] ${herois.length > 1 ? 'top-[19.5%]' : 'top-[11%]'} z-[480] flex items-center gap-1 rounded border-2 border-[#c8962a] bg-black/60 px-1.5 py-1 font-pixel text-[8px] text-[#f2c14e] opacity-85 hover:opacity-100 sm:text-[10px]`}
          >
            <span className="block w-3 sm:w-3.5">
              <Icone nome="mochila" className="w-full" />
            </span>
            MOCHILA
          </button>}
          {caderno && (
            <Mochila
              achados={caderno}
              objetos={objetos}
              save={saveDaMochila}
              onGravar={
                save && onGravar
                  ? (novo) => {
                      onGravar(novo);
                      setSaveDaMochila(novo);
                    }
                  : undefined
              }
              onFechar={() => setCaderno(null)}
              pedidos={pedidoDasOndas(!!onOndas, save?.ondas?.recorde)}
              heroi={heroiDe(s)}
            />
          )}
          {bauAberto && (
            <Bau
              quem={bauAberto}
              heroi={heroiDe(s)}
              objetos={objetos}
              onObjetos={mudarObjetos}
              save={saveDaMochila}
              onGravar={
                save && onGravar
                  ? (novo) => {
                      onGravar(novo);
                      setSaveDaMochila(novo);
                    }
                  : undefined
              }
              missoes={lerMissoes()}
              tarefas={lerTarefas().feitas}
              achados={[...new Set([...(s.achados ?? []), ...lerCaderno()])]}
              onFechar={() => setBauAberto(null)}
            />
          )}
          {/* A PLACA DO ANDAR (08/12/2026, o Lucas: "não tem sinalização de andar"): dentro de um prédio de andares, sempre na tela.
              09/12: no canto de cima à esquerda, embaixo da MOCHILA, pequena (no meio de cima ela tapava o mostrador do elevador) */}
          {sala?.placaDoAndar && !mirante && (
            <p className={`placa-andar hud-esq pointer-events-none absolute left-[2%] ${herois.length > 1 ? 'top-[28%]' : 'top-[19.5%]'} z-[480] max-w-[26%] truncate rounded-[3px] border border-[#c8962a] bg-black/70 px-1.5 py-[3px] font-pixel text-[7px] leading-none text-[#f4e2b4] opacity-90 sm:text-[8px] lg:text-[9px]`} aria-live="polite">
              {sala.placaDoAndar}
            </p>
          )}
          <div className="hud-dir absolute right-[2%] top-[2.5%] z-[480] flex w-[24%] min-w-[6rem] max-w-[12rem] flex-col items-end gap-1 opacity-90">
            <Minimapa ro={ro} s={s} marca={marca} rota={rota} giroRef={giroRef} onAbrir={() => !ch && !conversa && !escolhendo && setMapaAberto(true)} semAbrir={!!ch} />
            <Relogio relogio={s.relogio} correndo={esperando} />
          </div>

          {/* O OBJETIVO, no meio de cima (curto); some perto do lugar */}
          {destinoDaHistoria && !mirante && !conversa && s.andar === 'rua' && Math.hypot(s.x - destinoDaHistoria.x, s.y - destinoDaHistoria.y) > 6 && (
            <p className="objetivo-cidade pointer-events-none absolute left-1/2 top-[2.5%] z-[480] flex max-w-[44%] -translate-x-1/2 items-center gap-1 rounded border-2 border-[#c8962a] bg-black/70 px-1.5 py-1 font-pixel text-[7px] leading-none text-[#f4e2b4] sm:text-[9px]" aria-live="polite">
              <span className="block w-2.5 shrink-0 sm:w-3">
                <Icone nome="bandeira" className="w-full" />
              </span>
              <span className="truncate">{destinoDaHistoria.texto}</span>
            </p>
          )}
          {!ch && <DicaDaCidade pausada={!!conversa || !!cena || mapaAberto || !!caderno || mirante !== false} />}
          {ch && estadoCena && <HudDaCena ch={ch} e={estadoCena} ro={ro} s={s} conversando={!!conversa} projetorRef={projetorRef} onSeguir={sairDaCena} rondas={rondasRef.current ?? {}} pegou={luta?.id ?? null} escondido={rondas.length > 0 && escondidoNaRoma(ro, s.andar, s.x, s.y, s.andando)} />}
          {telaDaLuta}
          {mirante && <style>{'.z-\\[480\\]{visibility:hidden}'}</style>}
          {/* (16/12/2026) O MIRANTE não tem mais botão em cima da tela: cada mirante tem a sua luneta em pé no lugar
              (lunetas.ts). Chegando perto dela, o botão de usar vira OLHAR. */}
          {mapaAberto && <MapaRoma ro={ro} s={s} marca={marca} onMarcar={marcar} onFechar={() => setMapaAberto(false)} extras={extras} rota={rota} heroi={heroiDe(s)} giroCamera={giroRef.current} />}

          {/* ESPERAR: sentado, escolhe até quando (o relógio corre e a luz vai mudando na frente de você) */}
          {escolhendo && (
            <div className="absolute inset-x-0 bottom-[6%] z-[490] flex justify-center px-3">
              <div className="pixel-box flex flex-col gap-1.5 bg-[#1a120a]/95 p-2 sm:p-3" role="dialog" aria-label="Esperar a hora passar">
                {typeof escolhendo === 'object' && 'reviver' in escolhendo
                  ? (
                      <>
                        <p className="max-w-md px-1 pb-1 text-xs leading-snug text-[#f4e2b4] sm:text-sm">{textoDoMosaico(escolhendo.reviver as ChefeLudus, vitorias)}</p>
                        <button type="button" autoFocus onClick={() => { const id = escolhendo.reviver; setEscolhendo(false); tocar('portao'); onReviver?.(id); }} className="pixel-hover flex items-center gap-2 border-2 border-[#c8962a] bg-black/60 px-3 py-1.5 font-pixel text-[9px] text-[#f2c14e] sm:text-xs">
                          <span className="block w-4">
                            <Icone nome="gladio" className="w-full" />
                          </span>
                          REVIVER A LUTA
                        </button>
                      </>
                    )
                  : typeof escolhendo === 'object'
                  ? PARADAS.filter((p) => p.id !== escolhendo.barco).map((p, k) => (
                      <button key={p.id} type="button" autoFocus={k === 0} onClick={() => irDeBarco(escolhendo.barco, p.id)} className="pixel-hover flex items-center gap-2 border-2 border-[#c8962a] bg-black/60 px-3 py-1.5 font-pixel text-[9px] text-[#f2c14e] sm:text-xs">
                        <span className="block w-4">
                          <Icone nome="barco" className="w-full" />
                        </span>
                        IR PARA {p.nome}
                      </button>
                    ))
                  : escolhendo === 'cama'
                  ? ([
                      ['manha', 'DORMIR ATÉ DE MANHÃ', 'lua'],
                      ['noite', 'DESCANSAR ATÉ A NOITE', 'sol'],
                    ] as const).map(([hora, texto, icone], k) => (
                      <button key={hora} type="button" autoFocus={k === 0} onClick={() => esperar(hora)} className="pixel-hover flex items-center gap-2 border-2 border-[#c8962a] bg-black/60 px-3 py-1.5 font-pixel text-[9px] text-[#f2c14e] sm:text-xs">
                        <span className="block w-4">
                          <Icone nome={icone} className="w-full" />
                        </span>
                        {texto}
                      </button>
                    ))
                  : proximasHoras(s.relogio).map((hora, k) => (
                    <button key={hora} type="button" autoFocus={k === 0} onClick={() => esperar(hora)} className="pixel-hover flex items-center gap-2 border-2 border-[#c8962a] bg-black/60 px-3 py-1.5 font-pixel text-[9px] text-[#f2c14e] sm:text-xs">
                      <span className="block w-4">
                        <Icone nome={hora === 'noite' ? 'lua' : 'sol'} className="w-full" />
                      </span>
                      ESPERAR ATÉ A {NOME_DA_HORA[hora]}
                    </button>
                  ))}
                <button type="button" onClick={() => esperar(null)} className="pixel-hover border-2 border-[#6a5a3a] bg-black/60 px-3 py-1.5 font-pixel text-[9px] text-[#c8b890] sm:text-xs">
                  {typeof escolhendo === 'object' ? 'FICAR AQUI' : 'LEVANTAR'}
                </button>
              </div>
            </div>
          )}

          {/* NO BARCO: o rio passando */}
          {navegando && (
            <div className="roma-desmaio pointer-events-none absolute inset-0 z-[495] flex flex-col items-center justify-center gap-3 bg-[#0e1a22]" aria-live="polite">
              <span className="barco-balanca block w-14 sm:w-20">
                <Icone nome="barco" className="w-full" />
              </span>
              <span className="font-pixel text-[10px] tracking-widest text-[#9ec8d8] sm:text-sm">
                {PARADAS.findIndex((p) => p.id === navegando.para) > PARADAS.findIndex((p) => p.id === navegando.de) ? 'DESCENDO' : 'SUBINDO'} O TIBRE...
              </span>
              <span className="font-pixel text-[9px] text-[#f2c14e] sm:text-xs">{paradaDe(navegando.para).nome}</span>
            </div>
          )}

          {/* DESMAIO: a tela apaga devagar */}
          {desmaio && (
            <div className="roma-desmaio pointer-events-none absolute inset-0 z-[495] flex items-center justify-center bg-black" aria-live="polite">
              <span className="font-pixel text-[10px] tracking-widest text-[#8a7a5a] sm:text-sm">ZZZ...</span>
            </div>
          )}

          {/* TREINANDO: o nome do treino e a hora passando */}
          {treinando && esperando && (
            <div className="pointer-events-none absolute inset-0 z-[489] flex items-center justify-center bg-black/55" aria-live="polite">
              <span className="font-pixel text-[10px] tracking-widest text-[#f2c14e] sm:text-sm">TREINANDO: {NOME_DO_TREINO[treinando]}...</span>
            </div>
          )}

          {/* DORMINDO: a tela escurece e o tempo passa */}
          {dormindo && esperando && <SonoNaCama relogio={s.relogio} semente={sementeSono} />}
          {acordando && <Acordou dia={nomeDoDia(s.relogio)} hora={NOME_DA_HORA[horaDe(s.relogio)]} />}

          {/* A CENA DA CIDADE: as faixas de cinema, o nome do bairro e a fala */}
          {cena && (
            <div className="pointer-events-none absolute inset-0 z-[496]" aria-live="polite">
              <div className={`absolute inset-x-0 top-0 bg-black transition-all duration-700 ${cena.fase === 'voltando' ? 'h-0' : 'h-[11%]'}`} />
              <div className={`absolute inset-x-0 bottom-0 bg-black transition-all duration-700 ${cena.fase === 'voltando' ? 'h-0' : 'h-[11%]'}`} />
              {/* (21/12, a Sofia: "o título OS ESGOTOS fica bem em cima do boneco") o nome do lugar vai na faixa preta de
                  cima, longe do herói, e some depois de uns 2 segundos */}
              {cena.fase !== 'voltando' && tituloDaCena === cena.c.id && (
                <div className="titulo-lugar surgir absolute inset-x-0 top-0 flex h-[11%] items-center justify-center">
                  <p className="border-y border-[#c8962a] px-4 font-pixel text-[10px] leading-[1.6] text-[#ffe9b0] sm:text-sm lg:text-lg" style={{ textShadow: '2px 2px 0 #000' }}>
                    {cena.c.nome}
                  </p>
                </div>
              )}
              {cena.fase === 'falando' && (
                <div className="pointer-events-auto absolute inset-0">
                  <FalaRoma key={cena.c.id} falas={cena.c.falas} retratoDe={retratoDe} onFim={() => setCena((v) => (v ? { ...v, fase: 'voltando' } : v))} />
                </div>
              )}
              {/* PASSAR: a cena acaba na hora (ela já ficou guardada como vista) */}
              {cena.fase !== 'voltando' && (
                <button
                  type="button"
                  onPointerDown={(ev) => ev.stopPropagation()}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    setCena((v) => (v ? { ...v, fase: 'voltando' } : v));
                  }}
                  className="pixel-hover pointer-events-auto absolute right-2 top-[2%] z-[2] flex items-center gap-1 border-2 border-[#c8962a] bg-black/80 px-2 py-1 font-pixel text-[8px] text-[#ffe9b0] sm:text-[10px]"
                >
                  PASSAR
                  <span className="block w-2.5">
                    <Icone nome="dir" className="w-full" />
                  </span>
                </button>
              )}
            </div>
          )}
          {aberto && (
            <Suspense fallback={null}>
            <AbrirGuardado
              g={aberto}
              onFechar={() => setAberto(null)}
              onPegar={
                // só dentro das casas (e no balcão de achados e perdidos da taverna): o dono decide, ou não é seu
                s.andar.startsWith('sala:casa-')
                  ? (item) => {
                      const r = tentarPegar(objetosRef.current, item, ctxAgora(), aberto.titulo);
                      mostrar(r);
                      return !!r.pegou && !aindaNoMovel(r.e, item);
                    }
                  : undefined
              }
            />
            </Suspense>
          )}
          {dePerto && <DePerto coisa={dePerto} onFechar={() => setDePerto(null)} />}
          {luneta && <Luneta noite={luneta.noite} texto={luneta.texto} fala={luneta.fala} onFechar={() => setLuneta(null)} />}
          {elevador && (
            <PainelElevador
              e={elevador.e}
              de={elevador.de}
              onFechar={() => setElevador(null)}
              onIr={(k) => {
                // o ponteiro do elevador em 3D começa no andar de onde partiu e anda até o novo
                guardarPonteiro(elevador.e.id, elevador.de);
                const novo = irDeElevador(estado.current, elevador.e, k);
                estado.current = novo;
                setS(novo);
                setElevador(null);
                trocou();
              }}
            />
          )}
          {xadrez !== null && (
            <Suspense fallback={null}>
              <Xadrez onSair={() => setXadrez(null)} />
            </Suspense>
          )}
          {caixaLigada && (
            <Suspense fallback={null}>
              <CaixaDeImagens vitorias={vitorias} heroi={heroiDe(s)} onFechar={() => setCaixaLigada(false)} />
            </Suspense>
          )}
          {conversa && (
            <div className={aberto ? 'fixed inset-0 z-[650]' : 'absolute inset-0 z-[500]'}>
              <FalaRoma key={conversa.id} falas={conversa.falas} retratoDe={retratoDe} onFim={fimDaConversa} comJoystick={!aberto} />
            </div>
          )}
        </div>

        {/* (21/12, o Paulo: "o joystick sumiu enquanto a caixa estava aberta") numa conversa o joystick continua na
            tela (o resto some) e andar fecha a caixa */}
        <div className={`controles-jogo flex items-center justify-between gap-3 ${conversa && !aberto ? 'com-conversa' : ''}`} style={mirante || aberto || caixaLigada || xadrez !== null || elevador || caderno || dePerto || luneta || cena?.fase === 'falando' ? { visibility: 'hidden' } : undefined}>
          <Joystick
            onMover={(x, y) => {
              entrada.current = { ...entrada.current, vx: x, vy: y };
              if (conversaAberta.current && Math.hypot(x, y) > 0.35) {
                conversaAberta.current = false;
                fimDaConversa();
              }
            }}
          />
          <Folego folego={s.folego ?? 1} cansado={!!s.cansado} />
          <div className="flex items-end gap-2">
            {/* a escada do andar do meio sobe E desce: o botão grande SOBE, este pequeno faz a outra direção */}
            {alvo?.tipo === 'passagem' && alvo.outra && (
              <button
                type="button"
                onPointerDown={(ev) => {
                  ev.preventDefault();
                  interagir(true);
                }}
                className="controle-toque flex h-14 w-14 flex-col items-center justify-center rounded-full border-2 border-[#f2c14e] bg-black/70 font-pixel text-[8px] text-[#f4e2b4] active:bg-[#c8962a]/40 lg:h-20 lg:w-20 lg:text-[11px]"
                aria-label={alvo.outra.sobe ? 'Subir' : 'Descer'}
              >
                <span className="block w-6 lg:w-8">
                  <Icone nome={alvo.outra.sobe ? 'cima' : 'baixo'} className="w-full" />
                </span>
                {alvo.outra.sobe ? 'SUBIR' : 'DESCER'}
              </button>
            )}
            <button
              type="button"
              onPointerDown={(ev) => {
                ev.preventDefault();
                pularAgora();
              }}
              className="controle-toque flex h-14 w-14 flex-col items-center justify-center rounded-full border-2 border-[#c8962a] bg-black/55 font-pixel text-[8px] text-[#f4e2b4] active:bg-[#c8962a]/40 lg:h-20 lg:w-20 lg:text-[11px]"
              aria-label="Pular"
            >
              <span className="block w-6 lg:w-8">
                <Icone nome="pular" className="w-full" />
              </span>
              PULAR
            </button>
          <button
            type="button"
            onPointerDown={(ev) => {
              ev.preventDefault();
              interagir();
            }}
            disabled={!alvo}
            className={`botao-interagir controle-toque flex flex-col items-center gap-1 disabled:opacity-35 ${alvo ? 'pronto' : ''}`}
            style={{ '--cor': '#f2c14e' } as CSSProperties}
            aria-label={rotulo.texto === 'CHEGUE PERTO' ? 'Interagir (chegue perto de alguém ou de uma porta)' : rotulo.texto}
          >
            <span className="interagir-roda">
              <Icone nome={rotulo.icone} className="w-[55%]" />
            </span>
            <span className="max-w-[8rem] rounded bg-black/70 px-1.5 py-0.5 text-center font-pixel text-[9px] leading-tight text-[#f4e2b4]">{rotulo.texto}</span>
          </button>
          </div>
        </div>
      </div>
      <p className="dica-teclado text-center text-[10px] text-muted">Teclado: setas ou WASD para andar - Shift corre - espaço pula - E ou Z para usar - M abre o mapa</p>
    </main>
  );
}

/** Uma pessoa com o desenho próprio (montado uma vez só e guardado). */
const desenhos = new Map<Visual, ReturnType<typeof montarPessoa>>();
function PessoaDesenhada({ v, espelhar }: { v: Visual; espelhar: boolean }) {
  let d = desenhos.get(v);
  if (!d) desenhos.set(v, (d = montarPessoa(v)));
  return <Sprite grade={d.grade} paleta={d.paleta} espelhar={espelhar} />;
}
