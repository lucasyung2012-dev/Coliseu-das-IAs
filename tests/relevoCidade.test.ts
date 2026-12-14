import { describe, expect, it } from 'vitest';
import { romaNova } from '@/game/roma/criarRoma';
import { ALTURA, LARGURA, PEDACO, RUA, baseDe } from '@/game/roma/romaNova';
import { RELEVO_DOS_BAIRROS } from '@/game/roma/patamares';
import {
  DEGRAU_DO_PATAMAR, SUBIDA_MAXIMA, alturaDaCidade, alturaDoChao, alturaLisa, conflitosDoRelevo, nivelDoPatamar, patamarDe, patamarDoPredio,
} from '@/features/roma/relevo';
import { eLadeira } from '@/features/roma/ladeira3d';
import { geometriaDoChao } from '@/features/roma/chao3d';
import { alturaComMorros } from '@/features/roma/arredores3d';

/**
 * O RELEVO NA CIDADE TODA (14/12/2026): cada bairro na sua altura e com os seus patamares (patamares.ts), cada
 * prédio num patamar plano, as subidas nas ruas (rampa ou degraus), a pedra do pódio na beira dos patamares.
 */
const ro = romaNova();
const W = LARGURA;
const rua = ro.grades.rua;
const andavel = (t: number) => t !== RUA.FORA && t !== RUA.MURO && t !== RUA.RIO;
const predio = (id: string) => ro.predios.find((p) => p.id === id)!;
const nivel = (id: string) => patamarDoPredio(id)!;

describe('o relevo na cidade toda', () => {
  it('cabe: nenhum lugar fixo ficou perto demais de outro (nada passa da subida máxima)', () => {
    expect(conflitosDoRelevo()).toEqual([]);
  });

  it('cada prédio fica num chão plano: a planta inteira, a calçada da frente e a porta na mesma altura', () => {
    for (const p of ro.predios) {
      const h = nivelDoPatamar(p.x, p.y);
      expect(Number.isNaN(h), `${p.id} sem patamar`).toBe(false);
      for (let y = p.y; y < baseDe(p); y++) for (let x = p.x; x < p.x + p.w; x++) if (x >= 0 && y >= 0 && x < W && y < ALTURA) expect(nivelDoPatamar(x, y), `${p.id} em ${x},${y}`).toBe(h);
      // os cantos do prédio (onde o 3D põe as paredes) e a porta
      for (const [x, y] of [[p.x, p.y], [p.x + p.w - 0.01, p.y], [p.x, baseDe(p) - 0.01], [p.x + p.w - 0.01, baseDe(p) - 0.01]] as const)
        expect(alturaDaCidade(x, y), `${p.id}: canto ${x},${y}`).toBeCloseTo(h, 6);
      const porta = (p.porta ?? p.x + Math.floor(p.w / 2)) + 0.5;
      const frente = rua[baseDe(p) * W + Math.floor(porta)];
      if (frente !== undefined && frente !== RUA.RIO && frente !== RUA.FORA && !eLadeira(ro, porta, baseDe(p) + 0.5) && patamarDe(Math.floor(porta), baseDe(p)) >= 0)
        expect(alturaDaCidade(porta, baseDe(p) + 0.5), `${p.id}: a porta`).toBeCloseTo(h, 6);
    }
  });

  it('degrau só na rua: nenhum degrau em cima de um patamar nem embaixo de um prédio', () => {
    let degraus = 0;
    for (let y = 0; y < ALTURA; y++)
      for (let x = 0; x < W; x++) {
        if (!eLadeira(ro, x + 0.5, y + 0.5)) continue;
        degraus++;
        expect(patamarDe(x, y), `degrau num patamar em ${x},${y}`).toBe(-1);
        expect(rua[y * W + x], `degrau embaixo de prédio em ${x},${y}`).not.toBe(RUA.PAREDE);
      }
    // e tem degrau de verdade pela cidade (não é tudo rampa lisa)
    expect(degraus).toBeGreaterThan(400);
  });

  it('a subida máxima é respeitada: de um quadradinho de andar para o do lado, e da beira do patamar para a rua', () => {
    let pior = 0;
    let piorBeira = 0;
    for (let y = 0; y < ALTURA - 1; y++)
      for (let x = 0; x < W - 1; x++) {
        const k = y * W + x;
        const a = alturaDaCidade(x + 0.5, y + 0.5);
        for (const [nx, ny] of [[x + 1, y], [x, y + 1]] as const) {
          const j = ny * W + nx;
          if (!andavel(rua[k]!) && !andavel(rua[j]!)) continue;
          const d = Math.abs(alturaDaCidade(nx + 0.5, ny + 0.5) - a);
          pior = Math.max(pior, d);
          const pa = patamarDe(x, y);
          const pb = patamarDe(nx, ny);
          if ((pa >= 0) !== (pb >= 0) && andavel(rua[pa >= 0 ? j : k]!)) piorBeira = Math.max(piorBeira, d);
        }
      }
    expect(pior).toBeLessThanOrEqual(SUBIDA_MAXIMA + 1e-4);
    expect(piorBeira).toBeLessThanOrEqual(DEGRAU_DO_PATAMAR + 1e-4);
  });

  it('a água parada fica plana (fontes, piscinas, lagos)', () => {
    for (let k = 0; k < W * ALTURA; k++) {
      const t = rua[k]!;
      if (t === RUA.FONTE || t === RUA.PISCINA || t === RUA.LAGO) expect(patamarDe(k % W, (k / W) | 0), `água em ${k % W},${(k / W) | 0}`).toBeGreaterThanOrEqual(0);
    }
  });

  it('cada bairro pensado com mais de um nível tem mais de um nível', () => {
    for (const b of RELEVO_DOS_BAIRROS) {
      if (!b.variosNiveis) continue;
      const [x0, y0, x1, y1] = b.ret;
      const niveis = new Set<number>();
      for (const p of ro.predios) {
        const cx = p.x + p.w / 2;
        const cy = p.y + p.h / 2;
        if (cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1) niveis.add(nivel(p.id));
      }
      let mn = Infinity;
      let mx = -Infinity;
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const t = rua[y * W + x];
          if (t === undefined || !andavel(t)) continue;
          const h = alturaDaCidade(x + 0.5, y + 0.5);
          mn = Math.min(mn, h);
          mx = Math.max(mx, h);
        }
      expect(niveis.size >= 2 || mx - mn >= 0.6, `${b.nome}: um nível só`).toBe(true);
      expect(mx - mn, `${b.nome}: quase plano`).toBeGreaterThanOrEqual(0.5);
    }
  });

  it('é a Roma de verdade: os morros em cima, o vale embaixo, a planície plana, a beira do rio na água', () => {
    const forum = nivel('senado');
    // o Palatino lá em cima, em dois patamares (a fileira de baixo do mapa é a mais alta)
    expect(nivel('templo-apolo')).toBeGreaterThan(forum + 2);
    expect(nivel('afrescos')).toBeGreaterThan(nivel('templo-apolo'));
    // o Célio acima do Coliseu, e o Coliseu no vale
    expect(alturaDaCidade(244.5, 184.5)).toBeGreaterThan(nivel('coliseu') + 2);
    expect(nivel('coliseu')).toBeLessThan(2.2);
    // a Baixada desce do Aqueduto para o Fórum, fileira por fileira
    expect(nivel('castelo-agua')).toBeGreaterThan(nivel('taverna'));
    expect(nivel('taverna')).toBeGreaterThan(nivel('banhos'));
    expect(nivel('banhos')).toBeGreaterThan(nivel('escola'));
    expect(nivel('escola')).toBeGreaterThan(forum);
    // o Observatório é o mais alto de todos (com o morro)
    const obs = predio('observatorio');
    expect(alturaDoChao(obs.x + 1, obs.y + 1)).toBeGreaterThan(Math.max(...ro.predios.filter((p) => p.id !== 'observatorio' && p.y > 50).map((p) => alturaDoChao(p.x + 0.5, p.y + 0.5))));
    // o Campo de Marte e o Campo Norte são a planície: todos os prédios na mesma altura
    expect(new Set(['biblioteca', 'copistas', 'arqueiro', 'tinteiro', 'panteao', 'norte-oferendas'].map(nivel)).size).toBe(1);
    // a beira do rio, a Ilha, Óstia e o Pesqueiro embaixo; o lado do Janículo (o Tabulário) acima da Margem Velha
    for (const id of ['casa-pescador', 'templo-esculapio', 'horreo', 'pesq-lino', 'farol']) expect(nivel(id), id).toBeLessThan(0.5);
    expect(nivel('tabulario')).toBeGreaterThan(nivel('casa-pescador') + 1.5);
    expect(nivel('templo-jano')).toBeGreaterThan(nivel('casa-pescador'));
  });

  it('a pedra do pódio aparece onde a beira do patamar não bate com a rua (e só ali)', () => {
    for (let py = 0; py < Math.ceil(ALTURA / PEDACO); py++)
      for (let px = 0; px < Math.ceil(W / PEDACO); px++) {
        // as beiras de patamar com degrau neste pedaço
        let beiras = 0;
        for (let j = 0; j < PEDACO; j++)
          for (let i = 0; i < PEDACO; i++) {
            const x = px * PEDACO + i;
            const y = py * PEDACO + j;
            const d = patamarDe(x, y);
            if (d < 0 || x >= W || y >= ALTURA) continue;
            for (const [nx, ny, cx, cy] of [[x + 1, y, x + 1, y + 0.5], [x - 1, y, x, y + 0.5], [x, y + 1, x + 0.5, y + 1], [x, y - 1, x + 0.5, y]] as const) {
              if (patamarDe(nx, ny) === d) continue;
              if (Math.abs(alturaComMorros(ro, cx, cy, [x, y]) - alturaComMorros(ro, cx, cy, [nx, ny])) > 0.1) beiras++;
            }
          }
        if (!beiras) continue;
        const pos = geometriaDoChao(ro, px, py).getAttribute('position');
        // as paredes: triângulos em pé (dois cantos no mesmo lugar do chão, um em cima do outro)
        let emPe = 0;
        for (let t = 0; t < pos.count; t += 3) {
          const a = [pos.getX(t), pos.getZ(t)];
          const b = [pos.getX(t + 1), pos.getZ(t + 1)];
          const c = [pos.getX(t + 2), pos.getZ(t + 2)];
          const area = Math.abs((b[0]! - a[0]!) * (c[1]! - a[1]!) - (c[0]! - a[0]!) * (b[1]! - a[1]!));
          if (area < 1e-6) emPe++;
        }
        expect(emPe, `pedaço ${px},${py}: ${beiras} beiras sem pedra`).toBeGreaterThanOrEqual(beiras);
      }
  });

  it('fora do patamar o chão é liso: a rua não quebra no meio', () => {
    for (let y = 2; y < ALTURA - 2; y += 3)
      for (let x = 2; x < W - 2; x += 3) {
        if (patamarDe(x, y) >= 0 || patamarDe(x + 1, y) >= 0) continue;
        // na divisa de dois quadradinhos de rua, os dois lados dão a mesma altura
        expect(Math.abs(alturaDaCidade(x + 0.999, y + 0.5) - alturaDaCidade(x + 1.001, y + 0.5))).toBeLessThan(0.02);
        expect(alturaDaCidade(x + 0.5, y + 0.5)).toBeCloseTo(alturaLisa(x + 0.5, y + 0.5), 6);
      }
  });
});
