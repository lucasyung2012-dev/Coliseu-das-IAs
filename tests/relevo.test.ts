import { romaNova } from '@/game/roma/criarRoma';
import { ALTURA, LARGURA, RUA } from '@/game/roma/romaNova';
import { alturaDaCidade, NIVEL_DOS_BAIRROS } from '@/features/roma/relevo';

/** O relevo da cidade inteira (05/12/2026): cada bairro na sua altura, e rampas suaves entre eles. */
describe('o relevo de Roma', () => {
  const ro = romaNova();
  it('o rio fica embaixo, o Palatino lá em cima, e a Baixada acima do Fórum', () => {
    expect(alturaDaCidade(75, 150)).toBeLessThan(0.05); // o rio em volta da ilha
    expect(alturaDaCidade(25, 195)).toBeLessThan(0.05); // Óstia
    // (14/12/2026, o relevo na cidade toda) o Palatino em patamares: a fileira de baixo do mapa é a mais alta
    expect(alturaDaCidade(148, 176)).toBeGreaterThan(NIVEL_DOS_BAIRROS.palatino!);
    expect(alturaDaCidade(148, 164)).toBeLessThan(NIVEL_DOS_BAIRROS.palatino!);
    expect(alturaDaCidade(148, 164)).toBeGreaterThan(NIVEL_DOS_BAIRROS.forum! + 2);
    expect(alturaDaCidade(220, 80)).toBeGreaterThan(alturaDaCidade(150, 130));
  });
  it('nunca tem degrau de repente no chão de andar (rampas; as fortes viram degraus desenhados)', () => {
    let pior = 0;
    for (let y = 1; y < ALTURA - 1; y++)
      for (let x = 1; x < LARGURA - 1; x++) {
        const v = ro.grades.rua[y * LARGURA + x];
        if (v === RUA.FORA || v === RUA.MURO || v === RUA.RIO) continue;
        const a = alturaDaCidade(x + 0.5, y + 0.5);
        pior = Math.max(pior, Math.abs(alturaDaCidade(x + 1.5, y + 0.5) - a), Math.abs(alturaDaCidade(x + 0.5, y + 1.5) - a));
      }
    // 07/12/2026: o relevo dobrou; acima de 0.34 por quadradinho a rua vira degraus (Mundo3D)
    expect(pior).toBeLessThan(0.75);
  });
});
