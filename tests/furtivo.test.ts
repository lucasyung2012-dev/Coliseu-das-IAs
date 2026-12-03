import { describe, expect, test } from 'vitest';
import { esconderijoAqui, FASES, GAIVOTA_VOO, montarFase, novoJogo, passo, posicaoDaPatrulha, sentinelaDaGaivota, type Entrada, type Jogo, type Variante } from '@/game/historia/minigames/furtivo';

const DT = 1 / 30;
const nada: Entrada = { andar: 0, esconder: false, pular: false, gaivota: false };

/** Seguro fazer isso pelos próximos s segundos? (simula sem mexer no jogo de verdade) */
function seguro(j: Jogo, ent: Entrada, s: number) {
  let k = j;
  for (let t = 0; t < s; t += DT) {
    const v = k.vidas;
    k = passo(k, ent, DT);
    if (k.vidas < v) return false;
    if (k.fim) return true;
  }
  return true;
}

/** Dá para andar até o próximo esconderijo (ou até o fim) sem ser visto? */
/** Solta a gaivota escondido e espera ela chegar na sentinela. */
function soltarGaivota(j: Jogo) {
  let k = passo(j, { ...nada, esconder: true, gaivota: true }, DT);
  for (let t = DT; t < GAIVOTA_VOO + 0.05; t += DT) k = passo(k, { ...nada, esconder: true }, DT);
  return k;
}

function ateOProximo(j: Jogo, gaivota = false) {
  const alvo = j.fase.esconderijos.find((e) => e.x > j.x + 0.5)?.x ?? j.fase.comprimento;
  let k = j;
  for (let t = 0; t < 6; t += DT) {
    const v = k.vidas;
    const vao = k.fase.vaos.find((x) => k.x < x.x && x.x - k.x < 0.25);
    k = passo(k, { ...nada, andar: 1, pular: !!vao, gaivota: gaivota && t === 0 }, DT);
    if (k.vidas < v) return false;
    if (k.fim || k.x >= alvo) return true;
  }
  return true;
}

/** Um jogador cuidadoso: anda se for seguro; se não, esconde (ou volta para o esconderijo de trás). */
function jogar(v: Variante, semente = 1) {
  let j = novoJogo(montarFase(v, semente));
  for (let n = 0; n < 30 * 240 && !j.fim; n++) {
    const f = j.fase;
    const vao = f.vaos.find((x) => j.x < x.x && x.x - j.x < 0.25);
    let ent: Entrada = nada;
    const aqui = esconderijoAqui(f, j.x);
    const emMovimento = !aqui;
    const gaivotaPronta = f.gaivota && !j.gaivotaUsada && !!aqui && sentinelaDaGaivota(f, j.x) >= 0;
    if (vao && seguro(j, { ...nada, pular: true }, 0.9)) ent = { ...nada, pular: true };
    else if (gaivotaPronta && !ateOProximo(j) && ateOProximo(soltarGaivota(j))) ent = { ...nada, esconder: true, gaivota: true };
    else if (!vao && (emMovimento ? seguro(j, { ...nada, andar: 1 }, 0.3) : ateOProximo(j))) ent = { ...nada, andar: 1 };
    else if (esconderijoAqui(f, j.x)) ent = { ...nada, esconder: true };
    else if (seguro(j, nada, 0.55)) ent = nada;
    else ent = { ...nada, andar: -1 };
    j = passo(j, ent, DT);
  }
  return j;
}

describe('sombras (o furtivo)', () => {
  for (const v of ['porto', 'telhados', 'catacumbas'] as const)
    test(`${v}: quem espera e se esconde chega do outro lado`, () => {
      let chegou = 0;
      for (let k = 1; k <= 6; k++) if (jogar(v, k).fim === 'chegou') chegou++;
      expect(chegou).toBeGreaterThanOrEqual(5);
    });

  for (const v of ['porto', 'telhados', 'catacumbas'] as const)
    test(`${v}: quem só corre para a direita é visto`, () => {
      let j = novoJogo(FASES[v]);
      let vistos = 0;
      for (let n = 0; n < 30 * 60 && !j.fim; n++) {
        const vao = j.fase.vaos.find((x) => j.x < x.x && x.x - j.x < 0.25);
        const antes = j.vidas;
        j = passo(j, { ...nada, andar: 1, pular: !!vao }, DT);
        if (j.vidas < antes) vistos++;
      }
      expect(vistos).toBeGreaterThan(0);
    });

  test('parado no aberto não salva: a patrulha vê', () => {
    let j = novoJogo(FASES.catacumbas);
    j = { ...j, x: 12, seguro: false };
    let visto = false;
    for (let n = 0; n < 30 * 30; n++) {
      const v = j.vidas;
      j = passo(j, nada, DT);
      if (j.vidas < v) {
        visto = true;
        break;
      }
    }
    expect(visto).toBe(true);
  });

  test('porto: a sentinela não deixa passar sem a gaivota (só esperar não adianta)', () => {
    const f = FASES.porto;
    const k = f.patrulhas.findIndex((p) => p.a === p.b);
    const s = f.patrulhas[k]!;
    // do esconderijo antes dela, andando, sem gaivota: visto
    let j = { ...novoJogo({ ...f, fachos: [] }, 1), x: s.a - 4.5, volta: s.a - 4.5, seguro: false, gaivotaUsada: true };
    for (let n = 0; n < 30 * 4 && j.vidas === 3; n++) j = passo(j, { ...nada, andar: 1 }, DT);
    expect(j.vidas).toBe(2);
    expect(j.pegoPor).toBe('sentinela');
    // com a gaivota: ela olha a gaivota e dá para passar por trás
    j = { ...novoJogo({ ...f, fachos: [] }, 1), x: s.a - 4.5, volta: s.a - 4.5, seguro: false };
    expect(sentinelaDaGaivota(f, j.x)).toBe(k);
    j = passo(j, { ...nada, gaivota: true }, DT);
    for (let n = 0; n < 30 * 0.6; n++) j = passo(j, nada, DT);
    for (let n = 0; n < 30 * 3; n++) j = passo(j, { ...nada, andar: 1 }, DT);
    expect(j.vidas).toBe(3);
    expect(j.x).toBeGreaterThan(s.a + 1);
  });

  test('catacumbas: o vigia vira para o túnel do lado de tempos em tempos', () => {
    const p = FASES.catacumbas.patrulhas.find((x) => x.vira)!;
    const cegos = Array.from({ length: 40 }, (_, k) => !!posicaoDaPatrulha(p, k * 0.5).cego);
    expect(cegos.some(Boolean)).toBe(true);
    expect(cegos.some((c) => !c)).toBe(true);
  });

  test('cada tentativa muda o ritmo das patrulhas', () => {
    expect(montarFase('catacumbas', 1).patrulhas[0]).not.toEqual(montarFase('catacumbas', 2).patrulhas[0]);
    expect(montarFase('porto', 3)).toEqual(montarFase('porto', 3));
  });

  test('catacumbas: cada tentativa muda o túnel (nichos, trechos das patrulhas, lugar do vigia)', () => {
    const nichos = new Set(Array.from({ length: 8 }, (_, s) => montarFase('catacumbas', s + 1).esconderijos.map((e) => e.x.toFixed(1)).join()));
    const vigias = new Set(Array.from({ length: 8 }, (_, s) => montarFase('catacumbas', s + 1).patrulhas.find((p) => p.vira)!.a.toFixed(1)));
    expect(nichos.size).toBe(8);
    expect(vigias.size).toBeGreaterThan(4);
    for (let s = 1; s <= 30; s++) {
      const f = montarFase('catacumbas', s);
      const xs = f.esconderijos.map((e) => e.x);
      for (let k = 1; k < xs.length; k++) expect(xs[k]! - xs[k - 1]!).toBeGreaterThanOrEqual(2.5);
      const v = f.patrulhas.find((p) => p.vira)!;
      for (const x of xs) expect(Math.abs(x - v.a)).toBeGreaterThanOrEqual(1.35);
    }
  });

  test('catacumbas: a ronda de trás não deixa esperar para sempre (nem parado, nem no nicho)', () => {
    // parado no começo: a ronda chega e olha
    let j = novoJogo(montarFase('catacumbas', 3));
    for (let n = 0; n < 30 * 90 && !j.fim; n++) j = passo(j, nada, DT);
    expect(j.fim).toBe('perdeu');
    expect(j.pegoPor).toBe('ronda');
    // escondido no primeiro nicho: ela olha dentro do nicho
    const f = montarFase('catacumbas', 4);
    j = { ...novoJogo(f), x: f.esconderijos[0]!.x, seguro: false };
    let pego = false;
    for (let n = 0; n < 30 * 60 && !pego; n++) {
      const v = j.vidas;
      j = passo(j, { ...nada, esconder: true }, DT);
      if (j.vidas < v) pego = j.pegoPor === 'ronda';
    }
    expect(pego).toBe(true);
  });

  test('escondido no nicho, a patrulha passa reto', () => {
    let j = novoJogo({ ...FASES.catacumbas, ronda: undefined });
    j = { ...j, x: 10.5 };
    for (let n = 0; n < 30 * 30; n++) j = passo(j, { ...nada, esconder: true }, DT);
    expect(j.vidas).toBe(3);
  });
});

describe('o começo do trecho é seguro (03/12/2026)', () => {
  test('em todo começo de trecho, parado, ninguém vê; depois de mexer, valem as regras', () => {
    for (const f of Object.values(FASES)) {
      f.trechos.forEach((_, k) => {
        let j = novoJogo(f, k);
        for (let n = 0; n < 30 * 8; n++) j = passo(j, { andar: 0, esconder: false, pular: false, gaivota: false }, 1 / 30);
        expect(j.vidas).toBe(3);
        j = passo(j, { andar: 1, esconder: false, pular: false, gaivota: false }, 1 / 30);
        expect(!j.seguro || j.vidas < 3).toBe(true);
      });
    }
  });
});

describe('catacumbas (rodada 4): justa para gente, sem atalho', () => {
  const sorteio = (s: number) => {
    let a = s >>> 0 || 1;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  /** O jogador humano: olha ~1 s à frente (as lanternas), mas age com 0,5 s de atraso; no nicho,
   *  fica escondido até ver o caminho limpo por mais tempo. */
  const humano = (r: () => number) => {
    const fila: Entrada[] = [];
    return (j: Jogo): Entrada => {
      const L = 1.0 + r() * 0.2;
      const aqui = esconderijoAqui(j.fase, j.x);
      let d: Entrada;
      // a luz da ronda de trás chegando: arrisca uma janela mais curta
      const folga = j.x - j.ronda < 3.5 ? 0 : 0.5;
      if (aqui && !seguro(j, { ...nada, andar: 1 }, L + folga)) d = { ...nada, esconder: true };
      else if (seguro(j, { ...nada, andar: 1 }, L)) d = { ...nada, andar: 1 };
      else if (aqui) d = { ...nada, esconder: true };
      else d = { ...nada, andar: -1 };
      fila.push(d);
      return fila.length > 15 ? fila.shift()! : { ...nada, esconder: true };
    };
  };
  const trecho = (semente: number, tr: number, bot: (j: Jogo) => Entrada) => {
    let j = novoJogo(montarFase('catacumbas', semente), tr);
    for (let n = 0; n < 30 * 120 && !j.fim && j.trecho === tr; n++) j = passo(j, bot(j), DT);
    return j.trecho > tr || j.fim === 'chegou';
  };

  test('o jogador humano (0,5 s de reação) passa cada trecho na maioria das tentativas', () => {
    for (const tr of [0, 1, 2]) {
      let ok = 0;
      for (let s = 1; s <= 40; s++) if (trecho(s, tr, humano(sorteio(s)))) ok++;
      if (process.env.DBG) console.log('TRECHO', tr + 1, ok);
      expect(ok, `trecho ${tr + 1}`).toBeGreaterThanOrEqual(30);
    }
  });

  test('segurar a seta para a direita (sem se esconder) não passa nenhum trecho', () => {
    for (const tr of [0, 1, 2]) {
      let ok = 0;
      for (let s = 1; s <= 40; s++) if (trecho(s, tr, () => ({ ...nada, andar: 1 }))) ok++;
      expect(ok, `trecho ${tr + 1}`).toBeLessThanOrEqual(1);
    }
  });

  test('depois de ser pego, volta ao nicho e só fica seguro até se mexer', () => {
    let j = { ...novoJogo(FASES.catacumbas), x: 12, volta: 10.5, seguro: false };
    while (j.vidas === 3) j = passo(j, nada, DT);
    expect(j.x).toBe(10.5);
    expect(j.seguro).toBe(true);
    expect(j.imuneAte).toBeLessThanOrEqual(j.paradoAte);
    // (sem guardas por perto) andou: acabou a proteção na hora
    j = { ...j, fase: { ...j.fase, patrulhas: [] } };
    for (let n = 0; n < 30; n++) j = passo(j, { ...nada, andar: 1 }, DT);
    expect(j.seguro).toBe(false);
  });

  test('o vigia avisa (a lanterna treme) antes de voltar a olhar o corredor', () => {
    const p = FASES.catacumbas.patrulhas.find((x) => x.vira)!;
    let viuAviso = false;
    for (let t = 0; t < 20; t += 0.05) {
      const g = posicaoDaPatrulha(p, t);
      const depois = posicaoDaPatrulha(p, t + 0.06);
      if (g.volta) viuAviso = true;
      if (g.cego && !depois.cego) expect(g.volta).toBe(true);
    }
    expect(viuAviso).toBe(true);
  });
});
