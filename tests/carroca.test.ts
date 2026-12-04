import { describe, expect, it } from 'vitest';
import { faixaDaCarroca, faseSegurar, MENINO, semChance, novoJogo, passo, puxao, FAIXAS, SEGURAR_FASE2, SEGURAR_FASE3, todosObstaculos, trancoAvisando, type Entrada, type Jogo } from '@/game/historia/minigames/carroca';

const DT = 1 / 30;
const SEMENTES = [1, 2, 3, 7, 42, 99, 1234, 98765];

function correrBem(j: Jogo): number {
  const obs = todosObstaculos(j);
  const livre = (f: number) => !obs.some((o) => o.faixa === f && o.y > j.y - 0.5 && o.y < j.y + 4);
  const alvo = j.carrocaY - j.y < 8 ? faixaDaCarroca(j, j.t) : j.faixa;
  if (!livre(j.faixa) || alvo !== j.faixa) {
    for (const d of [Math.sign(alvo - j.faixa) || 1, -(Math.sign(alvo - j.faixa) || 1)]) {
      const f = j.faixa + d;
      if (f >= 0 && f < FAIXAS && livre(f)) return d;
    }
  }
  return 0;
}

type Segurar = (j: Jogo, k: number) => Entrada;
/** contra o puxão e contra o ponteiro */
const equilibrar = (j: Jogo) => Math.max(-1, Math.min(1, -((puxao(j, j.t - j.tSegurar) * 0.75) / 1.0 + j.equilibrio * 2)));
const forcaNoVerde = (j: Jogo) => Math.abs(j.equilibrio) < 0.4 && j.folego > 0.05;
/** atento: vê o cavalo empinar e inclina para o outro lado na hora do tranco */
const atento: Segurar = (j) => {
  const tr = trancoAvisando(j);
  const lado = tr && tr.falta < 0.3 ? -tr.lado : equilibrar(j);
  return { lado, trocar: 0, forca: forcaNoVerde(j) };
};
/** só reage ao ponteiro (não olha o cavalo empinar) */
const soReage: Segurar = (j) => ({
  lado: equilibrar(j),
  trocar: 0,
  forca: forcaNoVerde(j),
});
/** sacode para os dois lados sem parar, fazendo força no verde */
const sacode: Segurar = (j, k) => ({
  lado: k % 2 ? 1 : -1,
  trocar: 0,
  forca: forcaNoVerde(j),
});

function jogar(semente: number, segurar: Segurar): Jogo {
  let j = novoJogo(semente);
  let ultimaTroca = -1;
  for (let k = 0; k < 30 * 120 && !j.fim; k++) {
    if (j.parte === 'correr') {
      const d = j.t - ultimaTroca > 0.2 ? correrBem(j) : 0;
      if (d) ultimaTroca = j.t;
      j = passo(j, { lado: 0, trocar: d, forca: false }, DT);
    } else j = passo(j, segurar(j, k), DT);
  }
  return j;
}

/** Um jogador de verdade: vê tudo meio segundo atrasado, usa o teclado (3 posições), erra às vezes. */
function humano(semente: number) {
  let r = semente * 7 + 3;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  let j = novoJogo(semente);
  const hist: Jogo[] = [];
  let ultimaTroca = -1;
  let segurarLado = 0;
  let segurarAte = -1;
  let forca = false;
  let trAlvo = -1;
  let segurarDesde = 0;
  for (let k = 0; k < 30 * 150 && !j.fim; k++) {
    hist.push(j);
    const v = hist[Math.max(0, hist.length - 1 - 15)]!; // o que ele vê: 0,5 s atrás
    if (j.parte === 'correr') {
      let d = 0;
      if (j.t - ultimaTroca > 0.35) {
        const obs = todosObstaculos(v);
        const livre = (f: number) => !obs.some((o) => o.faixa === f && o.y > v.y + 4 && o.y < v.y + 10.5);
        const alvo = v.carrocaY - v.y < 10 ? faixaDaCarroca(v, v.t) : j.faixa;
        if (!livre(j.faixa) || alvo !== j.faixa) {
          for (const dd of [Math.sign(alvo - j.faixa) || 1, -(Math.sign(alvo - j.faixa) || 1)]) {
            const f = j.faixa + dd;
            if (f >= 0 && f < FAIXAS && livre(f)) {
              d = dd;
              break;
            }
          }
        }
        if (d && rnd() < 0.08) d = 0; // erra às vezes
      }
      if (d) ultimaTroca = j.t;
      j = passo(j, { lado: 0, trocar: d, forca: false }, DT);
      continue;
    }
    // segurar
    const tr = trancoAvisando(v);
    if (tr && trAlvo !== v.proxTranco) {
      trAlvo = v.proxTranco;
      segurarDesde = j.t + (rnd() < 0.15 ? 0.2 : 0); // às vezes demora mais um pouco
      segurarLado = -tr.lado;
      segurarAte = j.t + tr.falta + 0.3 + rnd() * 0.5; // inclina e segura um pouco depois
    }
    let lado: number;
    const temTranco = j.t < segurarAte && j.t >= segurarDesde;
    if (temTranco) lado = segurarLado;
    else {
      const p = puxao(v, v.t - v.tSegurar);
      const want = -(p * 0.8 + v.equilibrio * 1.6) + (rnd() - 0.5) * 0.4;
      lado = Math.abs(want) < 0.25 ? 0 : Math.sign(want); // teclado: 3 posições
    }
    if (forca && v.folego < 0.12) forca = false;
    else if (!forca && v.folego > 0.45 && Math.abs(v.equilibrio) < 0.4) forca = true;
    j = passo(j, { lado, trocar: 0, forca }, DT);
  }
  return j;
}

describe('A carroça desgovernada', () => {
  it('um jogador atento (reação de 0,5 s, com erros) vence quase sempre', () => {
    let v = 0;
    for (let s = 1; s <= 40; s++) if (humano(s).fim === 'parou') v++;
    expect(v).toBeGreaterThanOrEqual(34);
  });
  it('sempre sobra uma faixa livre na rua', () => {
    for (const s of SEMENTES) {
      const { obstaculos } = novoJogo(s).rua;
      for (const o of obstaculos) {
        const mesmas = obstaculos.filter((x) => Math.abs(x.y - o.y) < 1);
        expect(new Set(mesmas.map((x) => x.faixa)).size).toBeLessThan(FAIXAS);
      }
    }
  });
  it('cada tentativa tem outra rua, outro caminho e outros trancos', () => {
    const a = novoJogo(1).rua;
    const b = novoJogo(2).rua;
    expect(a.obstaculos.map((o) => o.faixa).join()).not.toBe(b.obstaculos.map((o) => o.faixa).join());
    expect(a.trancos.map((t) => t.lado).join()).not.toBe(b.trancos.map((t) => t.lado).join());
    expect(a.puxa).not.toEqual(b.puxa);
  });
  it('quem corre bem, se equilibra e vê o cavalo empinar para a carroça antes do menino', () => {
    for (const s of SEMENTES) {
      const j = jogar(s, atento);
      expect(j.fim, `semente ${s}`).toBe('parou');
      expect(j.carrocaY).toBeLessThan(MENINO);
      // e não é rápido demais: segurar leva um tempo
      expect(j.t - j.tSegurar).toBeGreaterThan(6);
    }
  });
  it('quem só reage ao ponteiro (sem olhar o cavalo) é arrastado até o menino', () => {
    for (const s of SEMENTES) expect(jogar(s, soReage).fim, `semente ${s}`).toBe('menino');
  });
  it('sacudir para os dois lados sem parar não aguenta os trancos', () => {
    for (const s of SEMENTES) expect(jogar(s, sacode).fim, `semente ${s}`).toBe('menino');
  });
  it('só fazendo força, sem se equilibrar, a carroça chega no menino', () => {
    for (const s of SEMENTES) expect(jogar(s, () => ({ lado: 0, trocar: 0, forca: true })).fim).toBe('menino');
  });
  it('inclinar para o lado do puxão estoura o equilíbrio (arrastado)', () => {
    let j: Jogo = {
      ...novoJogo(5),
      parte: 'segurar',
      carrocaY: 40,
      tSegurar: 0,
    };
    let arrastado = false;
    for (let k = 0; k < 30 * 6 && !arrastado; k++) {
      const p = puxao(j, j.t - j.tSegurar);
      j = passo(j, { lado: Math.sign(p), trocar: 0, forca: true }, DT);
      arrastado = j.avisos.some((a) => a.tipo === 'arrastado');
    }
    expect(arrastado).toBe(true);
  });
  it('quem não desvia (fica parado na faixa ou só segue a carroça) nunca alcança', () => {
    for (const s of SEMENTES) {
      let j = novoJogo(s);
      for (let k = 0; k < 30 * 120 && !j.fim; k++) j = passo(j, { lado: 0, trocar: 0, forca: false }, DT);
      expect(j.parte, `parado ${s}`).toBe('correr');
      let c = novoJogo(s);
      for (let k = 0; k < 30 * 120 && !c.fim; k++) c = passo(c, { lado: 0, trocar: Math.sign(faixaDaCarroca(c, c.t) - c.faixa), forca: false }, DT);
      expect(c.parte, `seguindo ${s}`).toBe('correr');
    }
  });
  it('só olhar o cavalo empinar, sem cuidar do equilíbrio, não segura', () => {
    let v = 0;
    for (const s of SEMENTES) {
      const j = jogar(s, (jj) => {
        const tr = trancoAvisando(jj);
        return { lado: tr ? -tr.lado : 0, trocar: 0, forca: true };
      });
      if (j.fim === 'parou') v++;
    }
    expect(v).toBeLessThanOrEqual(1);
  });
  it('em fases: primeiro só o puxão, depois os cavalos empinam, e no fim mais seguido', () => {
    const r = novoJogo(4).rua;
    expect(faseSegurar(1)).toBe(1);
    expect(faseSegurar(SEGURAR_FASE3 + 1)).toBe(3);
    expect(r.trancos[0]!.t).toBeGreaterThan(SEGURAR_FASE2);
    const media = (a: number, b: number) => {
      const ts = r.trancos.map((x) => x.t).filter((t) => t >= a && t < b);
      return (ts[ts.length - 1]! - ts[0]!) / (ts.length - 1);
    };
    expect(media(SEGURAR_FASE3, 80)).toBeLessThan(media(SEGURAR_FASE2, SEGURAR_FASE3));
    // e a rua enche: mais obstáculos por metro no fim
    const n = (a: number, b: number) => r.obstaculos.filter((o) => o.y >= a && o.y < b).length;
    expect(n(150, 250)).toBeGreaterThan(n(14, 114));
  });
  it('mesmo jogando bem, leva quase um minuto (correr + segurar)', () => {
    for (const s of SEMENTES) {
      const j = jogar(s, atento);
      expect(j.t, `semente ${s}`).toBeGreaterThan(35);
      expect(j.t, `semente ${s}`).toBeLessThan(90);
    }
  });
  it('quando já não dá para alcançar (nem frear a tempo), acaba logo, sem espera à toa', () => {
    let j = novoJogo(3);
    for (let k = 0; k < 30 * 60 && !j.fim; k++) j = passo(j, { lado: 0, trocar: 0, forca: false }, DT);
    expect(j.fim).toBe('menino');
    expect(j.carrocaY).toBeLessThan(MENINO - 60);
    // e quem joga bem nunca é cortado antes da hora
    for (const s of SEMENTES) {
      let a = novoJogo(s);
      let ultima = -1;
      let cortou = false;
      for (let k = 0; k < 30 * 120 && !a.fim; k++) {
        const d = a.parte === 'correr' && a.t - ultima > 0.2 ? correrBem(a) : 0;
        if (d) ultima = a.t;
        if (semChance(a)) cortou = true;
        a = passo(a, a.parte === 'correr' ? { lado: 0, trocar: d, forca: false } : atento(a, k), DT);
      }
      expect(cortou, `semente ${s}`).toBe(false);
    }
  });
  it('parado no começo, a carroça foge até o menino', () => {
    let j = novoJogo(3);
    for (let k = 0; k < 30 * 60 && !j.fim; k++) j = passo(j, { lado: 0, trocar: 0, forca: false }, DT);
    expect(j.fim).toBe('menino');
  });
});
