import { describe, expect, it } from 'vitest';
import { COM_NOME, ENIGMAS, ERRO, FORMA, ICONES_PROPRIOS, NUM_PORTAS, VELA, cadeados, nivelDa, novoJogo, passo, portaDe, queimaDa, tentarDeNovo, tocarCarta, type Jogo } from '@/game/historia/minigames/enigmas';
import { ICONES } from '@/ui/pixel/Icones';

const SEMENTES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/** Quem sabe as respostas: toca as certas, com um tempo de leitura. */
function sabido(j0: Jogo, leitura = 2.5): Jogo {
  let j = j0;
  let espera = leitura;
  for (let guarda = 0; guarda < 20000 && !j.fim; guarda++) {
    if (!j.abrindo) {
      espera -= 0.05;
      if (espera <= 0) {
        const k = portaDe(j).cartas.findIndex((c, i) => c.certa && !j.viradas.includes(i));
        if (k >= 0) j = tocarCarta(j, k);
        espera = 0.8;
      }
    } else espera = leitura;
    j = passo(j, 0.05);
  }
  return j;
}

describe('Portas da Sibila', () => {
  it('cada enigma tem certas e erradas que não se misturam, com ícones que existem', () => {
    expect(ENIGMAS.length).toBeGreaterThan(NUM_PORTAS + 2);
    for (const e of ENIGMAS) {
      const f = FORMA[e.nivel];
      expect(e.certas.length).toBeGreaterThanOrEqual(Math.min(3, f.cadeados));
      expect(e.erradas.length + (e.quase?.length ?? 0)).toBeGreaterThanOrEqual(f.cartas - Math.min(f.cadeados, e.certas.length));
      if (e.nivel > 0) expect(e.quase?.length).toBeGreaterThan(0);
      const certas = new Set(e.certas.map(([i]) => i));
      for (const [i] of [...e.erradas, ...(e.quase ?? [])]) expect(certas.has(i)).toBe(false);
      for (const [i] of [...e.certas, ...e.erradas, ...(e.quase ?? [])]) {
        expect([...ICONES, ...ICONES_PROPRIOS]).toContain(i);
        // desenhos que confundem ficam de fora
        expect(['teia', 'muralha', 'espeto', 'cadeado', 'mao', 'balao']).not.toContain(i);
      }
    }
  });

  it('cada par de portas é mais difícil: mais cadeados e mais cartas', () => {
    for (const s of SEMENTES) {
      const j = novoJogo(s);
      j.portas.forEach((p, k) => {
        expect(ENIGMAS[j.enigmas[k]!]!.nivel).toBe(nivelDa(k));
        expect(p.cartas).toHaveLength(FORMA[nivelDa(k)].cartas);
      });
      expect(cadeados(j.portas[5]!)).toBeGreaterThan(cadeados(j.portas[0]!));
    }
  });

  it('toda porta tem mais de uma certa e erradas que bastam para apagar a vela', () => {
    for (const s of SEMENTES) {
      const j = novoJogo(s);
      expect(j.portas).toHaveLength(NUM_PORTAS);
      expect(new Set(j.enigmas).size).toBe(NUM_PORTAS);
      for (const p of j.portas) {
        expect(cadeados(p)).toBeGreaterThan(1);
        // erradas que bastam para apagar (a segunda errada apaga)
        expect(p.cartas.filter((c) => !c.certa).length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('as portas e a posição das cartas mudam a cada tentativa', () => {
    const a = novoJogo(1);
    const b = novoJogo(2);
    expect(a.enigmas).not.toEqual(b.enigmas);
    // a mesma porta, embaralhada de novo depois de perder, não fica com as certas nos mesmos lugares sempre
    const lugares = new Set(
      SEMENTES.map((s) =>
        tentarDeNovo(a, s)
          .portas[0]!.cartas.map((c) => (c.certa ? 1 : 0))
          .join(''),
      ),
    );
    expect(lugares.size).toBeGreaterThan(3);
  });

  it('tocar a esmo (ou sempre a primeira carta) não passa', () => {
    let seed = 7;
    const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    let ganhou = 0;
    for (let tentativa = 0; tentativa < 200; tentativa++) {
      let j = novoJogo(tentativa + 1);
      for (let guarda = 0; guarda < 400 && !j.fim; guarda++) {
        if (!j.abrindo) j = tocarCarta(j, Math.floor(rnd() * portaDe(j).cartas.length));
        j = passo(j, 0.3);
      }
      if (j.fim === 'ganhou') ganhou++;
    }
    expect(ganhou).toBeLessThan(3);
    for (const s of SEMENTES) {
      let j = novoJogo(s);
      for (let guarda = 0; guarda < 400 && !j.fim; guarda++) {
        if (!j.abrindo) j = tocarCarta(j, [0, 1, 2, 3, 4, 5].find((k) => !j.viradas.includes(k))!);
        j = passo(j, 0.3);
      }
      expect(j.fim).toBe('perdeu');
    }
  });

  it('quem sabe as respostas abre as 6 portas; quem demora demais para ler perde', () => {
    for (const s of SEMENTES) expect(sabido(novoJogo(s)).fim).toBe('ganhou');
    expect(sabido(novoJogo(3), 20).fim).toBe('perdeu');
  });

  it('a vela queima mais depressa a cada porta', () => {
    expect(queimaDa(5)).toBeGreaterThan(queimaDa(0));
    expect(VELA / queimaDa(0)).toBeLessThan(30);
  });

  it('uma certa só não abre a porta', () => {
    let j = novoJogo(4);
    j = tocarCarta(
      j,
      portaDe(j).cartas.findIndex((c) => c.certa),
    );
    expect(j.abrindo).toBe(0);
    for (let k = 0; k < 10; k++) j = passo(j, 0.1);
    expect(j.porta).toBe(0);
  });

  it('carta errada derrete a vela; tocar de novo não conta', () => {
    let j = novoJogo(4);
    const k = portaDe(j).cartas.findIndex((c) => !c.certa);
    j = tocarCarta(j, k);
    expect(j.vela).toBe(VELA - ERRO);
    j = tocarCarta(j, k);
    expect(j.vela).toBe(VELA - ERRO);
  });

  it('se a vela apagar, perdeu; tentar de novo volta para a mesma porta trancada', () => {
    let j = novoJogo(4);
    j = tocarCarta(
      j,
      portaDe(j).cartas.findIndex((c) => c.certa),
    );
    let apagou = false;
    for (let k = 0; k < 100 && !apagou; k++) {
      j = passo(j, 0.5);
      apagou = j.avisos.some((a) => a.tipo === 'apagou');
    }
    expect(apagou).toBe(true);
    expect(j.fim).toBe('perdeu');
    j = tentarDeNovo({ ...j, porta: 2 }, 9);
    expect(j.porta).toBe(2);
    expect(j.viradas).toEqual([]);
    expect(j.vela).toBe(VELA);
    expect(j.fim).toBe(null);
  });

  it('um jogador humano (lê devagar, às vezes cai numa que quase serve) abre tudo em até 3 tentativas', () => {
    let ganhou = 0;
    for (let s = 1; s <= 40; s++) {
      let a = s * 31;
      const r = () => (a = (a * 1103515245 + 12345) % 2147483648) / 2147483648;
      let j = novoJogo(s);
      let tentativas = 1;
      let espera = 0;
      let enganou = false;
      let porta = -1;
      for (let guarda = 0; guarda < 40000; guarda++) {
        if (j.fim === 'perdeu') {
          if (tentativas >= 3) break;
          tentativas++;
          j = tentarDeNovo(j, s * 100 + tentativas);
          porta = -1;
        }
        if (j.fim) break;
        if (!j.abrindo) {
          if (porta !== j.porta) {
            porta = j.porta;
            // ler: 3 s nas diretas, 5 s nas do meio, 7 s nas de lado; 30% de chance de cair numa quase
            espera = [3, 5, 7][nivelDa(j.porta)]! + r();
            enganou = nivelDa(j.porta) > 0 && r() < 0.3;
          }
          espera -= 0.05;
          if (espera <= 0) {
            const cartas = portaDe(j).cartas;
            const e = ENIGMAS[j.enigmas[j.porta]!]!;
            const quase = enganou ? cartas.findIndex((c, i) => !j.viradas.includes(i) && (e.quase ?? []).some(([ic]) => ic === c.icone)) : -1;
            const k = quase >= 0 ? quase : cartas.findIndex((c, i) => c.certa && !j.viradas.includes(i));
            if (quase >= 0) enganou = false;
            if (k >= 0) j = tocarCarta(j, k);
            espera = 0.9;
          }
        }
        j = passo(j, 0.05);
      }
      if (j.fim === 'ganhou') ganhou++;
    }
    expect(ganhou).toBeGreaterThanOrEqual(34);
  });

  it('a causa da derrota é a de verdade: duas erradas, uma errada numa vela já gasta, ou o tempo', () => {
    const errada = (j: Jogo) => portaDe(j).cartas.findIndex((c, i) => !c.certa && !j.viradas.includes(i));
    // duas erradas
    let j = novoJogo(4);
    j = tocarCarta(j, errada(j));
    j = tocarCarta(j, errada(j));
    expect(j.fim).toBe('perdeu');
    expect(j.causa).toBe('duas');
    // uma errada com a vela já abaixo da metade
    j = novoJogo(4);
    for (let k = 0; k < 60 * 20; k++) j = passo(j, 1 / 60);
    expect(j.vela).toBeLessThan(50);
    j = tocarCarta(j, errada(j));
    expect(j.fim).toBe('perdeu');
    expect(j.causa).toBe('misto');
    // sem tocar em nada
    j = novoJogo(4);
    for (let k = 0; k < 60 * 60 && !j.fim; k++) j = passo(j, 1 / 60);
    expect(j.causa).toBe('vela');
  });

  it('duas erradas apagam em qualquer porta; uma errada só, nas portas 5-6, ainda deixa vela para terminar', () => {
    for (const porta of [0, 3, 5]) {
      let j: Jogo = { ...novoJogo(6), porta };
      const errada = () => portaDe(j).cartas.findIndex((c, i) => !c.certa && !j.viradas.includes(i));
      j = tocarCarta(j, errada());
      expect(j.fim).toBe(null);
      expect(j.vela).toBe(VELA - ERRO);
      j = tocarCarta(j, errada());
      expect(j.fim).toBe('perdeu');
      expect(j.causa).toBe('duas');
    }
    // na porta 6, quem lê em 4 s e toca uma carta a cada 2 s aguenta uma errada
    for (const s of SEMENTES) {
      let j: Jogo = { ...novoJogo(s), porta: 5 };
      let t = 0;
      let proximo = 4;
      let errou = false;
      while (!j.fim && !j.abrindo) {
        j = passo(j, 0.05);
        t += 0.05;
        if (t >= proximo) {
          const c = portaDe(j).cartas;
          const k = errou ? c.findIndex((x, i) => x.certa && !j.viradas.includes(i)) : c.findIndex((x) => !x.certa);
          errou = true;
          j = tocarCarta(j, k);
          proximo = t + 2;
        }
      }
      expect(j.abrindo).toBeGreaterThan(0);
    }
  });

  it('os desenhos que confundem (FLECHA, AVE...) levam o nome na carta', () => {
    for (const i of ['flecha', 'ave', 'lanca', 'mapa', 'caixote', 'elefante']) expect(COM_NOME.has(i)).toBe(true);
    expect(ICONES_PROPRIOS).toContain('flecha');
    expect(ICONES_PROPRIOS).toContain('ave');
  });
});
