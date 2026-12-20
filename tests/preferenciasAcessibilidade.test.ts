import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  corAviso,
  esperaAvancoAuto,
  fatorVelocidadeTexto,
  lerPreferencias,
  mudarPreferencia,
  normalizarPreferencias,
  obterPreferencias,
  PADRAO,
  recarregarPreferencias,
  semClaroes,
} from '@/ui/preferencias';
import { corDaBarra } from '@/ui/pixel/BarraPixel';

const CHAVE = 'coliseu.preferencias';

beforeEach(() => {
  localStorage.clear();
  recarregarPreferencias();
});
afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  recarregarPreferencias();
});

describe('preferências de acessibilidade: leitura', () => {
  it('sem nada guardado, tudo no padrão', () => {
    expect(lerPreferencias()).toEqual(PADRAO);
  });

  it('lê o que foi guardado e completa o que falta (preferências antigas continuam valendo)', () => {
    localStorage.setItem(CHAVE, JSON.stringify({ menosMovimento: true }));
    const p = lerPreferencias();
    expect(p.menosMovimento).toBe(true);
    expect(p.tamanhoTexto).toBe('normal');
    expect(p.velocidadeTexto).toBe('normal');
    expect(p.daltonico).toBe(false);
  });

  it('lixo no aparelho volta ao padrão sem quebrar', () => {
    localStorage.setItem(CHAVE, '{isso não é json');
    expect(lerPreferencias()).toEqual(PADRAO);
  });

  it('valores de tipo errado voltam ao padrão, um por um', () => {
    const p = normalizarPreferencias({ tamanhoTexto: 'enorme', velocidadeTexto: 3, daltonico: 'sim', semFlashes: true, botoesGrandes: 1 });
    expect(p.tamanhoTexto).toBe('normal');
    expect(p.velocidadeTexto).toBe('normal');
    expect(p.daltonico).toBe(false);
    expect(p.semFlashes).toBe(true);
    expect(p.botoesGrandes).toBe(false);
  });

  it('o AUTO antigo das cenas vira o padrão do avanço automático', () => {
    localStorage.setItem('coliseu.cutscene.auto', '1');
    expect(lerPreferencias().avancoAuto).toBe(true);
    // mas o que foi escolhido nas Configurações vale mais
    localStorage.setItem(CHAVE, JSON.stringify({ avancoAuto: false }));
    expect(lerPreferencias().avancoAuto).toBe(false);
  });

  it('sem armazenamento (navegação privada que dá erro), fica no padrão', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    expect(lerPreferencias()).toEqual(PADRAO);
  });
});

describe('preferências de acessibilidade: escrita', () => {
  it('mudar guarda no aparelho e liga a classe no <html>', () => {
    mudarPreferencia('tamanhoTexto', 'grande');
    mudarPreferencia('daltonico', true);
    mudarPreferencia('semFlashes', true);
    mudarPreferencia('velocidadeTexto', 'lenta');
    const guardado = JSON.parse(localStorage.getItem(CHAVE)!);
    expect(guardado).toMatchObject({ tamanhoTexto: 'grande', daltonico: true, semFlashes: true, velocidadeTexto: 'lenta' });
    const c = document.documentElement.classList;
    expect(c.contains('texto-grande')).toBe(true);
    expect(c.contains('daltonico')).toBe(true);
    expect(c.contains('sem-flashes')).toBe(true);
    mudarPreferencia('tamanhoTexto', 'normal');
    expect(c.contains('texto-grande')).toBe(false);
  });

  it('lido de novo, volta igual', () => {
    mudarPreferencia('botoesGrandes', true);
    mudarPreferencia('ladosTrocados', true);
    mudarPreferencia('avancoAuto', true);
    recarregarPreferencias();
    expect(obterPreferencias()).toMatchObject({ botoesGrandes: true, ladosTrocados: true, avancoAuto: true });
  });

  it('se o aparelho não deixa guardar, vale só nesta visita (sem quebrar)', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('cheio');
    });
    expect(() => mudarPreferencia('daltonico', true)).not.toThrow();
    expect(obterPreferencias().daltonico).toBe(true);
  });

  it('não mexe em nenhum save (só a chave das preferências)', () => {
    localStorage.setItem('coliseu.save', '{"x":1}');
    mudarPreferencia('menosMovimento', true);
    expect(localStorage.getItem('coliseu.save')).toBe('{"x":1}');
    expect(Object.keys(localStorage).sort()).toEqual(['coliseu.preferencias', 'coliseu.save']);
  });
});

describe('o que as preferências mudam', () => {
  it('velocidade do texto: rápida é mais rápida, lenta é mais lenta', () => {
    expect(fatorVelocidadeTexto('rapida')).toBeLessThan(1);
    expect(fatorVelocidadeTexto('normal')).toBe(1);
    expect(fatorVelocidadeTexto('lenta')).toBeGreaterThan(1);
    expect(esperaAvancoAuto('abc', 'lenta')).toBeGreaterThan(esperaAvancoAuto('abc', 'normal'));
    expect(esperaAvancoAuto('um texto mais comprido', 'normal')).toBeGreaterThan(esperaAvancoAuto('curto', 'normal'));
  });

  it('menos movimento também tira os clarões', () => {
    expect(semClaroes()).toBe(false);
    mudarPreferencia('menosMovimento', true);
    expect(semClaroes()).toBe(true);
    mudarPreferencia('menosMovimento', false);
    mudarPreferencia('semFlashes', true);
    expect(semClaroes()).toBe(true);
  });

  it('modo para daltônicos: avisos e vida sem vermelho nem verde', () => {
    expect(corAviso('perigo', false)).toBe('#ff3a3a');
    expect(corAviso('perigo', true)).not.toBe(corAviso('perigo', false));
    expect(corAviso('cuidado', true)).not.toBe(corAviso('perigo', true));
    expect(corDaBarra('vida', 1, false, true)).not.toBe('#4ad46a');
    expect(corDaBarra('vida', 0.1, false, true)).not.toBe('#e0402c');
    expect(corDaBarra('vida', 1)).toBe('#4ad46a');
  });
});
