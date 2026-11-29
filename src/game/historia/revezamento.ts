/**
 * O REVEZAMENTO DAS TRÊS TRANCAS (29/11/2026): as regras, puras (o tempo entra pelo dt, em segundos).
 * As coisas andam da direita (x = 100) até a zona (x perto de 29). Na zona, quem está na frente AGE: se é quem
 * resolve aquela coisa, resolveu; se não, ou se ela passou da zona, perde um coração. Trocar demora TROCA segundos.
 */
export type QuemRevezamento = 'cassius' | 'octavius' | 'helios';
export type Obstaculo = 'pedra' | 'rato' | 'sombra';
export const OBSTACULOS: Record<Obstaculo, { quem: QuemRevezamento; icone: string; certo: string }> = {
  pedra: { quem: 'cassius', icone: 'escudo', certo: 'SEGUROU A PEDRA!' },
  rato: { quem: 'octavius', icone: 'rede', certo: 'PRESO NA REDE!' },
  sombra: { quem: 'helios', icone: 'sol', certo: 'ILUMINOU O BURACO!' },
};
export const VEM_NO_REVEZAMENTO = 12;
export const TROCA_REVEZAMENTO = 0.35;
const ZONA = [24, 35] as const;

export interface EstadoRevezamento {
  t: number;
  frente: QuemRevezamento;
  trocandoAte: number;
  vindo: { id: number; tipo: Obstaculo; x: number }[];
  saiu: number;
  proximo: number;
  acertos: number;
  vidas: number;
  eventos: { id: number; t: number; tipo: 'certo' | 'errado' | 'troca'; texto: string }[];
  seq: number;
  fim?: 'ok' | 'perdeu';
}

export function novoRevezamento(): EstadoRevezamento {
  return { t: 0, frente: 'cassius', trocandoAte: 0, vindo: [], saiu: 0, proximo: 1, acertos: 0, vidas: 3, eventos: [], seq: 0 };
}

/** A ordem das coisas: fixa (todo mundo joga o mesmo túnel), nunca duas iguais seguidas três vezes. */
const SEQUENCIA: Obstaculo[] = ['pedra', 'rato', 'sombra', 'rato', 'pedra', 'sombra', 'sombra', 'pedra', 'rato', 'pedra', 'sombra', 'rato'];

function evento(s: EstadoRevezamento, tipo: 'certo' | 'errado' | 'troca', texto: string) {
  s.seq += 1;
  s.eventos = [...s.eventos.filter((e) => s.t - e.t < 1.5), { id: s.seq, t: s.t, tipo, texto }];
}

export function passoRevezamento(s0: EstadoRevezamento, dt: number): EstadoRevezamento {
  if (s0.fim) return s0;
  const s: EstadoRevezamento = { ...s0, t: s0.t + dt, vindo: s0.vindo.map((o) => ({ ...o })) };
  // a velocidade cresce a cada uma que chega
  const vel = 18 + s.saiu * 1.4;
  for (const o of s.vindo) o.x -= vel * dt;
  // passou da zona sem ninguém resolver: perde um coração
  for (const o of s.vindo.filter((o) => o.x < ZONA[0])) {
    s.vidas -= 1;
    evento(s, 'errado', o.tipo === 'pedra' ? 'A PEDRA PASSOU!' : o.tipo === 'rato' ? 'O RATO MORDEU!' : 'CAIU NO BURACO!');
  }
  s.vindo = s.vindo.filter((o) => o.x >= ZONA[0]);
  if (s.vidas <= 0) return { ...s, fim: 'perdeu' };
  if (s.t >= s.proximo && s.saiu < VEM_NO_REVEZAMENTO) {
    s.seq += 1;
    s.vindo = [...s.vindo, { id: s.seq, tipo: SEQUENCIA[s.saiu % SEQUENCIA.length]!, x: 100 }];
    s.saiu += 1;
    s.proximo = s.t + Math.max(1.5, 2.6 - s.saiu * 0.09);
  }
  if (s.acertos >= VEM_NO_REVEZAMENTO || (s.saiu >= VEM_NO_REVEZAMENTO && s.vindo.length === 0)) return { ...s, fim: s.acertos >= VEM_NO_REVEZAMENTO - 3 ? 'ok' : 'perdeu' };
  return s;
}

/** Quem está na frente age na coisa que está na zona. */
export function agirRevezamento(s0: EstadoRevezamento): EstadoRevezamento {
  if (s0.fim || s0.t < s0.trocandoAte) return s0;
  const s: EstadoRevezamento = { ...s0 };
  const alvo = s.vindo.find((o) => o.x >= ZONA[0] && o.x <= ZONA[1]);
  if (!alvo) return s;
  s.vindo = s.vindo.filter((o) => o.id !== alvo.id);
  if (OBSTACULOS[alvo.tipo].quem === s.frente) {
    s.acertos += 1;
    evento(s, 'certo', OBSTACULOS[alvo.tipo].certo);
  } else {
    s.vidas -= 1;
    evento(s, 'errado', 'ESSE NÃO ERA SEU!');
    if (s.vidas <= 0) return { ...s, fim: 'perdeu' };
  }
  return s;
}

export function trocarRevezamento(s0: EstadoRevezamento, quem: QuemRevezamento): EstadoRevezamento {
  if (s0.fim || quem === s0.frente) return s0;
  const s: EstadoRevezamento = { ...s0, frente: quem, trocandoAte: s0.t + TROCA_REVEZAMENTO };
  evento(s, 'troca', quem);
  return s;
}
