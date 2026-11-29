import { agirRevezamento, novoRevezamento, OBSTACULOS, passoRevezamento, trocarRevezamento, VEM_NO_REVEZAMENTO, type EstadoRevezamento } from '@/game/historia/revezamento';

/** O revezamento das três trancas (29/11/2026): só passa quem troca de gladiador na hora certa. */
function ate(s0: EstadoRevezamento, cond: (s: EstadoRevezamento) => boolean, max = 30): EstadoRevezamento {
  let s = s0;
  for (let k = 0; k < max * 60 && !cond(s) && !s.fim; k++) s = passoRevezamento(s, 1 / 60);
  return s;
}
const naZona = (s: EstadoRevezamento) => s.vindo.some((o) => o.x <= 30);

describe('o revezamento das três trancas', () => {
  it('cada coisa só um resolve: pedra o Cassius, rato o Octavius, sombra o Helios', () => {
    expect(OBSTACULOS.pedra.quem).toBe('cassius');
    expect(OBSTACULOS.rato.quem).toBe('octavius');
    expect(OBSTACULOS.sombra.quem).toBe('helios');
  });
  it('quem fica parado sem agir perde (as coisas passam)', () => {
    const s = ate(novoRevezamento(), () => false, 60);
    expect(s.fim).toBe('perdeu');
  });
  it('com o gladiador errado, perde um coração; com o certo, acerta', () => {
    let s = ate(novoRevezamento(), naZona);
    const primeira = s.vindo.find((o) => o.x <= 30)!;
    expect(primeira.tipo).toBe('pedra');
    s = agirRevezamento(s); // o Cassius começa na frente
    expect(s.acertos).toBe(1);
    s = ate(s, naZona); // a segunda é um rato: o Cassius erra
    s = agirRevezamento(s);
    expect(s.vidas).toBe(2);
  });
  it('trocar demora um pouquinho: agir na hora da troca não vale', () => {
    let s = ate(novoRevezamento(), naZona);
    s = trocarRevezamento(s, 'octavius');
    const antes = s.acertos + s.vidas;
    s = agirRevezamento(s);
    expect(s.acertos + s.vidas).toBe(antes);
  });
  it('trocando sempre para quem resolve, passa o túnel inteiro', () => {
    let s = novoRevezamento();
    for (let k = 0; k < 120 * 60 && !s.fim; k++) {
      s = passoRevezamento(s, 1 / 60);
      const prox = [...s.vindo].sort((a, b) => a.x - b.x)[0];
      if (prox && OBSTACULOS[prox.tipo].quem !== s.frente && prox.x < 70) s = trocarRevezamento(s, OBSTACULOS[prox.tipo].quem);
      if (prox && prox.x <= 30) s = agirRevezamento(s);
    }
    expect(s.fim).toBe('ok');
    expect(s.acertos).toBe(VEM_NO_REVEZAMENTO);
  });
});
