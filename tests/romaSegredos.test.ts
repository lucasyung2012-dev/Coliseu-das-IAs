import { beforeEach, describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { CENAS_CIDADE, CHAVE_CENAS, cenaAqui, falasDaCena, guardarCenas, lerCenas } from '../src/game/roma/cenas';
import { bairrosVistos, faltandoPorJeito, TITULO_DA_CURIOSIDADE } from '../src/game/roma/caderno';
import { CURIOSIDADES } from '../src/game/roma/curiosidades';
import { JEITO_DA_MARCA, PISTA_DA_TRILHA } from '../src/game/roma/escondidos';
import { aindaLa, DIA, luzDoDia, novaRoma, pertoRoma, pular, PULO_MS } from '../src/game/roma/romaNova';
import { veuDaHora } from '../src/game/roma/veu';

const ro = romaNova();

describe('as cenas da primeira chegada em cada bairro', () => {
  beforeEach(() => localStorage.removeItem(CHAVE_CENAS));

  it('todos os bairros grandes do mapa têm a sua cena (ids sem repetir)', () => {
    const ids = CENAS_CIDADE.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ['subura', 'coliseu', 'campo-marte', 'observatorio', 'aqueduto', 'palatino', 'termas', 'tibre', 'via-apia', 'ludus', 'margem-velha', 'ostia', 'maquinas', 'tabulario', 'pesqueiro', 'panteao', 'rua-dos-livros', 'mirante', 'esgotos'])
      expect(ids, id).toContain(id);
  });

  it('cada cena tem fala curta, sem emoji e sem o nome antigo da Baixada', () => {
    for (const c of CENAS_CIDADE) {
      const textos = [c.nome, ...c.falas.map((f) => f.texto), ...Object.values(c.doHeroi ?? {})];
      expect(c.falas.length, c.id).toBeGreaterThan(0);
      expect(c.falas.length, c.id).toBeLessThanOrEqual(3);
      for (const t of textos) {
        expect(t, c.id).not.toMatch(/\p{Extended_Pictographic}/u);
        expect(t.toLowerCase(), c.id).not.toContain('subura');
      }
    }
  });

  it('a cena dos esgotos só começa lá embaixo; as outras só na rua', () => {
    const esgoto = CENAS_CIDADE.find((c) => c.id === 'esgotos')!;
    expect(cenaAqui(esgoto.perto[0], esgoto.perto[1], 'baixo', [])?.id).toBe('esgotos');
    expect(cenaAqui(esgoto.perto[0], esgoto.perto[1], 'rua', [])?.id).not.toBe('esgotos');
    const ostia = CENAS_CIDADE.find((c) => c.id === 'ostia')!;
    expect(cenaAqui(ostia.perto[0], ostia.perto[1], 'rua', [])?.id).toBe('ostia');
    expect(cenaAqui(ostia.perto[0], ostia.perto[1], 'baixo', [])).toBeNull();
  });

  it('o gladiador fala uma coisa a mais no lugar que é dele', () => {
    const ostia = CENAS_CIDADE.find((c) => c.id === 'ostia')!;
    expect(falasDaCena(ostia, 'octavius').at(-1)!.quem).toBe('octavius');
    expect(falasDaCena(ostia, 'cassius')).toEqual(ostia.falas);
    const obs = CENAS_CIDADE.find((c) => c.id === 'observatorio')!;
    expect(falasDaCena(obs, 'helios').at(-1)!.quem).toBe('helios');
  });

  it('as vistas ficam numa chave própria (fora do save), e chave estragada volta vazia', () => {
    expect(lerCenas()).toEqual([]);
    guardarCenas(['ostia']);
    expect(lerCenas()).toEqual(['ostia']);
    expect(cenaAqui(CENAS_CIDADE.find((c) => c.id === 'ostia')!.perto[0], CENAS_CIDADE.find((c) => c.id === 'ostia')!.perto[1], 'rua', lerCenas())).toBeNull();
    localStorage.setItem(CHAVE_CENAS, '{quebrado');
    expect(lerCenas()).toEqual([]);
  });

  it('o caderno mostra os bairros vistos', () => {
    const b = bairrosVistos(['ostia']);
    expect(b).toHaveLength(CENAS_CIDADE.length);
    expect(b.find((x) => x.id === 'ostia')).toMatchObject({ visto: true, nome: 'ÓSTIA' });
    expect(b.find((x) => x.id === 'subura')).toMatchObject({ visto: false, nome: 'BAIXADA' });
  });
});

describe('o brilho do gladiador (o véu da noite)', () => {
  it('de noite o véu é igual na tela toda (nada de círculo de luz em volta dele)', () => {
    const noite = luzDoDia(DIA * 0.85);
    expect(noite.noite).toBeGreaterThan(0.05);
    const v = veuDaHora(noite);
    expect(v.background).not.toContain('gradient');
    expect(v.mixBlendMode).toBe('normal');
  });
  it('de dia continua a cor da hora, multiplicando', () => {
    const v = veuDaHora(luzDoDia(DIA * 0.1));
    expect(v.mixBlendMode).toBe('multiply');
  });
});

describe('a trilha das estrelas pede mecânica', () => {
  const marca = (b: string) => ro.coisas.find((c) => c.id === `roma-segredo-${b}`)!;

  it('a marca do Observatório só existe de noite, e a pista de antes avisa', () => {
    const m = marca('observatorio');
    expect(m.hora).toBe('noite');
    const s = novaRoma(ro);
    expect(aindaLa(m, { ...s, relogio: DIA * 0.2 })).toBe(false);
    expect(aindaLa(m, { ...s, relogio: DIA * 0.8 })).toBe(true);
    expect(PISTA_DA_TRILHA.biblioteca).toContain('noite');
  });

  it('a marca do Porto fica lá no alto: andando não pega, pulando pega', () => {
    const m = marca('porto');
    expect(m.noAlto).toBe(true);
    expect(PISTA_DA_TRILHA.templo).toContain('pulando');
    const s = { ...novaRoma(ro), x: m.x + 0.5, y: m.y + 1.4, dir: 'cima' as const };
    const andando = pertoRoma(ro, s);
    expect(andando?.tipo === 'coisa' && andando.c.id === m.id).toBe(false);
    const noAr = pular(s);
    const alto = pertoRoma(ro, { ...noAr, pulo: PULO_MS / 2 });
    expect(alto?.tipo === 'coisa' && alto.c.id === m.id).toBe(true);
  });

  it('as falas da marca ainda terminam no desenho da próxima', () => {
    for (const b of Object.keys(JEITO_DA_MARCA)) {
      const m = marca(b);
      expect(m.falas[0]!.texto).toBe(JEITO_DA_MARCA[b as 'porto']!.antes);
      expect(m.falas.at(-1)!.texto).toContain('desenho a carvão');
    }
  });
});

describe('mais easter eggs', () => {
  it('pelo menos 25 curiosidades, 8 lá no alto, todas com título no caderno e ids sem repetir', () => {
    expect(CURIOSIDADES.length).toBeGreaterThanOrEqual(25);
    expect(CURIOSIDADES.filter((c) => c.alto).length).toBeGreaterThanOrEqual(8);
    expect(new Set(CURIOSIDADES.map((c) => c.id)).size).toBe(CURIOSIDADES.length);
    for (const c of CURIOSIDADES) expect(TITULO_DA_CURIOSIDADE[`curiosidade-${c.id}`], c.id).toBeTruthy();
  });

  it('as do alto só se alcançam pulando', () => {
    for (const k of CURIOSIDADES.filter((c) => c.alto)) {
      const c = ro.coisas.find((x) => x.id === `curiosidade-${k.id}`)!;
      expect(c.noAlto, k.id).toBe(true);
    }
  });

  it('a dica do caderno conta o que falta por jeito de procurar', () => {
    const tudo = faltandoPorJeito([]);
    expect(tudo.noite + tudo.manha + tudo.alto + tudo.outras).toBe(CURIOSIDADES.length);
    expect(tudo.alto).toBe(CURIOSIDADES.filter((c) => c.alto).length);
    const nada = faltandoPorJeito(CURIOSIDADES.map((c) => `curiosidade-${c.id}`));
    expect(nada).toEqual({ noite: 0, manha: 0, alto: 0, outras: 0 });
  });
});
