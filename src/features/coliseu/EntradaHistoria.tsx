import { useEffect, useRef, useState } from 'react';
import { dica } from '@/ui/toque';
import { IAS } from '@/game/personagens';
import { GladiadorPixel } from '@/ui/pixel/Personagens';
import { prefereMenosMovimento } from '@/ui/movimento';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';

/**
 * Entrada do modo História (refeita em 18/12/2026, pedido do Lucas: a entrada antiga eram
 * dois retângulos de pedra deslizando). A mesma Roma da abertura, agora de dentro:
 *   0,0 s  o túnel do Coliseu visto de lado (19/12): os três andando, pilares e tochas passando,
 *          a grade da saída subindo e a luz da arena entrando
 *   1,7 s  a luz da saída explode na arena
 *   2,0 s  a arena cheia: a plateia acena e grita
 *   2,6 s  no céu, as três partes da história acendem como estrelas (a Parte 1 brilha;
 *          as Partes 2 e 3 ainda estão apagadas, em breve)
 *   4,4 s  some e entra no menu
 * Dois toques pulam. Com "menos movimento", mostra só a arena com as estrelas.
 */

const FIM = 4400;
// (20/12/2026) 380 -> 700 ms: dois toques de criança (ou de dedo devagar) também contam
const DOIS_TOQUES_MS = 700;
const PARTES = [
  { nome: 'PARTE 1', sub: 'A LEI DA RESPOSTA ÚNICA', acesa: true },
  { nome: 'PARTE 2', sub: 'EM BREVE', acesa: false },
  { nome: 'PARTE 3', sub: 'EM BREVE', acesa: false },
];
const POVO_COR = (n: number, k: number) => {
  const [r = 0, g = 0, b = 0] = [[200, 106, 58], [224, 192, 138], [122, 74, 138], [58, 138, 122], [208, 160, 64], [160, 58, 58], [232, 224, 208], [90, 122, 200]][n % 8]!;
  return `rgb(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)})`;
};

const entre = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x: number) => 1 - Math.pow(1 - x, 3);

/** Onde ficam as três estrelas (em pixels do canvas). */
function lugarEstrelas(W: number, H: number) {
  const y = Math.round(H * (W > H ? 0.2 : 0.22));
  return [0.25, 0.5, 0.75].map((f, i) => ({ x: Math.round(W * f), y: y + (i === 1 ? -4 : 2) }));
}

/** Quanto o túnel já andou (em pixels do canvas): anda rápido e freia chegando na saída. */
const andouTunel = (W: number, t: number) => W * 0.62 * ease(entre(t, 0, 1650));

/**
 * O TÚNEL VISTO DE LADO (19/12/2026, o Lucas: "o túnel tá muito ruim"). Antes era o único lugar com perspectiva
 * de "3D falso" num jogo todo de lado. Agora é como a abertura: um corredor de pedra visto de lado, os três
 * andando para a direita (desenhados por cima, no componente), a parede do fundo passando devagar, os pilares
 * com tochas passando mais rápido, e na frente a saída: a grade sobe e a luz da arena entra.
 */
function desenharTunel(c: CanvasRenderingContext2D, W: number, H: number, t: number) {
  const andou = andouTunel(W, t);
  const teto = Math.round(H * 0.2);
  const chao = Math.round(H * (W > H ? 0.8 : 0.66));
  const saidaX = Math.round(W * 1.2 - andou); // a beirada esquerda da saída
  const luz = ease(entre(t, 700, 1700));
  // a parede do fundo: fiadas de blocos, passando devagar (está mais longe)
  c.fillStyle = '#1c120b';
  c.fillRect(0, 0, W, H);
  const bloco = Math.max(6, Math.round(H * 0.05));
  const fundo = andou * 0.45;
  for (let y = teto, f = 0; y < chao; y += bloco, f++) {
    c.fillStyle = f % 2 ? '#2a1b11' : '#2e1e13';
    c.fillRect(0, y, W, bloco - 1);
    c.fillStyle = '#150d08';
    const off = (f % 2 ? bloco : 0) - (fundo % (bloco * 2));
    for (let x = off; x < W; x += bloco * 2) c.fillRect(Math.round(x), y, 1, bloco);
  }
  // musgo e manchas de umidade escorrendo
  for (let i = 0; i < 9; i++) {
    const x = Math.round(((i * 97 - fundo) % (W + 60) + W + 60) % (W + 60)) - 30;
    c.fillStyle = 'rgba(40,60,30,0.35)';
    c.fillRect(x, teto, 2 + (i % 3), Math.round((chao - teto) * (0.2 + (i % 4) * 0.12)));
  }
  // o chão de areia batida, com as juntas das lajes passando junto com os pilares
  c.fillStyle = '#3a2616';
  c.fillRect(0, chao, W, H - chao);
  c.fillStyle = '#5a3c22';
  c.fillRect(0, chao, W, 2);
  c.fillStyle = '#2a1a0e';
  const laje = Math.max(10, Math.round(W * 0.09));
  for (let x = -(andou % laje); x < W; x += laje) c.fillRect(Math.round(x), chao + 2, 1, H - chao);
  // o teto: a abóbada escura com arcos entre os pilares
  c.fillStyle = '#0c0705';
  c.fillRect(0, 0, W, teto);
  const vao = Math.max(60, Math.round(W * 0.42));
  const pilar = Math.max(8, Math.round(W * 0.045));
  const primeiro = -(andou % vao) - vao;
  for (let x0 = primeiro; x0 < W + vao; x0 += vao) {
    if (x0 > saidaX - pilar) break;
    // o arco entre este pilar e o próximo (a beirada de baixo do teto)
    c.fillStyle = '#0c0705';
    c.beginPath();
    c.moveTo(x0, teto - 1);
    c.lineTo(x0 + vao, teto - 1);
    c.lineTo(x0 + vao, teto + Math.round(H * 0.07));
    c.quadraticCurveTo(x0 + vao / 2, teto - Math.round(H * 0.05), x0, teto + Math.round(H * 0.07));
    c.closePath();
    c.fill();
    // o pilar de pedra (blocos, a beirada clara do lado da luz)
    c.fillStyle = '#4a3220';
    c.fillRect(Math.round(x0), teto, pilar, chao - teto);
    c.fillStyle = '#2c1d12';
    for (let y = teto + bloco; y < chao; y += Math.round(bloco * 1.5)) c.fillRect(Math.round(x0), y, pilar, 1);
    c.fillStyle = `rgba(255,200,130,${(0.25 + luz * 0.35).toFixed(2)})`;
    c.fillRect(Math.round(x0 + pilar - 1), teto, 1, chao - teto);
    // a tocha presa no pilar, com a luz em volta
    const tx = Math.round(x0 + pilar / 2);
    const ty = Math.round(teto + (chao - teto) * 0.38);
    const fl = (Math.floor(t / 70) + Math.round(x0)) % 3;
    const brilho = c.createRadialGradient(tx, ty, 1, tx, ty, H * 0.32);
    brilho.addColorStop(0, 'rgba(255,150,50,0.32)');
    brilho.addColorStop(1, 'rgba(255,150,50,0)');
    c.fillStyle = brilho;
    c.fillRect(tx - H * 0.32, ty - H * 0.32, H * 0.64, H * 0.64);
    c.fillStyle = '#2a1a0e';
    c.fillRect(tx - 1, ty, 3, Math.round(bloco * 1.3));
    c.fillStyle = fl === 0 ? '#ffd04a' : fl === 1 ? '#ff9a2a' : '#ff6a1a';
    c.fillRect(tx - 2, ty - Math.round(bloco * 0.9) - (fl === 1 ? 1 : 0), 5, Math.round(bloco * 0.9));
    c.fillStyle = '#fff0b0';
    c.fillRect(tx, ty - Math.round(bloco * 0.6), 1, 2);
  }
  // A SAÍDA: o arco claro, a arena lá fora e a grade subindo
  if (saidaX < W + 20) {
    const altSaida = chao - teto + Math.round(H * 0.04);
    const larg = W - saidaX + 40;
    c.fillStyle = '#fff2cc';
    c.fillRect(saidaX, teto - Math.round(H * 0.04), larg, altSaida);
    // a arena ao longe pela abertura: areia e a plateia, estourada de luz
    c.fillStyle = '#f0d49a';
    c.fillRect(saidaX, chao - Math.round(H * 0.02), larg, H);
    for (let i = 0; i < larg; i += 3) {
      c.fillStyle = POVO_COR(i, 1.35);
      c.fillRect(saidaX + i, Math.round(teto + altSaida * 0.25 + ((i * 7) % 5)), 2, 2);
    }
    c.fillStyle = 'rgba(255,248,225,0.6)';
    c.fillRect(saidaX, teto - Math.round(H * 0.04), larg, altSaida);
    // a moldura de pedra da saída
    c.fillStyle = '#5a3c26';
    c.fillRect(saidaX - pilar, teto - Math.round(H * 0.06), pilar, chao - teto + Math.round(H * 0.06));
    // a grade de ferro subindo (começa fechada e sobe até sumir no teto)
    const sobe = ease(entre(t, 650, 1500));
    const baseGrade = Math.round(chao - (chao - teto) * sobe * 1.05);
    c.fillStyle = '#1a1410';
    for (let x = saidaX + 3; x < W; x += Math.max(5, Math.round(W * 0.025))) c.fillRect(x, teto, 2, Math.max(0, baseGrade - teto));
    for (let y = teto + 4; y < baseGrade; y += Math.max(6, Math.round(H * 0.06))) c.fillRect(saidaX, y, larg, 2);
    if (baseGrade > teto) for (let x = saidaX + 3; x < W; x += Math.max(5, Math.round(W * 0.025))) c.fillRect(x - 1, baseGrade - 3, 4, 3);
    // a luz da arena entrando no túnel pelo chão
    const raio = c.createLinearGradient(saidaX, 0, saidaX - W * 0.6, 0);
    raio.addColorStop(0, `rgba(255,230,170,${(0.15 + luz * 0.4).toFixed(2)})`);
    raio.addColorStop(1, 'rgba(255,230,170,0)');
    c.fillStyle = raio;
    c.fillRect(saidaX - W * 0.6, teto, W * 0.6, H - teto);
  }
  // poeira no ar, brilhando na luz
  for (let i = 0; i < 22; i++) {
    const x = (((i * 53 - andou * 0.8 + t * 0.004 * ((i % 3) + 1)) % W) + W) % W;
    const y = teto + ((i * 31 + t * 0.005 * ((i % 2) + 1)) % (chao - teto));
    c.fillStyle = `rgba(255,236,190,${(0.15 + luz * 0.3).toFixed(2)})`;
    c.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
}

function desenharArena(c: CanvasRenderingContext2D, W: number, H: number, t: number) {
  // céu da noite em faixas
  const chao = Math.round(H * 0.82);
  const faixas = ['#070414', '#0c0720', '#120a2e', '#1c0f3a', '#2a1446', '#3a1a4a'];
  const fh = Math.ceil((H * 0.5) / faixas.length);
  faixas.forEach((cor, i) => {
    c.fillStyle = cor;
    c.fillRect(0, i * fh, W, fh + 1);
  });
  for (let i = 0; i < 60; i++) {
    const x = (i * 53 + 7) % W,
      y = (i * 29 + 3) % Math.round(H * 0.42);
    c.fillStyle = `rgba(255,255,255,${(0.3 + 0.6 * Math.abs(Math.sin(t / 600 + i))).toFixed(2)})`;
    c.fillRect(x, y, 1, 1);
  }
  // arquibancadas em degraus; a plateia de gente de verdade (cabeça, corpo, braço) faz a "ola"
  const topo = Math.round(H * 0.42);
  // fileiras de 7 px: com o celular em pé cabem muito mais (antes eram sempre 6, e ficava vazio)
  const linhas = Math.max(6, Math.floor((chao - topo - 8) / 7));
  const lh = Math.max(5, Math.floor((chao - topo - 8) / linhas));
  for (let r = 0; r < linhas; r++) {
    const y = topo + r * lh;
    const sombra = 0.55 + (r / linhas) * 0.45; // as fileiras do fundo ficam mais escuras
    const tom = (v: number) => Math.round(v * sombra);
    c.fillStyle = `rgb(${tom(122)},${tom(90)},${tom(64)})`;
    c.fillRect(0, y, W, lh);
    c.fillStyle = `rgb(${tom(80)},${tom(58)},${tom(40)})`;
    c.fillRect(0, y + lh - 1, W, 1);
    for (let x = 1 + (r % 2) * 2; x < W - 1; x += 4) {
      const n = (x * 7 + r * 13) % 11;
      if (n === 0) continue; // um lugar vazio de vez em quando
      const ola = Math.sin(t / 170 - x * 0.06) > 0.82; // a ola passa de um lado ao outro
      const pulo = ola ? 2 : Math.sin(t / 130 + x * 0.9 + r) > 0.92 ? 1 : 0;
      const by = y + lh - 4 - pulo;
      c.fillStyle = POVO_COR(n, sombra);
      c.fillRect(x, by, 3, 3); // corpo
      c.fillStyle = `rgb(${tom(232)},${tom(196)},${tom(150)})`;
      c.fillRect(x + 1, by - 2, 2, 2); // cabeça
      if (ola || n % 4 === 0) {
        c.fillRect(x - 1, by - 3, 1, 3); // braços para cima
        c.fillRect(x + 3, by - 3, 1, 3);
      }
    }
  }
  // a cada 4 fileiras, uma faixa de pedra com arcos escuros (as passagens entre os setores)
  for (let r = 4; r < linhas; r += 4) {
    const y = topo + r * lh - 2;
    c.fillStyle = '#8a6448';
    c.fillRect(0, y, W, 3);
    c.fillStyle = '#2a1a10';
    for (let x = 6 + (r % 8); x < W; x += 22) c.fillRect(x, y, 4, 3);
  }
  // o toldo (velário) listrado no alto, balançando de leve
  for (let x = 0; x < W; x += 6) {
    const cai = 3 + Math.round(Math.sin(t / 400 + x * 0.2) * 1);
    c.fillStyle = Math.floor(x / 6) % 2 ? '#c8402a' : '#e8d8b0';
    c.fillRect(x, topo - 4, 6, cai);
  }
  // pétalas jogadas pela plateia quando os três entram
  if (t > 1900 && t < 4400) {
    for (let i = 0; i < 40; i++) {
      const v = ((t - 1900) / 2500 + (i * 0.137) % 1) % 1;
      const px = Math.round(((i * 71) % W) + Math.sin(t / 260 + i) * 4);
      const py = Math.round(topo + v * (chao - topo + 10));
      c.fillStyle = ['#ff6a8a', '#f2c14e', '#ffffff', '#e0782c'][i % 4]!;
      c.fillRect(px, py, 2, 1 + (i % 2));
    }
  }
  // o muro da arena e a areia
  c.fillStyle = '#4a2f1c';
  c.fillRect(0, chao - 6, W, 6);
  c.fillStyle = '#c8962a';
  c.fillRect(0, chao - 6, W, 1);
  c.fillStyle = '#d8a868';
  c.fillRect(0, chao, W, H - chao);
  c.fillStyle = '#c8945a';
  for (let x = 0; x < W; x += 9) c.fillRect(x, chao + 3 + ((x * 3) % 7), 3, 1);
  // bandeiras nas cores dos três
  ['#e0782c', '#2aa08a', '#5a7ac8', '#f2c14e'].forEach((cor, i) => {
    const bx = Math.round(W * (0.12 + i * 0.25));
    c.fillStyle = '#3a2416';
    c.fillRect(bx, topo - 14, 1, 14);
    c.fillStyle = cor;
    const onda = Math.round(Math.sin(t / 200 + i) * 1);
    c.fillRect(bx + 1, topo - 14 + onda, 6, 4);
  });
}

function desenharEstrelas(c: CanvasRenderingContext2D, W: number, H: number, t: number) {
  lugarEstrelas(W, H).forEach((p, i) => {
    const aparece = entre(t, 2600 + i * 350, 2900 + i * 350);
    if (aparece <= 0) return;
    const acesa = PARTES[i]!.acesa;
    const pulso = acesa ? 7 + Math.round(Math.abs(Math.sin(t / 160)) * 4) : 4;
    const cor = acesa ? '#f2c14e' : '#6a6478';
    c.globalAlpha = aparece;
    c.fillStyle = cor;
    c.fillRect(p.x - pulso, p.y, pulso * 2 + 1, 1);
    c.fillRect(p.x, p.y - pulso, 1, pulso * 2 + 1);
    c.fillRect(p.x - 2, p.y - 1, 5, 3);
    c.fillRect(p.x - 1, p.y - 2, 3, 5);
    if (acesa) {
      // raios em diagonal
      const d = Math.round(pulso * 0.45);
      for (let k = 2; k <= d; k++) {
        c.fillRect(p.x - k, p.y - k, 1, 1);
        c.fillRect(p.x + k, p.y - k, 1, 1);
        c.fillRect(p.x - k, p.y + k, 1, 1);
        c.fillRect(p.x + k, p.y + k, 1, 1);
      }
    }
    c.fillStyle = acesa ? '#ffffff' : '#9a94a8';
    c.fillRect(p.x, p.y, 1, 1);
    c.globalAlpha = 1;
  });
}

export default function EntradaHistoria({ onFim }: { onFim: () => void }) {
  const tela = useRef<HTMLCanvasElement>(null);
  const [fase, setFase] = useState(() => (prefereMenosMovimento() ? 3 : 0));
  const [saindo, setSaindo] = useState(false);
  const [estrelas, setEstrelas] = useState<{ x: number; y: number }[]>([]);
  const tempo = useRef(prefereMenosMovimento() ? FIM : 0);
  const ultimoToque = useRef(-Infinity);
  const feito = useRef(false);

  // onde fica o chão do túnel na tela (o mesmo de desenharTunel)
  const tunelPe = typeof window !== 'undefined' && window.innerWidth > window.innerHeight ? '81%' : '67%';

  const sair = () => {
    if (feito.current) return;
    feito.current = true;
    setSaindo(true);
    window.setTimeout(onFim, 380);
  };

  useEffect(() => {
    const cv = tela.current;
    const c = cv?.getContext('2d');
    if (!cv || !c) return;
    let W = 0,
      H = 0;
    const medir = () => {
      const w = window.innerWidth,
        h = window.innerHeight;
      const escala = Math.max(2, Math.round(Math.min(w, h) / (w > h ? 150 : 200)));
      W = cv.width = Math.ceil(w / escala);
      H = cv.height = Math.ceil(h / escala);
      setEstrelas(lugarEstrelas(W, H).map((p) => ({ x: (100 * p.x) / W, y: (100 * p.y) / H })));
    };
    medir();
    window.addEventListener('resize', medir);
    const parado = prefereMenosMovimento();
    const inicio = performance.now();
    let id = 0;
    let faseAnt = -1;
    const passo = (agora: number) => {
      const t = parado ? FIM : agora - inicio;
      tempo.current = t;
      if (t < 1900) desenharTunel(c, W, H, t);
      else {
        desenharArena(c, W, H, t);
        desenharEstrelas(c, W, H, t);
      }
      // clarão da saída do túnel
      if (t > 1650 && t < 2500) {
        const a = t < 1900 ? entre(t, 1650, 1900) : 1 - entre(t, 1900, 2500);
        c.fillStyle = `rgba(255,244,214,${a.toFixed(2)})`;
        c.fillRect(0, 0, W, H);
      }
      const f = t < 1900 ? 0 : t < 2600 ? 1 : t < 3500 ? 2 : 3;
      if (f !== faseAnt) {
        faseAnt = f;
        setFase(f);
      }
      if (t >= FIM) sair();
      else if (!parado) id = requestAnimationFrame(passo);
    };
    id = requestAnimationFrame(passo);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('resize', medir);
    };
  }, []);

  // sons de cada momento
  useEffect(() => {
    if (fase === 0) tocar('passos');
    if (fase === 1) {
      tocar('portao');
      tocar('aplausos');
    }
    if (fase === 2) tocar('trombeta');
  }, [fase]);

  const toque = () => {
    desbloquear();
    const agora = performance.now();
    const duplo = agora - ultimoToque.current < DOIS_TOQUES_MS;
    ultimoToque.current = agora;
    if (duplo || tempo.current >= 3500) sair();
  };

  return (
    <div
      role="dialog"
      aria-label="Entrada do Coliseu"
      onPointerDown={toque}
      className={`fixed inset-0 z-[100] cursor-pointer select-none overflow-hidden bg-[#0a0604] transition-opacity duration-300 ${saindo ? 'opacity-0' : 'opacity-100'}`}
    >
      <canvas ref={tela} className="absolute inset-0 h-full w-full" style={{ imageRendering: 'pixelated' }} aria-hidden />
      {fase >= 2 &&
        estrelas.map((p, i) => (
          // o centro fica no wrapper (a animação de acender mexe no transform e não pode tirar o -50%)
          <div key={i} className="pointer-events-none absolute w-[30vw] -translate-x-1/2" style={{ left: `${p.x}%`, top: `calc(${p.y}% + 6vmin)` }}>
          <div className="abertura-acender flex flex-col items-center text-center font-pixel leading-tight" style={{ animationDelay: `${i * 350}ms` }}>
            <span className={PARTES[i]!.acesa ? 'text-[#f2c14e] [text-shadow:2px_2px_0_#5a2a12]' : 'text-[#8a849a]'} style={{ fontSize: 'max(12px, min(3.6vmin, 3vw))' }}>
              {PARTES[i]!.nome}
            </span>
            <span className={`mt-[0.6vmin] ${PARTES[i]!.acesa ? 'text-white' : 'text-[#6a6478]'}`} style={{ fontSize: 'max(9px, min(2.4vmin, 2vw))' }}>
              {PARTES[i]!.sub}
            </span>
          </div>
          </div>
        ))}
      {fase === 0 && (
        // os três andando pelo túnel, de lado, escurecidos (a luz da saída vai clareando)
        <div className="pointer-events-none absolute left-[8%] flex items-end gap-[3vmin]" style={{ top: tunelPe, transform: 'translateY(-100%)' }} aria-hidden>
          {IAS.map((ia, i) => (
            <div key={ia} className="entrada-passo w-[max(64px,17vmin)]" style={{ animationDelay: `${i * 140}ms`, filter: 'brightness(0.55) sepia(0.5)' }}>
              <GladiadorPixel ia={ia} />
            </div>
          ))}
        </div>
      )}
      {fase >= 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[5%] flex justify-center gap-[8vmin]" aria-hidden>
          {IAS.map((ia, i) => (
            <div key={ia} className="abertura-surgir w-[max(76px,20vmin)]" style={{ animationDelay: `${i * 120}ms` }}>
              <GladiadorPixel ia={ia} espelhar={i === 2} />
            </div>
          ))}
        </div>
      )}
      {fase >= 1 && (
        <p className="abertura-acender pointer-events-none absolute inset-x-0 top-[4vh] text-center font-pixel text-[#f2c14e] [text-shadow:3px_3px_0_#5a2a12]" style={{ fontSize: 'min(6vmin, 5vw)' }}>
          O COLISEU
        </p>
      )}
      <p className="pointer-events-none absolute inset-x-0 bottom-[1.6vh] text-center font-pixel text-white/45" style={{ fontSize: 'max(9px, min(2.2vmin, 13px))' }}>
        {dica(fase >= 3 ? 'TOQUE PARA ENTRAR' : 'TOQUE 2 VEZES PARA PULAR')}
      </p>
    </div>
  );
}
