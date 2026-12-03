import { memo, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { EntradaMundo } from '@/game/historia/mundo';
import type { Fala } from '@/game/historia/roteiro';
import {
  ALTURA, LARGURA, PEDACO, VISIVEL, atravessar, atrasDe, atrasDeEnfeite, baseDe, dentroDe, ehSala, entrarNaSala, marcarVistoRoma, naSaida, novaRoma,
  livreRoma, passoRoma, pedacosVisiveis, pertoRoma, romaNova, sairDaSala, tamanhoDo, topoDe, type Andar, type AlvoRoma, type Enfeite, type EstadoRoma, type Passagem, type Predio, type Roma,
} from '@/game/roma/romaNova';
import Emote from '@/ui/pixel/Emotes';
import Icone from '@/ui/pixel/Icones';
import { Joystick } from '@/ui/Joystick';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas } from '../coliseu/Cenas';
import { escalaDe, Retrato } from '../coliseu/Cenarios';
import { GladiadorVestido } from '../coliseu/PecaVestida';
import { NOME_DO_ANDAR, PX, caixaDoEnfeite, pintarEnfeite, pintarSubida, pintarMinimapa, pintarPedaco, pintarPredio, pintarPredioAberto, pintarSala } from './desenhoRoma';

/**
 * A ROMA NOVA (03/12/2026, Lote 1: o motor). Andar pelas ruas, passar atrás dos prédios (aparece
 * só o contorno), entrar numa casa pequena (o telhado some), entrar num prédio grande (sala
 * própria), subir aos telhados e descer pelo bueiro. Por enquanto com o Cassius e um bairro de
 * teste; o resto de Roma é a planta azul da cidade que ainda vai ser construída.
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

const DesenhoPredio = memo(function DesenhoPredio({ p, aberto }: { p: Predio; aberto: boolean }) {
  const fechado = useMemo(() => (c: CanvasRenderingContext2D) => pintarPredio(c, p), [p]);
  const vazado = useMemo(() => (c: CanvasRenderingContext2D) => pintarPredioAberto(c, p), [p]);
  const alto = p.h + p.alto;
  const caixa: CSSProperties = {
    left: `${(p.x / LARGURA) * 100}%`,
    top: `${(topoDe(p) / ALTURA) * 100}%`,
    width: `${(p.w / LARGURA) * 100}%`,
    height: `${(alto / ALTURA) * 100}%`,
    zIndex: 10 + Math.floor(baseDe(p) * 10),
  };
  return (
    <>
      {p.tipo === 'pequeno' && <Tela largura={p.w * PX} altura={alto * PX} pintar={vazado} style={{ ...caixa, opacity: aberto ? 1 : 0 }} />}
      <Tela largura={p.w * PX} altura={alto * PX} pintar={fechado} className="transition-opacity duration-300" style={{ ...caixa, opacity: aberto ? 0 : 1 }} />
    </>
  );
});

const DesenhoEnfeite = memo(function DesenhoEnfeite({ e }: { e: Enfeite }) {
  const pintar = useMemo(() => (c: CanvasRenderingContext2D) => pintarEnfeite(c, e), [e]);
  const k = caixaDoEnfeite(e);
  // o varal fica no primeiro plano: por cima de quem passa embaixo, meio transparente
  const frente = e.tipo === 'varal';
  return (
    <Tela
      largura={k.w * PX}
      altura={k.h * PX}
      pintar={pintar}
      style={{
        left: `${((e.x + k.dx) / LARGURA) * 100}%`,
        top: `${((e.y + k.dy) / ALTURA) * 100}%`,
        width: `${(k.w / LARGURA) * 100}%`,
        height: `${(k.h / ALTURA) * 100}%`,
        zIndex: frente ? 2900 : 10 + Math.floor((e.y + 1) * 10),
        opacity: frente ? 0.85 : 1,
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

function Minimapa({ ro, s }: { ro: Roma; s: EstadoRoma }) {
  const pintar = useMemo(() => (c: CanvasRenderingContext2D) => pintarMinimapa(c, ro), [ro]);
  // mostra uma janela de 44 × 30 quadradinhos em volta do gladiador
  const JW = 44;
  const JH = 30;
  const sala = ehSala(s.andar);
  const cx = Math.max(0, Math.min(LARGURA - JW, s.x - JW / 2));
  const cy = Math.max(0, Math.min(ALTURA - JH, s.y - JH / 2));
  return (
    <div className="roma-minimapa absolute right-[2%] top-[2.5%] z-[480] aspect-[44/30] w-[20%] min-w-[5rem] max-w-[10rem] overflow-hidden rounded border-2 border-[#c8962a] bg-[#121722] opacity-85" aria-label="Minimapa">
      {!sala && (
        <>
          <div className="absolute left-0 top-0" style={{ width: `${(LARGURA / JW) * 100}%`, height: `${(ALTURA / JH) * 100}%`, transform: `translate(${(-cx / LARGURA) * 100}%, ${(-cy / ALTURA) * 100}%)` }}>
            <Tela largura={LARGURA} altura={ALTURA} pintar={pintar} className="inset-0 h-full w-full" />
          </div>
          <span className="absolute block aspect-square w-[7%] rounded-full border border-black bg-[#f2c14e]" style={{ left: `${((s.x - cx) / JW) * 100}%`, top: `${((s.y - cy) / JH) * 100}%`, translate: '-50% -50%' }} />
        </>
      )}
      {sala && <span className="absolute inset-0 flex items-center justify-center font-pixel text-[7px] text-[#f2c14e]">DENTRO</span>}
    </div>
  );
}

/** O botão de usar: o desenho e a palavra mudam com o que está na frente. */
function rotuloDe(a: AlvoRoma | null): { icone: string; texto: string } {
  if (!a) return { icone: 'acao', texto: 'INTERAGIR' };
  if (a.tipo === 'pessoa') return { icone: 'balao', texto: 'FALAR' };
  if (a.tipo === 'coisa') return { icone: 'lupa', texto: 'EXAMINAR' };
  if (a.tipo === 'porta') return { icone: 'templo', texto: 'ENTRAR' };
  return { icone: a.sobe ? 'cima' : 'baixo', texto: a.sobe ? 'SUBIR' : 'DESCER' };
}

export default function RomaNova() {
  const ro = romaNova();
  const navegar = useNavigate();
  // Para conferir um lugar direto: #/roma-nova?x=93&y=52&andar=telhado (começa ali).
  const [busca] = useSearchParams();
  const [s, setS] = useState<EstadoRoma>(() => {
    const s0 = novaRoma(ro);
    const x = Number(busca.get('x'));
    const y = Number(busca.get('y'));
    const andar = (busca.get('andar') ?? 'rua') as Andar;
    if (!busca.get('x') || !Number.isFinite(x) || !Number.isFinite(y)) return s0;
    const tenta = { ...s0, andar, x: x + 0.5, y: y + 0.8 };
    return livreRoma(ro, andar, tenta.x, tenta.y) ? tenta : s0;
  });
  const estado = useRef(s);
  const entrada = useRef<EntradaMundo>({ cima: false, baixo: false, esq: false, dir: false });
  const [conversa, setConversa] = useState<{ id: string; falas: Fala[] } | null>(null);
  const conversaRef = useRef(conversa);
  conversaRef.current = conversa;
  // o nome do lugar aparece um pouco quando você troca de andar ou entra num prédio
  const [placa, setPlaca] = useState<{ texto: string; n: number } | null>(null);
  const [escuro, setEscuro] = useState(0);
  const mostrarPlaca = (texto: string) => {
    setPlaca((p) => ({ texto, n: (p?.n ?? 0) + 1 }));
  };
  useEffect(() => {
    if (!placa) return;
    const id = window.setTimeout(() => setPlaca(null), 2600);
    return () => window.clearTimeout(id);
  }, [placa?.n]);

  const palcoRef = useRef<HTMLDivElement>(null);
  const [alturaVisivel, setAlturaVisivel] = useState(VISIVEL * 0.62);
  const alturaRef = useRef(alturaVisivel);
  alturaRef.current = alturaVisivel;
  useEffect(() => {
    const el = palcoRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const medir = () => el.clientWidth > 0 && setAlturaVisivel((el.clientHeight / el.clientWidth) * VISIVEL);
    medir();
    const ro2 = new ResizeObserver(medir);
    ro2.observe(el);
    return () => ro2.disconnect();
  }, []);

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
      let novo = passoRoma(ro, estado.current, entrada.current, dt, !!conversaRef.current);
      if (naSaida(ro, novo)) {
        novo = sairDaSala(ro, novo);
        trocou(novo);
      }
      estado.current = novo;
      setS(novo);
      const [w, h] = tamanhoDo(ro, novo.andar);
      const alturaTela = alturaRef.current;
      const centro = (tam: number, vis: number, alvo: number) => (tam <= vis ? (tam - vis) / 2 : Math.max(0, Math.min(tam - vis, alvo)));
      const alvoX = centro(w, VISIVEL, novo.x - VISIVEL / 2);
      const alvoY = centro(h, alturaTela, novo.y - 0.6 - alturaTela / 2);
      const pula = andarAnterior.current !== novo.andar;
      andarAnterior.current = novo.andar;
      const c = !pula && cam.current ? cam.current : [alvoX, alvoY];
      const k = Math.min(1, dt / 140);
      cam.current = [c[0]! + (alvoX - c[0]!) * k, c[1]! + (alvoY - c[1]!) * k];
      setCamera(cam.current);
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [ro]);

  /** Trocou de andar ou de sala: escurece um instante e mostra o nome do lugar. */
  const trocou = (novo: EstadoRoma) => {
    setEscuro((n) => n + 1);
    if (ehSala(novo.andar)) mostrarPlaca(ro.salas[novo.andar.slice(5)]?.nome.toUpperCase() ?? '');
    else mostrarPlaca(NOME_DO_ANDAR[novo.andar]);
  };

  const interagir = () => {
    if (conversaRef.current) return;
    const alvo = pertoRoma(ro, estado.current);
    if (!alvo) return;
    desbloquear();
    if (alvo.tipo === 'pessoa') {
      tocar('pagina');
      setConversa({ id: alvo.p.id, falas: alvo.p.falas });
    } else if (alvo.tipo === 'coisa') {
      tocar('pagina');
      setConversa({ id: alvo.c.id, falas: alvo.c.falas });
    } else if (alvo.tipo === 'passagem') {
      tocar(alvo.g.tipo === 'bueiro' ? 'escudoMetal' : 'passos');
      const novo = atravessar(estado.current, alvo.g);
      estado.current = novo;
      setS(novo);
      trocou(novo);
    } else {
      tocar('portao');
      const novo = entrarNaSala(ro, estado.current, alvo.predio);
      estado.current = novo;
      setS(novo);
      trocou(novo);
    }
  };
  const interagirRef = useRef(interagir);
  interagirRef.current = interagir;
  const fimDaConversa = () => {
    const c = conversaRef.current;
    if (c) {
      estado.current = marcarVistoRoma(estado.current, c.id);
      setS(estado.current);
    }
    setConversa(null);
  };

  // Teclado: setas ou WASD para andar; E, Z, espaço ou Enter para usar.
  useEffect(() => {
    const muda = (ev: KeyboardEvent, valor: boolean) => {
      const k = ev.key.toLowerCase();
      const mapa: Record<string, keyof EntradaMundo> = { arrowup: 'cima', w: 'cima', arrowdown: 'baixo', s: 'baixo', arrowleft: 'esq', a: 'esq', arrowright: 'dir', d: 'dir' };
      if (mapa[k]) {
        ev.preventDefault();
        entrada.current = { ...entrada.current, [mapa[k]!]: valor };
      } else if (valor && !conversaRef.current && (k === 'e' || k === 'z' || k === ' ' || k === 'enter')) {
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

  const alvo = conversa ? null : pertoRoma(ro, s);
  const rotulo = rotuloDe(alvo);
  const [w, h] = tamanhoDo(ro, s.andar);
  const emMundo = (x: number, y: number): CSSProperties => ({ left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%` });
  const visivel = (x0: number, y0: number, x1: number, y1: number) => x1 > camera[0] - 1 && x0 < camera[0] + VISIVEL + 1 && y1 > camera[1] - 1 && y0 < camera[1] + alturaVisivel + 1;
  const sala = ehSala(s.andar) ? ro.salas[s.andar.slice(5)] : undefined;
  const pintarSalaAgora = useMemo(() => (sala ? (c: CanvasRenderingContext2D) => pintarSala(c, sala) : null), [sala]);
  const pedacos = pedacosVisiveis(camera[0], camera[1], VISIVEL, alturaVisivel, w, h);
  const dentro = dentroDe(ro, s);
  const escondido = atrasDe(ro, s) ?? atrasDeEnfeite(ro, s);
  const naRua = s.andar === 'rua' || s.andar === 'telhado';
  // quem aparece: as pessoas do andar (no telhado, as da rua também, lá embaixo e mais escuras)
  const pessoas = ro.pessoas.filter((p) => p.andar === s.andar || (s.andar === 'telhado' && p.andar === 'rua'));

  const boneco = (quem: Parameters<typeof Retrato>[0]['quem'], x: number, y: number, z: number, conteudo: ReactNode, extra?: CSSProperties) => (
    <div className="absolute" style={{ ...emMundo(x, y), width: `${((1.15 * escalaDe(quem)) / w) * 100}%`, transform: 'translate(-50%, -100%)', zIndex: z, ...extra }}>
      <span className="absolute bottom-[-4%] left-1/2 h-[10%] w-[70%] -translate-x-1/2 rounded-[50%] bg-black/45" />
      {conteudo}
    </div>
  );

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-2 p-2 sm:p-4">
      <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">ROMA NOVA · EM OBRAS · Lote 1: o motor (bairro de teste)</p>
      <div className="area-jogo relative flex flex-col gap-2">
        <div ref={palcoRef} className="pixel-box mundo-aberto relative w-full select-none overflow-hidden bg-[#141a26]" style={{ touchAction: 'none' }}>
          <div className="absolute left-0 top-0" style={{ width: `${(w / VISIVEL) * 100}%`, aspectRatio: `${w} / ${h}`, transform: `translate(${(-camera[0] / w) * 100}%, ${(-camera[1] / h) * 100}%)` }}>
            {/* A RUA (e, de cima dos telhados, a rua lá embaixo mais escura) */}
            {naRua && (
              <>
                {pedacos.map(([px, py]) => (
                  <Pedaco key={`r${px}-${py}`} ro={ro} andar="rua" px={px} py={py} w={w} h={h} style={s.andar === 'telhado' ? { filter: 'brightness(0.5) saturate(0.7)' } : undefined} />
                ))}
                {ro.predios.filter((p) => visivel(p.x, topoDe(p), p.x + p.w, baseDe(p))).map((p) => <DesenhoPredio key={p.id} p={p} aberto={dentro?.id === p.id} />)}
                {ro.enfeites.filter((e) => visivel(e.x - 2, e.y - 4, e.x + 4, e.y + 2)).map((e) => <DesenhoEnfeite key={e.id} e={e} />)}
                {ro.passagens.filter((g) => g.tipo !== 'bueiro' && visivel(g.a.x, g.b.y, g.a.x + 1, g.a.y + 1)).map((g) => <DesenhoSubida key={g.id} g={g} />)}
              </>
            )}
            {/* OS TELHADOS: as tábuas por cima de tudo */}
            {s.andar === 'telhado' && pedacos.map(([px, py]) => <Pedaco key={`t${px}-${py}`} ro={ro} andar="telhado" px={px} py={py} w={w} h={h} style={{ zIndex: 3000 }} />)}
            {/* POR BAIXO DE ROMA */}
            {s.andar === 'baixo' && pedacos.map(([px, py]) => <Pedaco key={`b${px}-${py}`} ro={ro} andar="baixo" px={px} py={py} w={w} h={h} style={{ zIndex: 5 }} />)}
            {/* A SALA PRÓPRIA de um prédio grande */}
            {sala && pintarSalaAgora && <Tela largura={sala.w * PX} altura={sala.h * PX} pintar={pintarSalaAgora} className="inset-0 h-full w-full" />}

            {/* As pessoas, cada uma com o seu nome quando você chega perto */}
            {pessoas.map((p) => {
              const at = s.pessoas[p.id]!;
              if (!visivel(at.x - 1, at.y - 2, at.x + 1, at.y + 1)) return null;
              const embaixo = p.andar === 'rua' && s.andar === 'telhado';
              const z = s.andar === 'telhado' && !embaixo ? 3500 + Math.floor(at.y * 10) : 10 + Math.floor(at.y * 10);
              const perto = alvo?.tipo === 'pessoa' && alvo.p.id === p.id;
              return (
                <div key={p.id}>
                  {boneco(
                    p.quem,
                    at.x,
                    at.y,
                    z,
                    <>
                      <div className={at.andando ? 'andar' : 'respirar'}>
                        <Retrato quem={p.quem} espelhar={at.dir === 'esq'} />
                      </div>
                      {perto && (
                        <>
                          <span className="emote-pula absolute -top-[30%] left-1/2 block w-[45%] -translate-x-1/2">
                            <Emote emocao="surpreso" />
                          </span>
                          <span className="absolute -top-[48%] left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/75 px-1 font-pixel text-[6px] text-[#f4e2b4] sm:text-[8px]">{p.nome}</span>
                        </>
                      )}
                    </>,
                    embaixo ? { filter: 'brightness(0.5) saturate(0.7)' } : undefined,
                  )}
                </div>
              );
            })}

            {/* O gladiador */}
            {boneco(
              'cassius',
              s.x,
              s.y,
              s.andar === 'telhado' ? 3500 + Math.floor(s.y * 10) : 10 + Math.floor(s.y * 10),
              <div className={s.andando ? 'andar' : 'respirar'}>
                <GladiadorVestido quem="cassius" espelhar={s.dir === 'esq'} />
              </div>,
            )}
            {/* Atrás de um prédio ou de uma árvore: o contorno dourado do gladiador, para não se perder */}
            {escondido &&
              boneco(
                'cassius',
                s.x,
                s.y,
                4200,
                <div className="roma-contorno">
                  <GladiadorVestido quem="cassius" espelhar={s.dir === 'esq'} />
                </div>,
                { pointerEvents: 'none' },
              )}
            {/* a coisa que dá para examinar ou a passagem: o "!" em cima */}
            {alvo && alvo.tipo !== 'pessoa' && (() => {
              const [x, y] =
                alvo.tipo === 'coisa' ? [alvo.c.x + 0.5, alvo.c.y] : alvo.tipo === 'porta' ? [alvo.predio.porta! + 0.5, baseDe(alvo.predio) - 1.6] : [s.x, s.y - 1.7];
              return (
                <span className="emote-pula absolute block" style={{ ...emMundo(x, y), width: `${(0.6 / w) * 100}%`, transform: 'translate(-50%, -100%)', zIndex: 4300 }}>
                  <Emote emocao="surpreso" />
                </span>
              );
            })()}
          </div>

          {/* A luz de cada andar: o céu aberto nos telhados, o escuro por baixo de Roma */}
          {s.andar === 'telhado' && <div className="pointer-events-none absolute inset-0 z-[396] bg-[linear-gradient(180deg,rgba(140,180,255,0.18),transparent_40%)]" aria-hidden />}
          {s.andar === 'baixo' && (
            <div
              className="pointer-events-none absolute inset-0 z-[396]"
              style={{ background: `radial-gradient(circle at ${((s.x - camera[0]) / VISIVEL) * 100}% ${((s.y - 0.6 - camera[1]) / alturaVisivel) * 100}%, transparent 0, transparent 13%, rgba(4,6,10,0.55) 28%, rgba(2,3,6,0.9) 48%)` }}
              aria-hidden
            />
          )}
          {escuro > 0 && <div key={`escuro-${escuro}`} className="roma-escurece pointer-events-none absolute inset-0 z-[470] bg-black" aria-hidden />}

          {/* O VOLTAR e o minimapa, dentro da tela */}
          <button
            type="button"
            onPointerDown={(ev) => ev.stopPropagation()}
            onClick={() => navegar('/coliseu')}
            className="absolute left-[2%] top-[2.5%] z-[480] flex items-center gap-1 rounded border-2 border-[#c8962a] bg-black/60 px-1.5 py-1 font-pixel text-[8px] text-[#f2c14e] opacity-85 hover:opacity-100 sm:text-[10px]"
          >
            <span className="block w-3 sm:w-3.5">
              <Icone nome="voltar" className="w-full" />
            </span>
            VOLTAR
          </button>
          <Minimapa ro={ro} s={s} />

          {placa && (
            <span key={`placa-${placa.n}`} className="aviso-saida placa-ponto pointer-events-none absolute left-1/2 top-[12%] z-[460] whitespace-nowrap px-2 py-1 font-pixel text-[9px] sm:text-xs" style={{ translate: '-50% 0' }} aria-live="polite">
              {placa.texto}
            </span>
          )}

          {conversa && (
            <div className="absolute inset-0 z-[500]">
              <Falas key={conversa.id} falas={conversa.falas} onFim={fimDaConversa} />
            </div>
          )}
        </div>

        <div className="controles-jogo flex items-center justify-between gap-3">
          <Joystick onMover={(x, y) => { entrada.current = { ...entrada.current, vx: x, vy: y }; }} />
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
      <p className="dica-teclado text-center text-[10px] text-muted">Teclado: setas ou WASD para andar · E, Z ou espaço para usar</p>
    </main>
  );
}
