import { describe, expect, it } from 'vitest';
import { ALTURA, DESLIZE, SUBIR, VIDAS, apoio, subindo, balanco, caixoteEm, comOctavius, nivelQueCede, novoJogo, passo, pende, pendencias, pousa, ronda, type Caixote, type Jogo } from '@/game/historia/minigames/torre';

const DT = 1 / 60;

/** O quanto a torre fica torta (o pior nível) se soltar em x; Infinity se cai. */
function nota(j: Jogo, x: number) {
  const novo = caixoteEm(j, pousa(j.pilha, x));
  const [a, b] = apoio(j.pilha[j.pilha.length - 1]!);
  if (novo.x < a + 0.02 || novo.x > b - 0.02) return Infinity;
  const r = pendencias(comOctavius([...j.pilha, novo]));
  const pior = Math.max(...r.map(Math.abs));
  return pior > 0.95 ? Infinity : pior;
}

/** Octavius pensando: olha onde o balanço passa e solta no melhor lugar (e nunca com a luz na porta). */
function esperto(j: Jogo): boolean {
  if (j.caindo || subindo(j) || ronda(j) !== 'longe') return false;
  let melhor = Infinity;
  for (let dt = 0; dt < 5; dt += 0.05) melhor = Math.min(melhor, nota({ ...j, t: j.t + dt }, balanco({ ...j, t: j.t + dt })));
  const agora = nota(j, balanco(j));
  return agora < Infinity && agora <= melhor + 0.06;
}
/** Solta sempre que as mãos passam pelo meio do caixote de cima. */
function noMeio(j: Jogo, antes: Jogo): boolean {
  const topo = j.pilha[j.pilha.length - 1]!.x;
  return ronda(j) !== 'luz' && Math.sign(balanco(j) - topo) !== Math.sign(balanco(antes) - topo);
}

/** Solta quando as mãos passam pelo meio da parte INTEIRA do caixote de cima (sem olhar a torre torta). */
function noApoio(j: Jogo, antes: Jogo): boolean {
  const [a, b] = apoio(j.pilha[j.pilha.length - 1]!);
  const c = (a + b) / 2;
  return !j.caindo && ronda(j) !== 'luz' && Math.sign(balanco(j) - c) !== Math.sign(balanco(antes) - c);
}
/** Gente de verdade: escolhe com calma onde soltar (lendo a torre), mas erra o tempo em até 0,07 s. */
function gente(semente: number) {
  let r = semente * 99991 + 7;
  const sorte = () => ((r = (r * 1103515245 + 12345) % 2147483648) / 2147483648);
  let alvo: number | null = null;
  let n = -1;
  return (j: Jogo) => {
    if (j.caindo || n !== j.soltos) {
      alvo = null;
      n = j.soltos;
      if (j.caindo) return false;
    }
    if (alvo === null) {
      let melhor = Infinity;
      let quando = 0;
      const desde = subindo(j) ? SUBIR - (j.t - j.soltouEm) + 0.05 : 0;
      for (let dt = Math.max(0.6, desde); dt < 5 + desde; dt += 0.03) {
        const jj = { ...j, t: j.t + dt };
        if (ronda(jj) === 'luz' || ronda({ ...jj, t: jj.t + 0.25 }) === 'luz') continue;
        const v = nota(j, balanco(jj));
        if (v < melhor - 0.03) {
          melhor = v;
          quando = j.t + dt;
        }
      }
      alvo = quando + (sorte() - 0.5) * 0.14;
    }
    return j.t >= alvo;
  };
}

function rodar(semente: number, bot: (j: Jogo, antes: Jogo) => boolean) {
  let j = novoJogo(semente);
  let antes = j;
  for (let k = 0; k < 60 * 240 && !j.fim; k++) {
    const n = passo(j, bot(j, antes), DT);
    antes = j;
    j = n;
  }
  return j;
}

describe('A Torre de Caixotes', () => {
  it('quem escolhe bem onde soltar chega na janela sem perder coração (várias torres)', () => {
    for (let s = 1; s <= 10; s++) {
      const j = rodar(s, esperto);
      expect(j.fim).toBe('ganhou');
      expect(j.vidas).toBe(VIDAS);
    }
  });

  it('soltar sempre no meio não basta (o quebrado e a torre torta derrubam)', () => {
    let perdidas = 0;
    for (let s = 1; s <= 8; s++) perdidas += VIDAS - Math.max(0, rodar(s, noMeio).vidas);
    expect(perdidas).toBeGreaterThanOrEqual(10);
  });

  it('gente atenta (errando um pouco o tempo) chega na janela na maioria das torres', () => {
    let ganhou = 0;
    for (let s = 1; s <= 40; s++) if (rodar(s, gente(s)).fim === 'ganhou') ganhou++;
    expect(ganhou).toBeGreaterThanOrEqual(34);
  });

  it('subir até a janela leva uns 40 segundos ou mais (o Octavius sobe e pega o próximo caixote)', () => {
    const ts: number[] = [];
    for (let s = 1; s <= 30; s++) {
      const j = rodar(s, gente(s));
      if (j.fim === 'ganhou') ts.push(j.t);
    }
    ts.sort((a, b) => a - b);
    console.log('tempos', ts.map((t) => t.toFixed(0)).join(' '));
    expect(ts[ts.length >> 1]!).toBeGreaterThan(38);
  });

  it('soltar sempre no meio da parte inteira, sem olhar a sombra, ganha às vezes (mas bem menos)', () => {
    let ganhou = 0;
    for (let s = 1; s <= 40; s++) if (rodar(s, noApoio).fim === 'ganhou') ganhou++;
    expect(ganhou).toBeGreaterThanOrEqual(1);
    expect(ganhou).toBeLessThanOrEqual(18);
  });

  it('gente de cap. 3: mira a SOMBRA no meio da parte inteira, reage em 0,5 s e erra o tempo (0,08 s): ganha em até 3 tentativas', () => {
    const tenta = (semente: number) => {
      let r = semente * 7919 + 11;
      const sorte = () => ((r = (r * 1103515245 + 12345) % 2147483648) / 2147483648);
      const gauss = () => Math.sqrt(-2 * Math.log(sorte() + 1e-9)) * Math.cos(2 * Math.PI * sorte());
      let j = novoJogo(semente);
      let alvoT = -1;
      while (!j.fim && j.t < 400) {
        let solta = false;
        if (alvoT > 0 && j.t >= alvoT) {
          solta = true;
          alvoT = -1;
        } else if (alvoT < 0 && !j.caindo && j.t - j.soltouEm > 0.6 && !subindo(j) && ronda(j) === 'longe') {
          const [a, b] = apoio(j.pilha[j.pilha.length - 1]!);
          const alvo = (a + b) / 2 + gauss() * 0.03;
          const sombra = (t: number) => pousa(j.pilha, balanco({ ...j, t }));
          // só a partir de 0,5 s (o tempo de reagir), e nunca com a ronda chegando
          for (let t = j.t + 0.5; t < j.t + 8; t += DT) {
            if (ronda({ ...j, t }) !== 'longe' || ronda({ ...j, t: t + 0.3 }) !== 'longe') continue;
            if ((sombra(t - DT) - alvo) * (sombra(t) - alvo) <= 0) {
              alvoT = t + gauss() * 0.08;
              break;
            }
          }
        }
        j = passo(j, solta, DT);
      }
      return j.fim === 'ganhou';
    };
    let porTentativa = 0;
    let em3 = 0;
    for (let s = 1; s <= 30; s++) {
      const v = [0, 1, 2].map((k) => tenta(s * 1000 + k));
      porTentativa += v.filter(Boolean).length;
      if (v.some(Boolean)) em3++;
    }
    expect(porTentativa).toBeGreaterThanOrEqual(60); // 2 em cada 3 tentativas
    expect(em3).toBeGreaterThanOrEqual(27); // 90% chegam em até 3 tentativas
  });

  it('soltar assim que a sombra fica clara (entra no caixote de baixo) derruba a torre', () => {
    let ganhou = 0;
    for (let s = 1; s <= 30; s++) {
      const j = rodar(s, (j, antes) => {
        if (j.caindo || ronda(j) === 'luz') return false;
        const [a, b] = apoio(j.pilha[j.pilha.length - 1]!);
        const ok = (jj: Jogo) => {
          const x = pousa(j.pilha, balanco(jj));
          return x >= a && x <= b;
        };
        return ok(j) && !ok(antes);
      });
      if (j.fim === 'ganhou') ganhou++;
    }
    expect(ganhou).toBeLessThanOrEqual(3);
  });

  it('não fazer nada, ou soltar sem parar, não chega na janela', () => {
    expect(rodar(3, () => false).fim).not.toBe('ganhou');
    for (let s = 1; s <= 5; s++) expect(rodar(s, () => true).fim).toBe('perdeu');
  });

  it('com a torre torta, o caixote escorrega para o lado em que ela pende', () => {
    const base = novoJogo(1).pilha[0]!;
    const torta: Caixote[] = [base, { tipo: 'normal', x: 0.5, w: 1, peso: 1, quebra: 0 }];
    expect(pousa(torta, 0.5)).toBeGreaterThan(0.5);
    expect(pousa([base], 0)).toBe(0);
    expect(DESLIZE).toBeGreaterThan(0);
  });

  it('quem solta num ritmo fixo derruba a torre', () => {
    for (let s = 1; s <= 4; s++) {
      let k = 0;
      expect(rodar(s, () => k++ % 47 === 0).fim).toBe('perdeu');
    }
  });

  it('cada torre tem outra ordem de caixotes, e são', () => {
    const ordens = new Set([1, 2, 3, 4, 5].map((s) => novoJogo(s).fila.slice(0, ALTURA).map((c) => c.tipo + c.lado).join()));
    expect(ordens.size).toBe(5);
  });

  it('peso passando da beirada derruba a parte de cima; no meio, fica de pé', () => {
    const base = novoJogo(1).pilha[0]!;
    const c = (x: number, quebra: -1 | 0 | 1 = 0): Caixote => ({ tipo: quebra ? 'quebrado' : 'normal', x, w: 1, peso: 1, quebra });
    expect(nivelQueCede([base, c(0.6), c(1.3)])).toBe(0);
    expect(nivelQueCede([base, c(0.6), c(0.2)])).toBe(-1);
    // o quebrado aguenta o peso pelas paredes (só a tampa arrebentou): pesa como um caixote inteiro
    expect(nivelQueCede([base, c(0, 1), c(-0.25)])).toBe(-1);
    expect(nivelQueCede([base, c(0, 1), c(0.6)])).toBe(1);
  });

  it('quem solta do lado alto da torre torta (regra simples de gente) ganha quase sempre', () => {
    // regra de gente: mira na parte inteira do caixote de cima, puxando para o lado alto
    // (contra o medidor) e um pouco mais para compensar o escorregão
    let ganhou = 0;
    for (let s = 1; s <= 40; s++) {
      let j = novoJogo(s * 104729);
      let r = s * 7 + 3;
      const sorte = () => ((r = (r * 1103515245 + 12345) % 2147483648) / 2147483648);
      let alvoT = -1;
      while (!j.fim && j.t < 400) {
        let solta = false;
        if (!j.caindo && j.t - j.soltouEm > 0.6) {
          if (alvoT > 0 && j.t >= alvoT) {
            solta = true;
            alvoT = -1;
          } else if (alvoT < 0 && ronda(j) === 'longe' && (j.rondaEm - j.t > 1.2 || j.rondaEm < j.t)) {
            const [a, b] = apoio(j.pilha[j.pilha.length - 1]!);
            const p = pende(j.pilha); // o que o medidor mostra
            const alvo = Math.min(b - 0.05, Math.max(a + 0.05, (a + b) / 2 - p * (b - a) * 0.25)) - DESLIZE * p;
            for (let k = 30; k < 240; k++) {
              const x0 = balanco({ ...j, t: j.t + (k - 1) * DT });
              const x1 = balanco({ ...j, t: j.t + k * DT });
              if ((x0 - alvo) * (x1 - alvo) <= 0) {
                alvoT = j.t + k * DT + (sorte() - 0.5) * 0.12; // erra o tempo em até 0,06 s
                break;
              }
            }
          }
        }
        j = passo(j, solta, DT);
      }
      if (j.fim === 'ganhou') ganhou++;
    }
    expect(ganhou).toBeGreaterThanOrEqual(28);
  });

  it('soltar no quebrado, em cima da parte arrebentada, derruba o caixote', () => {
    let j = novoJogo(1);
    j = { ...j, pilha: [...j.pilha, { tipo: 'quebrado', x: 0, w: 1.1, peso: 0.9, quebra: 1 }], fila: [{ tipo: 'normal', lado: 1 }, ...j.fila] };
    while (Math.abs(balanco(j) - 0.25) > 0.03 || ronda(j) === 'luz') j = passo(j, false, DT);
    j = passo(j, true, DT);
    expect(j.vidas).toBe(VIDAS - 1);
  });

  it('soltar com a luz do guarda na porta custa um coração', () => {
    let j = novoJogo(2);
    while (ronda(j) !== 'luz') j = passo(j, false, DT);
    j = passo(j, true, DT);
    expect(j.vidas).toBe(VIDAS - 1);
    expect(j.pilha.length).toBe(1);
  });
});
