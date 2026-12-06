import { cobrarDoQuadro, desafiosDaSemana, feitoDe, POOL, quadroDe, registrarLuta, semanaDe } from '@/game/historia/desafios';
import { criarSaveUnica, type SaveHistoria } from '@/game/historia/saves';

/** O quadro de desafios do Brutus (06/12/2026): 3 por semana de verdade, a conta das lutas e o pagamento. */
describe('o quadro de desafios do Brutus', () => {
  const seg = new Date(2026, 11, 7, 10); // uma segunda-feira
  const dom = new Date(2026, 11, 13, 22); // o domingo da mesma semana
  const outra = new Date(2026, 11, 14, 9); // a segunda seguinte

  it('a semana vai de segunda a domingo', () => {
    expect(semanaDe(seg)).toBe(semanaDe(dom));
    expect(semanaDe(outra)).not.toBe(semanaDe(seg));
  });
  it('são 3 desafios diferentes, sempre os mesmos na mesma semana, e mudam com a semana', () => {
    const a = desafiosDaSemana(semanaDe(seg));
    expect(a).toHaveLength(3);
    expect(new Set(a.map((d) => d.id)).size).toBe(3);
    expect(desafiosDaSemana(semanaDe(dom)).map((d) => d.id)).toEqual(a.map((d) => d.id));
    // em 10 semanas seguidas, o quadro não fica sempre igual
    const vistos = new Set<string>();
    for (let k = 0; k < 10; k++) vistos.add(desafiosDaSemana(`2027-S${k + 1}`).map((d) => d.id).join());
    expect(vistos.size).toBeGreaterThan(5);
  });
  it('as lutas somam; cumpriu, o Brutus paga uma vez só', () => {
    const d = desafiosDaSemana(semanaDe(seg))[0]!;
    let s: SaveHistoria = { ...criarSaveUnica(), pecas: 0 };
    s = registrarLuta(s, { [d.conta[0]!]: d.quantos - 1 }, seg);
    expect(feitoDe(quadroDe(s, seg), d)).toBe(d.quantos - 1);
    expect(cobrarDoQuadro(s, d.id, seg)).toBe(s); // ainda falta
    s = registrarLuta(s, { [d.conta[0]!]: 5 }, seg);
    const pago = cobrarDoQuadro(s, d.id, seg);
    expect(pago.pecas).toBe(d.pecas);
    expect(cobrarDoQuadro(pago, d.id, seg)).toBe(pago);
  });
  it('na semana seguinte a conta zera', () => {
    const d = desafiosDaSemana(semanaDe(seg))[0]!;
    const s = registrarLuta(criarSaveUnica(), { [d.conta[0]!]: 99 }, seg);
    expect(quadroDe(s, outra).conta).toEqual({});
  });
  it('todo desafio tem texto, meta e prêmio', () => {
    for (const d of POOL) {
      expect(d.texto.length).toBeGreaterThan(10);
      expect(d.quantos).toBeGreaterThan(0);
      expect(d.pecas).toBeGreaterThan(0);
    }
  });
});
