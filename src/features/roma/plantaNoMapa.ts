import { portasNaParede, SALA, type Roma, type SalaRoma } from '@/game/roma/romaNova';
import { corDoMovel, ehParedeMacica, ehSubida, janelasDaSala, portasDaSala } from '@/game/roma/mapaDaCasa';
import { PX, pintarSala, tom } from './desenhoRoma';

/**
 * A PLANTA DA CASA NO MAPA (08/12/2026, o Lucas: dentro da casa, o mapa grande mostrava a cidade, e o
 * minimapa era só um esquema). O chão de cada cômodo com o piso dele de verdade (o mesmo desenho do jogo),
 * as paredes, e por cima, vistos de cima: os móveis como formas pequenas nas cores deles, os tapetes, as
 * portas entre os cômodos, as janelas, a porta da rua e as escadas com a seta de subir ou descer. Pintada
 * uma vez só por sala (16 pixels por quadradinho, como o jogo), e usada no minimapa e no mapa grande.
 */
type Ctx = CanvasRenderingContext2D;
const plantas = new WeakMap<SalaRoma, HTMLCanvasElement>();

function r(c: Ctx, x: number, y: number, w: number, h: number, cor: string) {
  c.fillStyle = cor;
  c.fillRect(x, y, w, h);
}

function setaPixel(c: Ctx, X: number, Y: number, praCima: boolean, cor = '#f2c14e') {
  // uma setinha de 7 × 6 com a borda escura
  const linhas: [number, number][] = praCima ? [[3, 1], [2, 3], [1, 5], [0, 7], [2, 3], [2, 3]] : [[2, 3], [2, 3], [0, 7], [1, 5], [2, 3], [3, 1]];
  linhas.forEach(([x0, w], k) => r(c, X + x0 - 1, Y + k - 1, w + 2, 3, '#1a1410'));
  linhas.forEach(([x0, w], k) => r(c, X + x0, Y + k, w, 1, cor));
}

function escadaNoMapa(c: Ctx, cx: number, cy: number, lado: 'sobe' | 'desce' | 'ambos') {
  // os degraus vistos de cima (claros e escuros), numa caixa de 22 × 22, e a seta para onde vai
  const X = Math.round(cx - 11);
  const Y = Math.round(cy - 11);
  const claros = ['#686048', '#887858', '#a89870', '#c8b890', '#e8d8b0', '#f4ecd0'];
  const tons = lado === 'desce' ? [...claros].reverse() : claros;
  r(c, X - 1, Y - 1, 24, 24, '#1a1410');
  tons.forEach((cor, k) => r(c, X, Y + k * 4, 22, k === 5 ? 2 : 4, cor));
  for (let k = 1; k < 6; k++) r(c, X, Y + k * 4, 22, 1, 'rgba(26,20,16,0.45)');
  if (lado === 'ambos') {
    setaPixel(c, X + 3, Y + 8, true);
    setaPixel(c, X + 12, Y + 8, false);
  } else setaPixel(c, X + 8, Y + 8, lado === 'sobe');
}

function elevadorNoMapa(c: Ctx, X: number, Y: number, W: number, quebrado: boolean) {
  r(c, X, Y + 1, W, PX - 2, '#1a1410');
  r(c, X + 1, Y + 2, W - 2, PX - 4, quebrado ? '#5a4a40' : '#8a7a5a');
  r(c, X + W / 2 - 1, Y + 2, 2, PX - 4, '#1a1410');
  if (quebrado) {
    r(c, X + 3, Y + 7, W - 6, 2, '#c84a3a');
    return;
  }
  setaPixel(c, X + W / 2 - 9, Y + 5, true);
  setaPixel(c, X + W / 2 + 3, Y + 5, false);
}

function portaDaRuaNoMapa(c: Ctx, cx: number, cy: number) {
  // o arco dourado da porta da rua, um pouco maior que o quadradinho
  const X = Math.round(cx - 9);
  const Y = Math.round(cy - 10);
  r(c, X, Y + 3, 18, 17, '#1a1410');
  r(c, X + 3, Y, 12, 4, '#1a1410');
  r(c, X + 2, Y + 4, 14, 15, '#f2c14e');
  r(c, X + 4, Y + 1, 10, 4, '#f2c14e');
  r(c, X + 5, Y + 6, 8, 13, '#5a3418');
  r(c, X + 6, Y + 4, 6, 2, '#5a3418');
  r(c, X + 10, Y + 12, 2, 2, '#f2c14e');
}

/** Um móvel visto de cima, na pegada dele (X, Y, W, H em pixels), na forma e nas cores do mapa. */
function movelNoMapa(c: Ctx, tipo: string, X: number, Y: number, W: number, H: number, frente: 0 | 1 | 2 | 3) {
  const { forma, cor, borda } = corDoMovel(tipo);
  const sombra = (x: number, y: number, w: number, h: number) => r(c, x + 2, y + 2, w, h, 'rgba(20,12,6,0.3)');
  const caixa = (x: number, y: number, w: number, h: number) => {
    sombra(x, y, w, h);
    r(c, x, y, w, h, borda);
    r(c, x + 1, y + 1, w - 2, h - 2, cor);
    r(c, x + 1, y + 1, w - 2, 1, tom(cor, 0.18));
  };
  const bola = (cx: number, cy: number, raio: number, dentro: string, fora: string) => {
    c.fillStyle = fora;
    c.beginPath();
    c.arc(cx, cy, raio, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = dentro;
    c.beginPath();
    c.arc(cx, cy, Math.max(1, raio - 1.5), 0, Math.PI * 2);
    c.fill();
  };
  const cx = X + W / 2;
  const cy = Y + H / 2;
  switch (forma) {
    case 'tapete': {
      r(c, X + 1, Y + 1, W - 2, H - 2, cor);
      r(c, X + 3, Y + 3, W - 6, 1, borda);
      r(c, X + 3, Y + H - 4, W - 6, 1, borda);
      r(c, X + 3, Y + 3, 1, H - 6, borda);
      r(c, X + W - 4, Y + 3, 1, H - 6, borda);
      // o desenho do meio: pontinhos de seis em seis
      for (let y = Y + 7; y < Y + H - 6; y += 6) for (let x = X + 7; x < X + W - 6; x += 6) r(c, x, y, 2, 2, borda);
      // as franjas
      for (let x = X + 2; x < X + W - 2; x += 2) {
        r(c, x, Y, 1, 1, '#f0e0b0');
        r(c, x, Y + H - 1, 1, 1, '#f0e0b0');
      }
      return;
    }
    case 'cama': {
      caixa(X + 1, Y + 1, W - 2, H - 2);
      // o travesseiro na cabeceira (na parede de trás) e a dobra do cobertor
      const trav = '#f0ead8';
      const dobra = tom(cor, 0.3);
      if (frente === 0) {
        r(c, X + 3, Y + 3, W - 6, 5, trav);
        r(c, X + 2, Y + 10, W - 4, 2, dobra);
      } else if (frente === 2) {
        r(c, X + 3, Y + H - 8, W - 6, 5, trav);
        r(c, X + 2, Y + H - 12, W - 4, 2, dobra);
      } else if (frente === 1) {
        r(c, X + 3, Y + 3, 5, H - 6, trav);
        r(c, X + 10, Y + 2, 2, H - 4, dobra);
      } else {
        r(c, X + W - 8, Y + 3, 5, H - 6, trav);
        r(c, X + W - 12, Y + 2, 2, H - 4, dobra);
      }
      return;
    }
    case 'mesa': {
      caixa(X + 2, Y + 2, W - 4, H - 4);
      // as tábuas do tampo e as coisas em cima das mesas grandes
      if (W >= H) for (let x = X + 7; x < X + W - 4; x += 5) r(c, x, Y + 3, 1, H - 6, tom(cor, -0.15));
      else for (let y = Y + 7; y < Y + H - 4; y += 5) r(c, X + 3, y, W - 6, 1, tom(cor, -0.15));
      if (W >= 32 || H >= 32) {
        r(c, cx - 4, cy - 2, 3, 3, '#f0e8d0');
        r(c, cx + 3, cy - 1, 2, 2, '#c84a3a');
      }
      return;
    }
    case 'assento':
      if (W > PX || H > PX) caixa(X + 2, Y + 3, W - 4, H - 6);
      else caixa(X + 4, Y + 4, W - 8, H - 8);
      return;
    case 'guardar': {
      caixa(X + 1, Y + 1, W - 2, H - 2);
      // as prateleiras (ou as tábuas da tampa) e a fechadura
      if (W >= H) for (let x = X + 6; x < X + W - 3; x += 5) r(c, x, Y + 2, 1, H - 4, tom(borda, 0.15));
      else for (let y = Y + 6; y < Y + H - 3; y += 5) r(c, X + 2, y, W - 4, 1, tom(borda, 0.15));
      r(c, cx - 1, cy - 1, 2, 2, '#d8b040');
      return;
    }
    case 'planta': {
      const raio = Math.min(W, H) / 2 - 1;
      c.fillStyle = 'rgba(20,12,6,0.3)';
      c.beginPath();
      c.arc(cx + 2, cy + 2, raio, 0, Math.PI * 2);
      c.fill();
      bola(cx, cy, raio, cor, borda);
      r(c, cx - 3, cy - 4, 3, 3, tom(cor, 0.25));
      r(c, cx + 1, cy + 1, 3, 3, tom(cor, -0.2));
      r(c, cx - 1, cy - 1, 2, 2, '#e8c040');
      return;
    }
    case 'agua':
      sombra(X + 1, Y + 1, W - 2, H - 2);
      r(c, X + 1, Y + 1, W - 2, H - 2, '#5a544a');
      r(c, X + 2, Y + 2, W - 4, H - 4, '#b8b0a0');
      r(c, X + 4, Y + 4, W - 8, H - 8, cor);
      r(c, X + 5, Y + 5, Math.max(2, W - 12), 1, '#c8e8ff');
      return;
    case 'fogo':
      caixa(X + 1, Y + 1, W - 2, H - 2);
      r(c, cx - 4, cy - 3, 8, 6, borda);
      r(c, cx - 2, cy - 2, 4, 3, '#f8e070');
      return;
    case 'luz':
      c.fillStyle = 'rgba(248,210,110,0.35)';
      c.beginPath();
      c.arc(cx, cy, 7, 0, Math.PI * 2);
      c.fill();
      r(c, cx - 3, cy - 3, 6, 6, borda);
      r(c, cx - 2, cy - 2, 4, 4, cor);
      return;
    case 'vaso':
      c.fillStyle = 'rgba(20,12,6,0.3)';
      c.beginPath();
      c.arc(cx + 2, cy + 2, 5, 0, Math.PI * 2);
      c.fill();
      bola(cx, cy, Math.min(5.5, Math.min(W, H) / 2 - 1), cor, borda);
      r(c, cx - 2, cy - 3, 2, 2, tom(cor, 0.3));
      return;
    case 'estatua':
      sombra(cx - 6, cy - 6, 12, 12);
      r(c, cx - 6, cy - 6, 12, 12, borda);
      bola(cx, cy, 5, cor, tom(borda, -0.2));
      return;
    case 'parede': {
      // o que fica pendurado na parede: uma faixa fina do lado da parede de trás
      const g = 5;
      if (frente === 0) caixa(X + 2, Y, W - 4, g);
      else if (frente === 2) caixa(X + 2, Y + H - g, W - 4, g);
      else if (frente === 1) caixa(X, Y + 2, g, H - 4);
      else caixa(X + W - g, Y + 2, g, H - 4);
      return;
    }
    default:
      caixa(X + 3, Y + 3, W - 6, H - 6);
  }
}

/** O esquema simples (se o desenho de verdade falhar): o chão claro, a parede escura. */
function esquemaSimples(c: Ctx, sala: SalaRoma) {
  for (let y = 0; y < sala.h; y++)
    for (let x = 0; x < sala.w; x++) {
      const v = sala.grade[y * sala.w + x]!;
      r(c, x * PX, y * PX, PX, PX, v === SALA.PAREDE ? '#2a2420' : v === SALA.NADA ? '#0e0c0a' : v === SALA.SAIDA ? '#f2c14e' : '#cfc6b4');
    }
}

/** A planta de uma sala, pronta (guardada: pinta uma vez só). */
export function plantaDaSala(ro: Roma, sala: SalaRoma): HTMLCanvasElement {
  const pronta = plantas.get(sala);
  if (pronta) return pronta;
  const tela = document.createElement('canvas');
  tela.width = sala.w * PX;
  tela.height = sala.h * PX;
  const c = tela.getContext('2d')!;
  try {
    pintarSala(c, sala, [], 'chao');
  } catch {
    esquemaSimples(c, sala);
  }
  const t = (x: number, y: number) => (x < 0 || y < 0 || x >= sala.w || y >= sala.h ? SALA.NADA : sala.grade[y * sala.w + x]!);
  // a parede maciça (o resto do retângulo que não é casa) fica vazia: aparece o contorno de verdade
  for (let y = 0; y < sala.h; y++) for (let x = 0; x < sala.w; x++) if (ehParedeMacica(sala, x, y)) c.clearRect(x * PX, y * PX, PX, PX);
  // as janelas na parede de fora
  for (const j of janelasDaSala(sala)) {
    const X = j.x * PX;
    const Y = j.y * PX;
    if (j.lado === 'cima' || j.lado === 'baixo') {
      const y0 = j.lado === 'cima' ? Y + 9 : Y + 3;
      r(c, X + 1, y0 - 1, 14, 6, '#f0e8d0');
      r(c, X + 2, y0, 12, 4, '#7ab8e0');
      r(c, X + 2, y0, 12, 1, '#c8e8ff');
      r(c, X + 7, y0, 2, 4, '#f0e8d0');
    } else {
      const x0 = j.lado === 'esq' ? X + 9 : X + 2;
      r(c, x0 - 1, Y + 1, 6, 14, '#f0e8d0');
      r(c, x0, Y + 2, 4, 12, '#7ab8e0');
      r(c, x0, Y + 2, 1, 12, '#c8e8ff');
      r(c, x0, Y + 7, 4, 2, '#f0e8d0');
    }
  }
  // as portas entre os cômodos: os batentes e a folha aberta
  for (const p of portasDaSala(sala)) {
    const X = p.x * PX;
    const Y = p.y * PX;
    const L = p.n * PX;
    if (p.deitada) {
      r(c, X, Y, 3, PX, '#3a2414');
      r(c, X + L - 3, Y, 3, PX, '#3a2414');
      r(c, X + 3, Y + 1, 2, PX - 4, '#a8743a');
      r(c, X + 3, Y + 1, 1, PX - 4, '#c8945a');
    } else {
      r(c, X, Y, PX, 3, '#3a2414');
      r(c, X, Y + L - 3, PX, 3, '#3a2414');
      r(c, X + 1, Y + 3, PX - 4, 2, '#a8743a');
      r(c, X + 1, Y + 3, PX - 4, 1, '#c8945a');
    }
  }
  // os móveis: os tapetes primeiro (ficam embaixo), depois o resto; as escadas e o elevador por último
  const ehTapete = (tipo: string) => corDoMovel(tipo).forma === 'tapete';
  const ordem = [...sala.moveis].sort((a, b) => Number(ehTapete(b.tipo)) - Number(ehTapete(a.tipo)));
  const subidas: SalaRoma['moveis'] = [];
  for (const m of ordem) {
    if (ehSubida(m)) {
      subidas.push(m);
      continue;
    }
    try {
      movelNoMapa(c, m.tipo, m.x * PX, m.y * PX, (m.w ?? 1) * PX, (m.h ?? 1) * PX, m.frente ?? 0);
    } catch {
      /* um móvel que falhar não apaga a planta */
    }
  }
  // a porta da rua; 11/12: a porta de dentro (a da arena, a do plenário...) fica em cima da parede do fundo do
  // vão, maior, para ver no mapa que ali dá para passar
  const deDentro = portasNaParede(sala);
  for (let y = 0; y < sala.h; y++)
    for (let x = 0; x < sala.w; x++) {
      if (t(x, y) !== SALA.SAIDA || t(x - 1, y) === SALA.SAIDA) continue;
      const d = deDentro.find((q) => q.x === x && q.y === y);
      if (d) {
        r(c, x * PX + (d.fundo[0] > 0 ? PX / 2 : d.fundo[0] < 0 ? -PX / 2 : 0), y * PX + (d.fundo[1] > 0 ? PX / 2 : d.fundo[1] < 0 ? -PX / 2 : 0), PX, PX, '#1a1410');
        portaDaRuaNoMapa(c, x * PX + PX / 2 + (d.fundo[0] * PX) / 2, y * PX + PX / 2 + (d.fundo[1] * PX) / 2);
      } else portaDaRuaNoMapa(c, x * PX + PX / 2, y * PX + PX / 2);
    }
  // as escadas e o elevador da planta
  for (const m of subidas) {
    if (m.tipo === 'elevador' || m.tipo === 'elevador-quebrado') elevadorNoMapa(c, m.x * PX, m.y * PX, (m.w ?? 2) * PX, m.tipo === 'elevador-quebrado');
    else escadaNoMapa(c, m.x * PX + PX / 2, m.y * PX + PX / 2 + 4, m.escada ?? 'desce');
  }
  // as outras passagens desta sala (a escada para outra sala, a saída para a rua ou para o esgoto)
  const aqui = `sala:${sala.id}`;
  const nivel = sala.nivel ?? (sala.embaixo ? -1 : 0);
  for (const g of ro.passagens) {
    const [dentro, fora] = g.a.andar === aqui ? [g.a, g.b] : g.b.andar === aqui ? [g.b, g.a] : [null, null];
    if (!dentro || !fora) continue;
    if (subidas.some((m) => Math.abs(m.x - dentro.x) <= 1 && Math.abs(m.y - dentro.y) <= 1)) continue;
    if (t(dentro.x, dentro.y) === SALA.SAIDA || t(dentro.x, dentro.y + 1) === SALA.SAIDA) continue;
    const X = dentro.x * PX + PX / 2;
    const Y = dentro.y * PX + PX / 2;
    if (fora.andar.startsWith('sala:')) {
      const outra = ro.salas[fora.andar.slice(5)];
      const nOutra = outra?.nivel ?? (outra?.embaixo ? -1 : 0);
      escadaNoMapa(c, X, Y, nOutra > nivel ? 'sobe' : 'desce');
    } else if (fora.andar === 'rua' && nivel === 0) portaDaRuaNoMapa(c, X, Y);
    else escadaNoMapa(c, X, Y, fora.andar === 'baixo' || (fora.andar === 'rua' && nivel > 0) ? 'desce' : 'sobe');
  }
  plantas.set(sala, tela);
  return tela;
}

/** Copia a planta da sala para um canvas (do tamanho dela, 16 pixels por quadradinho). */
export function pintarPlanta(c: Ctx, ro: Roma, sala: SalaRoma) {
  c.clearRect(0, 0, sala.w * PX, sala.h * PX);
  c.drawImage(plantaDaSala(ro, sala), 0, 0);
}
