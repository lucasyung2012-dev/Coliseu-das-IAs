/**
 * A CARROÇA DESGOVERNADA (Capítulo 2 do Cassius, rua do mercado; refeito em 03/12/2026). Duas partes:
 *  1. CORRER: a rua vista de cima, 3 faixas. A carroça vai na frente, trocando de faixa, e de vez
 *     em quando cai um cesto dela. Você corre atrás desviando das barracas, cestos e galinhas.
 *     Encostou na carroça (mesma faixa, bem perto): agarra o varal.
 *  2. SEGURAR: os cavalos puxam para um lado e para o outro. Incline para o lado contrário (o
 *     ponteiro vai para o lado que você inclina) e segure FORÇA para cravar os pés. Força só freia
 *     com equilíbrio; sem fôlego, não freia; soltando a força, os cavalos voltam a correr.
 *     De vez em quando um cavalo EMPINA (o aviso) e dá um tranco para um lado: quem inclinou para
 *     o outro lado bem na hora do tranco aguenta; quem não, é arrastado.
 * O menino está parado no meio da rua lá na frente: se a carroça chegar nele, recomeça.
 * (Round 2) Cada tentativa tem outra rua, outro caminho da carroça, outro puxão e outros trancos.
 * (Round 4, 03/12) Mais longo e em fases. Correr: a rua vai enchendo (mais barracas, a carroça
 * derruba cestos mais seguido) e cada tropeço custa caro, então quem não desvia nunca alcança.
 * Segurar: 1) só o puxão (aprende a inclinar e fazer força); 2) os cavalos começam a empinar;
 * 3) puxam mais forte e empinam mais seguido. O puxão age o tempo todo: sem equilibrar, a força
 * não freia e o Cassius é arrastado.
 */

export const FAIXAS = 3;
export const MENINO = 470; // onde o menino está (metros)
export const VEL_CARROCA = 8;
export const VEL_CORRER = 10.5;
export const VEL_TROPECO = 2.5;
export const TROPECO = 0.9; // segundos devagar depois de bater
export const PEGAR = 2.2; // a distância para agarrar o varal
export const CARROCA_INICIO = 38; // quantos metros a carroça sai na frente
/** As três partes da rua (em metros): cada uma mais cheia que a anterior. */
export const TRECHOS = [70, 150];
export const trechoDa = (y: number) => (y < TRECHOS[0]! ? 0 : y < TRECHOS[1]! ? 1 : 2);

export type TipoObstaculo = 'barraca' | 'cesto' | 'galinha' | 'anfora';
export interface Obstaculo {
  y: number;
  faixa: number;
  tipo: TipoObstaculo;
}

/** Um sorteio simples e repetível (o mesmo número dá a mesma rua). */
export function sorteio(semente: number) {
  let s = (Math.abs(Math.floor(semente)) % 2147483646) + 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Tudo o que muda de uma tentativa para outra. */
export interface Rua {
  obstaculos: Obstaculo[];
  /** o caminho da carroça: até quando ela fica em cada faixa */
  rota: { ate: number; faixa: number }[];
  /** quando cai um cesto da carroça (segundos) */
  quedas: number[];
  /** o puxão: duas ondas com força, ritmo e fase sorteados */
  puxa: [number, number, number, number, number, number];
  /** os trancos (segundos depois de agarrar) e para que lado */
  trancos: { t: number; lado: number }[];
}

export function novaRua(semente: number): Rua {
  const rnd = sorteio(semente);
  const tipos: TipoObstaculo[] = ['barraca', 'cesto', 'galinha', 'anfora'];
  const obstaculos: Obstaculo[] = [];
  // a rua enche: no 1º trecho as barracas vêm espaçadas, no 3º quase sempre duas faixas fechadas
  const GAP = [9, 7.5, 6.2];
  const DUPLA = [0.15, 0.3, 0.45];
  for (let y = 14; y < MENINO - 10; ) {
    const tr = trechoDa(y);
    const f = Math.floor(rnd() * FAIXAS);
    obstaculos.push({ y, faixa: f, tipo: tipos[Math.floor(rnd() * tipos.length)]! });
    if (rnd() < DUPLA[tr]!) obstaculos.push({ y: y + 0.5, faixa: (f + 1 + Math.floor(rnd() * 2)) % FAIXAS, tipo: 'cesto' });
    y += GAP[tr]! + rnd() * 3.5;
  }
  const rota: Rua['rota'] = [];
  let f = 1;
  for (let t = 0; t < 120; ) {
    t += 1.5 + rnd() * 2;
    rota.push({ ate: t, faixa: f });
    f = (f + 1 + Math.floor(rnd() * 2)) % FAIXAS;
  }
  const quedas: number[] = [];
  // a carroça derruba cestos cada vez mais seguido
  for (let t = 4 + rnd() * 2; t < 90; t += Math.max(1.8, 4 - t * 0.09) + rnd() * 1.6) quedas.push(t);
  const puxa: Rua['puxa'] = [0.55 + rnd() * 0.25, 0.38 + rnd() * 0.25, rnd() * 6.3, 0.25 + rnd() * 0.15, 1.9 + rnd() * 0.9, rnd() * 6.3];
  const trancos: Rua['trancos'] = [];
  // o cavalo dá o tranco para o lado CONTRÁRIO do puxão de agora (quem só vai contra o puxão é pego;
  // quem olha o cavalo empinando vê para que lado ele vai). Fase 1 sem trancos; fase 3 mais seguidos.
  for (let t = SEGURAR_FASE2 + 0.5 + rnd() * 1; t < 150; t += t < SEGURAR_FASE3 ? 4.4 + rnd() * 1.4 : 3.2 + rnd() * 1.0) {
    const pz = puxao({ rua: { puxa } as Rua }, t);
    trancos.push({ t, lado: Math.abs(pz) > 0.15 ? -Math.sign(pz) : rnd() < 0.5 ? -1 : 1 });
  }
  return { obstaculos, rota, quedas, puxa, trancos };
}

/** A faixa da carroça no tempo t (ela desvia sozinha de tempos em tempos). */
export function faixaDaCarroca(j: Pick<Jogo, 'rua'>, t: number): number {
  for (const r of j.rua.rota) if (t < r.ate) return r.faixa;
  return 1;
}

/** Os obstáculos da rua mais os cestos que já caíram da carroça. */
export const todosObstaculos = (j: Pick<Jogo, 'rua' | 'caidos'>) => (j.caidos.length ? [...j.rua.obstaculos, ...j.caidos] : j.rua.obstaculos);

// ---- parte 2: segurar ----
export const FREIO = 0.58; // m/s² com força e equilíbrio
export const RETOMA = 0.3; // m/s² que os cavalos ganham quando você solta a força
export const ACELERA_ARRASTO = 1.2;
export const FOLEGO_GASTO = 0.25; // por segundo segurando força
export const FOLEGO_VOLTA = 0.5;
/** As fases de segurar (segundos depois de agarrar): 1) só o puxão; 2) empinam; 3) mais forte. */
export const SEGURAR_FASE2 = 7;
export const SEGURAR_FASE3 = 19;
export const faseSegurar = (s: number) => (s < SEGURAR_FASE2 ? 1 : s < SEGURAR_FASE3 ? 2 : 3);
export const LIMITE_EQUILIBRIO = 0.5; // dentro disso a força freia
/** quanto tempo antes do tranco o cavalo empina (o aviso) */
export const EMPINA = 1.3;
/** inclinar para o lado contrário até esse tempo antes do tranco aguenta ele */
export const JANELA_TRANCO = 0.55;
export const TRANCO = 1.3;
/** o arranco dos cavalos quando o tranco não é aguentado (m/s) */
export const TRANCO_VEL = 0.4;
/** quanto inclinar mexe o ponteiro enquanto o cavalo empina (e logo depois do tranco) */
export const INCLINA_EMPINANDO = 0.15;
export const DEPOIS_TRANCO = 0.9;
/** quão rápido o ponteiro anda (puxão e inclinação) */
export const GANHO = 0.75;
/** quanto o ponteiro foge do meio sozinho */
export const INSTAVEL = 0.14;

/** O puxão dos cavalos (-1 esquerda .. 1 direita), muda com o tempo (s = segundos segurando). */
export function puxao(j: Pick<Jogo, 'rua'>, s: number): number {
  const [a1, f1, p1, a2, f2, p2] = j.rua.puxa;
  const forte = s < SEGURAR_FASE2 ? 0.85 : s < SEGURAR_FASE3 ? 1 : 1.2;
  return Math.max(-1, Math.min(1, (Math.sin(s * f1 + p1) * a1 + Math.sin(s * f2 + p2) * a2) * forte));
}

/** O tranco que está avisando agora (o cavalo empinando), e quanto falta. */
export function trancoAvisando(j: Jogo): { lado: number; falta: number } | null {
  if (j.parte !== 'segurar') return null;
  const tr = j.rua.trancos[j.proxTranco];
  if (!tr) return null;
  const falta = tr.t - (j.t - j.tSegurar);
  return falta <= EMPINA ? { lado: tr.lado, falta } : null;
}

export type Aviso = 'bateu' | 'pegou' | 'arrastado' | 'menino' | 'parou' | 'caiu' | 'aguentou' | 'tranco' | 'fase';

export interface Jogo {
  t: number;
  rua: Rua;
  parte: 'correr' | 'segurar';
  // correr
  y: number; // onde você está
  faixa: number;
  /** a faixa onde você está indo (troca suave) */
  xFaixa: number;
  carrocaY: number;
  tropecaAte: number;
  caidos: Obstaculo[];
  proxQueda: number;
  // segurar
  vel: number;
  equilibrio: number; // -1..1 (0 = no meio)
  folego: number; // 0..1
  tSegurar: number;
  /** onde a carroça estava quando ele agarrou (para mostrar o menino chegando) */
  yPegou: number;
  proxTranco: number;
  /** a última vez que inclinou para a esquerda e para a direita */
  inclinou: { e: number; d: number };
  avisos: { tipo: Aviso; t: number; lado?: number }[];
  fim: 'parou' | 'menino' | null;
}

export function novoJogo(semente = Math.random() * 1e9): Jogo {
  return {
    t: 0,
    rua: novaRua(semente),
    parte: 'correr',
    y: 0,
    faixa: 1,
    xFaixa: 1,
    carrocaY: CARROCA_INICIO,
    tropecaAte: 0,
    caidos: [],
    proxQueda: 0,
    vel: VEL_CARROCA,
    equilibrio: 0,
    folego: 1,
    tSegurar: 0,
    yPegou: 0,
    proxTranco: 0,
    inclinou: { e: -99, d: -99 },
    avisos: [],
    fim: null,
  };
}

export interface Entrada {
  /** segurar: inclinar (segurando) */
  lado: number;
  /** correr: -1/1 troca de faixa (um toque) */
  trocar: number;
  forca: boolean;
}

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2.5) };
  const avisar = (tipo: Aviso, lado?: number) => (j.avisos = [...j.avisos, { tipo, t: j.t, lado }]);

  if (j.parte === 'correr') {
    if (ent.trocar) j.faixa = Math.max(0, Math.min(FAIXAS - 1, j.faixa + ent.trocar));
    j.xFaixa += Math.sign(j.faixa - j.xFaixa) * Math.min(Math.abs(j.faixa - j.xFaixa), dt * 7);
    const vel = j.t < j.tropecaAte ? VEL_TROPECO : VEL_CORRER;
    const antes = j.y;
    j.y += vel * dt;
    j.carrocaY += VEL_CARROCA * dt;
    // cai um cesto da carroça (fica na rua, na faixa dela)
    const q = j.rua.quedas[j.proxQueda];
    if (q !== undefined && j.t >= q) {
      j.proxQueda++;
      if (j.carrocaY - j.y > 7) {
        j.caidos = [...j.caidos, { y: j.carrocaY - 1.2, faixa: faixaDaCarroca(j, j.t), tipo: 'cesto' }];
        avisar('caiu');
      }
    }
    // bateu num obstáculo (na faixa onde você está de verdade)
    const faixaReal = Math.round(j.xFaixa);
    if (j.t >= j.tropecaAte && todosObstaculos(j).some((o) => o.faixa === faixaReal && o.y > antes && o.y <= j.y + 0.6)) {
      j.tropecaAte = j.t + TROPECO;
      avisar('bateu');
    }
    // a carroça chegou no menino, ou já não dá mais para alcançá-la (nem correndo sem tropeçar):
    // acaba logo, sem deixar o jogador correndo à toa
    if (j.carrocaY >= MENINO || semChance(j)) {
      j.fim = 'menino';
      avisar('menino');
      return j;
    }
    if (trechoDa(j.y) !== trechoDa(antes)) avisar('fase');
    if (j.carrocaY - j.y <= PEGAR && Math.round(j.xFaixa) === faixaDaCarroca(j, j.t)) {
      j.parte = 'segurar';
      j.tSegurar = j.t;
      j.yPegou = j.carrocaY;
      j.vel = VEL_CARROCA;
      avisar('pegou');
    }
    // passou da carroça sem pegar (outra faixa): fica do lado, não passa na frente
    if (j.y > j.carrocaY - 0.5) j.y = j.carrocaY - 0.5;
    return j;
  }

  // segurar
  const s = j.t - j.tSegurar;
  const p = puxao(j, s);
  if (faseSegurar(s) !== faseSegurar(j0.t - j0.tSegurar)) avisar('fase');
  if (ent.lado < -0.3 || ent.lado > 0.3) j.inclinou = ent.lado < 0 ? { ...j.inclinou, e: j.t } : { ...j.inclinou, d: j.t };
  // inclinar para um lado leva o ponteiro para esse lado: contra o puxão, ele volta ao meio.
  // Enquanto o cavalo empina (e logo depois do tranco), ele puxa a rédea: inclinar quase não mexe
  // o ponteiro (quem se prepara para o tranco e segura um pouco a mais não perde o equilíbrio).
  const tr = j.rua.trancos[j.proxTranco];
  const ultimo = j.rua.trancos[j.proxTranco - 1];
  const empinando = (tr && tr.t - s <= EMPINA) || (ultimo && s - ultimo.t < DEPOIS_TRANCO);
  // o ponteiro foge do meio sozinho (como equilibrar um cabo de vassoura): tem que corrigir sempre
  j.equilibrio += (p * 0.75 * (empinando ? 0.55 : 1) + j.equilibrio * INSTAVEL * (empinando ? 0.2 : 1) + ent.lado * 1.0 * (empinando ? INCLINA_EMPINANDO : 1)) * dt * GANHO;
  // o tranco: aguenta quem inclinou para o lado contrário bem na hora (e não para o outro depois)
  if (tr && s >= tr.t) {
    j.proxTranco++;
    const contra = tr.lado > 0 ? j.inclinou.e : j.inclinou.d;
    const aFavor = tr.lado > 0 ? j.inclinou.d : j.inclinou.e;
    // (quem sacode para os dois lados inclinou para o lado errado agora há pouco: não aguenta)
    if (j.t - contra <= JANELA_TRANCO && j.t - aFavor > 0.15) {
      j.equilibrio = j.equilibrio * 0.9 + tr.lado * 0.05;
      avisar('aguentou', tr.lado);
    } else {
      j.equilibrio += tr.lado * TRANCO;
      j.vel = Math.min(VEL_CARROCA, j.vel + TRANCO_VEL); // e os cavalos dão um arranco
      avisar('tranco', tr.lado);
    }
  }
  const firme = Math.abs(j.equilibrio) < LIMITE_EQUILIBRIO;
  if (ent.forca && j.folego > 0) {
    j.folego = Math.max(0, j.folego - FOLEGO_GASTO * dt);
    if (firme) j.vel = Math.max(0, j.vel - FREIO * dt);
  } else {
    j.folego = Math.min(1, j.folego + FOLEGO_VOLTA * dt);
    j.vel = Math.min(VEL_CARROCA, j.vel + RETOMA * dt);
  }
  if (Math.abs(j.equilibrio) >= 1) {
    j.equilibrio = 0;
    j.vel = Math.min(VEL_CARROCA, j.vel + ACELERA_ARRASTO);
    avisar('arrastado');
  }
  j.carrocaY += j.vel * dt;
  if (j.vel <= 0) {
    j.fim = 'parou';
    avisar('parou');
  } else if (j.carrocaY >= MENINO || semChance(j)) {
    j.fim = 'menino';
    avisar('menino');
  }
  return j;
}

/** Já não dá mais (nem no melhor caso): correndo, a distância não fecha antes do menino; segurando,
 * nem freando o tempo todo a carroça para antes dele. */
export function semChance(j: Jogo): boolean {
  const falta = MENINO - j.carrocaY;
  if (j.parte === 'correr') return (j.carrocaY - j.y - PEGAR) / (VEL_CORRER - VEL_CARROCA) > falta / VEL_CARROCA + 0.5;
  return falta + 1 < (j.vel * j.vel) / (2 * FREIO);
}
