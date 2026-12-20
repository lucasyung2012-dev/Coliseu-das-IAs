import { despencar, marcar, pilares, tiroArco, tiroReto } from './chefesAcao';
import { ARENA, esperarVez, evento, golpearHeroi, novoInimigo, vezDeAtacar, type EstadoAcao, type Inimigo, marcarSombra, pertoNoChao, seguirSombra } from './motor';

/**
 * AS FAMÍLIAS DE INIMIGOS (29/11/2026, o Lucas: "todos os bichos diferentes"). Cada inimigo comum da história
 * continua com os golpes da luta antiga, mas ganha o jeito da FAMÍLIA dele: um golpe que só ela tem (com aviso
 * e o nome na tela) e, em algumas, um jeito de ser o tempo todo:
 * - cães cercam (vão para as suas costas); gatos pulam por cima de você; morcegos voam e mergulham;
 * - estátuas só andam quando você vira de costas; sacerdotes rezam e curam os outros (bata para parar);
 * - jacarés e mergulhadores mergulham e saem embaixo de você; o touro carrega até bater na parede;
 * - o retiário joga a REDE (você fica lento); o mirmilão tem ARMADURA (golpe comum entra pela metade);
 * - o gladiador de sucata DESMONTA em dois pedaços; os chefes de grupo APITAM (todos atacam juntos);
 * - apagadores somem e aparecem atrás de você; e assim por diante (uma por família, aqui embaixo).
 */
export interface Familia {
  /** O nome do golpe da família (aparece no aviso). */
  texto: string;
  /** A cada quantos ataques vem o golpe da família. */
  cada: number;
  aviso: number;
  dura: number;
  cor: string;
  pode?: (s: EstadoAcao, i: Inimigo, dist: number) => boolean;
  prepara?: (s: EstadoAcao, i: Inimigo) => void;
  comeca: (s: EstadoAcao, i: Inimigo) => void;
  passo?: (s: EstadoAcao, i: Inimigo, dt: number) => boolean | void;
  /** O jeito de ser o tempo todo: devolve true quando cuidou do quadro. */
  passivo?: (s: EstadoAcao, i: Inimigo, dist: number, dt: number) => boolean;
  /** Quando apanha: o dano que entra (0 = nada) ou undefined (normal). */
  apanhou?: (s: EstadoAcao, i: Inimigo, dano: number, resposta: string) => number | undefined;
  /** Quando cai. */
  morreu?: (s: EstadoAcao, i: Inimigo) => void;
}

const QUEBRA = new Set(['forte', 'ar', 'giro', 'correndo', 'devolver', 'especial', 'cenario', 'reflexo']);
const naArena = (x: number) => Math.max(0.8, Math.min(ARENA.largura - 0.8, x));
const perto = (s: EstadoAcao, i: Inimigo, alcance: number, alto = 1.6) => {
  if (s.profundo) {
    // na diagonal: perto no chão e na frente dele (para onde ele está virado)
    const ddx = s.heroi.x - i.x, ddz = (s.heroi.z ?? 0) - (i.z ?? 0), d = Math.hypot(ddx, ddz);
    const e = i.eixo;
    const frente = !e || d < 0.6 || (ddx * e.x + ddz * e.z) / d > 0.3;
    return frente && d < alcance && s.heroi.y < alto;
  }
  const dx = (s.heroi.x - i.x) * i.dir;
  return dx > -0.3 && dx < alcance && s.heroi.y < alto;
};
/** Corre numa direção batendo em quem encostar (uma vez). */
function correr(s: EstadoAcao, i: Inimigo, vel: number, dano: number) {
  i.vx = i.dir * vel;
  if (!i.acertou && pertoNoChao(s, i, 1) && s.heroi.y < 1.3) {
    i.acertou = true;
    golpearHeroi(s, dano, i.x, false, i);
  }
}
/** Puxa o gladiador para perto (se ele estiver no chão e não defendendo). */
function puxar(s: EstadoAcao, i: Inimigo, dano: number) {
  const h = s.heroi;
  if (h.y > 0.3 || s.t < h.esquivaAte) return evento(s, 'esquivou', h.x, 2.2);
  if (h.defendendo) return evento(s, 'bloqueio', h.x, 2.2);
  if (s.profundo) {
    // na diagonal: puxa pelo chão até a frente dele
    const dx = h.x - i.x, dz = (h.z ?? 0) - (i.z ?? 0), d = Math.hypot(dx, dz) || 1;
    h.x = naArena(i.x + (dx / d) * 1.2);
    h.z = Math.max(0, Math.min(s.profundo, (i.z ?? 0) + (dz / d) * 1.2));
  } else h.x = naArena(i.x + (h.x < i.x ? -1.2 : 1.2));
  evento(s, 'puxou', h.x, 2.2);
  golpearHeroi(s, dano, i.x, false, i);
}
/** Mergulha (some), a sombra vai até você e ele sai de baixo. */
const MERGULHO: Pick<Familia, 'comeca' | 'passo' | 'apanhou'> = {
  comeca: (s, i) => {
    i.escondido = true;
    i.alvoX = i.x;
    i.alvoZ = i.z;
    i.ate = s.t;
    evento(s, 'sumiu', i.x, 0.6);
  },
  passo: (s, i, dt) => {
    const passou = s.t - (i.ate ?? s.t);
    const x = i.alvoX ?? i.x;
    if (passou < 1.3) seguirSombra(s, i, 4, dt);
    else if (!i.alvos) marcarSombra(i);
    if (passou >= 1.9) {
      i.escondido = false;
      i.x = x;
      if (s.profundo && i.alvoZ !== undefined) i.z = i.alvoZ;
      pilares(s, i, 13, 'agua', 1);
      return true;
    }
  },
};
/** Some e aparece atrás de você, e ataca. */
const ATRAS: Pick<Familia, 'comeca' | 'passo'> = {
  comeca: (s, i) => {
    evento(s, 'sumiu', i.x, 1.2);
    i.escondido = true;
    i.ate = s.t;
  },
  passo: (s, i) => {
    if (i.escondido && s.t - (i.ate ?? 0) > 0.5) {
      i.escondido = false;
      i.x = naArena(s.heroi.x - s.heroi.dir * 1.3);
      i.dir = s.heroi.x < i.x ? -1 : 1;
      evento(s, 'sumiu', i.x, 1.2);
      i.ate = s.t;
      i.medidor = 1;
    }
    if (i.medidor === 1 && s.t - (i.ate ?? 0) > 0.35) {
      i.medidor = 0;
      if (pertoNoChao(s, i, 1.8) && s.heroi.y < 1.6) golpearHeroi(s, 12, i.x, false, i);
      return true;
    }
  },
};
/** Estocada: avança um pouco e acerta longe. */
const estocada = (alcance: number, dano: number): Pick<Familia, 'comeca'> => ({
  comeca: (s, i) => {
    i.x = naArena(i.x + i.dir * 0.6);
    if (perto(s, i, alcance)) golpearHeroi(s, dano, i.x, false, i);
  },
});

export const FAMILIAS: Record<string, Familia> = {
  // INCINERADORES: deixam um RASTRO de fogo no chão (duas marcas, depois chamas)
  incinerador: {
    texto: 'RASTRO DE FOGO: SAIA DAS MARCAS!',
    cada: 3, aviso: 0.8, dura: 0.4, cor: '#ff6a2a',
    prepara: (s, i) => marcar(i, [s.heroi.x, i.x + i.dir * 1.6]),
    comeca: (s, i) => pilares(s, i, 11, 'fogo', 0.8),
  },
  // LANÇA-CHAMAS: o jato de fogo na frente dele, por um segundo (saia da frente ou pule por cima)
  lancachamas: {
    texto: 'JATO DE FOGO: SAIA DA FRENTE!',
    cada: 3, aviso: 0.8, dura: 1, cor: '#ff6a2a',
    comeca: (_s, i) => {
      i.acertou = false;
    },
    passo: (s, i) => {
      if (!i.acertou && perto(s, i, 3.6, 1.4)) {
        i.acertou = true;
        golpearHeroi(s, 13, i.x, true, i);
      }
    },
  },
  // PRETORIANOS: a ESTOCADA de lança, que alcança longe
  pretoriano: { texto: 'ESTOCADA: SAIA DO ALCANCE!', cada: 3, aviso: 0.7, dura: 0.3, cor: '#ffd04a', ...estocada(3.2, 13) },
  // ESCUDEIROS: o EMPURRÃO de escudo joga você longe
  escudeiro: {
    texto: 'EMPURRÃO DE ESCUDO: DEFENDA OU PULE!',
    cada: 3, aviso: 0.7, dura: 0.3, cor: '#ffd04a',
    comeca: (s, i) => {
      if (perto(s, i, 2)) {
        golpearHeroi(s, 9, i.x, false, i);
        s.heroi.vx = i.dir * 9;
      }
    },
  },
  // INCENDIÁRIOS e COZINHEIROS: jogam coisas em ARCO (bomba de fogo, panela)
  incendiario: {
    texto: 'BOMBA DE FOGO: CORRA DA SOMBRA!',
    cada: 2, aviso: 0.8, dura: 0.4, cor: '#ff6a2a',
    pode: (_s, _i, dist) => dist > 2.5,
    comeca: (s, i) => tiroArco(s, i, s.heroi.x, 13, 'bola', 1, true),
  },
  cozinheiro: {
    texto: 'PANELAS VOANDO: CORRA!',
    cada: 2, aviso: 0.7, dura: 0.5, cor: '#e8d8b0',
    comeca: (s, i) => {
      tiroArco(s, i, s.heroi.x, 9, 'gaveta', 0.9);
      tiroArco(s, i, s.heroi.x + i.dir * 1.8, 9, 'gaveta', 1.1);
    },
  },
  // BESTEIROS e ARQUEIRAS: dois virotes retos e rápidos (o segundo é alto: fique no chão)
  besteiro: {
    texto: 'VIROTES: PULE O BAIXO, FIQUE NO CHÃO NO ALTO!',
    cada: 2, aviso: 0.7, dura: 0.6, cor: '#ffd04a',
    comeca: (s, i) => {
      i.comboResta = 2;
      i.ate = s.t;
    },
    passo: (s, i) => {
      if ((i.comboResta ?? 0) > 0 && s.t >= (i.ate ?? 0)) {
        tiroReto(s, i, i.comboResta === 1 ? 1.9 : 0.6, 10, 'lanca', 12);
        i.comboResta = (i.comboResta ?? 0) - 1;
        i.ate = s.t + 0.3;
      }
    },
  },
  // CÃES: o CERCO, correm para as suas costas e mordem
  cao: {
    texto: 'CERCO: ELE VAI PARA AS SUAS COSTAS!',
    cada: 3, aviso: 0.6, dura: 0.7, cor: '#ff3a3a',
    comeca: (s, i) => {
      i.x = naArena(s.heroi.x - s.heroi.dir * 1.4);
      i.dir = s.heroi.x < i.x ? -1 : 1;
      evento(s, 'sumiu', i.x, 0.8);
      i.ate = s.t;
    },
    passo: (s, i) => {
      if (s.t - (i.ate ?? 0) > 0.3 && !i.acertou) {
        i.acertou = true;
        if (pertoNoChao(s, i, 1.6) && s.heroi.y < 1.2) golpearHeroi(s, 9, i.x, false, i);
      }
    },
  },
  // GATOS e CAÇADORES APRENDIZES: o SALTO por cima de você (cai do outro lado e arranha)
  gato: {
    texto: 'SALTO: ELE CAI ATRÁS DE VOCÊ!',
    cada: 3, aviso: 0.6, dura: 0.6, cor: '#ff3a3a',
    prepara: (s, i) => marcar(i, [s.heroi.x - (i.x < s.heroi.x ? -1.2 : 1.2)]),
    comeca: (s, i) => {
      const x = i.alvos?.[0] ?? i.x;
      if (i.alvosZ && s.profundo) i.z = i.alvosZ[0];
      i.alvos = undefined;
      i.x = naArena(x);
      i.dir = s.heroi.x < i.x ? -1 : 1;
      evento(s, 'pousou', i.x, 0, 1);
      if (pertoNoChao(s, i, 1.6) && s.heroi.y < 1.4) golpearHeroi(s, 10, i.x, false, i);
    },
  },
  // MORCEGOS: voam (só o golpe no ar ou pulando pega) e MERGULHAM em você
  morcego: {
    texto: 'MERGULHO: ESQUIVE OU DEFENDA!',
    cada: 2, aviso: 0.6, dura: 0.8, cor: '#c8a0ff',
    passivo: (s, i) => {
      if (i.golpe || i.estado === 'morto') return false;
      // nas Ondas (20/12/2026) voam mais baixo: o golpe de perto alcança (antes, lá no alto, só a queda do pulo
      // pegava, e os robôs de teste nunca derrubavam um morcego)
      i.y = (s.semFim ? 1.35 : 2.3) + Math.sin(s.t * 4 + i.x) * 0.25;
      i.vy = 0;
      return false;
    },
    comeca: (s, i) => {
      i.alvoX = s.heroi.x;
      i.acertou = false;
    },
    passo: (s, i, dt) => {
      const x = i.alvoX ?? i.x;
      i.x += Math.sign(x - i.x) * Math.min(Math.abs(x - i.x), 9 * dt);
      i.y = Math.max(0.4, i.y - 8 * dt);
      i.vy = 0;
      if (!i.acertou && pertoNoChao(s, i, 0.9) && Math.abs(s.heroi.y + 0.8 - i.y) < 1.2) {
        i.acertou = true;
        golpearHeroi(s, 10, i.x, false, i);
      }
    },
  },
  // ESTÁTUAS: só andam quando você está de COSTAS para elas (fique de frente)
  estatua: {
    texto: 'ELA SE MEXEU: VIRE DE FRENTE!',
    cada: 99, aviso: 0.5, dura: 0.3, cor: '#e8e0d0',
    passivo: (s, i) => {
      if (i.estado === 'morto') return false;
      const olhando = Math.sign(i.x - s.heroi.x) === s.heroi.dir;
      i.medidor = olhando ? 1 : 0;
      if (olhando) {
        i.vx = 0;
        if (i.estado === 'aviso') i.estadoAte += 1 / 60;
        return true;
      }
      return false;
    },
    comeca: () => {},
  },
  // SACERDOTES: REZAM e curam os outros (bata neles durante a reza para parar)
  sacerdote: {
    texto: 'REZANDO: BATA NELE PARA PARAR A CURA!',
    cada: 2, aviso: 1.4, dura: 0.4, cor: '#a8f0d8',
    comeca: (s, i) => {
      for (const o of s.inimigos) {
        if (o === i || o.estado === 'morto' || o.tipo === 'boneco' || Math.abs(o.x - i.x) > 7) continue;
        const cura = Math.round(o.vidaMax * 0.2);
        o.vida = Math.min(o.vidaMax, o.vida + cura);
        evento(s, 'cura', o.x, 2.4, cura);
      }
    },
    apanhou: (s, i, dano) => {
      if (i.golpe === 'familia' && i.estado === 'aviso') {
        i.golpe = undefined;
        i.estado = 'atordoado';
        i.estadoAte = s.t + 1.2;
        evento(s, 'quebrou', i.x, 2.6, undefined, 'A REZA PAROU!');
      }
      return dano;
    },
  },
  // JACARÉS, MERGULHADORES e TRITÕES: mergulham e saem embaixo de você
  jacare: { texto: 'MERGULHOU: CORRA DA SOMBRA!', cada: 3, aviso: 0.6, dura: 2.2, cor: '#4a9ad8', ...MERGULHO },
  // TOURO: a CHIFRADA atravessa a arena; se bater na parede, fica tonto
  touro: {
    texto: 'CHIFRADA: PULE OU SAIA DA FRENTE!',
    cada: 2, aviso: 0.9, dura: 2.4, cor: '#ff3a3a',
    comeca: (_s, i) => {
      i.acertou = false;
    },
    passo: (s, i) => {
      correr(s, i, 11, 17);
      if (i.x <= 1 || i.x >= ARENA.largura - 1) {
        i.vx = 0;
        evento(s, 'bateu', i.x, 3, undefined, 'BATEU NA PAREDE! AGORA!');
        evento(s, 'impacto', i.x, 0, 1.4);
        i.golpe = undefined;
        i.estado = 'atordoado';
        i.estadoAte = s.t + 2.2;
        return true;
      }
    },
  },
  // RETIÁRIOS e CARCEREIROS: a REDE (ou a corrente) prende: você fica lento
  retiario: {
    texto: 'REDE: PULE OU DEFENDA (ELA PRENDE)!',
    cada: 2, aviso: 0.7, dura: 0.4, cor: '#d8cfb4',
    comeca: (s, i) => {
      tiroReto(s, i, 0.7, 6, 'rede', 8);
      const p = s.projeteis[s.projeteis.length - 1];
      if (p) p.prende = true;
    },
  },
  // ARPOADORES: o ARPÃO puxa você para perto
  arpoador: {
    texto: 'ARPÃO: PULE OU DEFENDA, SENÃO ELE PUXA!',
    cada: 2, aviso: 0.8, dura: 0.3, cor: '#d8dce8',
    pode: (_s, _i, dist) => dist > 2.5 && dist < 8,
    comeca: (s, i) => puxar(s, i, 8),
  },
  // ARTILHEIROS: o canhãozinho em arco
  artilheiro: {
    texto: 'CANHÃO: CORRA DA SOMBRA!',
    cada: 2, aviso: 0.9, dura: 0.4, cor: '#c87a3a',
    comeca: (s, i) => tiroArco(s, i, s.heroi.x, 14, 'bola', 1.1),
  },
  // CHICOTES: a CHICOTADA alcança muito longe
  chicote: { texto: 'CHICOTADA: SAIA DE PERTO!', cada: 2, aviso: 0.6, dura: 0.3, cor: '#ffd04a', ...estocada(3.8, 12) },
  // MIRMILÕES: ARMADURA (golpe comum entra pela metade; os que quebram a guarda, inteiros)
  mirmilao: {
    texto: 'MARRETADA: DEFENDA OU SAIA!',
    cada: 3, aviso: 0.9, dura: 0.3, cor: '#ffd04a',
    comeca: (s, i) => {
      if (perto(s, i, 2.4)) golpearHeroi(s, 18, i.x, false, i);
      evento(s, 'impacto', i.x + i.dir, 0, 1.2);
    },
    apanhou: (s, i, dano, resposta) => {
      if (i.estado === 'atordoado' || QUEBRA.has(resposta)) return dano;
      evento(s, 'defendeu', i.x, 2.2);
      return Math.max(1, Math.round(dano / 2));
    },
  },
  // DIMÁQUEROS e CAMPEÕES: a SEQUÊNCIA de quatro golpes rápidos, andando para frente
  dimaquero: {
    texto: 'QUATRO GOLPES: DEFENDA TODOS OU SAIA!',
    cada: 3, aviso: 0.6, dura: 1.3, cor: '#ff3a3a',
    comeca: (s, i) => {
      i.comboResta = 4;
      i.ate = s.t;
    },
    passo: (s, i) => {
      if ((i.comboResta ?? 0) > 0 && s.t >= (i.ate ?? 0)) {
        i.x = naArena(i.x + i.dir * 0.35);
        if (perto(s, i, 1.9)) golpearHeroi(s, 6, i.x, false, i);
        i.comboResta = (i.comboResta ?? 0) - 1;
        i.ate = s.t + 0.25;
      }
    },
  },
  // CARANGUEJOS: correm DE LADO até você, beliscando (pule por cima)
  caranguejo: {
    texto: 'CORRIDA DE LADO: PULE POR CIMA!',
    cada: 2, aviso: 0.6, dura: 0.8, cor: '#e08a5a',
    pode: (_s, _i, dist) => dist < 7,
    comeca: (_s, i) => {
      i.acertou = false;
    },
    passo: (s, i) => correr(s, i, 7, 8),
  },
  // COVEIROS: cavam uma COVA embaixo de você (a terra sobe na marca)
  coveiro: {
    texto: 'COVA: SAIA DA MARCA!',
    cada: 3, aviso: 1, dura: 0.4, cor: '#7aff9a',
    prepara: (s, i) => marcar(i, [s.heroi.x]),
    comeca: (s, i) => pilares(s, i, 15, 'pedra', 1),
  },
  // CHEFES DE GRUPO (sargento, contramestre, capataz...): o APITO, todos atacam juntos
  lider: {
    texto: 'APITO: TODOS VÃO ATACAR JUNTOS!',
    cada: 3, aviso: 0.8, dura: 0.3, cor: '#f2c14e',
    pode: (s, i) => s.inimigos.some((o) => o !== i && o.estado === 'anda' && o.tipo !== 'boneco'),
    comeca: (s, i) => {
      for (const o of s.inimigos) if (o !== i && o.estado === 'anda' && o.tipo !== 'boneco') o.estadoAte = s.t;
      evento(s, 'batida', i.x, 3, 3);
    },
  },
  // APAGADORES e PRETORIANOS DA NOITE: somem e aparecem atrás de você
  apagador: { texto: 'SUMIU: OLHE PARA TRÁS!', cada: 3, aviso: 0.5, dura: 1.2, cor: '#c8a0ff', ...ATRAS },
  // PATRULHAS e VIGIAS: a LANTERNA estoura em volta deles (fique longe)
  vigia: {
    texto: 'LANTERNA: SAIA DE PERTO!',
    cada: 3, aviso: 0.9, dura: 0.4, cor: '#ffe08a',
    prepara: (_s, i) => marcar(i, [i.x]),
    comeca: (s, i) => pilares(s, i, 12, 'luz', 1.8),
  },
  // FEIRANTES: a PECHINCHA, três coisas voando em arco (moeda, pedra, moeda)
  feirante: {
    texto: 'PECHINCHA: CORRA DAS SOMBRAS!',
    cada: 2, aviso: 0.7, dura: 0.5, cor: '#f2c14e',
    comeca: (s, i) => {
      for (const [d, f] of [[0, 'moeda'], [1.7, 'pedra'], [-1.7, 'moeda']] as const) tiroArco(s, i, s.heroi.x + d, 8, f, 1 + Math.abs(d) * 0.05);
    },
  },
  // VALENTÃO: o AGARRÃO segura você (fica lento) e bate
  valentao: {
    texto: 'AGARRÃO: ESQUIVE!',
    cada: 2, aviso: 0.7, dura: 0.3, cor: '#ff3a3a',
    comeca: (s, i) => {
      if (perto(s, i, 1.8) && golpearHeroi(s, 10, i.x, false, i) === 'acertou') s.heroi.lentoAte = s.t + 1.4;
    },
  },
  // GUARDIÃO DO NÚCLEO e sombras: raio que cai do teto nas marcas
  guardiao: {
    texto: 'RAIOS DO TETO: SAIA DAS MARCAS!',
    cada: 2, aviso: 0.9, dura: 0.4, cor: '#4ad4a8',
    prepara: (s, i) => marcar(i, [s.heroi.x, s.heroi.x + 2.5, s.heroi.x - 2.5]),
    comeca: (s, i) => despencar(s, i, 12, 'pedra', 0.9),
  },
  // GLADIADOR DE SUCATA: quando cai, DESMONTA em dois pedaços que ainda lutam
  sucata: {
    texto: 'MARTELADA: DEFENDA OU SAIA!',
    cada: 3, aviso: 0.8, dura: 0.3, cor: '#c8962a',
    comeca: (s, i) => {
      if (perto(s, i, 2.2)) golpearHeroi(s, 14, i.x, false, i);
      evento(s, 'impacto', i.x + i.dir, 0, 1);
    },
    morreu: (s, i) => {
      for (const lado of [-0.7, 0.7]) {
        s.seq += 1;
        // na diagonal (as Ondas), os pedaços caem na mesma fundura dele (não no meio da arena)
        s.inimigos.push({ ...novoInimigo('rato', naArena(i.x + lado), `pedaco-${s.seq}`, s.t + 0.6), vida: 22, vidaMax: 22, ...(i.z !== undefined ? { z: i.z } : {}) });
      }
      evento(s, 'quebrou', i.x, 2.6, undefined, 'DESMONTOU EM PEDAÇOS!');
    },
  },
};

/** Qual a família de cada inimigo da história (pelo nome dele). */
export function familiaDe(id: string): string | undefined {
  const regras: [RegExp, string][] = [
    [/lanca-chamas/, 'lancachamas'],
    [/incinerador/, 'incinerador'],
    [/incendiario/, 'incendiario'],
    [/cozinheiro/, 'cozinheiro'],
    [/besteiro|arqueira/, 'besteiro'],
    [/escudeiro|guarda-cofre|guarda-feira|guarda-comporta/, 'escudeiro'],
    [/patrulha-sargento|contramestre|capataz|vigia-chefe|feirante-chefe|imediato|centuriao|pretoriano-veterano|capitao/, 'lider'],
    [/apagador|pretoriano-noturno|pretoriano-eclipse|gladiador-sombra|sombra-/, 'apagador'],
    [/estatua/, 'estatua'],
    [/sacerdote/, 'sacerdote'],
    [/morcego/, 'morcego'],
    [/caes|cao-|rato/, 'cao'],
    [/gato|cacador-aprendiz/, 'gato'],
    [/jacare|mergulhador|tritao|limpador-esgoto/, 'jacare'],
    [/touro/, 'touro'],
    [/retiario|carcereiro/, 'retiario'],
    [/arpao|arpoador/, 'arpoador'],
    [/canhao|artilheiro/, 'artilheiro'],
    [/chicote/, 'chicote'],
    [/mirmilao/, 'mirmilao'],
    [/dimaquero|campeao/, 'dimaquero'],
    [/vigia|patrulha|sentinela/, 'vigia'],
    [/feirante/, 'feirante'],
    [/valentao/, 'valentao'],
    [/guardiao-nucleo/, 'guardiao'],
    [/sucata/, 'sucata'],
    [/caranguejo/, 'caranguejo'],
    [/coveiro/, 'coveiro'],
    [/pretoriano|guarda-aqueduto|marinheiro|marujo/, 'pretoriano'],
  ];
  for (const [r, f] of regras) if (r.test(id)) return f;
  return undefined;
}

/** O golpe da família: devolve true quando cuidou do quadro (o jeito de sempre não roda). */
/**
 * O ÚLTIMO RECURSO (29/11/2026, o Lucas: "cada família com um ataque especial que aparece só na fase final").
 * Quando o inimigo comum fica com pouca vida (35%), ele avisa com o nome do especial da família e solta o golpe
 * dela TRÊS VEZES seguidas, 25% mais forte. Uma vez só por inimigo. O nome aparece grande na tela.
 */
export const ULTIMO_RECURSO: Record<string, string> = {
  incinerador: 'INFERNO TRIPLO',
  lancachamas: 'MURALHA DE FOGO',
  pretoriano: 'FALANGE',
  escudeiro: 'AVALANCHE DE ESCUDOS',
  incendiario: 'TUDO EM CHAMAS',
  cozinheiro: 'BANQUETE FERVENDO',
  besteiro: 'CHUVA DE VIROTES',
  cao: 'MATILHA',
  gato: 'SETE VIDAS',
  morcego: 'REVOADA',
  estatua: 'MÁRMORE QUE ANDA',
  sacerdote: 'ORAÇÃO FINAL',
  jacare: 'BOCA DO RIO',
  touro: 'ESTOURO DA BOIADA',
  retiario: 'REDE TRIPLA',
  arpoador: 'PESCARIA GRANDE',
  artilheiro: 'BARRAGEM',
  chicote: 'TEMPESTADE DE CHICOTE',
  mirmilao: 'ARMADURA EM FÚRIA',
  dimaquero: 'DUAS LÂMINAS, TRÊS VEZES',
  lider: 'TODOS AO ATAQUE',
  apagador: 'APAGÃO TOTAL',
  vigia: 'ALARME GERAL',
  feirante: 'LIQUIDAÇÃO',
  valentao: 'BRIGA DE RUA',
  guardiao: 'ÚLTIMA GUARDA',
  sucata: 'FERRO-VELHO VIVO',
  caranguejo: 'MARÉ DE PINÇAS',
  coveiro: 'CEMITÉRIO INTEIRO',
};
export const LIMITE_ULTIMO = 0.35;

export function passoFamilia(s: EstadoAcao, i: Inimigo, dist: number, dt: number): boolean {
  const fam = FAMILIAS[i.gen?.familia ?? ''];
  if (!fam) return false;
  // pouca vida pela primeira vez: o ÚLTIMO RECURSO começa (aviso mais longo, com o nome na tela)
  if (i.ultimo === undefined && i.vida > 0 && i.vida / i.vidaMax <= LIMITE_ULTIMO && i.estado === 'anda') {
    i.ultimo = 3;
    i.dir = s.heroi.x < i.x ? -1 : 1;
    i.estado = 'aviso';
    i.golpe = 'familia';
    i.ataque = null;
    i.acertou = false;
    i.vx = 0;
    i.escondido = false;
    i.estadoAte = s.t + Math.max(fam.aviso, 1);
    evento(s, 'ultimo', i.x, 3.4, undefined, `ÚLTIMO RECURSO: ${ULTIMO_RECURSO[i.gen?.familia ?? ''] ?? 'FÚRIA'}!`);
    fam.prepara?.(s, i);
    return true;
  }
  if (fam.passivo?.(s, i, dist, dt)) return true;
  if (i.golpe === 'familia') {
    if (i.estado === 'aviso' && s.t >= i.estadoAte) {
      i.estado = 'ataca';
      i.estadoAte = s.t + fam.dura;
      fam.comeca(s, i);
      return true;
    }
    if (i.estado === 'ataca') {
      const acabou = fam.passo?.(s, i, dt);
      if ((acabou || s.t >= i.estadoAte) && i.estado === 'ataca') {
        // no último recurso, emenda o próximo golpe (são três)
        if ((i.ultimo ?? 0) > 1 && i.vida > 0) {
          i.ultimo! -= 1;
          i.estado = 'aviso';
          i.acertou = false;
          i.vx = 0;
          i.escondido = false;
          i.dir = s.heroi.x < i.x ? -1 : 1;
          i.estadoAte = s.t + Math.min(fam.aviso, 0.45);
          fam.prepara?.(s, i);
          return true;
        }
        if (i.ultimo !== undefined) i.ultimo = 0;
        i.estado = 'anda';
        i.golpe = undefined;
        i.vx = 0;
        i.escondido = false;
        i.estadoAte = s.t + 0.9;
      }
      return true;
    }
    if (i.estado === 'aviso') return true;
    i.golpe = undefined;
    i.escondido = false;
  }
  if (i.estado === 'anda' && s.t >= i.estadoAte && i.vez % fam.cada === fam.cada - 1 && (fam.pode?.(s, i, dist) ?? dist < 8)) {
    if (!vezDeAtacar(s, i)) {
      esperarVez(s, i, dist, i.gen?.vel ?? 1.5);
      return true;
    }
    i.vez += 1;
    i.dir = s.heroi.x < i.x ? -1 : 1;
    i.estado = 'aviso';
    i.golpe = 'familia';
    i.ataque = null;
    i.acertou = false;
    i.vx = 0;
    i.estadoAte = s.t + fam.aviso;
    fam.prepara?.(s, i);
    return true;
  }
  return false;
}
