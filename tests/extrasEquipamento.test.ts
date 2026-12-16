import { describe, expect, it } from 'vitest';
import { EXTRA_DA_RARA, RARIDADE_DO_CHEFAO, extraDaRara, raridadeDaRara } from '../src/game/historia/extrasEquipamento';
import { EMBLEMAS, NOME_DA_RARA } from '../src/game/historia/arvore';

describe('extras do equipamento', () => {
  it('toda peça rara tem extra e raridade', () => {
    for (const id of Object.keys(NOME_DA_RARA)) {
      expect(EXTRA_DA_RARA[id], id).toBeTruthy();
      expect(RARIDADE_DO_CHEFAO[id], id).toBeTruthy();
    }
    for (const id of Object.keys(EMBLEMAS)) expect(EXTRA_DA_RARA[id], id).toBeTruthy();
  });
  it('a ovação sobe um degrau e ganha a frase a mais', () => {
    expect(raridadeDaRara('fornalha')).toBe('rara');
    expect(raridadeDaRara('fornalha+')).toBe('epica');
    expect(raridadeDaRara('nucleo+')).toBe('lendaria');
    expect(extraDaRara('fornalha+').length).toBeGreaterThan(extraDaRara('fornalha').length);
    expect(extraDaRara('desconhecida')).toBeTruthy();
  });
  it('sem emoji e sem o nome antigo do bairro', () => {
    for (const t of Object.values(EXTRA_DA_RARA)) {
      expect(/\p{Extended_Pictographic}/u.test(t)).toBe(false);
      expect(t.toLowerCase()).not.toContain('subura');
    }
  });
});
