import { Fragment, lazy, memo, Suspense, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { Direcao, EntradaMundo } from '@/game/historia/mundo';
import type { Fala } from '@/game/historia/roteiro';
import {
  ALTURA, BAIXO, ladrilho, HEROIS, LARGURA, NOME_DA_HORA, NOME_DO_HEROI, abrirObstaculo, aberto, alturaDoPulo, pular, heroiDe, passagemLivre, trocarHeroi, type Heroi, type Obstaculo, PEDACO, VISIVEL, atravessar,  baseDe, dentroDe, ehSala, entrarNaSala, entrarNoPredio, fracaoDoDia, horaDe, livreRoma,
  FACHADA, aindaLa, presente, luzDoDia, marcarVistoRoma, naSaida, novaRoma, passoRoma, pedacosVisiveis, pertoRoma, proximasHoras, relogioAte, sairDaSala, tamanhoDo, topoDe,
  NOME_DO_TREINO, PULO_MS, falasDaCoisa, acordarNoLudus, diaDe, eMadrugada, nomeDoDia, DIA, type Treino, type ParadaBarco, type Andar, type AlvoRoma, type Enfeite, type EstadoRoma, type Hora, type LuzDoDia, type Passagem, type Predio, type Roma,
} from '@/game/roma/romaNova';
import { romaNova } from '@/game/roma/criarRoma';
import { contarTreino, falaDoTreino } from '@/game/roma/treinos';
import { falaDoDesmaio } from '@/game/roma/desmaio';
import { papoAgora } from '@/game/roma/conversas';
import { anotar, lerCaderno, vaiProCaderno } from '@/game/roma/caderno';
import Mochila from './Mochila';
import type { SaveHistoria } from '@/game/historia/saves';
import { fazerMissao, falasDaMissao, lerMissoes, missaoDe } from '@/game/roma/missoes';
import { daPremio } from '@/game/roma/escondidos';
import { cenaAqui, type CenaCidade } from '@/game/roma/cenas';
import Emote from '@/ui/pixel/Emotes';
import Icone from '@/ui/pixel/Icones';
import { Joystick } from '@/ui/Joystick';
import { desbloquear } from '@/ui/som';
import { usePreferencias } from '@/ui/preferencias';
import type { Projetor } from './Mundo3D';
import { noMirante } from './relevo';
import { FALA_DA_CHEGADA, PARADAS, chegarDeBarco, paradaDe } from '@/game/roma/barco';
import { caixaVisivel, criarInclinacao, DEITAR_TELHADO, ESCALA_GENTE, estiloDoChao, LINHA_DO_HEROI, nevoa, projetar } from './inclinada';
import { tocar } from '@/ui/somHistoria';
import FalaRoma from './FalaRoma';
import { escalaDe, Retrato } from '../coliseu/Cenarios';
import Sprite from '@/ui/pixel/Sprite';
import { montarPessoa, type Visual } from '@/ui/pixel/gente';
import { GladiadorVestido } from '../coliseu/PecaVestida';
import { rotaGps } from '@/game/roma/gps';
import { BandeiraMarca, LinhaGps, MapaRoma, ondeNaCidade, type MarcaRoma } from './MapaRoma';
import { MINI, PX, REAL, pintarFoto, caixaDoEnfeite, caixaDoObstaculo, pintarObstaculo, pintarEnfeite, pintarMiniSala, pintarPedaco, pintarPredio, pintarPredioAberto, pintarSala, pintarSubida } from './desenhoRoma';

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

const Pedaco = memo(function Pedaco({ ro, andar, px, py, w, h, style }: { ro: Roma; andar: 'rua' | 'telhado' | 'baixo'; px: number; py: number; w: number; h: number; style?: CSSProperties }) {
  const pintar = useMemo(() => (c: CanvasRenderingContext2D) => pintarPedaco(c, ro, andar, px, py), [ro, andar, px, py]);
  return (
    <Tela
      largura={PEDACO * PX}
      altura={PEDACO * PX}
      pintar={pintar}
      style={{ left: `${((px * PEDACO) / w) * 100}%`, top: `${((py * PEDACO) / h) * 100}%`, width: `${(PEDACO / w) * 100}%`, height: `${(PEDACO / h) * 100}%`, ...style }}
    />
  );
});

import { Acordou, SonoNaCama } from './Sono';
import { comVitorias, textoDoMosaico, vitoriasDoSave, type VitoriasLudus } from '@/game/roma/vitoriasLudus';
import { obterProgresso } from '@/game/progresso';
import type { ChefeLudus } from '@/game/roma/romaNova';
const Mundo3D = lazy(() => import('./Mundo3D'));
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
  const c = Math.cos(giro);
  const sn = Math.sin(giro);
  return { cima: false, baixo: false, esq: false, dir: false, vx: ix * c + iy * sn, vy: -ix * sn + iy * c };
}

/**
 * Um prédio. Na câmera inclinada (`deitar` = o quanto o telhado encolhe), só a FACHADA fica em pé:
 * o telhado, que é desenhado visto de cima, deita para trás em vez de virar uma parede gigante.
 */
const DesenhoPredio = memo(function DesenhoPredio({ p, aberto, deitar }: { p: Predio; aberto: boolean; deitar?: number }) {
  const total = p.h + p.alto;
  const telhado = Math.max(0, total - FACHADA);
  const alto = deitar ? FACHADA + telhado * deitar : total;
  const fechado = useMemo(
    () => (c: CanvasRenderingContext2D) => {
      if (!deitar) return pintarPredio(c, p);
      const fora = document.createElement('canvas');
      fora.width = p.w * PX;
      fora.height = total * PX;
      const cf = fora.getContext('2d');
      if (!cf) return;
      pintarPredio(cf, p);
      const t = telhado * PX;
      const td = Math.round(t * deitar);
      c.imageSmoothingEnabled = false;
      if (t > 0) c.drawImage(fora, 0, 0, fora.width, t, 0, 0, fora.width, td);
      c.drawImage(fora, 0, t, fora.width, FACHADA * PX, 0, td, fora.width, FACHADA * PX);
    },
    [p, deitar, total, telhado],
  );
  const vazado = useMemo(() => (c: CanvasRenderingContext2D) => pintarPredioAberto(c, p), [p]);
  const caixa: CSSProperties = {
    left: `${(p.x / LARGURA) * 100}%`,
    top: `${((baseDe(p) - alto) / ALTURA) * 100}%`,
    width: `${(p.w / LARGURA) * 100}%`,
    height: `${(alto / ALTURA) * 100}%`,
    zIndex: 10 + Math.floor(baseDe(p) * 10),
  };
  return (
    <>
      {/* aberto, a casa fica por baixo de quem está dentro (a parede do fundo não cobre mais a cabeça) */}
      {p.tipo === 'pequeno' && <Tela largura={p.w * PX} altura={alto * PX} pintar={vazado} className="em-pe" style={{ ...caixa, opacity: aberto ? 1 : 0, zIndex: aberto ? 10 + Math.floor(p.y * 10) : caixa.zIndex }} />}
      {/* entrando, o telhado sobe e some; saindo, ele desce de volta */}
      <Tela
        key={deitar ? 'deitado' : 'reto'}
        largura={p.w * PX}
        altura={Math.round(alto * PX)}
        pintar={fechado}
        className="em-pe transition-[opacity,transform] duration-500 ease-out"
        style={{ ...caixa, opacity: aberto ? 0 : 1, transform: aberto ? 'translateY(-28%) scale(1.04)' : 'none', zIndex: aberto ? 2850 : caixa.zIndex }}
      />
    </>
  );
});

/** Um caminho fechado (ou já aberto, para os que mudam de cara depois). */
const DesenhoObstaculo = memo(function DesenhoObstaculo({ o, abriu, w, h }: { o: Obstaculo; abriu: boolean; w: number; h: number }) {
  const pintar = useMemo(() => (c: CanvasRenderingContext2D) => pintarObstaculo(c, o, abriu), [o, abriu]);
  const k = caixaDoObstaculo(o);
  return (
    <Tela
      largura={k.w * PX}
      altura={k.h * PX}
      pintar={pintar}
      className="em-pe"
      style={{
        left: `${((o.x + k.dx) / w) * 100}%`,
        top: `${((o.y + k.dy) / h) * 100}%`,
        width: `${(k.w / w) * 100}%`,
        height: `${(k.h / h) * 100}%`,
        zIndex: 10 + Math.floor((o.y + k.dy + k.h) * 10),
      }}
    />
  );
});

/** Quem está andando e o que já foi aberto: uma chave só da Roma nova (não mexe em nenhum save). */
const CHAVE_MARCA = 'coliseu.roma-nova.marca';
function lerMarca(): MarcaRoma | null {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_MARCA) ?? 'null') as MarcaRoma | null;
    return v && Number.isFinite(v.x) && Number.isFinite(v.y) && (v.andar === 'rua' || v.andar === 'baixo') ? v : null;
  } catch {
    return null;
  }
}
function guardarMarca(m: MarcaRoma | null) {
  try {
    if (m) localStorage.setItem(CHAVE_MARCA, JSON.stringify(m));
    else localStorage.removeItem(CHAVE_MARCA);
  } catch {
    /* sem guardar: tudo bem */
  }
}

const CHAVE_CENAS = 'coliseu.roma-nova.cenas';
function lerCenas(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_CENAS) ?? '[]') as unknown;
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
function guardarCenas(v: string[]) {
  try {
    localStorage.setItem(CHAVE_CENAS, JSON.stringify(v));
  } catch {
    /* sem guardar: tudo bem */
  }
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
  } catch {
    // sem lugar para guardar
  }
}
function guardarCaminhos(quem: Heroi, abertos: string[]) {
  try {
    localStorage.setItem(CHAVE_CAMINHOS, JSON.stringify({ quem, abertos }));
  } catch {
    // sem lugar para guardar: segue sem guardar
  }
}

const DesenhoEnfeite = memo(function DesenhoEnfeite({ e }: { e: Enfeite }) {
  const pintar = useMemo(() => (c: CanvasRenderingContext2D) => pintarEnfeite(c, e), [e]);
  const k = caixaDoEnfeite(e);
  // o varal e o alto do arco ficam no primeiro plano: por cima de quem passa embaixo
  const frente = e.tipo === 'varal' || e.tipo === 'arco-viga';
  return (
    <Tela
      largura={k.w * PX}
      altura={k.h * PX}
      pintar={pintar}
      className="em-pe"
      style={{
        left: `${((e.x + k.dx) / LARGURA) * 100}%`,
        top: `${((e.y + k.dy) / ALTURA) * 100}%`,
        width: `${(k.w / LARGURA) * 100}%`,
        height: `${(k.h / ALTURA) * 100}%`,
        zIndex: frente ? 2900 : 10 + Math.floor((e.y + k.dy + k.h) * 10),
        opacity: e.tipo === 'varal' ? 0.85 : 1,
      }}
    />
  );
});

/** A escada ou a escada de mão encostada na parede, do pé (na rua) até o telhado. */
const DesenhoSubida = memo(function DesenhoSubida({ g }: { g: Passagem }) {
  const tipo = g.tipo === 'escada' ? 'escada' : 'escadaMao';
  const altura = g.a.y - g.b.y + 1;
  const pintar = useMemo(() => (c: CanvasRenderingContext2D) => pintarSubida(c, tipo, altura), [tipo, altura]);
  return (
    <Tela
      largura={PX}
      altura={altura * PX}
      pintar={pintar}
      style={{ left: `${(g.a.x / LARGURA) * 100}%`, top: `${((g.b.y + 0.5) / ALTURA) * 100}%`, width: `${(1 / LARGURA) * 100}%`, height: `${(altura / ALTURA) * 100}%`, zIndex: 10 + Math.floor((g.a.y + 0.2) * 10) }}
    />
  );
});

/**
 * AS SOMBRAS QUE ANDAM COM O SOL: cada prédio e cada árvore joga a sombra no chão, para a esquerda
 * de manhã e para a direita de tarde, mais comprida no começo e no fim do dia. De noite, nenhuma.
 */
function Sombras({ ro, luz, visivel }: { ro: Roma; luz: LuzDoDia; visivel: (x0: number, y0: number, x1: number, y1: number) => boolean }) {
  if (luz.sol <= 0.02) return null;
  const { sombraX: dx, sombraY: dy } = luz;
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`0 0 ${LARGURA} ${ALTURA}`} preserveAspectRatio="none" style={{ zIndex: 6, opacity: 0.32 * luz.sol }} aria-hidden>
      {ro.predios
        .filter((p) => visivel(p.x - 4, topoDe(p), p.x + p.w + 4, baseDe(p) + 3))
        .map((p) => (
          <polygon
            key={p.id}
            points={`${p.x},${baseDe(p)} ${p.x + p.w},${baseDe(p)} ${p.x + p.w + dx},${baseDe(p) + dy} ${p.x + dx},${baseDe(p) + dy} ${p.x + dx},${topoDe(p) + dy} ${p.x},${topoDe(p)}`}
            fill="#140c04"
          />
        ))}
      {ro.enfeites
        .filter((e) => (e.tipo === 'pinheiro' || e.tipo === 'cipreste' || e.tipo === 'coluna' || e.tipo === 'lampiao' || e.tipo === 'estatua-censor') && visivel(e.x - 4, e.y - 4, e.x + 4, e.y + 3))
        .map((e) => {
          const estatua = e.tipo === 'estatua-censor';
          const largo = e.tipo === 'pinheiro' ? 1.8 : estatua ? 1.1 : 0.45;
          const alto = e.tipo === 'pinheiro' ? 3 : e.tipo === 'lampiao' ? 1.8 : estatua ? 4.5 : 2.6;
          return <ellipse key={e.id} cx={e.x + (estatua ? 1 : 0.5) + dx * (alto / 3)} cy={e.y + 0.9 + dy * 0.5} rx={largo + Math.abs(dx) * 0.25} ry={0.45 + dy * 0.2} fill="#140c04" />;
        })}
    </svg>
  );
}

/**
 * O MINIMAPA (estilo, não cópia, do GTA): o bairro em volta, desenhado com detalhe, e o gladiador
 * como uma seta que aponta para onde ele está olhando. As pessoas são pontinhos.
 */
const GIRO: Record<Direcao, number> = { cima: 0, dir: 90, baixo: 180, esq: 270 };
type RotaGps = ReturnType<typeof rotaGps>;

/**
 * O CÉU DE ROMA atrás da câmera inclinada (teste, 04/12/2026): o céu da hora do dia, as montanhas lá longe,
 * o morro do Observatório (o norte), o aqueduto sumindo no campo e as torres de bronze, com névoa no pé.
 */
function CeuDeRoma({ relogio, fim }: { relogio: number; fim: number }) {
  const hora = horaDe(relogio);
  const noite = hora === 'noite';
  const ceu = noite ? 'linear-gradient(#12163a, #343870 70%)' : hora === 'tarde' ? 'linear-gradient(#5a6ab0, #f0a060 75%)' : 'linear-gradient(#5a8cd6, #d8d8c4 75%)';
  const longe = noite ? '#1e2236' : hora === 'tarde' ? '#7a5a8a' : '#7884aa';
  const perto = noite ? '#22283a' : hora === 'tarde' ? '#6a4a6a' : '#60708c';
  const verde = noite ? '#20282c' : '#6e8250';
  return (
    // fica ATRÁS do chão: vai do alto da tela até um pouco depois de onde o chão termina
    <div className="pointer-events-none absolute inset-x-0 top-0" style={{ height: `${(fim + 0.04) * 100}%`, background: ceu }} aria-hidden>
      <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="absolute inset-x-0 bottom-[6%] h-[80%] w-full" shapeRendering="crispEdges">
        {noite && [12, 40, 77, 120, 160, 199, 233, 270, 310, 352, 381, 95, 215, 290].map((x, k) => <rect key={k} x={x} y={(k * 37) % 50} width="1" height="1" fill="#e8ecff" />)}
        {noite ? <circle cx="60" cy="16" r="6" fill="#f0ecd2" /> : <circle cx="330" cy="14" r="7" fill="#fff0b4" />}
        <polygon points="0,86 30,60 58,70 96,48 130,66 170,52 210,64 250,44 292,62 330,50 370,66 400,56 400,100 0,100" fill={longe} />
        {!noite && <polygon points="96,48 90,54 102,54" fill="#f0f4fa" />}
        {!noite && <polygon points="250,44 244,50 256,50" fill="#f0f4fa" />}
        <polygon points="0,92 40,78 90,86 140,74 200,84 260,76 300,86 400,80 400,100 0,100" fill={perto} />
        <polygon points="270,100 310,70 330,64 350,68 390,100" fill={verde} />
        <rect x="320" y="54" width="18" height="10" fill={noite ? '#5a5c70' : '#e2dcce'} />
        <path d="M318 55 A11 11 0 0 1 340 55 Z" fill={noite ? '#5a4632' : '#b07e3a'} />
        {noite && <rect x="327" y="58" width="3" height="3" fill="#ffd27a" />}
        {Array.from({ length: 14 }, (_, k) => (
          <rect key={k} x={14 + k * 10} y={84 - 10 * (1 - k * 0.04)} width="2" height={10 * (1 - k * 0.04) + 4} fill={noite ? '#454a5e' : '#d0c6aa'} />
        ))}
        <rect x="14" y="73" width="140" height="1" fill="#8ae6ff" />
        {[200, 212, 226, 380].map((x, k) => (
          <g key={x}>
            <rect x={x} y={64 + k * 3} width="2" height={40} fill={noite ? '#3a3238' : '#9a7a48'} />
            <rect x={x} y={63 + k * 3} width="2" height="1" fill={noite ? '#ff5a50' : '#c8a050'} />
          </g>
        ))}
      </svg>
      <div className="absolute inset-x-0 bottom-0 h-[30%]" style={{ background: `linear-gradient(transparent, ${corDaNevoa(hora)})` }} />
    </div>
  );
}

function corDaNevoa(hora: Hora) {
  return hora === 'noite' ? '#3a3e72' : hora === 'tarde' ? '#e0b48a' : '#ddd6c0';
}

/** A névoa onde o chão acaba: esconde a beirada do chão e junta a cidade com as montanhas. */
function NevoaDoFundo({ relogio, fim }: { relogio: number; fim: number }) {
  const cor = corDaNevoa(horaDe(relogio));
  return (
    <div
      className="pointer-events-none absolute inset-x-0"
      style={{ top: `${(fim - 0.03) * 100}%`, height: '14%', background: `linear-gradient(${cor}, ${cor}cc 25%, transparent)` }}
      aria-hidden
    />
  );
}

function Minimapa({ ro, s, marca, onAbrir, rota }: { ro: Roma; s: EstadoRoma; marca: MarcaRoma | null; onAbrir: () => void; rota: RotaGps | null }) {
  const pintarRua = useMemo(() => (c: CanvasRenderingContext2D) => pintarFoto(c, ro, 'rua'), [ro]);
  const pintarBaixo = useMemo(() => (c: CanvasRenderingContext2D) => pintarFoto(c, ro, 'baixo'), [ro]);
  const sala = ehSala(s.andar) ? ro.salas[s.andar.slice(5)] : undefined;
  const pintarSalaMini = useMemo(() => (sala ? (c: CanvasRenderingContext2D) => pintarMiniSala(c, sala) : null), [sala]);
  const [w, h] = tamanhoDo(ro, s.andar);
  // numa sala, o minimapa mostra a sala inteira, grande; na rua, 34 × 23 quadradinhos em volta
  const JW = sala ? Math.max(w + 2, ((h + 2) * 34) / 23) : 34;
  const JH = (JW * 23) / 34;
  const cx = sala ? (w - JW) / 2 : Math.max(0, Math.min(LARGURA - JW, s.x - JW / 2));
  const cy = sala ? (h - JH) / 2 : Math.max(0, Math.min(ALTURA - JH, s.y - JH / 2));
  const camada = (largura: number, altura: number, pintar: (c: CanvasRenderingContext2D) => void, px = MINI, style?: CSSProperties) => (
    <div className="absolute left-0 top-0" style={{ width: `${(largura / JW) * 100}%`, height: `${(altura / JH) * 100}%`, transform: `translate(${(-cx / largura) * 100}%, ${(-cy / altura) * 100}%)` }}>
      <Tela largura={largura * px} altura={altura * px} pintar={pintar} className="inset-0 h-full w-full" style={style} />
    </div>
  );
  const ponto = (x: number, y: number): CSSProperties => ({ left: `${((x - cx) / JW) * 100}%`, top: `${((y - cy) / JH) * 100}%` });
  // a marca do destino: dentro do minimapa, a bandeirinha; longe, uma seta na borda apontando para ela
  const camadaAqui = sala ? null : s.andar === 'baixo' ? 'baixo' : 'rua';
  let marcaDentro: CSSProperties | null = null;
  let seta: { left: string; top: string; giro: number } | null = null;
  if (marca) {
    const fx = sala ? null : (marca.x - cx) / JW;
    const fy = sala ? null : (marca.y - cy) / JH;
    if (marca.andar === camadaAqui && fx !== null && fy !== null && fx > 0.04 && fx < 0.96 && fy > 0.06 && fy < 0.94) marcaDentro = ponto(marca.x, marca.y);
    else {
      const de = ondeNaCidade(ro, s);
      if (de) {
        const dx = marca.x - de.x;
        const dy = marca.y - de.y;
        const k = Math.max(Math.abs(dx) / 0.44, Math.abs(dy) / 0.4) || 1;
        seta = { left: `${(0.5 + dx / k) * 100}%`, top: `${(0.5 + dy / k) * 100}%`, giro: (Math.atan2(dy, dx) * 180) / Math.PI + 90 };
      }
    }
  }
  return (
    <button
      type="button"
      onPointerDown={(ev) => ev.stopPropagation()}
      onClick={onAbrir}
      className="relative block aspect-[34/23] w-full overflow-hidden rounded-[3px] border-2 border-[#c8962a] bg-[#121826]"
      aria-label="Abrir o mapa de Roma"
    >
      {sala && pintarSalaMini ? (
        camada(sala.w, sala.h, pintarSalaMini)
      ) : s.andar === 'baixo' ? (
        <>
          {camada(LARGURA, ALTURA, pintarRua, REAL, { filter: 'brightness(0.3) saturate(0.3)' })}
          {camada(LARGURA, ALTURA, pintarBaixo, REAL)}
        </>
      ) : (
        camada(LARGURA, ALTURA, pintarRua, REAL)
      )}
      {rota && !sala && rota.andar === camadaAqui && <LinhaGps pontos={rota.pontos} caixa={[cx, cy, JW, JH]} grossura={2.5} />}
      {ro.pessoas
        .filter((p) => p.andar === s.andar && presente(p, s))
        .map((p) => {
          const at = s.pessoas[p.id]!;
          return <span key={p.id} className="absolute block aspect-square w-[3.5%] rounded-full border border-black/60 bg-[#e8f4ff]" style={{ ...ponto(at.x, at.y - 0.3), translate: '-50% -50%' }} />;
        })}
      <span className="absolute block w-[9%]" style={{ ...ponto(s.x, s.y - 0.3), translate: '-50% -50%', rotate: `${GIRO[s.dir]}deg` }}>
        <svg viewBox="0 0 10 10" className="block w-full drop-shadow-[0_0_1px_#000]">
          <path d="M5 0 L9.5 9 L5 7 L0.5 9 Z" fill="#f2c14e" stroke="#1a1410" strokeWidth="0.8" />
        </svg>
      </span>
      {s.andar === 'telhado' && <span className="absolute inset-0 bg-[#9ab8ff]/10" aria-hidden />}
      {marcaDentro && (
        <span className="pointer-events-none absolute block w-[8%]" style={{ ...marcaDentro, translate: '-15% -95%' }} aria-hidden>
          <BandeiraMarca />
        </span>
      )}
      {seta && (
        <span className="pointer-events-none absolute block w-[9%]" style={{ left: seta.left, top: seta.top, translate: '-50% -50%', rotate: `${seta.giro}deg` }} aria-hidden>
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
      {/* o canto que diz: dá para abrir */}
      <span className="pointer-events-none absolute bottom-0 right-0 block w-[16%] bg-black/70 p-[1.5%]" aria-hidden>
        <Icone nome="mais" className="w-full" />
      </span>
    </button>
  );
}

/**
 * O RELÓGIO DE ROMA, embaixo do minimapa: um mostrador redondo dividido em manhã (dourado),
 * tarde (laranja) e noite (azul), com o sol e a lua desenhados e o ponteiro andando devagar.
 */
/** O FÔLEGO: uma barrinha em pixel que só aparece quando o gladiador gastou (corre empurrando o joystick até o fim). */
function Folego({ folego, cansado }: { folego: number; cansado: boolean }) {
  const cheio = folego >= 0.999;
  const blocos = 10;
  const acesos = Math.ceil(folego * blocos);
  return (
    <div className="flex h-14 w-10 flex-col items-center justify-end gap-1 transition-opacity duration-500 lg:h-20 lg:w-12" style={{ opacity: cheio ? 0 : 1 }} aria-label={`Fôlego ${Math.round(folego * 100)}%`} role="meter" aria-valuenow={Math.round(folego * 100)}>
      <div className={`flex flex-col-reverse gap-[2px] border-2 border-[#c8962a] bg-black/55 p-[2px] ${cansado ? 'folego-cansado' : ''}`}>
        {Array.from({ length: blocos }, (_, i) => (
          <div key={i} className="h-[3px] w-4 lg:h-[5px] lg:w-5" style={{ background: i < acesos ? (cansado ? '#c84a3a' : folego < 0.3 ? '#e0a040' : '#8ac850') : '#2a2420' }} />
        ))}
      </div>
      <span className="font-pixel text-[6px] text-[#f4e2b4] lg:text-[8px]">{cansado ? 'CANSOU' : 'FÔLEGO'}</span>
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

/** O botão de usar: o desenho e a palavra mudam com o que está na frente. */
function rotuloDe(a: AlvoRoma | null): { icone: string; texto: string } {
  if (!a) return { icone: 'acao', texto: 'INTERAGIR' };
  if (a.tipo === 'pessoa') return { icone: 'balao', texto: 'FALAR' };
  if (a.tipo === 'coisa' && a.c.barco) return { icone: 'barco', texto: 'NAVEGAR' };
  if (a.tipo === 'coisa') return a.c.treino ? { icone: 'gladio', texto: 'TREINAR' } : { icone: 'lupa', texto: 'EXAMINAR' };
  if (a.tipo === 'porta') return { icone: 'templo', texto: 'ENTRAR' };
  if (a.tipo === 'descanso') return a.d.cama ? { icone: 'lua', texto: 'DEITAR' } : { icone: 'relogio', texto: 'ESPERAR' };
  if (a.tipo === 'obstaculo') return { icone: a.o.quem === 'cassius' ? 'mao' : a.o.quem === 'octavius' ? 'corda' : 'olho', texto: a.o.quem === 'cassius' ? 'EMPURRAR' : a.o.quem === 'octavius' ? 'SUBIR' : 'REPARAR' };
  if (a.g.tipo === 'barco') return { icone: 'barco', texto: 'EMBARCAR' };
  return { icone: a.sobe ? 'cima' : 'baixo', texto: a.sobe ? 'SUBIR' : 'DESCER' };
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

export default function RomaNova({ onSair, heroi, herois = HEROIS, noite, extras, achados, onAchou, ludus, onReviver, onForja, onQuadro, onOndas, parado, save, onGravar }: {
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
} = {}) {
  // sem save da história (o protótipo): lê o último save da história única, só para mostrar (não grava nada)
  const [vitorias] = useState<VitoriasLudus | null>(() => ludus ?? vitoriasDoUltimoSave());
  const [ro] = useState(() => comVitorias(romaNova(), vitorias));
  const navegar = useNavigate();
  // Para conferir um lugar direto: #/roma-nova?x=93&y=52&andar=telhado&hora=noite (começa ali).
  const [busca] = useSearchParams();
  const [s, setS] = useState<EstadoRoma>(() => {
    const guardado = lerCaminhos();
    const quem0 = heroi ?? (guardado.quem && herois.includes(guardado.quem) ? guardado.quem : herois[0]);
    let s0: EstadoRoma = { ...novaRoma(ro), quem: quem0, abertos: guardado.abertos, achados: achados ?? [] };
    const hora = (busca.get('hora') as Hora | null) ?? (noite ? 'noite' : null);
    if (hora === 'tarde' || hora === 'noite' || hora === 'manha') s0 = { ...s0, relogio: relogioAte(0, hora) + (hora === 'manha' ? 0.15 : 0.35) * 20 * 60 * 1000 };
    if (busca.get('hora') === 'madrugada') s0 = { ...s0, relogio: DIA * 0.928 }; // para conferir o desmaio (falta pouco)
    s0 = { ...s0, relogio: s0.relogio + lerDia() * DIA };
    const x = Number(busca.get('x'));
    const y = Number(busca.get('y'));
    const andar = (busca.get('andar') ?? 'rua') as Andar;
    if (!busca.get('x') || !Number.isFinite(x) || !Number.isFinite(y)) return s0;
    const tenta = { ...s0, andar, x: x + 0.5, y: y + 0.8 };
    return livreRoma(ro, andar, tenta.x, tenta.y) ? tenta : s0;
  });
  const estado = useRef(s);
  const entrada = useRef<EntradaMundo>({ cima: false, baixo: false, esq: false, dir: false });
  const paradoRef = useRef(!!parado);
  paradoRef.current = !!parado;
  useEffect(() => {
    if (parado) entrada.current = { cima: false, baixo: false, esq: false, dir: false };
  }, [parado]);
  const [conversa, setConversa] = useState<{ id: string; falas: Fala[]; quem?: string; visual?: Visual } | null>(null);
  const conversaRef = useRef(conversa);
  conversaRef.current = conversa;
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
  // correr (segurar o botão ou o Shift) e pular (botão ou espaço)
  const correrRef = useRef(false);
  const pularAgora = () => {
    if (mapaRef.current || cadernoRef.current || cenaRef.current || conversaRef.current || escolhendoRef.current) return;
    const antes = estado.current;
    const depois = pular(antes);
    if (depois !== antes) {
      estado.current = depois;
      tocar('esquiva');
      // lá no alto (o ninho, a moeda no toldo...): pulando de frente para ela, no meio do pulo já dá para ver
      const noAlto = pertoRoma(ro, { ...depois, pulo: PULO_MS / 2 });
      if (noAlto?.tipo === 'coisa' && noAlto.c.noAlto) {
        const c = noAlto.c;
        window.setTimeout(() => {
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
  // A câmera inclinada (teste) é escolhida só nas Configurações
  const pref = usePreferencias();
  const inclinada = pref.cameraInclinada;
  // ROMA EM 3D (teste): o mundo desenhado em 3D com cara de pixel (Mundo3D.tsx)
  const projetorRef = useRef<Projetor | null>(null);
  const giroRef = useRef(0);
  // enquanto o dedo segura uma direção, o giro fica TRAVADO no de quando começou (sem fazer curvinha)
  const giroTravado = useRef<number | null>(null);
  const [troca, setTroca] = useState<{ n: number; de: Heroi } | null>(null);
  useEffect(() => {
    if (!troca) return;
    const id = window.setTimeout(() => setTroca(null), 900);
    return () => window.clearTimeout(id);
  }, [troca]);
  const [mapaAberto, setMapaAberto] = useState(false);
  const mapaRef = useRef(mapaAberto);
  mapaRef.current = mapaAberto;
  // o mirante do Observatório (só na Roma 3D): enquanto está aberto, o gladiador fica parado
  const [mirante, setMirante] = useState<false | 'observatorio' | 'farol'>(false);
  const miranteRef = useRef(mirante);
  miranteRef.current = mirante;
  const [marca, setMarca] = useState<MarcaRoma | null>(lerMarca);
  const marcar = (m: MarcaRoma | null) => {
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
  const [pixelsPorQ, setPixelsPorQ] = useState(40);
  // a câmera inclinada põe o gladiador mais para baixo na tela (e deixa ver além da beirada de cima)
  const inclRef = useRef(false);
  useEffect(() => {
    const el = palcoRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const medir = () => {
      if (el.clientWidth <= 0) return;
      const larg = el.clientHeight > el.clientWidth * 1.1 ? 10 : VISIVEL;
      setLarguraVisivel(larg);
      setPixelsPorQ(el.clientWidth / larg);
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
      const esperando = esperaAte.current !== null;
      const e0 = entrada.current;
      const segurando = e0.cima || e0.baixo || e0.esq || e0.dir || Math.hypot(e0.vx ?? 0, e0.vy ?? 0) > 0.05;
      if (!segurando) giroTravado.current = null;
      else if (giroTravado.current === null) giroTravado.current = giroRef.current;
      let novo = passoRoma(ro, estado.current, girarEntrada(e0, giroTravado.current ?? giroRef.current), dt, !!conversaRef.current || !!escolhendoRef.current || navegandoRef.current || esperando || desmaioRef.current || cadernoRef.current || mapaRef.current || !!miranteRef.current || !!cenaRef.current, correrRef.current);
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
        window.setTimeout(() => {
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
        novo = sairDaSala(ro, novo);
        trocou();
      }
      estado.current = novo;
      setS(novo);
      const [w, h] = tamanhoDo(ro, novo.andar);
      const alturaTela = alturaRef.current;
      const centro = (tam: number, vis: number, alvo: number) => (tam <= vis ? (tam - vis) / 2 : Math.max(0, Math.min(tam - vis, alvo)));
      // numa cena da cidade, a câmera vai até o lugar (e volta devagar depois)
      const foco = cenaRef.current && cenaRef.current.fase !== 'voltando' ? cenaRef.current.c.foco : null;
      const alvoX = centro(w, larguraRef.current, (foco ? foco[0] : novo.x) - larguraRef.current / 2);
      const alvoY = inclRef.current ? (foco ? foco[1] : novo.y) - alturaTela * LINHA_DO_HEROI : centro(h, alturaTela, (foco ? foco[1] : novo.y - 0.6) - alturaTela / 2);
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
    if (cena || conversa || escolhendo || mapaAberto || esperaAte.current !== null) return;
    const c = cenaAqui(s.x, s.y, s.andar, cenasVistas.current);
    if (!c) return;
    cenasVistas.current = [...cenasVistas.current, c.id];
    guardarCenas(cenasVistas.current);
    entrada.current = { cima: false, baixo: false, esq: false, dir: false };
    setCena({ c, fase: 'indo' });
    tocar('trombeta');
  });
  useEffect(() => {
    if (!cena) return;
    if (cena.fase === 'indo') {
      const id = window.setTimeout(() => setCena((v) => (v ? { ...v, fase: 'falando' } : v)), 1600);
      return () => window.clearTimeout(id);
    }
    if (cena.fase === 'voltando') {
      const id = window.setTimeout(() => setCena(null), 1000);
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

  const interagir = () => {
    if (mapaRef.current || cenaRef.current) return;
    if (conversaRef.current || escolhendoRef.current || cadernoRef.current || navegandoRef.current || esperaAte.current !== null) return;
    const alvo = pertoRoma(ro, estado.current);
    if (!alvo) return;
    desbloquear();
    if (alvo.tipo === 'pessoa' && alvo.p.id === 'taurino' && onForja) {
      // o ferreiro do Ludus abre a ÁRVORE DE BRONZE na parede da forja
      tocar('martelo');
      onForja(heroiDe(estado.current));
    } else if (alvo.tipo === 'pessoa') {
      tocar('pagina');
      // o nome de quem fala aparece na própria caixa de fala (sem plaquinha solta em cima da pessoa)
      // o nome e o desenho de quem fala são os da própria pessoa (só nas falas dela)
      setConversa({ id: alvo.p.id, falas: alvo.p.falas.map((f) => (f.quem === alvo.p.quem ? { ...f, nome: alvo.p.nome } : f)), quem: alvo.p.quem, visual: alvo.p.visual });
    } else if (alvo.tipo === 'coisa' && alvo.c.id === 'gongo-ondas' && onOndas) {
      tocar('portao');
      onOndas(heroiDe(estado.current));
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
      const conheceu = !!estado.current.achados?.includes(alvo.c.missao);
      const feita = lerMissoes().includes(alvo.c.missao);
      if (m && conheceu && !feita) {
        fazerMissao(alvo.c.missao);
        tocar('portao');
        if (m.abre && !estado.current.abertos?.includes(m.abre)) {
          estado.current = { ...estado.current, abertos: [...(estado.current.abertos ?? []), m.abre] };
          guardarCaminhos(heroiDe(estado.current), estado.current.abertos ?? []);
        }
      } else tocar('pagina');
      setConversa({ id: alvo.c.id, falas: m ? falasDaMissao(m, conheceu, feita) : alvo.c.falas });
    } else if (alvo.tipo === 'coisa') {
      tocar('pagina');
      const falas = falasDaCoisa(alvo.c, estado.current);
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
    } else if (alvo.tipo === 'passagem') {
      tocar(alvo.g.tipo === 'bueiro' ? 'escudoMetal' : 'passos');
      const novo = atravessar(estado.current, alvo.g);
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
  const fimDaConversa = () => {
    const c = conversaRef.current;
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
    window.setTimeout(() => {
      estado.current = chegarDeBarco(estado.current, de, para);
      setS(estado.current);
      setNavegando(null);
      setConversa({ id: `barco-${para}`, falas: [{ quem: 'feirante', nome: 'Glauco, o barqueiro', texto: FALA_DA_CHEGADA[para] }] });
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
      if (valor && k === 'm' && !ev.repeat && !conversaRef.current && !escolhendoRef.current && !cenaRef.current) {
        setMapaAberto(true);
        return;
      }
      if (mapa[k]) {
        ev.preventDefault();
        entrada.current = { ...entrada.current, [mapa[k]!]: valor };
      } else if (valor && !conversaRef.current && !escolhendoRef.current && (k === 'e' || k === 'z' || k === 'enter')) {
        ev.preventDefault();
        interagirRef.current();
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
  const alvo = conversa || escolhendo || esperando || acordando ? null : pertoRoma(ro, s);
  const rotulo = rotuloDe(alvo);
  const [w, h] = tamanhoDo(ro, s.andar);
  const emMundo = (x: number, y: number): CSSProperties => ({ left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%` });
  const naTela = (x: number, y: number) => ({ x: ((x - camera[0]) / larguraVisivel) * 100, y: ((y - camera[1]) / alturaVisivel) * 100 });
  // CÂMERA INCLINADA (teste, refeita em 04/12/2026): só o chão deita; o que é em pé anda e encolhe pela
  // mesma conta (inclinada.ts). Só na rua e fora das casas pequenas.
  const dentro = dentroDe(ro, s);
  // tudo em 3D (06/12/2026): a rua, o esgoto, dentro das casas e as salas dos prédios grandes
  const em3D = pref.roma3D && (s.andar === 'rua' || s.andar === 'baixo' || ehSala(s.andar));
  const k = !em3D && inclinada && s.andar === 'rua' && !dentro ? criarInclinacao(camera, larguraVisivel, alturaVisivel) : null;
  inclRef.current = !!k;
  const [vx0, vy0, vx1, vy1] = k ? caixaVisivel(k) : [camera[0] - 1, camera[1] - 1, camera[0] + larguraVisivel + 1, camera[1] + alturaVisivel + 1];
  const visivel = (x0: number, y0: number, x1: number, y1: number) => x1 > vx0 && x0 < vx1 && y1 > vy0 && y0 < vy1;
  /** O que é em pé: na câmera inclinada, vai para onde o chão dele foi parar e encolhe lá no fundo. */
  const emPe = (chave: string, ax: number, ay: number, z: number, conteudo: ReactNode) => {
    if (!k) return <Fragment key={chave}>{conteudo}</Fragment>;
    const p = projetar(k, ax, ay);
    return (
      <div
        key={chave}
        className="pointer-events-none absolute inset-0"
        style={{
          zIndex: z,
          transformOrigin: `${(ax / w) * 100}% ${(ay / h) * 100}%`,
          transform: `translate(${((p.u - (ax - camera[0])) / w) * 100}%, ${((p.v - (ay - camera[1])) / h) * 100}%) scale(${p.s})`,
          opacity: nevoa(k, ay),
        }}
      >
        {conteudo}
      </div>
    );
  };
  const sala = ehSala(s.andar) ? ro.salas[s.andar.slice(5)] : undefined;
  const pintarSalaAgora = useMemo(
    () => (sala ? (c: CanvasRenderingContext2D) => pintarSala(c, sala, ro.passagens.filter((g) => g.b.andar === `sala:${sala.id}` && g.tipo !== 'barco').map((g) => g.b)) : null),
    [sala, ro],
  );
  const pedacos = pedacosVisiveis(vx0 + 1, vy0 + 1, vx1 - vx0 - 2, vy1 - vy0 - 2, w, h);
  const naRua = s.andar === 'rua' || s.andar === 'telhado';
  const luz = luzDoDia(s.relogio);
  // quem aparece: as pessoas do andar (no telhado, as da rua também, lá embaixo e mais escuras)
  const pessoas = ro.pessoas.filter((p) => (p.andar === s.andar || (s.andar === 'telhado' && p.andar === 'rua')) && presente(p, s));
  // as três estrelas pintadas onde tem segredo (só as que ainda não foram achadas)
  const estrelas = s.andar === 'rua' && !dentro ? ro.coisas.filter((c) => c.segredo && c.andar === 'rua' && aindaLa(c, s)) : [];
  // as luzes da noite: os lampiões, as lanternas da loja das lamparinas e o fogo de Vesta
  const luzes: [number, number][] = [
    ...ro.enfeites.filter((e) => e.tipo === 'lampiao').map((e) => [e.x + 0.5, e.y - 1.4] as [number, number]),
    ...ro.predios.filter((p) => p.jeito === 'lamparinas').flatMap((p) => [0.25, 0.75].map((f) => [p.x + p.w * f, baseDe(p) - 1.6] as [number, number])),
    ...ro.predios.filter((p) => p.jeito === 'vesta').map((p) => [p.x + p.w / 2, baseDe(p) - 0.6] as [number, number]),
    // a lanterna ao lado de cada porta em que dá para entrar
    ...ro.predios.filter((p) => p.lanterna && p.porta !== undefined).map((p) => [p.porta! + 1.35, baseDe(p) - 1.2] as [number, number]),
  ];
  /** Onde um ponto do mapa aparece na tela (em %), e o quanto ele encolhe na câmera inclinada. */
  const naTelaAgora = (x: number, y: number) => {
    if (em3D) return projetorRef.current?.(x, y) ?? { x: -50, y: -50, s: 1 };
    if (!k) return { ...naTela(x, y), s: 1 };
    const p = projetar(k, x, y);
    return { x: (p.u / larguraVisivel) * 100, y: (p.v / alturaVisivel) * 100, s: p.s };
  };
  const heroiNaTela = naTelaAgora(s.x, s.y - 0.6);
  const pontoAlvo: [number, number] | null =
    !alvo || alvo.tipo === 'pessoa' || (alvo.tipo === 'coisa' && alvo.c.escondida)
      ? null
      : alvo.tipo === 'coisa'
        ? [alvo.c.x + 0.5, alvo.c.y]
        : alvo.tipo === 'porta'
          ? [alvo.predio.porta! + 0.5, baseDe(alvo.predio) - 1.6]
          : alvo.tipo === 'descanso'
            ? [alvo.d.x + 0.5, alvo.d.y - 0.2]
            : alvo.tipo === 'obstaculo'
              ? [alvo.o.x + 0.5, alvo.o.y - 0.8]
              : [s.x, s.y - 1.7];
  // duas pessoas conversando perto do gladiador (um balão em cima de quem fala)
  const papo = conversa || cena || mirante || esperando || navegando ? null : papoAgora(ro, s);
  const mundoTransl = `translate(${(-camera[0] / w) * 100}%, ${(-camera[1] / h) * 100}%)`;

  const boneco = (quem: Parameters<typeof Retrato>[0]['quem'], x: number, y: number, z: number, conteudo: ReactNode, extra?: CSSProperties, escala0 = escalaDe(quem)) => {
    const escala = escala0 * (k ? ESCALA_GENTE : 1);
    return (
    <div className="em-pe-ancora absolute" style={{ ...emMundo(x, y), width: `${((1.15 * escala) / w) * 100}%`, transform: 'translate(-50%, -100%)', zIndex: z, ...extra }}>
      <span className="absolute bottom-[-4%] left-1/2 h-[10%] w-[70%] -translate-x-1/2 rounded-[50%] bg-black/45" />
      {conteudo}
    </div>
  );
  };

  return (
    <main className="tela-jogo mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-2 p-2 sm:p-4">
      {!onSair && !mirante && <p className="faixa-jogo font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">ROMA - TOQUE NO MAPA PARA ABRIR</p>}
      <div className="area-jogo relative flex flex-col gap-2">
        <div ref={palcoRef} className="pixel-box mundo-aberto relative w-full select-none overflow-hidden bg-[#141a26]" style={{ touchAction: 'none' }}>
          {/* CÂMERA INCLINADA: o céu lá no fundo, o chão deitado por cima dele e a névoa onde o chão acaba */}
          {k && k.fimDoChao > 0 && <CeuDeRoma relogio={s.relogio} fim={k.fimDoChao} />}
          {k && (
            <div className="pointer-events-none absolute inset-0" style={estiloDoChao(k, pixelsPorQ)}>
              <div className="absolute left-0 top-0" style={{ width: `${(w / larguraVisivel) * 100}%`, aspectRatio: `${w} / ${h}`, transform: mundoTransl }}>
                {pedacos.map(([px, py]) => <Pedaco key={`r${px}-${py}`} ro={ro} andar="rua" px={px} py={py} w={w} h={h} />)}
                <Sombras ro={ro} luz={luz} visivel={visivel} />
              </div>
            </div>
          )}
          {k && k.fimDoChao > 0 && <NevoaDoFundo relogio={s.relogio} fim={k.fimDoChao} />}
          {em3D && (
            <Suspense fallback={null}>
              <Mundo3D key={s.andar === 'rua' ? 'rua' : s.andar} ro={ro} s={s} alturaVisivel={alturaVisivel} projetorRef={projetorRef} giroRef={giroRef} mirante={mirante} onSairMirante={() => setMirante(false)} foco={cena && cena.fase !== 'voltando' ? cena.c.foco : null} conversando={!!conversa} deitado={dormindo && esperando ? camaRef.current : null} espreguica={acordando} />
            </Suspense>
          )}
          {em3D && !mirante && pontoAlvo && (() => {
            // se o gladiador está em cima da coisa (o farol, a praia...), o "!" vai para cima da cabeça dele, não no peito
            const encima = Math.hypot(s.x - pontoAlvo[0], s.y - (pontoAlvo[1] + 1.4)) < 1.6;
            const p = encima ? projetorRef.current?.(s.x, s.y, 2.5) : projetorRef.current?.(pontoAlvo[0], pontoAlvo[1] + 1.4, 1.6);
            return p ? (
              <span className="emote-pula pointer-events-none absolute z-[20] block" style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${((0.6 * p.s) / larguraVisivel) * 100}%`, transform: 'translate(-50%, -100%)' }}>
                <Emote emocao="surpreso" />
              </span>
            ) : null;
          })()}
          {/* os easter eggs: sem "!", só um brilho fraco piscando quando o gladiador chega perto */}
          {!mirante && !conversa &&
            ro.coisas
              .filter((c) => c.escondida && c.andar === s.andar && Math.hypot(c.x + 0.5 - s.x, c.y + 0.5 - s.y) < 4.5 && aindaLa(c, s))
              .map((c) => {
                const p = em3D ? projetorRef.current?.(c.x + 0.5, c.y + 0.5, c.noAlto ? 1.9 : 0.6) : naTelaAgora(c.x + 0.5, c.y - (c.noAlto ? 1.5 : 0));
                return p ? <span key={c.id} className="brilho-curioso pointer-events-none absolute z-[19] block h-[5px] w-[5px] bg-[#fff6c8]" style={{ left: `${p.x}%`, top: `${p.y}%`, transform: 'translate(-50%, -50%) rotate(45deg)' }} aria-hidden /> : null;
              })}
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
          {!em3D && <div className="absolute left-0 top-0" style={{ width: `${(w / larguraVisivel) * 100}%`, aspectRatio: `${w} / ${h}`, transform: mundoTransl }}>
            {/* A RUA (e, de cima dos telhados, a rua lá embaixo mais escura) */}
            {naRua && (
              <>
                {!k && pedacos.map(([px, py]) => (
                  <Pedaco key={`r${px}-${py}`} ro={ro} andar="rua" px={px} py={py} w={w} h={h} style={s.andar === 'telhado' ? { filter: 'brightness(0.5) saturate(0.7)' } : undefined} />
                ))}
                {!k && <Sombras ro={ro} luz={luz} visivel={visivel} />}
                {ro.predios.filter((p) => visivel(p.x, topoDe(p) - 2, p.x + p.w, baseDe(p))).map((p) => emPe(p.id, p.x + p.w / 2, baseDe(p), 10 + Math.floor(baseDe(p) * 10), <DesenhoPredio p={p} aberto={dentro?.id === p.id} deitar={k ? DEITAR_TELHADO : undefined} />))}
                {ro.enfeites.filter((e) => visivel(e.x - 2, e.y - 4, e.x + 4, e.y + 2)).map((e) => {
                  const q = caixaDoEnfeite(e);
                  const frente = e.tipo === 'varal' || e.tipo === 'arco-viga';
                  return emPe(e.id, e.x + q.dx + q.w / 2, e.y + q.dy + q.h, frente ? 2900 : 10 + Math.floor((e.y + q.dy + q.h) * 10), <DesenhoEnfeite e={e} />);
                })}
                {ro.passagens.filter((g) => (g.tipo === 'escada' || g.tipo === 'escadaMao') && passagemLivre(ro, s, g) && visivel(g.a.x, g.b.y, g.a.x + 1, g.a.y + 1)).map((g) => emPe(g.id, g.a.x + 0.5, g.a.y + 1.5, 10 + Math.floor((g.a.y + 0.2) * 10), <DesenhoSubida g={g} />))}
              </>
            )}
            {/* DENTRO DE UMA CASA: a rua em volta escurece e uma luz quente de lamparina acende lá dentro */}
            {dentro && (
              <div
                className="roma-dentro pointer-events-none absolute"
                style={{
                  ...emMundo(dentro.x, dentro.y - 0.9),
                  width: `${(dentro.w / w) * 100}%`,
                  height: `${((dentro.h + 0.9) / h) * 100}%`,
                  zIndex: 2800,
                  boxShadow: '0 0 0 300vmax rgba(6,4,10,0.55)',
                  background: 'radial-gradient(ellipse at 50% 45%, rgba(255,190,110,0.22), rgba(255,160,80,0.06) 60%, transparent 80%)',
                }}
                aria-hidden
              />
            )}
            {/* OS TELHADOS: as tábuas por cima de tudo */}
            {s.andar === 'telhado' && pedacos.map(([px, py]) => <Pedaco key={`t${px}-${py}`} ro={ro} andar="telhado" px={px} py={py} w={w} h={h} style={{ zIndex: 3000 }} />)}
            {/* POR BAIXO DE ROMA */}
            {s.andar === 'baixo' && pedacos.map(([px, py]) => <Pedaco key={`b${px}-${py}`} ro={ro} andar="baixo" px={px} py={py} w={w} h={h} style={{ zIndex: 5 }} />)}
            {/* A SALA PRÓPRIA de um prédio grande */}
            {sala && pintarSalaAgora && <Tela largura={sala.w * PX} altura={sala.h * PX} pintar={pintarSalaAgora} className="inset-0 h-full w-full" />}

            {/* Os caminhos fechados (e os que mudam de cara quando abrem) */}
            {ro.obstaculos
              .filter((o) => (o.andar === s.andar || (o.andar === 'rua' && s.andar === 'telhado')) && (!aberto(s, o.id) || (o.tipo !== 'escada-recolhida' && o.tipo !== 'escuro' && o.tipo !== 'portao-chave')) && visivel(o.x - 3, o.y - 4, o.x + 4, o.y + 2))
              .map((o) => {
                const q = caixaDoObstaculo(o);
                return emPe(o.id, o.x + q.dx + q.w / 2, o.y + q.dy + q.h, 10 + Math.floor((o.y + q.dy + q.h) * 10), <DesenhoObstaculo o={o} abriu={aberto(s, o.id)} w={w} h={h} />);
              })}
            {/* As pessoas */}
            {pessoas.map((p) => {
              const at = s.pessoas[p.id]!;
              if (!visivel(at.x - 1, at.y - 2, at.x + 1, at.y + 1)) return null;
              const embaixo = p.andar === 'rua' && s.andar === 'telhado';
              const z = s.andar === 'telhado' && !embaixo ? 3500 + Math.floor(at.y * 10) : 10 + Math.floor(at.y * 10);
              const perto = alvo?.tipo === 'pessoa' && alvo.p.id === p.id;
              return emPe(
                p.id,
                at.x,
                at.y,
                z,
                <div>
                  {boneco(
                    p.quem,
                    at.x,
                    at.y,
                    z,
                    <>
                      <div className={at.andando ? 'andar' : 'respirar'}>
                        {p.visual ? <PessoaDesenhada v={p.visual} espelhar={at.dir === 'esq'} /> : <Retrato quem={p.quem} espelhar={at.dir === 'esq'} />}
                      </div>
                      {perto && (
                        <span className="emote-pula absolute -top-[30%] left-1/2 block w-[45%] -translate-x-1/2">
                          <Emote emocao="surpreso" />
                        </span>
                      )}
                    </>,
                    embaixo ? { filter: 'brightness(0.5) saturate(0.7)' } : undefined,
                    p.visual ? (p.visual.corpo === 'crianca' ? 0.6 : 0.8) : undefined,
                  )}
                </div>,
              );
            })}

            {/* O gladiador */}
            {emPe('heroi', s.x, s.y, s.andar === 'telhado' ? 3500 + Math.floor(s.y * 10) : 10 + Math.floor(s.y * 10), boneco(
              heroiDe(s),
              s.x,
              s.y,
              s.andar === 'telhado' ? 3500 + Math.floor(s.y * 10) : 10 + Math.floor(s.y * 10),
              <div style={{ transform: `translateY(-${(alturaDoPulo(s) / (1.15 * escalaDe(heroiDe(s)) * 1.1)) * 100}%)` }}>
                <div key={troca?.n ?? 0} className={troca ? 'roma-troca' : ''}>
                  <div className={(s.pulo ?? 0) > 0 ? '' : s.bateu ? 'roma-bate' : s.andando ? 'andar' : 'respirar'} style={s.correndo ? { animationDuration: '0.24s' } : undefined}>
                    <GladiadorVestido quem={heroiDe(s)} espelhar={s.dir === 'esq'} />
                  </div>
                </div>
                {troca && (
                  <>
                    {/* o que saiu: gira e some */}
                    <div key={`sai-${troca.n}`} className="roma-troca-sai pointer-events-none absolute inset-0">
                      <GladiadorVestido quem={troca.de} espelhar={s.dir === 'esq'} />
                    </div>
                    {/* a nuvem de poeira em volta dos pés */}
                    {Array.from({ length: 10 }, (_, k) => (
                      <span
                        key={`p-${troca.n}-${k}`}
                        className="roma-poeira pointer-events-none absolute block aspect-square w-[14%] bg-[#efe6cf]"
                        style={{ left: '43%', bottom: '4%', ['--px' as string]: `${Math.cos((k / 10) * Math.PI * 2) * 160}%`, ['--py' as string]: `${Math.sin((k / 10) * Math.PI * 2) * 60 - 40}%` }}
                      />
                    ))}
                    {/* o nome de quem entrou */}
                    <span key={`n-${troca.n}`} className="roma-troca-nome pointer-events-none absolute -top-[22%] left-1/2 whitespace-nowrap border-2 border-[#1a1410] bg-[#f2c14e] px-1 font-pixel text-[8px] leading-3 text-[#1a1410] sm:text-[10px]">
                      {NOME_DO_HEROI[heroiDe(s)]}
                    </span>
                  </>
                )}
              </div>,
            ))}
            {/* a coisa que dá para usar: o "!" em cima */}
            {pontoAlvo && (() => {
              const [x, y] = pontoAlvo;
              return emPe(
                'alvo',
                x,
                y,
                4300,
                <span className="emote-pula absolute block" style={{ ...emMundo(x, y), width: `${(0.6 / w) * 100}%`, transform: 'translate(-50%, -100%)', zIndex: 4300 }}>
                  <Emote emocao="surpreso" />
                </span>,
              );
            })()}
          </div>}

          {/* A LUZ DO DIA: a cor de cada hora por cima da cidade (de noite, só a luz em volta do gladiador e das lanternas) */}
          {naRua && (
            <div
              className="pointer-events-none absolute inset-0 z-[395]"
              style={{
                background:
                  luz.noite > 0.05
                    ? `radial-gradient(circle at ${heroiNaTela.x}% ${heroiNaTela.y}%, rgba(${luz.cor.join(',')},${luz.forca * 0.35}) 0, rgba(${luz.cor.join(',')},${luz.forca * 0.35}) 6%, rgba(${luz.cor.join(',')},${luz.forca}) 22%)`
                    : `rgba(${luz.cor.join(',')},${luz.forca})`,
                mixBlendMode: luz.noite > 0.05 ? 'normal' : 'multiply',
              }}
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
          {/* as três estrelas pintadas no muro: ali tem um segredo de Roma */}
          {!mirante &&
            estrelas
              .filter((c) => visivel(c.x - 2, c.y - 2, c.x + 2, c.y + 2))
              .map((c) => {
                const p = naTelaAgora(c.x + 0.5, c.y - 0.2);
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
          {escuro > 0 && <div key={`escuro-${escuro}`} className="roma-escurece pointer-events-none absolute inset-0 z-[470] bg-black" aria-hidden />}

          {/* O VOLTAR, o minimapa e o relógio, dentro da tela */}
          <button
            type="button"
            onPointerDown={(ev) => ev.stopPropagation()}
            onClick={() => (onSair ? onSair() : navegar('/coliseu'))}
            className="absolute left-[2%] top-[2.5%] z-[480] flex items-center gap-1 rounded border-2 border-[#c8962a] bg-black/60 px-1.5 py-1 font-pixel text-[8px] text-[#f2c14e] opacity-85 hover:opacity-100 sm:text-[10px]"
          >
            <span className="block w-3 sm:w-3.5">
              <Icone nome="voltar" className="w-full" />
            </span>
            VOLTAR
          </button>
          {/* TROCAR: anda com outro gladiador (cada um abre um tipo de caminho) */}
          {herois.length > 1 && <button
            type="button"
            onClick={trocar}
            className="absolute left-[2%] top-[11%] z-[480] flex items-center gap-1 rounded border-2 border-[#c8962a] bg-black/60 py-0.5 pl-0.5 pr-1.5 font-pixel text-[8px] text-[#f2c14e] opacity-85 hover:opacity-100 sm:text-[10px]"
            aria-label={`Trocar de gladiador (agora: ${NOME_DO_HEROI[heroiDe(s)]})`}
          >
            <span className="block w-5 overflow-hidden sm:w-6">
              <Retrato quem={heroiDe(s)} />
            </span>
            {NOME_DO_HEROI[heroiDe(s)].toUpperCase()}
          </button>}
          {/* A MOCHILA: o caderno (marcas, pistas, foragidos, curiosidades), as peças, os emblemas e o equipamento */}
          <button
            type="button"
            onPointerDown={(ev) => ev.stopPropagation()}
            onClick={() => {
              if (conversa || escolhendo) return;
              setSaveDaMochila(save ?? ultimoSave());
              setCaderno([...new Set([...(estado.current.achados ?? []), ...lerCaderno()])]);
            }}
            aria-label="Abrir a mochila"
            className={`absolute left-[2%] ${herois.length > 1 ? 'top-[19.5%]' : 'top-[11%]'} z-[480] flex items-center gap-1 rounded border-2 border-[#c8962a] bg-black/60 px-1.5 py-1 font-pixel text-[8px] text-[#f2c14e] opacity-85 hover:opacity-100 sm:text-[10px]`}
          >
            <span className="block w-3 sm:w-3.5">
              <Icone nome="mochila" className="w-full" />
            </span>
            MOCHILA
          </button>
          {caderno && (
            <Mochila
              achados={caderno}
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
            />
          )}
          <div className="absolute right-[2%] top-[2.5%] z-[480] flex w-[24%] min-w-[6rem] max-w-[12rem] flex-col items-end gap-1 opacity-90">
            <Minimapa ro={ro} s={s} marca={marca} rota={rota} onAbrir={() => !conversa && !escolhendo && setMapaAberto(true)} />
            <Relogio relogio={s.relogio} correndo={esperando} />
          </div>

          {mirante && <style>{'.z-\\[480\\]{visibility:hidden}'}</style>}
          {/* O MIRANTE: lá no alto do Observatório, olhar a cidade inteira até o mar */}
          {em3D && !mirante && !conversa && !cena && noMirante(s.x, s.y) && (
            <button
              type="button"
              onPointerDown={(ev) => ev.stopPropagation()}
              onClick={() => setMirante('observatorio')}
              className="absolute left-1/2 top-[13%] z-[480] -translate-x-1/2 rounded border-2 border-[#c8962a] bg-black/65 px-3 py-1 font-pixel text-[8px] text-[#f2c14e] sm:text-[11px]"
            >
              OLHAR A CIDADE DO MIRANTE
            </button>
          )}
          {/* O ALTO DO FAROL: dentro do farol, a escada em caracol sobe até o fogo */}
          {em3D && !mirante && !conversa && !cena && dentro?.id === 'farol' && (
            <button
              type="button"
              onPointerDown={(ev) => ev.stopPropagation()}
              onClick={() => {
                tocar('passos');
                setMirante('farol');
              }}
              className="absolute left-1/2 top-[13%] z-[480] -translate-x-1/2 rounded border-2 border-[#c8962a] bg-black/65 px-3 py-1 font-pixel text-[8px] text-[#f2c14e] sm:text-[11px]"
            >
              SUBIR A ESCADA ATÉ O ALTO DO FAROL
            </button>
          )}
          {mapaAberto && <MapaRoma ro={ro} s={s} marca={marca} onMarcar={marcar} onFechar={() => setMapaAberto(false)} extras={extras} rota={rota} />}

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
              {cena.fase !== 'voltando' && (
                <div className="surgir absolute inset-x-0 top-[15%] flex justify-center">
                  <p className="border-y-2 border-[#c8962a] bg-black/75 px-5 py-1.5 font-pixel text-sm text-[#ffe9b0] sm:text-lg lg:text-2xl" style={{ textShadow: '2px 2px 0 #000' }}>
                    {cena.c.nome}
                  </p>
                </div>
              )}
              {cena.fase === 'falando' && (
                <div className="pointer-events-auto absolute inset-0">
                  <FalaRoma key={cena.c.id} falas={cena.c.falas} retratoDe={retratoDe} onFim={() => setCena((v) => (v ? { ...v, fase: 'voltando' } : v))} />
                </div>
              )}
            </div>
          )}
          {conversa && (
            <div className="absolute inset-0 z-[500]">
              <FalaRoma key={conversa.id} falas={conversa.falas} retratoDe={retratoDe} onFim={fimDaConversa} />
            </div>
          )}
        </div>

        <div className="controles-jogo flex items-center justify-between gap-3" style={mirante || conversa || cena?.fase === 'falando' ? { visibility: 'hidden' } : undefined}>
          <Joystick onMover={(x, y) => { entrada.current = { ...entrada.current, vx: x, vy: y }; }} />
          <div className="flex items-end gap-2">
            <Folego folego={s.folego ?? 1} cansado={!!s.cansado} />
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
            aria-label={rotulo.texto === 'INTERAGIR' ? 'Interagir' : rotulo.texto}
          >
            <span className="interagir-roda">
              <Icone nome={rotulo.icone} className="w-[55%]" />
            </span>
            <span className="rounded bg-black/70 px-1.5 py-0.5 font-pixel text-[9px] text-[#f4e2b4]">{rotulo.texto}</span>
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
