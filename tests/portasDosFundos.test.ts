import { describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { SALA, baseDe, portasNaParede, entrarNaSala, livreRoma, naSaida, novaRoma, pertoRoma, sairDaSala, type EstadoRoma } from '../src/game/roma/romaNova';
import { portaSorteada } from '../src/game/roma/portasDosFundos';
import { paredesDaCaixa, vaosDaParede } from '../src/features/roma/paredes3d';
import { formaDe } from '../src/features/roma/predios3d';

/**
 * AS PORTAS DOS FUNDOS (20/12/2026, o Lucas: "a porta de trás não funciona, só existe"): toda porta de trás ou
 * do lado que aparece no desenho (paredes3d.ts só desenha as de `portasDeFora`) leva para dentro, do lado
 * certo da casa, e a saída de dentro volta para a rua de trás.
 */
describe('as portas dos fundos', () => {
  const ro = romaNova();
  const comPortas = ro.predios.filter((p) => p.portasDeFora?.length);

  it('muitas casas têm porta dos fundos que funciona', () => {
    expect(comPortas.length).toBeGreaterThan(40);
  });

  it('a porta só existe onde o sorteio do desenho põe porta (mesmo lugar da parede)', () => {
    for (const p of comPortas) for (const q of p.portasDeFora!) expect(portaSorteada(p, q.lado), p.id).toBe(q.u);
  });

  it('toda porta desenhada tem entrada: chega da rua, entra do lado certo e sai de volta na rua de trás', () => {
    for (const p of comPortas) {
      const sala = ro.salas[p.sala!]!;
      for (const q of p.portasDeFora!) {
        const onde = `${p.id} ${q.lado}`;
        // na rua: dá para ficar na frente da porta
        expect(livreRoma(ro, 'rua', q.rua[0] + 0.5, q.rua[1] + 0.8), onde).toBe(true);
        // olhando para a porta, o botão é ENTRAR nesta porta
        const dir = q.lado === 'fundo' ? 'baixo' : q.lado === 'leste' ? 'esq' : 'dir';
        const naRua: EstadoRoma = { ...novaRoma(ro), andar: 'rua', x: q.rua[0] + 0.5, y: q.rua[1] + 0.8, dir };
        const alvo = pertoRoma(ro, naRua);
        expect(alvo?.tipo === 'porta' && alvo.predio.id, onde).toBe(p.id);
        // entra: fica no chão de dentro, na frente da saída dos fundos (não na porta da frente)
        const dentro = entrarNaSala(ro, naRua, p);
        expect(dentro.andar, onde).toBe(`sala:${sala.id}`);
        expect([Math.floor(dentro.x), Math.floor(dentro.y)], onde).toEqual(q.dentro);
        expect(livreRoma(ro, dentro.andar, dentro.x, dentro.y), onde).toBe(true);
        expect(naSaida(ro, dentro), onde).toBe(false);
        // a parede de dentro virou saída, e pisar nela leva para a rua de trás
        expect(sala.grade[q.parede[1] * sala.w + q.parede[0]], onde).toBe(SALA.SAIDA);
        const pisou: EstadoRoma = { ...dentro, x: q.parede[0] + 0.5, y: q.parede[1] + 0.8 };
        expect(naSaida(ro, pisou), onde).toBe(true);
        const fora = sairDaSala(ro, pisou);
        expect(fora.andar, onde).toBe('rua');
        expect([Math.floor(fora.x), Math.floor(fora.y)], onde).toEqual(q.rua);
      }
    }
  });

  it('a porta da frente continua levando para a entrada de sempre', () => {
    for (const p of comPortas) {
      const sala = ro.salas[p.sala!]!;
      const naFrente: EstadoRoma = { ...novaRoma(ro), andar: 'rua', x: p.porta! + 0.5, y: p.y + p.h + 0.85, dir: 'cima' };
      const s = entrarNaSala(ro, naFrente, p);
      expect([Math.floor(s.x), Math.floor(s.y)], p.id).toEqual(sala.entrada);
    }
  });

  it('dentro de casa, a saída dos fundos ganha o vão da porta no 3D', () => {
    for (const p of comPortas) {
      const sala = ro.salas[p.sala!]!;
      const vaos = portasNaParede(sala);
      for (const q of p.portasDeFora!) expect(vaos.some((v) => v.x === q.parede[0] && v.y === q.parede[1]), `${p.id} ${q.lado}`).toBe(true);
    }
  });

  it('o desenho só põe porta de trás ou do lado onde ela funciona (nenhuma porta falsa)', () => {
    let desenhadas = 0;
    for (const p of ro.predios) {
      for (const pa of paredesDaCaixa(p.x, p.x + p.w, p.y, baseDe(p), 0, 4, () => 0)) {
        if (pa.lado === 'frente') continue;
        for (const estilo of ['casa', 'insula', 'tijolo'] as const) {
          const { porta } = vaosDaParede(p, pa, estilo);
          const certa = p.portasDeFora?.find((q) => q.lado === pa.lado);
          expect(porta ? porta.u : null, `${p.id} ${pa.lado}`).toBe(certa ? certa.u : null);
          if (porta) desenhadas++;
        }
      }
    }
    expect(desenhadas).toBeGreaterThan(0);
  });

  it('só tem porta de trás quem tem parede reta pintada (no redondo, no templo e na torre ela nem apareceria)', () => {
    for (const p of comPortas) expect(['casa', 'insula', 'termas', 'curia', 'farol'], `${p.id} ${formaDe(p)}`).toContain(formaDe(p));
  });
});
