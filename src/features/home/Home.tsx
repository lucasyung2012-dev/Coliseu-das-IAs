import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IAS, type IaId } from '@/game/personagens';
import { useConta, contaConfigurada } from '@/game/conta';
import { temVolta } from '@/services/dropbox';
import { GladiadorPixel } from '@/ui/pixel/Personagens';
import Icone from '@/ui/pixel/Icones';
import { prefereMenosMovimento } from '@/ui/movimento';
import { alternarSom, desbloquear, tocar, useSomLigado } from '@/ui/som';
import { tocar as tocarHistoria } from '@/ui/somHistoria';
import { COLISEU, TONS_ESTRELA, desenhar, geometria, type Geo } from '../abertura/AberturaApp';
import { PORTAIS } from './areas';

/**
 * A tela inicial (refeita em 18/12/2026, o Lucas: "essa interface não me pega a atenção").
 * Continua de onde a abertura para: a mesma Roma à noite, com o Coliseu aceso e os três
 * na arena. Estrelas piscam, às vezes passa uma estrela cadente, e lá longe o feixe do
 * Censor ainda procura alguém. Tocar num herói faz ele mostrar o golpe dele. Embaixo, as
 * duas portas: o portão do Coliseu (a História) e a máquina do Arcade. Quase sem texto.
 */

const COR: Record<IaId, string> = { claude: 'rgb(240 140 80)', chatgpt: 'rgb(64 220 170)', gemini: 'rgb(110 150 255)' };
const NOME: Record<IaId, string> = { claude: 'Cassius', chatgpt: 'Octavius', gemini: 'Helios' };

const COR_TRES = TONS_ESTRELA.map((t) => t[1]); // as mesmas três estrelas que caem na abertura
const POVO = ['#c86a3a', '#e0c08a', '#7a4a8a', '#3a8a7a', '#d0a040', '#e8e0d0'];

/** A vida no Coliseu: gente no alto, bandeiras, tochas na frente e as três estrelas no céu. */
function desenharVida(c: CanvasRenderingContext2D, g: Geo, t: number) {
  const { colX, colY, cs, chao } = g;
  // gente espiando no alto do Coliseu (a parte de cima vai até a coluna 56); de vez em quando
  // passa uma "ola": cada um levanta os braços quando a onda chega nele
  const ola = ((t % 9000) / 2600) * 60 - 4; // posição da ola (coluna), passa a cada 9 s
  for (let x = 2; x < 55; x += 2) {
    const naOla = Math.abs(x - ola) < 3;
    const pulo = naOla ? 2 : Math.sin(t / 260 + x * 1.7) > 0.6 ? 1 : 0;
    c.fillStyle = POVO[(x * 5) % POVO.length]!;
    const px = colX + x * cs;
    c.fillRect(px, colY - 1 - pulo, Math.max(1, cs), 1 + pulo);
    if (naOla) {
      c.fillStyle = '#e8c8a0';
      c.fillRect(px - 1, colY - 3 - pulo, 1, 1);
      c.fillRect(px + Math.max(1, cs), colY - 3 - pulo, 1, 1);
    }
  }
  // bandeiras no alto, tremulando: cada coluna do pano sobe e desce um pouco depois da
  // anterior (a onda corre do mastro para a ponta). Cores dos três e do ouro.
  [
    ['#e0782c', '#9a4a14'],
    ['#2aa08a', '#14604e'],
    ['#5a7ac8', '#2a3e7a'],
    ['#f2c14e', '#a07a1a'],
  ].forEach(([cor, sombra], i) => {
    const bx = colX + [5, 19, 34, 49][i]! * cs;
    const alto = colY - 13;
    c.fillStyle = '#2a1a10';
    c.fillRect(bx, alto, 1, 13);
    c.fillStyle = '#f2c14e';
    c.fillRect(bx, alto - 1, 1, 1);
    for (let k = 0; k < 7; k++) {
      const onda = Math.round(Math.sin(t / 170 - k * 0.9 + i * 1.7) * Math.min(1.5, k * 0.4));
      const alt = k === 6 ? 2 : 4;
      c.fillStyle = Math.sin(t / 170 - k * 0.9 + i * 1.7 + 0.6) > 0.3 ? sombra! : cor!;
      c.fillRect(bx + 1 + k, alto + onda + (k === 6 ? 1 : 0), 1, alt);
    }
  });
  // janelas do Coliseu com luz de tocha lá dentro: algumas piscam devagar
  for (let y = 0; y < COLISEU.length; y++) {
    const linha = COLISEU[y] ?? '';
    for (let x = 0; x < linha.length; x++) {
      if (linha[x] !== 'a' || (x * 13 + y * 7) % 17 !== 0) continue;
      const f = Math.sin(t / 380 + x * 0.7 + y);
      if (f < -0.2) continue;
      c.fillStyle = f > 0.75 ? '#fff0a0' : f > 0.3 ? '#ffcf6a' : '#c87a2a';
      c.fillRect(colX + x * cs, colY + y * cs, cs, cs);
    }
  }
  // tochas na frente da arena
  for (let k = 0; k < 5; k++) {
    const tx = colX + Math.round((8 + k * 16) * cs);
    c.fillStyle = '#2a1a10';
    c.fillRect(tx, chao - 5, 1, 5);
    const f = (Math.floor(t / 110) + k) % 3;
    c.fillStyle = f === 0 ? '#ffd04a' : f === 1 ? '#ff9a2a' : '#ff7a1a';
    c.fillRect(tx - 1, chao - 7, 3, 2);
    c.fillRect(tx, chao - 8 - (f === 0 ? 1 : 0), 1, 1);
    c.fillStyle = 'rgba(255,150,40,0.12)';
    c.fillRect(tx - 4, chao - 11, 9, 9);
  }
  // as três estrelas sobre o Coliseu (as cores de Cassius, Octavius e Helios)
  const ey = Math.max(g.alvoY + 10, colY - 22);
  [-1, 0, 1].forEach((d, i) => {
    const x = Math.round(g.W / 2 + d * 18),
      y = ey + (d === 0 ? -3 : 0);
    const p = 2 + Math.round(Math.abs(Math.sin(t / 400 + i * 2)) * 2);
    c.fillStyle = COR_TRES[i]!;
    c.fillRect(x - p, y, p * 2 + 1, 1);
    c.fillRect(x, y - p, 1, p * 2 + 1);
    c.fillRect(x - 1, y - 1, 3, 3);
    c.fillStyle = '#ffffff';
    c.fillRect(x, y, 1, 1);
  });
}

/** Nuvens baixas passando devagar na frente das estrelas, morcegos e as faíscas das tochas. */
function desenharCeuVivo(c: CanvasRenderingContext2D, g: Geo, t: number) {
  const { W, chao, colX, cs } = g;
  // nuvens: blocos de pixel roxos, mais claros embaixo (a luz da cidade)
  [
    { y: 0.18, larg: 26, vel: 0.004, fase: 0 },
    { y: 0.32, larg: 18, vel: 0.0065, fase: 0.45 },
    { y: 0.1, larg: 14, vel: 0.003, fase: 0.8 },
  ].forEach((n, i) => {
    const x = Math.round((((t * n.vel) / 10 + n.fase * (W + 60)) % (W + 60)) - 40);
    const y = Math.round(chao * n.y);
    c.fillStyle = 'rgba(58,30,90,0.55)';
    c.fillRect(x, y, n.larg, 3);
    c.fillRect(x + 4, y - 2, n.larg - 9, 2);
    c.fillRect(x + 8 + (i % 2) * 3, y - 4, Math.max(4, n.larg - 18), 2);
    c.fillStyle = 'rgba(120,60,110,0.35)';
    c.fillRect(x + 2, y + 3, n.larg - 4, 1);
  });
  // morcegos: um bando cruza o céu a cada 13 s
  const fm = (t % 13000) / 3800;
  if (fm < 1) {
    const base = Math.round(chao * 0.38 + Math.sin(Math.floor(t / 13000)) * chao * 0.1);
    for (let k = 0; k < 4; k++) {
      const x = Math.round(-10 + fm * (W + 30) - k * 7 - (k % 2) * 3);
      const y = base + Math.round(Math.sin(t / 180 + k) * 2) + (k % 2) * 4;
      const asa = Math.floor(t / 90 + k) % 2;
      c.fillStyle = '#0a0612';
      c.fillRect(x, y, 1, 1);
      c.fillRect(x - 2, y - 1 + asa, 2, 1);
      c.fillRect(x + 1, y - 1 + asa, 2, 1);
    }
  }
  // faíscas subindo das tochas
  for (let k = 0; k < 5; k++) {
    const tx = colX + Math.round((8 + k * 16) * cs);
    for (let j = 0; j < 2; j++) {
      const v = ((t / 1400 + k * 0.37 + j * 0.5) % 1 + 1) % 1;
      const fx = tx + Math.round(Math.sin(t / 300 + k + j * 2) * 2);
      const fy = chao - 9 - Math.round(v * 16);
      c.fillStyle = `rgba(255,${180 - Math.round(v * 80)},60,${(0.9 * (1 - v)).toFixed(2)})`;
      c.fillRect(fx, fy, 1, 1);
    }
  }
}

/** Pombos passando, poeira na areia e alguém pequeno andando na frente do Coliseu. */
function desenharGente(c: CanvasRenderingContext2D, g: Geo, t: number) {
  const { W, chao } = g;
  // um bando de pombos cruza o céu a cada 10 s (da direita para a esquerda), batendo as asas
  const fp = (t % 10000) / 4200;
  if (fp < 1) {
    const volta = Math.floor(t / 10000);
    const base = Math.round(chao * (0.3 + ((volta * 37) % 20) / 100));
    for (let k = 0; k < 6; k++) {
      const x = Math.round(W + 12 - fp * (W + 50) + k * 6 + (k % 2) * 3);
      const y = base + Math.round(Math.sin(t / 260 + k * 1.3) * 2) + (k % 3) * 3 - (k === 0 ? 2 : 0);
      const asa = Math.floor(t / 110 + k * 2) % 3; // 0 em cima, 1 no meio, 2 embaixo
      c.fillStyle = '#c8c0d8';
      c.fillRect(x, y, 2, 1);
      c.fillStyle = '#7a7090';
      c.fillRect(x - 1, y, 1, 1);
      c.fillStyle = '#a8a0bc';
      const dy = asa === 0 ? -1 : asa === 1 ? 0 : 1;
      c.fillRect(x - 2, y + dy, 2, 1);
      c.fillRect(x + 2, y + dy, 2, 1);
    }
  }
  // poeira: grãos claros que passeiam devagar pela areia, e uma lufada de vento a cada 14 s
  const lufada = Math.max(0, Math.sin((((t % 14000) / 2400) * Math.PI) / 2) * ((t % 14000) < 2400 ? 1 : 0));
  for (let k = 0; k < 18; k++) {
    const vel = 0.004 + ((k * 7) % 5) * 0.0015 + lufada * 0.02;
    const x = Math.round((((t * vel + k * 53) % (W + 20)) + (W + 20)) % (W + 20) - 10);
    const y = chao - 1 - ((k * 5) % 7) - Math.round(Math.abs(Math.sin(t / 900 + k)) * (2 + lufada * 4));
    const a = 0.25 + 0.35 * Math.abs(Math.sin(t / 700 + k * 1.9));
    c.fillStyle = `rgba(232,200,150,${a.toFixed(2)})`;
    c.fillRect(x, y, 1, 1);
  }
  // alguém pequeno passa na frente do Coliseu com uma lanterna (e um cachorrinho atrás)
  const ciclo = 26000;
  const fa = (t % ciclo) / 18000;
  if (fa < 1) {
    const ida = Math.floor(t / ciclo) % 2 === 0; // uma vez para cada lado
    const x = Math.round(ida ? -8 + fa * (W + 16) : W + 8 - fa * (W + 16));
    const passo = Math.floor(t / 180) % 2;
    const pe = chao - 1 + Math.round((g.H - chao) * 0.15); // em pé ele anda na areia, na frente
    // pernas, túnica, cabeça, braço com a lanterna
    c.fillStyle = '#2a1a10';
    c.fillRect(x - 1 + passo, pe - 1, 1, 2);
    c.fillRect(x + 1 - passo, pe - 1, 1, 2);
    c.fillStyle = '#1a1028'; // contorno escuro, para não sumir na pedra clara do Coliseu
    c.fillRect(x - 2, pe - 6, 5, 6);
    c.fillStyle = '#3a5ab0';
    c.fillRect(x - 1, pe - 5, 3, 4);
    c.fillStyle = '#e0b088';
    c.fillRect(x, pe - 7, 1, 2);
    c.fillStyle = '#3a2a1a';
    c.fillRect(x - 1, pe - 8, 3, 1);
    const frente = ida ? 2 : -2;
    c.fillStyle = Math.floor(t / 140) % 3 === 0 ? '#fff0a0' : '#ffb84a';
    c.fillRect(x + frente, pe - 4, 1, 2);
    c.fillStyle = 'rgba(255,190,80,0.16)';
    c.fillRect(x + frente - 3, pe - 7, 7, 7);
    // o cachorrinho
    const cx = x - (ida ? 7 : -7);
    const pulo = Math.floor(t / 120) % 2;
    c.fillStyle = '#c89a5a';
    c.fillRect(cx - 1, pe - 2 - pulo, 3, 1);
    c.fillRect(cx + (ida ? 2 : -2), pe - 3 - pulo, 1, 2);
    c.fillStyle = '#7a5a30';
    c.fillRect(cx - 1, pe - 1 - pulo, 1, 1 + pulo);
    c.fillRect(cx + 1, pe - 1 - pulo, 1, 1 + pulo);
    c.fillRect(cx + (ida ? -2 : 2), pe - 3 - pulo, 1, 1);
  }
}

/** Os extras da tela inicial por cima da cidade da abertura. */
function desenharExtras(c: CanvasRenderingContext2D, g: Geo, t: number) {
  desenharCeuVivo(c, g, t);
  desenharVida(c, g, t);
  desenharGente(c, g, t);
  // estrela cadente a cada 6 s, cada vez num lugar
  const ciclo = Math.floor(t / 6000);
  const fase = (t % 6000) / 700;
  if (fase < 1) {
    const x0 = ((ciclo * 97) % 70) / 100 * g.W + g.W * 0.15;
    const y0 = 4 + ((ciclo * 31) % 20);
    const x = Math.round(x0 + fase * 38),
      y = Math.round(y0 + fase * 14);
    for (let k = 0; k < 10; k++) {
      c.fillStyle = `rgba(255,246,200,${((1 - k / 10) * (1 - fase) * 0.9).toFixed(2)})`;
      c.fillRect(x - k * 2, y - Math.round(k * 0.75), 2, 1);
    }
  }
  // lá longe, o feixe do Censor varre o horizonte (a cada 11 s, do lado que não tem porta)
  const fb = (t % 11000) / 2200;
  if (fb < 1) {
    const lado = Math.floor(t / 11000) % 2 === 0 ? 0.04 : 0.96;
    const xTopo = Math.round(g.W * lado);
    const xChao = Math.round(g.W * (lado < 0.5 ? 0.1 + fb * 0.18 : 0.9 - fb * 0.18));
    const a = Math.sin(fb * Math.PI) * 0.16;
    c.fillStyle = `rgba(255,40,40,${a.toFixed(2)})`;
    c.beginPath();
    c.moveTo(xTopo - 1, 0);
    c.lineTo(xChao - 8, g.chao - 10);
    c.lineTo(xChao + 8, g.chao - 10);
    c.lineTo(xTopo + 1, 0);
    c.closePath();
    c.fill();
  }
}

/**
 * Celular em pé (20/12/2026, o Lucas: "o celular em pé mais bonito"): o Coliseu fica maior
 * (um pixel a mais por bloco, cortado nas laterais como numa foto de perto) e desce, para
 * a arena ficar perto dos botões grandes lá embaixo, sem aquele chão vazio no meio.
 */
function geometriaEmPe(g: Geo): Geo {
  const cs = g.cs + 1;
  const chao = Math.round(g.H * 0.73);
  const colX = Math.round(g.W / 2 - (80 * cs) / 2) - Math.round(cs * 5); // um pouco para a esquerda: aparece o muro quebrado
  const colY = chao - COLISEU.length * cs;
  return { ...g, cs, chao, colX, colY, olhoY: Math.max(g.alvoY + 40, Math.round(colY * 0.62)), quedaX: [-0.22, 0, 0.22].map((f) => Math.round(g.W / 2 + f * 80 * g.cs)) };
}

export default function Home() {
  const navegar = useNavigate();
  const tela = useRef<HTMLCanvasElement>(null);
  const [layout, setLayout] = useState({ chao: 7, largura: 62, deitado: true });
  const [golpe, setGolpe] = useState<IaId | null>(null);
  const arcade = PORTAIS.find((p) => p.area === 'arcade');
  const coliseu = PORTAIS.find((p) => p.area === 'coliseu');

  // Voltou do login do Dropbox: termina nas Configurações (lá a conta conclui sozinha).
  useEffect(() => {
    if (temVolta()) navegar('/configuracoes', { replace: true, state: { de: '/' } });
  }, [navegar]);

  useEffect(() => {
    const cv = tela.current;
    const c = cv?.getContext('2d');
    if (!cv || !c) return;
    let geo: Geo | null = null;
    const medir = () => {
      const w = window.innerWidth,
        h = window.innerHeight;
      const escala = Math.max(2, Math.round(Math.min(w, h) / (w > h ? 150 : 200)));
      cv.width = Math.ceil(w / escala);
      cv.height = Math.ceil(h / escala);
      const fonte = w > h ? Math.min(0.06 * h, 0.05 * w) : 0.1 * w;
      // em pé o título tem duas linhas (e o subtítulo embaixo)
      const base = geometria(cv.width, cv.height, Math.round(((w > h ? 0.03 : 0.11) * h + fonte * (w > h ? 1.1 : 2.7)) / escala));
      geo = w > h ? base : geometriaEmPe(base);
      // os heróis continuam do tamanho de antes (largura medida pelo Coliseu da abertura)
      setLayout({ chao: 100 * (1 - geo.chao / cv.height), largura: (100 * 80 * base.cs * escala) / w, deitado: w > h });
    };
    medir();
    window.addEventListener('resize', medir);
    const parado = prefereMenosMovimento();
    let id = 0;
    const inicio = performance.now();
    const passo = (agora: number) => {
      // a cidade da abertura já parada (depois dos 8 s), só com o céu vivo
      const t = 9000 + (parado ? 0 : agora - inicio);
      if (geo) {
        desenhar(c, geo, t);
        if (!parado) desenharExtras(c, geo, t);
        else desenharVida(c, geo, t);
      }
      if (!parado) id = requestAnimationFrame(passo);
    };
    id = requestAnimationFrame(passo);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('resize', medir);
    };
  }, []);

  const tocarHeroi = (ia: IaId) => {
    desbloquear();
    tocar('espadas');
    setGolpe(null);
    requestAnimationFrame(() => setGolpe(ia));
    window.setTimeout(() => setGolpe((g) => (g === ia ? null : g)), 700);
  };

  const portas = layout.deitado ? 'bottom-[3vh] w-[min(23vw,40vh)]' : 'bottom-[max(2.5vh,calc(env(safe-area-inset-bottom)+8px))] w-[45vw]';

  return (
    <main className="tela-inicial fixed inset-0 select-none overflow-hidden bg-[#070414]">
      <canvas ref={tela} className="absolute inset-0 h-full w-full" style={{ imageRendering: 'pixelated' }} aria-hidden />

      {/* o nome do jogo, pequeno, no alto */}
      <h1
        className="pointer-events-none absolute inset-x-0 flex flex-col items-center font-pixel leading-none"
        style={{ top: layout.deitado ? '3vh' : 'calc(env(safe-area-inset-top, 0px) + 11vh)', fontSize: layout.deitado ? 'min(6vmin, 5vw)' : '10vw' }}
        aria-label="Coliseu das IAs"
      >
        {/* em pé o nome não cabe numa linha: vira duas, como na abertura */}
        <span className="flex flex-col items-center gap-[0.18em] text-[#f2c14e] [text-shadow:3px_3px_0_#5a2a12,0_0_14px_rgb(255_208_74/0.5)]" aria-hidden>
          {layout.deitado ? (
            'COLISEU DAS IAS'
          ) : (
            <>
              <span>COLISEU</span>
              <span>DAS IAS</span>
            </>
          )}
        </span>
        <span className="mt-[0.7em] text-[#53e6d2] [text-shadow:2px_2px_0_#000]" style={{ fontSize: '0.36em' }} aria-hidden>
          PENSAR DIFERENTE NÃO É CRIME
        </span>
      </h1>

      {/* nuvem (salvo ou não) e engrenagem (configurações) e som */}
      <BarraDoTopo />

      {/* os três na arena: tocar faz o golpe */}
      <div className="pointer-events-none absolute inset-x-0 flex justify-center" style={{ bottom: `${layout.chao - 0.4}%` }}>
        <div className="relative flex items-end justify-center gap-[5%]" style={{ width: `${layout.largura}vw` }}>
          {IAS.map((ia, i) => (
            <button
              key={ia}
              type="button"
              aria-label={`${NOME[ia]}: mostrar o golpe`}
              onClick={() => tocarHeroi(ia)}
              className={`pointer-events-auto relative w-[18%] min-w-[17vw] sm:min-w-0 ${golpe === ia ? 'heroi-golpe' : ''}`}
            >
              <div className="respirar" style={{ animationDelay: `${i * 220}ms` }}>
                <GladiadorPixel ia={ia} espelhar={i === 2} />
              </div>
              {golpe === ia && <span className="heroi-clarao pointer-events-none absolute inset-[-30%] rounded-full" style={{ background: `radial-gradient(circle, ${COR[ia]} 0%, transparent 65%)` }} aria-hidden />}
            </button>
          ))}
        </div>
      </div>

      <nav aria-label="Áreas do jogo">
        {coliseu && <PortaHistoria rota={coliseu.rota} frase={coliseu.frase} className={`left-[3vw] ${portas}`} />}
        {arcade && <PortaArcade rota={arcade.rota} frase={arcade.frase} className={`right-[3vw] ${portas}`} />}
      </nav>
    </main>
  );
}

function BarraDoTopo() {
  const c = useConta();
  const ligado = useSomLigado();
  const salvo = !!c.conta && (c.situacao === 'ok' || (c.situacao === 'parado' && !!c.conta.jaSincronizou));
  const cor = !contaConfigurada() || !c.conta ? '#6a6478' : c.situacao === 'erro' ? '#ff5a5a' : c.situacao === 'sincronizando' || c.situacao === 'reconectar' ? '#f2c14e' : salvo ? '#53e68a' : '#6a6478';
  const rotulo = !c.conta ? 'Nuvem: não conectada' : c.situacao === 'erro' ? 'Nuvem: deu erro' : c.situacao === 'reconectar' ? 'Nuvem: toque para reconectar' : c.situacao === 'sincronizando' ? 'Nuvem: salvando' : salvo ? 'Nuvem: salvo' : 'Nuvem: ainda não salvo';
  const botao = 'pointer-events-auto grid h-[max(40px,7vmin)] w-[max(40px,7vmin)] place-items-center border-2 border-[#c8962a] bg-black/65 hover:bg-black/85';
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between" style={{ padding: 'max(10px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) 0 max(10px, env(safe-area-inset-left))' }}>
      <Link to="/configuracoes" state={{ de: '/' }} onClick={() => tocar('clique')} aria-label={rotulo} title={rotulo} className={botao}>
        <span className={`block w-[62%] ${c.situacao === 'sincronizando' ? 'piscar' : ''}`} style={{ color: cor }}>
          <Icone nome="nuvem" className="block w-full" />
        </span>
      </Link>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            alternarSom();
            tocar('clique');
          }}
          aria-label={ligado ? 'Desligar sons' : 'Ligar sons'}
          aria-pressed={ligado}
          className={botao}
        >
          <Icone nome={ligado ? 'som' : 'mudo'} className="block w-[62%]" />
        </button>
        <Link to="/configuracoes" state={{ de: '/' }} onClick={() => tocar('clique')} aria-label="Configurações" className={botao}>
          <Icone nome="engrenagem" className="block w-[62%]" />
        </Link>
      </div>
    </div>
  );
}

/** O portão do Coliseu: a grade sobe quando passa o dedo; ao tocar, os portões de pedra fecham. */
function PortaHistoria({ rota, frase, className }: { rota: string; frase: string; className: string }) {
  const navegar = useNavigate();
  const [abrindo, setAbrindo] = useState(false);
  return (
    <>
      <Link
        to={rota}
        data-area="coliseu"
        aria-label={`Coliseu: modo História. ${frase}`}
        onClick={(ev) => {
          desbloquear();
          tocarHistoria('portao');
          if (prefereMenosMovimento()) return;
          ev.preventDefault();
          setAbrindo(true);
          window.setTimeout(() => navegar(rota, { state: { portao: true } }), 420);
        }}
        className={`porta-inicial group absolute flex flex-col border-4 border-[#c8962a] bg-[#120806] shadow-[0_0_0_3px_#000,0_0_24px_rgb(242_193_78/0.35)] ${className}`}
      >
        <svg viewBox="0 0 48 30" shapeRendering="crispEdges" className="block w-full" aria-hidden>
          <rect width="48" height="30" fill="#2a140c" />
          {/* pedras */}
          {Array.from({ length: 6 }, (_, y) => Array.from({ length: 7 }, (_, x) => <rect key={`${x}-${y}`} x={x * 7 + (y % 2) * 3 - 2} y={y * 5} width="6" height="4" fill={(x + y) % 3 ? '#a07a58' : '#8a6448'} />))}
          {/* o arco aceso por dentro */}
          <path d="M14 30 V14 Q14 6 24 6 Q34 6 34 14 V30 Z" fill="#140c22" />
          <path d="M16 30 V15 Q16 9 24 9 Q32 9 32 15 V30 Z" fill="#ffcf6a" opacity="0.85" />
          {/* a grade que sobe */}
          <g className="porta-grade" fill="#3a2a1e">
            {[17, 20, 23, 26, 29].map((x) => <rect key={x} x={x} y="8" width="1" height="22" />)}
            {[13, 18, 23].map((y) => <rect key={y} x="16" y={y} width="16" height="1" />)}
          </g>
          {/* tochas */}
          {[9, 38].map((x) => (
            <g key={x}>
              <rect x={x} y="14" width="1" height="5" fill="#5a3a22" />
              <rect className="tocha" x={x - 1} y="11" width="3" height="3" fill="#ff9a2a" />
            </g>
          ))}
        </svg>
        <span className="border-t-4 border-[#c8962a] bg-[linear-gradient(180deg,#3a1c0e,#160a06)] py-[1.2vmin] text-center font-pixel text-[#f2c14e] [text-shadow:2px_2px_0_#5a2a12]" style={{ fontSize: 'max(12px, min(3.6vmin, 3vw), min(4.2vw, 2.4vh))' }}>
          HISTÓRIA
        </span>
      </Link>
      {abrindo && <div className="entrar-escuro pointer-events-none fixed inset-0 z-[100] bg-[#0a0604]" aria-hidden />}
    </>
  );
}

/** A máquina do Arcade: tela acesa com os três pequenos. */
function PortaArcade({ rota, frase, className }: { rota: string; frase: string; className: string }) {
  return (
    <Link
      to={rota}
      state={{ boot: true }}
      onMouseEnter={() => tocar('passarMouse')}
      onClick={() => {
        desbloquear();
        tocar('clique');
      }}
      data-area="arcade"
      aria-label={`Imperium Arcade. ${frase}`}
      className={`porta-inicial group absolute flex flex-col border-4 border-[#ff4fd8] bg-[#0c0618] shadow-[0_0_0_3px_#000,0_0_24px_rgb(255_79_216/0.45)] ${className}`}
    >
      <div className="relative w-full" style={{ aspectRatio: '48 / 30' }}>
        <svg viewBox="0 0 48 30" shapeRendering="crispEdges" className="absolute inset-0 block h-full w-full" aria-hidden>
          <rect width="48" height="30" fill="#1a0c2e" />
          {/* o gabinete */}
          <rect x="12" y="1" width="24" height="29" fill="#3a1a5a" />
          <rect x="13" y="2" width="22" height="4" fill="#ff4fd8" />
          <rect x="15" y="7" width="18" height="13" fill="#050310" />
          <rect x="16" y="8" width="16" height="11" fill="#1e3a6a" className="tela-arcade" />
          <rect x="13" y="21" width="22" height="4" fill="#2a1240" />
          <rect x="17" y="22" width="2" height="2" fill="#f2c14e" />
          <rect x="27" y="22" width="2" height="2" fill="#ff5a5a" />
          <rect x="30" y="22" width="2" height="2" fill="#53e6d2" />
          {/* luzes do chão */}
          {[2, 6, 40, 44].map((x) => <rect key={x} x={x} y="27" width="2" height="1" fill="#ff4fd8" opacity="0.6" />)}
        </svg>
        {/* os três na tela da máquina */}
        <div className="absolute left-[34%] top-[30%] flex h-[34%] w-[32%] items-end justify-center gap-[6%]" aria-hidden>
          {IAS.map((ia, i) => (
            <div key={ia} className="w-[26%] transition-transform duration-200 group-hover:-translate-y-1" style={{ transitionDelay: `${i * 60}ms` }}>
              <GladiadorPixel ia={ia} espelhar={i === 2} />
            </div>
          ))}
        </div>
      </div>
      <span className="neon border-t-4 border-[#ff4fd8] bg-[#12082a] py-[1.2vmin] text-center font-pixel text-[#ff9af0]" style={{ fontSize: 'max(12px, min(3.6vmin, 3vw), min(4.2vw, 2.4vh))' }}>
        ARCADE
      </span>
    </Link>
  );
}
