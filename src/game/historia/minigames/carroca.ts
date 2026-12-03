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
 */

export const FAIXAS = 3;
export const MENINO = 175; // onde o menino está (metros)
export const VEL_CARROCA = 7;
export const VEL_CORRER = 10.5;
export const TROPECO = 0.8; // segundos devagar depois de bater
export const PEGAR = 2.2; // a distância para agarrar o varal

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
  for (let y = 14; y < MENINO - 10; y += 6.5 + rnd() * 5) {
    const f = Math.floor(rnd() * FAIXAS);
    obstaculos.push({ y, faixa: f, tipo: tipos[Math.floor(rnd() * tipos.length)]! });
    if (rnd() < 0.35) obstaculos.push({ y: y + 0.5, faixa: (f + 1 + Math.floor(rnd() * 2)) % FAIXAS, tipo: 'cesto' });
  }
  const rota: Rua['rota'] = [];
  let f = 1;
  for (let t = 0; t < 120; ) {
    t += 1.5 + rnd() * 2;
    rota.push({ ate: t, faixa: f });
    f = (f + 1 + Math.floor(rnd() * 2)) % FAIXAS;
  }
  const quedas: number[] = [];
  for (let t = 3 + rnd() * 2; t < 60; t += 2.8 + rnd() * 2.4) quedas.push(t);
  const puxa: Rua['puxa'] = [0.55 + rnd() * 0.25, 0.7 + rnd() * 0.5, rnd() * 6.3, 0.25 + rnd() * 0.15, 1.9 + rnd() * 0.9, rnd() * 6.3];
  const trancos: Rua['trancos'] = [];
  // o cavalo dá o tranco para o lado CONTRÁRIO do puxão de agora (quem só vai contra o puxão é pego;
  // quem olha o cavalo empinando vê para que lado ele vai)
  for (let t = 1.4 + rnd() * 1; t < 90; t += 1.9 + rnd() * 1.6) {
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
export const FREIO = 1.3; // m/s² com força e equilíbrio
export const RETOMA = 0.3; // m/s² que os cavalos ganham quando você solta a força
export const ACELERA_ARRASTO = 2.5;
export const FOLEGO_GASTO = 0.3; // por segundo segurando força
export const FOLEGO_VOLTA = 0.5;
export const LIMITE_EQUILIBRIO = 0.5; // dentro disso a força freia
/** quanto tempo antes do tranco o cavalo empina (o aviso) */
export const EMPINA = 1.0;
/** inclinar para o lado contrário até esse tempo antes do tranco aguenta ele */
export const JANELA_TRANCO = 0.55;
export const TRANCO = 1.3;
/** o arranco dos cavalos quando o tranco não é aguentado (m/s) */
export const TRANCO_VEL = 1.2;
/** quanto inclinar mexe o ponteiro enquanto o cavalo empina (e logo depois do tranco) */
export const INCLINA_EMPINANDO = 0.15;
export const DEPOIS_TRANCO = 0.9;

/** O puxão dos cavalos (-1 esquerda .. 1 direita), muda com o tempo (s = segundos segurando). */
export function puxao(j: Pick<Jogo, 'rua'>, s: number): number {
  const [a1, f1, p1, a2, f2, p2] = j.rua.puxa;
  return Math.max(-1, Math.min(1, Math.sin(s * f1 + p1) * a1 + Math.sin(s * f2 + p2) * a2));
}

/** O tranco que está avisando agora (o cavalo empinando), e quanto falta. */
export function trancoAvisando(j: Jogo): { lado: number; falta: number } | null {
  if (j.parte !== 'segurar') return null;
  const tr = j.rua.trancos[j.proxTranco];
  if (!tr) return null;
  const falta = tr.t - (j.t - j.tSegurar);
  return falta <= EMPINA ? { lado: tr.lado, falta } : null;
}

export type Aviso = 'bateu' | 'pegou' | 'arrastado' | 'menino' | 'parou' | 'caiu' | 'aguentou' | 'tranco';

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
    carrocaY: 18,
    tropecaAte: 0,
    caidos: [],
    proxQueda: 0,
    vel: VEL_CARROCA,
    equilibrio: 0,
    folego: 1,
    tSegurar: 0,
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
    const vel = j.t < j.tropecaAte ? 3.5 : VEL_CORRER;
    const antes = j.y;
    j.y += vel * dt;
    j.carrocaY += VEL_CARROCA * dt;
    // cai um cesto da carroça (fica na rua, na faixa dela)
    const q = j.rua.quedas[j.proxQueda];
    if (q !== undefined && j.t >= q) {
      j.proxQueda++;
      if (j.carrocaY - j.y > 6) {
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
    if (j.carrocaY >= MENINO) {
      j.fim = 'menino';
      avisar('menino');
      return j;
    }
    if (j.carrocaY - j.y <= PEGAR && Math.round(j.xFaixa) === faixaDaCarroca(j, j.t)) {
      j.parte = 'segurar';
      j.tSegurar = j.t;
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
  if (ent.lado < -0.3 || ent.lado > 0.3) j.inclinou = ent.lado < 0 ? { ...j.inclinou, e: j.t } : { ...j.inclinou, d: j.t };
  // inclinar para um lado leva o ponteiro para esse lado: contra o puxão, ele volta ao meio.
  // Enquanto o cavalo empina (e logo depois do tranco), ele puxa a rédea: inclinar quase não mexe
  // o ponteiro (quem se prepara para o tranco e segura um pouco a mais não perde o equilíbrio).
  const tr = j.rua.trancos[j.proxTranco];
  const ultimo = j.rua.trancos[j.proxTranco - 1];
  const empinando = (tr && tr.t - s <= EMPINA) || (ultimo && s - ultimo.t < DEPOIS_TRANCO);
  j.equilibrio += (p * 0.75 * (empinando ? 0.2 : 1) + ent.lado * 1.0 * (empinando ? INCLINA_EMPINANDO : 1)) * dt * 1.3;
  // o tranco: aguenta quem inclinou para o lado contrário bem na hora (e não para o outro depois)
  if (tr && s >= tr.t) {
    j.proxTranco++;
    const contra = tr.lado > 0 ? j.inclinou.e : j.inclinou.d;
    const aFavor = tr.lado > 0 ? j.inclinou.d : j.inclinou.e;
    // (quem sacode para os dois lados inclinou para o lado errado agora há pouco: não aguenta)
    if (j.t - contra <= JANELA_TRANCO && j.t - aFavor > 0.25) {
      j.equilibrio = j.equilibrio * 0.6 + tr.lado * 0.05;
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
  } else if (j.carrocaY >= MENINO) {
    j.fim = 'menino';
    avisar('menino');
  }
  return j;
}
