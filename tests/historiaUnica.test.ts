import { ajustarUnica, chefoesVencidos, heroiDaCena, parte1, PROLOGO_UNICO, semTroca, TIME_DESDE_O_ATO } from '@/game/historia/historiaUnica';
import { CORTE_LEVE } from '@/game/historia/corteLeve';
import { capitulosDoSave, saveCompleto } from '@/game/historia/roteiro4';
import { criarSaveUnica } from '@/game/historia/saves';

/** A história única, Parte 1 (22/11/2026): a primeira montagem a partir dos capítulos de hoje. */
describe('a história única, Parte 1', () => {
  const atos = parte1();

  it('tem os seis atos, com nome (não "Ato 1")', () => {
    expect(atos.map((a) => a.titulo)).toEqual(['A Noite das Três Estrelas', 'Foragidos', 'O Encontro', 'A Marca do Olho', 'Os Grandes Jogos', 'A Queda do Censor']);
    for (const a of atos) expect(a.titulo).not.toMatch(/^Ato/);
  });

  it('nenhuma cena repetida e nenhum ato vazio', () => {
    const ids = atos.flatMap((a) => a.cenas.map((c) => c.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const a of atos) expect(a.cenas.length).toBeGreaterThan(3);
  });

  it('o Ato 1 intercala os três na ordem Cassius, Octavius, Helios', () => {
    const quem: string[] = [];
    for (const c of atos[0]!.cenas) {
      if (c.id.includes('corte')) continue;
      const h = heroiDaCena(c);
      if (quem[quem.length - 1] !== h) quem.push(h);
    }
    expect(quem).toEqual(['cassius', 'octavius', 'helios', 'cassius', 'octavius', 'helios', 'cassius', 'octavius', 'helios']);
  });

  it('o Ato 2 segue a ordem das celas: Helios preso primeiro, depois Cassius, depois Octavius', () => {
    const fins = atos[1]!.cenas.filter((c) => /-(fim|naufragio)$/.test(c.id)).map((c) => c.id);
    expect(fins).toEqual(['h2-fim', 'c2-fim', 'o2-naufragio']);
  });

  it('cada cena tem o seu gladiador', () => {
    expect(heroiDaCena(atos[0]!.cenas.find((c) => c.id === 'o1-abertura'))).toBe('octavius');
    expect(heroiDaCena(atos[0]!.cenas.find((c) => c.id === 'h1-chefao'))).toBe('helios');
    expect(heroiDaCena(atos[3]!.cenas.find((c) => c.id === 'c5-chefao'))).toBe('cassius');
  });

  it('nunca duas lutas seguidas (o "enquanto isso" separa os pedaços)', () => {
    for (const a of atos)
      a.cenas.forEach((c, k) => {
        if (k > 0 && c.tipo === 'luta') expect(a.cenas[k - 1]!.tipo, `${a.titulo}: ${c.id}`).not.toBe('luta');
      });
  });

  it('termina com o Núcleo e, depois dos créditos, a voz no cano', () => {
    const ultimo = atos[5]!.cenas;
    expect(ultimo.some((c) => c.id.startsWith('s-'))).toBe(true);
    expect(ultimo[ultimo.length - 1]!.id).toBe('u6-cano');
    expect(TIME_DESDE_O_ATO).toBe(3);
  });

  it('o save da história única usa os atos e termina depois do sexto', () => {
    const s = criarSaveUnica();
    expect(s.unica).toBe(true);
    expect(capitulosDoSave(s)).toBe(atos);
    expect(saveCompleto(s)).toBe(false);
    expect(saveCompleto({ ...s, capitulo: 7 })).toBe(true);
  });
});

describe('o Encontro (as cenas novas)', () => {
  const ato3 = parte1()[2]!.cenas.map((c) => c.id);
  it('os três desconfiados na cela, a primeira luta juntos, a muralha e o Brutus contando do Pólux', () => {
    expect(ato3).toEqual(expect.arrayContaining(['u3-cela', 'u3-desconfianca', 'u3-estatua', 'u3-trio', 'u3-polux']));
    // depois do Pólux, só o gancho do fim do ato (29/11/2026)
    expect(ato3[ato3.length - 2]).toBe('u3-polux');
    expect(ato3[ato3.length - 1]).toBe('u3-gancho');
    expect(ato3.indexOf('u3-cela')).toBeLessThan(ato3.indexOf('u3-estatua'));
  });
});

describe('a continuidade da Parte 1 (24/11/2026)', () => {
  const atos = parte1();
  const textos = (a: (typeof atos)[number]) =>
    a.cenas.flatMap((c) =>
      c.tipo === 'cutscene' ? c.quadros.map((q) => q.texto) : c.tipo === 'conversa' ? c.falas.map((f) => f.texto) : c.tipo === 'ludus' ? c.conversas.flatMap((cv) => cv.falas.map((f) => f.texto)) : [],
    );
  it('nenhum cartão do jeito antigo ("FIM DO CAPÍTULO", "FIM DO CAMINHO", "caminho do...")', () => {
    for (const a of atos) for (const t of textos(a)) expect(t, a.titulo).not.toMatch(/FIM DO (CAPÍTULO|CAMINHO)|outras histórias/);
  });
  it('o Censor convoca os Jogos uma vez só, no Fórum (fim do Ato 4)', () => {
    const convoca = textos(atos[3]!).filter((t) => /convoco os Jogos|Jogos da Resposta Única acontecem/.test(t));
    expect(convoca.length).toBe(1);
  });
  it('o elmo do Brutus é dado uma vez só e "os três juntos, pela primeira vez" não se repete', () => {
    const a5 = atos[4]!;
    expect(a5.cenas.filter((c) => (c.tipo === 'ludus' || c.tipo === 'conversa') && c.presente === 'elmo-brutus').length).toBe(1);
    expect(textos(a5).filter((t) => /pela primeira vez/.test(t) && /três juntos/.test(t)).length).toBe(0);
  });
  it('o Titã cai e o Censor muda de lado antes do Núcleo; o "meses depois" vem só no fim', () => {
    const ids = atos[5]!.cenas.map((c) => c.id);
    expect(ids.indexOf('f-desfecho')).toBeLessThan(ids.findIndex((i) => i.startsWith('s-')));
    expect(ids.indexOf('u6-meses')).toBeGreaterThan(ids.findIndex((i) => i.startsWith('s-')));
    const t6 = textos(atos[5]!);
    expect(t6.filter((t) => /^Meses depois/.test(t)).length).toBe(1);
    expect(t6[t6.indexOf(t6.find((t) => /^Meses depois/.test(t))!)]).toBeDefined();
  });
});

describe('a arena de revanche do Ludus (24/11/2026)', () => {
  it('no começo não tem chefão vencido; no Encontro já tem os dos Atos 1 e 2, sem repetir', () => {
    expect(chefoesVencidos(1, 0)).toEqual([]);
    const ate3 = chefoesVencidos(3, 0);
    expect(ate3).toEqual(expect.arrayContaining(['fornalha', 'almirante-ferrugem', 'eclipse', 'cacador-sombras', 'feitor-tambor']));
    expect(new Set(ate3).size).toBe(ate3.length);
  });
  it('no fim da Parte 1, todos os chefões da Parte 1 estão lá', () => {
    expect(chefoesVencidos(7, 0).length).toBeGreaterThanOrEqual(14);
  });
});

describe('as paradas no Ludus viraram conversa (24/11/2026)', () => {
  const atos = parte1();
  it('depois do Encontro, nenhum ato obriga a passar pelo pátio do Ludus', () => {
    for (const a of atos.slice(3)) expect(a.cenas.filter((c) => c.tipo === 'ludus').map((c) => c.id), a.titulo).toEqual([]);
  });
  it('o QUEBRA-GUARDA continua obrigatório, como um treino rápido que ensina o golpe', () => {
    const treino = atos[3]!.cenas.find((c) => c.id === 'c5-ludus-treino');
    expect(treino?.tipo === 'luta' && treino.aprende).toBe('quebra-guarda');
    expect(treino?.tipo === 'luta' && treino.treino?.evento).toBe('quebra');
  });
  it('as conversas da história continuam (o elmo, a Lívia com medo antes do Fórum)', () => {
    const c5 = atos[3]!.cenas.find((c) => c.id === 'c5-ludus');
    expect(c5?.tipo).toBe('conversa');
    expect(c5?.tipo === 'conversa' && c5.falas.some((f) => /medo/.test(f.texto))).toBe(true);
  });
});

describe('o Censor muda uma vez só (28/11/2026)', () => {
  it('depois do Titã ele foge pela grade (olho ainda vermelho); o olho só fica azul no Hipogeu', () => {
    const a6 = parte1()[5]!.cenas;
    const tita = a6.find((c) => c.id === 'f-desfecho');
    expect(tita?.tipo).toBe('cutscene');
    const textos = tita?.tipo === 'cutscene' ? tita.quadros.map((q) => q.texto) : [];
    expect(textos.some((t) => /para azul|Aprende/.test(t))).toBe(false);
    expect(textos.some((t) => /grade/.test(t))).toBe(true);
    const porta = a6.findIndex((c) => c.id === 's-porta-nucleo');
    const primeiroAzul = a6.findIndex((c) => (c.tipo === 'cutscene' ? c.quadros.map((q) => q.texto) : c.tipo === 'conversa' ? c.falas.map((f) => f.texto) : []).some((t) => /AZUL/.test(t)));
    expect(primeiroAzul).toBeGreaterThan(porta);
  });
});

describe('os três juntos no Ato 4 (28/11/2026)', () => {
  const a4 = parte1()[3]!.cenas;
  const a5 = parte1()[4]!.cenas;
  const textos = (cs: typeof a4) => JSON.stringify(cs);
  it('nas explorações, os três falam (não só o dono do lugar)', () => {
    for (const id of ['u4-sub-chega', 'u4-aq-chega', 'u4-templo-chega']) {
      const c = a4.find((x) => x.id === id);
      expect(c?.tipo).toBe('conversa');
      const quem = new Set(c?.tipo === 'conversa' ? c.falas.map((f) => f.quem) : []);
      expect(quem.size).toBeGreaterThanOrEqual(2);
    }
  });
  it('ninguém fica para trás "segurando a porta"', () => {
    expect(textos(a4)).not.toMatch(/eu seguro a porta/i);
    expect(textos(a4)).not.toMatch(/Helios sai pela passagem/);
  });
  it('no último dia, cada um no seu posto: a frota e o Fórum são sem troca; as explorações, com troca', () => {
    expect(semTroca(a4.find((c) => c.id === 'o5-chefao'))).toBe(true);
    expect(semTroca(a4.find((c) => c.id === 'c5-chefao'))).toBe(true);
    expect(semTroca(a4.find((c) => c.id === 'o4-chefao'))).toBe(false);
    expect(a4.findIndex((c) => c.id === 'u4-postos')).toBeLessThan(a4.findIndex((c) => c.id === 'o5-frota'));
  });
  it('no Ato 5, os outros esperam na beirada da arena, não nas celas do Ludus', () => {
    expect(textos(a5)).not.toMatch(/Nas celas do Ludus|Das celas, pela grade|sair desta cela/);
  });
});

describe('ordem 12: o save do Ato 4 continua na mesma cena (28/11/2026)', () => {
  const cenas = parte1()[3]!.cenas;
  const novas = new Set(['u4-cata-chefe', 'u4-cata-fim', 'u4-sub-chega', 'u4-sub-chefe', 'u4-sub-fim', 'u4-aq-chega', 'u4-aq-chefe', 'u4-aq-fim', 'u4-templo-chega', 'u4-templo-chefe', 'u4-postos']);
  const antigas = cenas.filter((c) => !novas.has(c.id));
  const save = (cena: number, atualizadoEm = '2026-11-27T11:10:00.000Z') => ({ ...criarSaveUnica(), capitulo: 4, cena, ordem: 11, atualizadoEm });
  it('a cena antiga vira a mesma cena na ordem nova', () => {
    for (const k of [0, 10, 20, 40, 51, 60]) {
      const s = ajustarUnica(save(k));
      expect(cenas[s.cena]!.id).toBe(antigas[k]!.id);
      expect(s.ordem).toBe(13);
    }
    expect(ajustarUnica(save(51)).cena).toBeGreaterThan(51);
  });
  it('save gravado depois da mudança não anda; save já na ordem 12 não muda', () => {
    expect(ajustarUnica(save(51, '2026-11-28T22:00:00.000Z')).cena).toBe(51);
    const novo = { ...save(51), ordem: 12 };
    expect(ajustarUnica(novo).cena).toBe(51);
    const atual = { ...save(51), ordem: 13 };
    expect(ajustarUnica(atual)).toBe(atual);
  });
});

describe('ordem 13: o Brutus mostrando o Ludus entrou no Ato 3 (07/12/2026)', () => {
  const cenas = parte1()[2]!.cenas;
  const onde = cenas.findIndex((c) => c.id === 'u3-ludus');
  const antigas = cenas.filter((c) => c.id !== 'u3-ludus');
  const save = (cena: number) => ({ ...criarSaveUnica(), capitulo: 3, cena, ordem: 12 });
  it('a cena nova fica logo antes da madrugada do Pólux', () => {
    expect(onde).toBeGreaterThan(0);
    expect(cenas[onde + 1]!.id).toBe('u3-polux');
  });
  it('quem estava no Ato 3 continua na mesma cena', () => {
    for (let k = 0; k < antigas.length; k++) {
      const s = ajustarUnica(save(k));
      expect(cenas[s.cena]!.id).toBe(antigas[k]!.id);
      expect(s.ordem).toBe(13);
    }
  });
  it('save de outro ato não anda', () => {
    const s = { ...criarSaveUnica(), capitulo: 5, cena: 4, ordem: 12 };
    expect(ajustarUnica(s).cena).toBe(4);
  });
});

describe('o começo novo (28/11/2026)', () => {
  it('o prólogo é curto e a primeira cena do jogo já é uma luta, no fogo', () => {
    expect(PROLOGO_UNICO.length).toBeLessThanOrEqual(6);
    expect(PROLOGO_UNICO[PROLOGO_UNICO.length - 1]!.lugar).toBe('titulo');
    const primeira = parte1()[0]!.cenas[0]!;
    expect(primeira.tipo).toBe('luta');
    expect(primeira.tipo === 'luta' && primeira.lugar).toBe('biblioteca-chamas');
  });
  it('logo depois da luta, o mistério do olho na parede', () => {
    expect(parte1()[0]!.cenas[1]!.id).toBe('u1-olho');
  });
  it('a Eco e o Fio continuam apresentados no Ato 1 (o fim da Parte 1 depende deles)', () => {
    const texto = JSON.stringify(parte1()[0]!.cenas);
    expect(texto).toMatch(/Eco/);
    expect(texto).toMatch(/Fio/);
  });
});

describe('o corte leve (28/11/2026)', () => {
  const todas = parte1().flatMap((a) => a.cenas);
  it('as falas cortadas não aparecem mais na cena delas', () => {
    let conferidas = 0;
    for (const [chave, novo] of CORTE_LEVE) {
      const [cena, ...resto] = chave.split('|');
      const texto = resto.join('|');
      const c = todas.find((x) => x.id === cena);
      if (!c) continue;
      const j = JSON.stringify(c);
      if (novo === null) continue;
      expect(j.includes(JSON.stringify(texto).slice(1, -1)), chave).toBe(false);
      conferidas++;
    }
    expect(conferidas).toBeGreaterThan(30);
  });
  it('o corte vale só na cena certa: a pausa "..." do Octavius lendo a ordem continua', () => {
    const cais = todas.find((x) => x.id === 'o1-cais');
    expect(JSON.stringify(cais)).toContain('"..."');
  });
});

describe('as regras antigas de ordem do Cassius não mexem em save da história única (29/11/2026)', () => {
  it('save da história única com ordem velha fica na mesma cena', async () => {
    const { ajustarOrdem, criarSaveUnica } = await import('@/game/historia/saves');
    const s = { ...criarSaveUnica(), ordem: 3, capitulo: 2, cena: 7 };
    expect(ajustarOrdem(s).cena).toBe(7);
    const t = { ...criarSaveUnica(), ordem: 4, capitulo: 4, cena: 51 };
    expect(ajustarOrdem(t).cena).toBe(51);
  });
});
