import { beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { romaNova } from '@/game/roma/criarRoma';
import { livreRoma, naSaida, novaRoma, passoRoma, portasNaParede, sairDaSala, SALA, type EstadoRoma } from '@/game/roma/romaNova';
import { montarSala } from '@/features/roma/interiores3d';
import { portasDoAndar } from '@/game/roma/plantas';
import { PLANTAS } from '@/game/roma/plantasDaCidade';

/**
 * AS PORTAS DE DENTRO (11/12/2026, o Lucas, na galeria do Coliseu: "não tem porta"). Cada porta de uma sala
 * (a que leva para a ala: a arena, o plenário, o cofre, as celas, a forja; e a da ala de volta) fica num
 * quadradinho de saída onde dá para pisar, nunca num bloco de parede do 3D; a de dentro da parede ganha o
 * arco no 3D; e andando até ela chega do outro lado (e volta).
 */
const ro = romaNova();
const LADOS = { cima: [0, -1], baixo: [0, 1], esq: [-1, 0], dir: [1, 0] } as const;

function andarAteSair(s0: EstadoRoma, lado: keyof typeof LADOS): EstadoRoma | null {
  let s = s0;
  const e = { cima: lado === 'cima', baixo: lado === 'baixo', esq: lado === 'esq', dir: lado === 'dir' };
  for (let k = 0; k < 120; k++) {
    s = passoRoma(ro, s, e, 33);
    if (naSaida(ro, s)) return sairDaSala(ro, s);
  }
  return null;
}
const ladoDe = (dx: number, dy: number) => (Object.keys(LADOS) as (keyof typeof LADOS)[]).find((k) => LADOS[k][0] === dx && LADOS[k][1] === dy)!;

describe('as portas de dentro das salas', () => {
  beforeAll(() => {
    // sem canvas no jsdom: o 3D monta com as texturas vazias
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });
  const comPortas = Object.values(ro.salas).filter((s) => s.portas?.length);

  it('tem as alas dos lugares da história', () => {
    for (const ala of ['arena', 'senado', 'cofre', 'celas', 'forja']) expect(ro.salas[ala]?.portas?.length, ala).toBeGreaterThan(0);
  });

  it('cada porta fica num quadradinho de saída (pisável), e não num bloco de parede do 3D', () => {
    for (const sala of comPortas)
      for (const p of sala.portas!) {
        const v = sala.grade[p.y * sala.w + p.x];
        expect(v, `${sala.id} ${p.x},${p.y}`).toBe(SALA.SAIDA);
        expect(livreRoma(ro, `sala:${sala.id}`, p.x + 0.5, p.y + 0.5), `${sala.id} ${p.x},${p.y}`).toBe(true);
        // (20/12) a porta dos fundos que dá para a rua tem o teste dela (portasDosFundos.test.ts)
        if (p.para.andar === 'rua') continue;
        // o destino também é chão
        const [, alvo] = p.para.andar.split(':');
        const d = ro.salas[alvo!]!;
        expect(livreRoma(ro, p.para.andar, p.para.x + 0.5, p.para.y + 0.8), `${sala.id} -> ${p.para.andar}`).toBe(true);
        expect(d.grade[p.para.y * d.w + p.para.x]).not.toBe(SALA.PAREDE);
      }
  });

  it('a porta dentro da parede (com parede atrás) ganha o arco no 3D', () => {
    for (const sala of comPortas) {
      const naParede = portasNaParede(sala);
      const montada = montarSala(sala, []);
      const arcos: { x: number; y: number }[] = [];
      montada.g.traverse((o: THREE.Object3D) => {
        if (o.userData.portaDeDentro) arcos.push(o.userData.portaDeDentro);
      });
      for (const p of sala.portas!) {
        const atras = [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([dx, dy]) => sala.grade[(p.y + dy!) * sala.w + p.x + dx!] === SALA.PAREDE && p.y + dy! >= 0 && p.y + dy! < sala.h);
        const fora = p.y === sala.h - 1 || p.y === 0 || p.x === 0 || p.x === sala.w - 1;
        if (!fora && atras) {
          expect(naParede.some((q) => q.x === p.x && q.y === p.y), `${sala.id} ${p.x},${p.y}`).toBe(true);
          expect(arcos.some((q) => q.x === p.x && q.y === p.y), `${sala.id} ${p.x},${p.y}`).toBe(true);
        }
      }
    }
  });

  it('andando até a porta da planta, entra na ala; e saindo pela porta da ala, volta para a frente da porta', () => {
    const alas = comPortas.filter((s) => s.id.startsWith('casa-'));
    expect(alas.length).toBeGreaterThanOrEqual(5);
    for (const casa of alas)
      for (const p of casa.portas!) {
        if (p.para.andar === 'rua') continue;
        const pd = portasNaParede(casa).find((q) => q.x === p.x && q.y === p.y)!;
        expect(pd, `${casa.id} ${p.x},${p.y}`).toBeTruthy();
        // começa no chão da frente da porta e anda para ela
        const s0: EstadoRoma = { ...novaRoma(ro), andar: `sala:${casa.id}`, x: p.x - pd.fundo[0] + 0.5, y: p.y - pd.fundo[1] + 0.8 };
        const la = andarAteSair(s0, ladoDe(pd.fundo[0], pd.fundo[1]));
        expect(la?.andar, `${casa.id} -> ala`).toBe(p.para.andar);
        // na ala: a volta é a saída dela (anda para o lado da saída mais perto)
        const ala = ro.salas[p.para.andar.slice(5)]!;
        const volta = ala.portas!.find((q) => Math.abs(q.x - Math.floor(la!.x)) + Math.abs(q.y - Math.floor(la!.y)) <= 2)!;
        expect(volta, `${ala.id} sem porta perto da chegada`).toBeTruthy();
        const lado = ladoDe(Math.sign(volta.x - Math.floor(la!.x)), Math.sign(volta.y - Math.floor(la!.y)));
        const aqui = andarAteSair(la!, lado);
        expect(aqui?.andar, `${ala.id} -> volta`).toBe(`sala:${casa.id}`);
        expect(Math.floor(aqui!.x)).toBe(p.x - pd.fundo[0]);
        expect(Math.floor(aqui!.y)).toBe(p.y - pd.fundo[1]);
      }
  });

  it('as portas entre os cômodos de todas as plantas ficam abertas no 3D (chão, não bloco de parede)', () => {
    let n = 0;
    const presas: string[] = [];
    for (const [id, pl] of Object.entries(PLANTAS))
      pl.andares.forEach((a, k) => {
        const sala = ro.salas[k === 0 ? `casa-${id}` : `casa-${id}-${k}`];
        if (!sala) return;
        for (const pt of portasDoAndar(a)) {
          n++;
          const v = sala.grade[pt.y * sala.w + pt.x];
          if (v === SALA.PAREDE || v === SALA.NADA) presas.push(`${sala.id} ${pt.x},${pt.y}`);
        }
      });
    expect(n).toBeGreaterThan(100);
    expect(presas).toEqual([]);
  });
});
