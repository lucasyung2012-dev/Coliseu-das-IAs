import { describe, expect, it } from 'vitest';
import {
  ALCANCE_MAX,
  ALCANCE_MIN,
  CARGA,
  LANTERNA_VOLTA,
  NUM_TELHADOS_1,
  PARTES_1,
  VENTO_FORCA,
  VENTOS_NIVEL1,
  VOO,
  acesa,
  alcance,
  forcaDa,
  gerarNivel,
  novoJogo,
  ondeCai,
  passo,
  pronto,
  telhados,
  type Jogo,
} from '@/game/historia/minigames/saltos';

const DT = 1 / 60;
const SEMENTES = [1, 2, 3, 17, 99, 512, 2024, 31337];

/** Helios atento: solta quando o pulo cai no meio do próximo telhado e a lanterna vai estar apagada. */
function helios(j: Jogo): boolean {
  if (!pronto(j)) return false;
  const prox = telhados(j)[j.telhado + 1]!;
  if (j.carga === null) {
    // espera a lanterna: só começa a carregar se ela vai estar apagada quando ele chegar
    if (prox.lanterna) {
      for (let dt = 0.2; dt < 1.6; dt += 0.05) if (acesa(prox, j.t + dt + VOO)) return false;
    }
    return true;
  }
  const cai = ondeCai(j, forcaDa(j.carga));
  return !(cai > prox.x + 0.4 && cai < prox.x + prox.w - 0.4);
}

describe('Os Saltos do Helios', () => {
  it('todo vão dá para pular (nem curto nem longo demais) e tem um vão de verdade', () => {
    for (const nivel of [1, 2, 3])
      for (const s of SEMENTES) {
        const ts = gerarNivel(nivel, s);
        for (let k = 0; k + 1 < ts.length; k++) {
          const de = ts[k]!.x + ts[k]!.w - 0.35 + (ts[k]!.vento ?? 0) * VENTO_FORCA;
          expect(ts[k + 1]!.x - de).toBeGreaterThan(ALCANCE_MIN + 0.3);
          expect(ts[k + 1]!.x + Math.min(1.2, ts[k + 1]!.w / 2) - de).toBeLessThan(ALCANCE_MAX - 0.3);
          expect(ts[k + 1]!.x - (ts[k]!.x + ts[k]!.w)).toBeGreaterThan(0.3);
        }
      }
  });

  it('os telhados mudam a cada tentativa; o nível 1 tem telhas rachadas', () => {
    expect(gerarNivel(1, 1).map((t) => t.x)).not.toEqual(gerarNivel(1, 2).map((t) => t.x));
    for (const s of SEMENTES) {
      const ts = gerarNivel(1, s);
      expect(ts.filter((t) => t.fragil).length).toBe(5);
      // nunca no começo de uma parte (é onde se volta)
      for (const p of PARTES_1) expect(ts[p]!.fragil).toBeFalsy();
    }
  });

  for (const nivel of [1, 2, 3]) {
    it(`o Helios atento atravessa o nível ${nivel} sem cair`, () => {
      for (const s of SEMENTES) {
        let j = novoJogo(nivel, s);
        for (let k = 0; k < 60 * 200 && !j.fim; k++) j = passo(j, helios(j), DT);
        expect(j.fim).toBe('ganhou');
        expect(j.vidas).toBe(3);
      }
    });
  }

  it('segurar sempre o mesmo tempo não passa: cada vão pede uma força', () => {
    for (const nivel of [1, 2, 3]) {
      for (const s of SEMENTES.slice(0, 4)) {
        for (let hold = 0.1; hold < 2.5; hold += 0.05) {
          let j = novoJogo(nivel, s);
          for (let k = 0; k < 60 * 120 && !j.fim; k++) j = passo(j, j.carga !== null ? j.carga < hold : pronto(j), DT);
          expect(j.fim).toBe('perdeu');
        }
      }
    }
  });

  it('quem fica parado na telha rachada (esperando a força dar a volta) cai', () => {
    for (const s of SEMENTES) {
      let j = novoJogo(1, s);
      let quebrou = false;
      // pula certo, mas sempre espera uma volta inteira da força antes de soltar
      for (let k = 0; k < 60 * 120 && !j.fim && !quebrou; k++) {
        let segura = false;
        if (pronto(j)) {
          const prox = telhados(j)[j.telhado + 1]!;
          if (j.carga === null) segura = true;
          else {
            const cai = ondeCai(j, forcaDa(j.carga));
            segura = j.carga < 2.5 || !(cai > prox.x + 0.4 && cai < prox.x + prox.w - 0.4);
          }
        }
        j = passo(j, segura, DT);
        quebrou = j.ultimaFalha === 'quebrou';
      }
      expect(quebrou).toBe(true);
    }
  });

  it('pulo fraco cai no vão e tira um coração', () => {
    let j = novoJogo(1, 5);
    j = passo(j, true, 0.05);
    j = passo(j, false, DT);
    for (let k = 0; k < 120; k++) j = passo(j, false, DT);
    expect(j.vidas).toBe(2);
    expect(j.telhado).toBe(0);
    expect(j.ultimaFalha).toBe('caiu');
  });

  it('o nível 1 tem 20 vãos em três partes; os ventos só na última', () => {
    expect(NUM_TELHADOS_1 - 1).toBe(20);
    for (const s of SEMENTES) {
      const ts = gerarNivel(1, s);
      expect(ts.length).toBe(NUM_TELHADOS_1);
      expect(ts.filter((t) => t.vento).map((t) => ts.indexOf(t))).toEqual(VENTOS_NIVEL1);
    }
  });

  it('as lanternas pegam quem fica parado (nível 1): ficar sem pular perde os corações', () => {
    let j = novoJogo(1, 7);
    for (let k = 0; k < 60 * 90 && !j.fim; k++) j = passo(j, false, DT);
    expect(j.fim).toBe('perdeu');
    expect(j.ultimaFalha).toBe('pego');
  });

  it('perdeu os corações: volta do começo da parte, não do início', () => {
    const j = novoJogo(1, 3, PARTES_1[2]);
    expect(j.telhado).toBe(PARTES_1[2]);
    expect(j.vidas).toBe(3);
    expect(j.lanternas).toBeLessThan(j.x - 5);
  });

  it('um jogador humano (mira a olho, erra a força em até 0,12, reage em 0,15 s) atravessa o nível 1', () => {
    let ganhou = 0;
    for (let s = 1; s <= 40; s++) {
      let a = s * 17;
      const r = () => (a = (a * 1103515245 + 12345) % 2147483648) / 2147483648;
      let j = novoJogo(1, s);
      let alvo = -1;
      let soltarEm = -1;
      for (let k = 0; k < 60 * 200 && !j.fim; k++) {
        let segura = false;
        if (pronto(j)) {
          const prox = telhados(j)[j.telhado + 1]!;
          if (j.carga === null) {
            // decide a força que quer (o meio do telhado), com um erro
            const vento = (telhados(j)[j.telhado]!.vento ?? 0) * VENTO_FORCA;
            const quer = (prox.x + prox.w / 2 - j.x - vento - ALCANCE_MIN) / (ALCANCE_MAX - ALCANCE_MIN);
            alvo = Math.max(0, Math.min(1, quer + (r() * 2 - 1) * 0.12));
            soltarEm = -1;
            segura = true;
          } else {
            // a força sobe: quando passa do alvo, solta (com 0,15 s de reação já descontados no alvo)
            if (soltarEm < 0 && forcaDa(j.carga) >= alvo - 0.15 / CARGA && j.carga < CARGA) soltarEm = j.t + 0.15;
            segura = soltarEm < 0 || j.t < soltarEm;
          }
        }
        j = passo(j, segura, DT);
      }
      if (j.fim === 'ganhou') ganhou++;
    }
    expect(ganhou).toBeGreaterThanOrEqual(30);
    expect(alcance(1)).toBe(ALCANCE_MAX);
  });

  /** Joga o nível 1 olhando a sombra de onde cai: mira o meio do telhado (com erro `mira`, desconta o vento
   * errando `errVento`), solta antecipando a sombra com erro de tempo `tempo` (s). Volta das bandeiras. */
  function comSombra(semente: number, mira: number, tempo: number, errVento: number) {
    let a = semente * 31 + 5;
    const r = () => (a = (a * 1103515245 + 12345) % 2147483648) / 2147483648;
    const g = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
    let desde = 0;
    for (let tent = 1; tent <= 10; tent++) {
      let j = novoJogo(1, semente * 1000 + tent, desde);
      let segura = false;
      let alvo: number | null = null;
      let soltaEm: number | null = null;
      let comecaEm: number | null = null;
      while (!j.fim && j.t < 400) {
        if (pronto(j) && j.carga === null && !segura) {
          comecaEm ??= j.t + 0.3 + Math.abs(g()) * 0.15;
          if (j.t >= comecaEm) {
            comecaEm = null;
            segura = true;
            const prox = telhados(j)[j.telhado + 1]!;
            const vento = (telhados(j)[j.telhado]!.vento ?? 0) * VENTO_FORCA;
            alvo = prox.x + prox.w / 2 - vento * (1 + g() * errVento) + g() * mira;
            soltaEm = null;
          }
        }
        if (segura && j.carga !== null && alvo !== null && soltaEm === null) {
          const f = forcaDa(j.carga);
          const fn = forcaDa(j.carga + DT);
          if (fn > f && j.x + alcance(fn) >= alvo) soltaEm = j.t + g() * tempo;
        }
        if (soltaEm !== null && j.t >= soltaEm) {
          segura = false;
          alvo = soltaEm = null;
        }
        if (!pronto(j) && j.carga === null) segura = false;
        j = passo(j, segura, DT);
      }
      if (j.fim === 'ganhou') return tent;
      desde = PARTES_1.filter((p) => j.telhado >= p).pop()!;
    }
    return 99;
  }

  it('olhando a sombra do pouso, um jogador comum (erra a mira, o tempo e o vento) passa com no máximo 1 volta', () => {
    let bons = 0;
    const N = 60;
    for (let s = 1; s <= N; s++) if (comSombra(s, 0.35, 0.09, 0.5) <= 2) bons++;
    expect(bons / N).toBeGreaterThanOrEqual(0.9);
  });

  it('esperar a sombra cair no telhado e só então reagir (0,5 s) não passa', () => {
    for (const s of SEMENTES) {
      let j = novoJogo(1, s);
      let viu: number | null = null;
      let segura = false;
      while (!j.fim && j.t < 400) {
        if (pronto(j) && j.carga === null && !segura) {
          segura = true;
          viu = null;
        }
        if (segura && j.carga !== null) {
          const prox = telhados(j)[j.telhado + 1]!;
          const c = j.x + alcance(forcaDa(j.carga));
          if (viu === null && c >= prox.x && c <= prox.x + prox.w) viu = j.t;
          if (viu !== null && j.t >= viu + 0.5) segura = false;
        }
        if (!pronto(j) && j.carga === null) segura = false;
        j = passo(j, segura, DT);
      }
      expect(j.fim).toBe('perdeu');
    }
  });

  it('depois de uma queda, as lanternas ficam bem atrás (a queda não vira também um "pego")', () => {
    let j = novoJogo(1, 5);
    j = { ...j, lanternas: j.x - 1 };
    j = passo(j, true, 0.05);
    j = passo(j, false, DT);
    while (!j.caindo) j = passo(j, false, DT);
    while (j.caindo) j = passo(j, false, DT);
    expect(j.ultimaFalha).toBe('caiu');
    expect(j.lanternas!).toBeLessThanOrEqual(j.x - LANTERNA_VOLTA + 0.1);
  });
});
