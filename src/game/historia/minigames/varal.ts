/**
 * O VARAL DO VENTO (Cap. 2 do Helios, os telhados à noite; novo em 03/12/2026).
 * O Helios atravessa de telhado em telhado andando nos VARAIS (corda bamba), de lado.
 *  - O EQUILÍBRIO: o Helios pende para um lado ou para o outro e, como todo equilibrista, quanto mais
 *    pende, mais rápido cai. Você INCLINA (segure esquerda ou direita): o corpo (e o cajado) leva um
 *    tempinho para ir para o lado. Na calmaria, inclinar puxa devagar (dá para corrigir sem susto).
 *  - SEGURAR O VENTO: inclinado CONTRA o vento, o corpo segura a rajada, mas nunca mais do que ela
 *    empurra (ver `empurrao`): inclinar todo contra uma rajada fraca é seguro. Por isso o certo é
 *    inclinar UM POUCO ANTES de ela chegar (a bandeira avisa 2 s antes). Quem espera sentir o vento
 *    para inclinar já está pendendo quando o corpo chega, e a rajada não deixa voltar: cai.
 *  - ANDAR é com outro botão (segure). Andando, cada passo balança um pouco e o corpo segura menos.
 *    PARADO, com os pés firmes, o vento empurra bem menos: na rajada FORTE (a bandeira comprida, de
 *    duas pontas, e o lençol estufado), pare. Firmar os pés leva quase um segundo: parar só quando a
 *    rajada já bateu é tarde (a bandeira é necessária).
 *  - A bandeira cai um pouco antes de a rajada acabar: hora de soltar.
 *  - O LENÇOL: atravessar o pano é devagar, e empurrando o pano numa rajada ele vira vela.
 *    Atravesse entre uma rajada e outra (ou pare dentro dele: parado, o pano balança solto).
 *  - A VIRADA (3o varal): às vezes o vento vira no meio do aviso. Olhe a bandeira até o fim.
 *  - O GATO DE FERRO (último varal): no último telhado, ele dá o bote na ponta do varal num ritmo
 *    (agacha e mexe o rabo antes). Estar na ponta na hora do bote é ir para o chão.
 * Caiu: perde um coração e volta para o começo do varal. 3 corações. Sem corações, TENTAR DE NOVO
 * recomeça no varal em que caiu (novoJogo(semente, desde)). Ventos, lençóis e o gato são
 * sorteados a cada tentativa (semente opcional para os testes).
 */

export const VIDAS = 3;
export const G = 0.4; // quanto pender faz pender mais (a instabilidade do equilibrista)
export const AMORTECE = 1.3;
export const INCLINA = 0.7; // inclinar na calmaria: o corpo puxa devagar (dá para corrigir o balanço sem susto)
export const MESMO_LADO = 0.3; // inclinar para o lado em que já pende puxa só isto
export const SEGURA = 2.7; // o corpo todo CONTRA o vento segura rajada até esta força (e não mais do que o vento)
export const SEGURA_ANDANDO = 2.3; // andando, um pouco menos
export const POSE_T = 0.45; // segundos para levar o corpo (e o cajado) de um lado ao meio
export const PASSO_BALANCA = 0.2; // o balanço de cada passo andando
export const ANDA = 0.95; // unidades por segundo
export const ANDA_PANO = 0.85; // atravessando o lençol
export const VELA = 1.4; // o lençol multiplica o vento
export const FIRME = 0.5; // parado (pés firmes), o vento empurra só isto
export const FIRMA_T = 0.8; // segundos para firmar os pés depois de parar (parar quando a rajada já bateu é tarde)
export const FORTE = 3.2; // daqui para cima, andando não dá para segurar: a bandeira comprida, de duas pontas
export const AVISO = 2.0; // a bandeira avisa antes da rajada chegar
export const ACABA = 0.45; // e cai este tanto antes de a rajada acabar (hora de soltar)
export const VIRA_ANTES = 1.3; // na virada, a bandeira troca de lado este tanto antes
export const RAMPA = 0.1; // a rajada cresce e some neste tempo
export const QUEDA = 1.2; // a queda (animação) antes de voltar
export const PAUSA_TELHADO = 0.9;
export const ZONA_GATO = 1.4; // a ponta do varal que o gato alcança
export const AVISO_GATO = 1.1; // o gato agacha antes do bote
export const BOTE = 0.35; // o bote dura

export interface Pano {
  x: number; // o meio
  w: number;
  tipo: 'lencol' | 'tunica' | 'meia';
}
export interface Rajada {
  t: number; // quando chega no Helios (tempo do varal)
  dur: number;
  forca: number;
  lado: 1 | -1; // para onde o vento empurra (+1 = para a direita)
  vira: boolean; // a bandeira mostra o outro lado até VIRA_ANTES
}
export interface Corda {
  L: number;
  panos: Pano[];
  gato: boolean;
}
export type Aviso = 'rajada' | 'caiu' | 'chegou' | 'bote' | 'agacha' | 'acabou' | 'vira';
export interface Jogo {
  t: number; // tempo total
  tc: number; // tempo neste varal (volta a zero quando cai)
  corda: number; // qual varal (0..3)
  cordas: Corda[];
  rajadas: Rajada[]; // deste varal, em tempo tc
  botes: number[]; // os botes do gato (tempo tc em que ele cai na ponta)
  x: number;
  th: number; // quanto pende (-1 a 1; passou de 1, caiu)
  pose: number; // para onde o corpo está inclinado (-1 a 1); vai devagar até o lado que você segura
  w: number; // a velocidade com que pende
  andando: boolean;
  firme: number; // 0 a 1: o quanto os pés já estão firmes (parado)
  vidas: number;
  caindo: { t: number; lado: 1 | -1; porGato: boolean } | null;
  noTelhado: number; // > 0: parado no telhado (chegou), contando
  semente: number;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}
export interface Entrada {
  lado: -1 | 0 | 1; // inclinar
  andar: boolean;
}

function rnd(s: number): [number, number] {
  const n = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
  const m = Math.imul(n ^ (n >>> 13), 3266489917) >>> 0;
  return [((m ^ (m >>> 16)) >>> 0) / 4294967296, n];
}
function gerador(semente: number) {
  let s = semente >>> 0;
  return () => {
    const [v, n] = rnd(s);
    s = n;
    return v;
  };
}

/** Os 4 varais: o 1o para aprender; lençóis a partir do 2o; o gato no último. */
function gerarCordas(r: () => number): Corda[] {
  const Ls = [6, 7, 7.5, 7];
  return Ls.map((L, k) => {
    const panos: Pano[] = [];
    const nLenc = k === 0 ? 0 : k === 1 ? 1 : 2;
    // os lençóis no meio do varal, longe das pontas e um do outro
    const lugares = k === 3 ? [2.4, 4.2] : [2.2 + r() * 0.8, 4.6 + r() * 1.2];
    for (let i = 0; i < nLenc; i++) panos.push({ x: lugares[i]!, w: 0.6 + r() * 0.15, tipo: 'lencol' });
    // roupa pequena (só enfeite e vento à vista)
    for (let x = 1.1; x < L - 1; x += 1.2 + r() * 0.8) {
      if (panos.some((p) => Math.abs(p.x - x) < p.w / 2 + 0.45)) continue;
      panos.push({ x, w: 0.45, tipo: r() < 0.5 ? 'tunica' : 'meia' });
    }
    return { L, panos: panos.sort((a, b) => a.x - b.x), gato: k === 3 };
  });
}

/** As rajadas de um varal (bastantes, para quem esperar muito). */
function gerarRajadas(corda: number, r: () => number): Rajada[] {
  const out: Rajada[] = [];
  let t = 1.6 + r() * 1.0;
  let ladoAnt: 1 | -1 = r() < 0.5 ? 1 : -1;
  let fracaAnt = r() < 0.5;
  while (t < 200) {
    // 2o e 3o varais: metade das rajadas é média (dá para andar inclinando), metade é FORTE (bandeira de
    // duas pontas: pare, firme os pés e já incline contra antes dela chegar)
    // (nunca duas médias seguidas: todo varal tem rajada forte no caminho)
    const forte = corda === 1 || corda === 2 ? fracaAnt || r() < 0.5 : false;
    const forca = corda === 0 ? 1.5 + r() * 0.5 : corda === 3 ? 1.5 + r() * 0.6 : forte ? 4.0 + r() * 0.8 : 1.7 + r() * 0.6;
    fracaAnt = !forte;
    // o lado: mais troca do que repete, mas não sempre
    const lado: 1 | -1 = r() < 0.65 ? (-ladoAnt as 1 | -1) : ladoAnt;
    ladoAnt = lado;
    const dur = 1.5 + r() * 1.0;
    out.push({ t, dur, forca, lado, vira: corda === 2 && r() < 0.4 });
    t += dur + (corda === 0 ? 2.6 : 2.5) + r() * 1.0;
  }
  return out;
}

function gerarBotes(r: () => number): number[] {
  const out: number[] = [];
  let t = 3 + r() * 1.5;
  while (t < 200) {
    out.push(t);
    t += 3.8 + r() * 1.4;
  }
  return out;
}

/** `desde`: o varal onde começa (TENTAR DE NOVO volta para o começo do varal em que caiu). */
export function novoJogo(semente?: number, desde = 0): Jogo {
  const s = (semente ?? Math.floor(Math.random() * 1e9)) >>> 0;
  const r = gerador(s ^ 0x2c1b3c6d);
  const cordas = gerarCordas(r);
  const sv = Math.floor(r() * 4294967296) >>> 0;
  return comCorda(
    { t: 0, tc: 0, corda: 0, cordas, rajadas: [], botes: [], x: 0, th: 0, w: 0, pose: 0, andando: false, firme: 1, vidas: VIDAS, caindo: null, noTelhado: 0, semente: sv, avisos: [], fim: null },
    Math.max(0, Math.min(cordas.length - 1, desde)),
  );
}

/** Começa (ou recomeça) o varal k: ventos e gato novos. */
function comCorda(j: Jogo, k: number): Jogo {
  const r = gerador(j.semente);
  const rajadas = gerarRajadas(k, r);
  const botes = j.cordas[k]!.gato ? gerarBotes(r) : [];
  return { ...j, corda: k, tc: 0, x: 0, th: 0, w: 0, pose: 0, firme: 1, rajadas, botes, semente: Math.floor(r() * 4294967296) >>> 0 };
}

export const cordaAtual = (j: Jogo) => j.cordas[j.corda]!;

/** A força do vento agora (com a rampa de chegar e de ir embora), com sinal. */
export function ventoEm(rajadas: Rajada[], tc: number): number {
  let v = 0;
  for (const r of rajadas) {
    if (r.t - RAMPA > tc) break;
    const d = tc - r.t;
    if (d < -RAMPA || d > r.dur + RAMPA) continue;
    const k = d < 0 ? 1 + d / RAMPA : d > r.dur ? 1 - (d - r.dur) / RAMPA : 1;
    v += r.forca * r.lado * Math.max(0, Math.min(1, k));
  }
  return v;
}

/** O lençol em que o Helios está (passando por baixo/através), ou null. */
export function panoEm(c: Corda, x: number): Pano | null {
  return c.panos.find((p) => p.tipo === 'lencol' && Math.abs(p.x - x) < p.w / 2 + 0.15) ?? null;
}

/**
 * O que a bandeira do próximo telhado mostra: a próxima rajada (ou a que está soprando).
 * `falta` < 0: está soprando agora. `lado` é o que a bandeira mostra (na virada, o lado errado até
 * VIRA_ANTES antes de chegar). null: calmaria (a bandeira caída).
 */
export function bandeira(j: Pick<Jogo, 'rajadas' | 'tc'>): { lado: 1 | -1; forca: number; falta: number; dur: number } | null {
  for (const r of j.rajadas) {
    if (r.t + r.dur - ACABA < j.tc) continue;
    const falta = r.t - j.tc;
    if (falta > AVISO) return null;
    const lado = r.vira && falta > VIRA_ANTES ? (-r.lado as 1 | -1) : r.lado;
    return { lado, forca: r.forca, falta, dur: r.dur };
  }
  return null;
}

/** O gato: 'espera', 'agacha' (vai dar o bote) ou 'bote' (na ponta do varal). */
export function gato(j: Pick<Jogo, 'botes' | 'tc'>): { fase: 'espera' | 'agacha' | 'bote'; p: number; proximo: number } {
  for (const b of j.botes) {
    if (b + BOTE < j.tc) continue;
    const d = j.tc - b;
    if (d >= 0) return { fase: 'bote', p: d / BOTE, proximo: b };
    if (d > -AVISO_GATO) return { fase: 'agacha', p: 1 + d / AVISO_GATO, proximo: b };
    return { fase: 'espera', p: 0, proximo: b };
  }
  return { fase: 'espera', p: 0, proximo: Infinity };
}

/** O balancinho que sempre tem (ninguém fica parado em cima de uma corda). */
export function balancinho(t: number, andando: boolean): number {
  const base = 0.1 * Math.sin(t * 1.3 + 0.7) + 0.06 * Math.sin(t * 2.9 + 2.1);
  return base + (andando ? PASSO_BALANCA * Math.sin(t * Math.PI * 2 * 1.7) : 0);
}

/**
 * O vento mais o corpo. Inclinado CONTRA o vento, o corpo segura a rajada (até SEGURA vezes o quanto
 * inclinou), mas nunca mais do que o vento empurra: inclinar todo contra uma rajada fraca é seguro.
 * O que sobra da inclinação (na calmaria, ou além do vento) puxa devagar (INCLINA): quem inclina um
 * pouco antes não cai, quem espera a rajada bater já está pendendo quando o corpo chega.
 */
export function empurrao(vento: number, pose: number, andando = false, th = 0): number {
  const max = andando ? SEGURA_ANDANDO : SEGURA;
  const contra = pose !== 0 && Math.sign(pose) === -Math.sign(vento);
  const segura = contra ? Math.min(Math.abs(vento), Math.abs(pose) * max) : 0;
  const sobra = Math.abs(pose) - segura / max;
  // já pendendo para o lado em que inclina, o corpo puxa bem menos (inclinar cedo não derruba)
  const k = th * pose > 0 ? MESMO_LADO : 1;
  return vento - Math.sign(vento) * segura + INCLINA * k * Math.sign(pose) * sobra;
}

export function passo(j0: Jogo, e: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  let j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2.5) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);

  if (j.caindo) {
    if (j.t - j.caindo.t >= QUEDA) {
      j = comCorda({ ...j, caindo: null }, j.corda);
    }
    return j;
  }
  if (j.noTelhado > 0) {
    j.noTelhado -= dt;
    if (j.noTelhado <= 0) {
      j.noTelhado = 0;
      j = comCorda(j, j.corda + 1);
    }
    return j;
  }

  const c = cordaAtual(j);
  const tc0 = j.tc;
  j.tc += dt;
  // avisos de som: a bandeira começou a bater; o vento virou; o gato agachou / deu o bote
  const b0 = bandeira({ rajadas: j.rajadas, tc: tc0 });
  const b1 = bandeira(j);
  if (b1 && !b0) avisar('rajada');
  if (b1 && b0 && b1.lado !== b0.lado && b1.falta > 0) avisar('vira');
  if (c.gato) {
    const g0 = gato({ botes: j.botes, tc: tc0 }).fase;
    const g1 = gato(j).fase;
    if (g1 === 'agacha' && g0 === 'espera') avisar('agacha');
    if (g1 === 'bote' && g0 !== 'bote') avisar('bote');
    if (g1 === 'bote') {
      if (j.x > c.L - ZONA_GATO) {
        j.vidas--;
        j.caindo = { t: j.t, lado: 1, porGato: true };
        avisar('caiu');
        if (j.vidas <= 0) {
          j.fim = 'perdeu';
          avisar('acabou');
        }
        return j;
      }
    }
  }

  const pano = panoEm(c, j.x);
  // empurrando o lençol (andando nele), ele vira vela; parado, o pano balança solto
  // parado, os pés vão firmando aos poucos: quem para só quando a rajada já bateu ainda leva quase tudo
  j.firme = e.andar ? 0 : Math.min(1, j.firme + dt / FIRMA_T);
  const vento = ventoEm(j.rajadas, j.tc) * (e.andar ? (pano ? VELA : 1) : 1 - (1 - FIRME) * j.firme);
  j.andando = e.andar;
  const dp = dt / POSE_T;
  j.pose = e.lado > j.pose ? Math.min(e.lado, j.pose + dp) : Math.max(e.lado, j.pose - dp);
  const acc = G * j.th + empurrao(vento, j.pose, e.andar, j.th) + balancinho(j.t, e.andar) - AMORTECE * j.w;
  j.w += acc * dt;
  j.th += j.w * dt;
  if (e.andar) {
    const v = (pano ? ANDA_PANO : ANDA) * (1 - 0.45 * Math.min(1, Math.abs(j.th)));
    j.x = Math.min(c.L, j.x + v * dt);
  }
  if (Math.abs(j.th) >= 1) {
    j.vidas--;
    j.caindo = { t: j.t, lado: j.th > 0 ? 1 : -1, porGato: false };
    avisar('caiu');
    if (j.vidas <= 0) {
      j.fim = 'perdeu';
      avisar('acabou');
    }
    return j;
  }
  if (j.x >= c.L) {
    avisar('chegou');
    if (j.corda >= j.cordas.length - 1) {
      j.fim = 'ganhou';
      avisar('acabou');
    } else j.noTelhado = PAUSA_TELHADO;
  }
  return j;
}
