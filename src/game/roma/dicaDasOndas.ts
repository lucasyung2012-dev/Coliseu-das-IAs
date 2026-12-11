import type { CenaCidade } from './cenas';
import { APELIDO, LICOES } from './licoesDoBrutus';
import type { Heroi } from './romaNova';

/**
 * ONDE FICAM AS ONDAS (11/12/2026, o Lucas: "o Brutus tem que dar uma direção, um tutorial de onde ficam as
 * Ondas"). As Ondas do Coliseu começam batendo no gongo, lá na areia da arena. Para chegar: entrar no Coliseu
 * pela porta grande, seguir reto pelo átrio dos portões, atravessar a galeria de baixo e passar pelo arco de
 * dentro (o da arena).
 * - O BRUTUS CONTA (uma vez, no Ludus, na saída do portão), quando os três já lutam juntos e as Ondas valem na
 *   história. Ele já ensinou o resto do Ludus antes (licoesDoBrutus.ts): esta é a lição de depois. No fim, o
 *   Coliseu fica marcado no mapa.
 * - NA MOCHILA, em PEDIDOS: enquanto ninguém venceu nenhuma onda, o pedido do Brutus fica lá.
 * - DENTRO DO COLISEU: a placa de madeira na coluna do átrio (ARENA - AS ONDAS, com a seta), a placa de pedra em
 *   cima da porta da galeria e em cima do arco da arena, as setas pintadas no chão; no minimapa, a marca do gongo.
 * As falas são RASCUNHO (o Lucas reescreve).
 */

/** O prédio do Coliseu e as salas dele (o térreo dos portões e a arena). */
const TERREO = 'casa-coliseu';
const ARENA = 'arena';

/** Onde ficam as placas e as setas (coliseu3d.ts desenha; os testes conferem que estão no lugar certo). */
export const PLACA_DAS_ONDAS = {
  /** A placa de madeira pregada na coluna do átrio, virada para quem entra pela porta da rua. */
  colunas: [{ sala: TERREO, x: 24, y: 26 }],
  /** A placa de pedra em cima do vão do átrio para a galeria (lado 1: a face que olha para o átrio). */
  portas: [{ sala: TERREO, x: 20, y: 18, lado: 1 }],
  /** As setas pintadas no chão, da porta da rua até o arco da arena. */
  setas: [{ sala: TERREO, pontos: [[20, 27], [20, 25], [21, 21], [20, 19], [20, 17], [20, 15]] as [number, number][] }],
};

/** No minimapa: o que marcar em cada sala (a porta da arena no térreo; o gongo na arena). */
export const MARCAS_DAS_ONDAS: Record<string, { x: number; y: number; rotulo: string }> = {
  [TERREO]: { x: 20, y: 14, rotulo: 'ARENA' },
  [ARENA]: { x: 26, y: 8, rotulo: 'GONGO' },
};

/** O Coliseu no mapa da cidade (a marca que o Brutus deixa: o GPS leva até a porta grande). */
export const MARCA_COLISEU = { x: 180, y: 88, andar: 'rua' as const };

const CENA = {
  id: 'brutus-ondas',
  nome: 'AS ONDAS DO COLISEU',
  perto: [291, 144] as [number, number],
  raio: 4,
  foco: [291, 140] as [number, number],
};

/** A cena do Brutus para quem está andando (com o apelido e a resposta dele). */
export function cenaDasOndas(heroi: Heroi): CenaCidade {
  const a = APELIDO[heroi];
  const resposta: Record<Heroi, string> = {
    cassius: 'Porta grande, átrio, galeria de baixo, arco da arena, gongo. Anotado.',
    octavius: 'Bater num gongo enorme? Finalmente uma ordem que eu gosto.',
    helios: 'Eu já ouvi esse gongo num sonho. Era bem mais alto.',
  };
  return {
    ...CENA,
    falas: [
      { quem: 'brutus', texto: `${a}! Antes de sair. Agora que vocês três lutam juntos, está na hora das ONDAS.`, jeito: 'grito' },
      { quem: 'brutus', texto: 'As Ondas do Coliseu: inimigo atrás de inimigo, um grupo depois do outro, cada vez mais forte. Quanto mais longe vocês forem, mais peças levam.' },
      { quem: 'brutus', texto: 'O caminho: entra no Coliseu pela porta grande, segue reto pelo átrio, atravessa a galeria de baixo e passa pelo arco grande. É a arena.' },
      { quem: 'brutus', texto: 'Na areia tem um gongo de bronze. Bate nele e as Ondas começam. Tem placa e seta mostrando o caminho, para quem não presta atenção.' },
      { quem: heroi, texto: resposta[heroi] },
      { quem: 'brutus', texto: 'Marquei o Coliseu no seu mapa. E não me volta sem vencer pelo menos uma onda.' },
    ],
  };
}

/**
 * A cena das Ondas começa aqui? Uma vez só, na rua do Ludus perto do portão, depois das três lições do Brutus e
 * só quando as Ondas já valem (`ondasLiberadas`: os três juntos na história).
 */
export function ondasAqui(x: number, y: number, andar: string, vistas: readonly string[], heroi: Heroi, ondasLiberadas: boolean): CenaCidade | null {
  if (!ondasLiberadas || andar !== 'rua' || vistas.includes(CENA.id)) return null;
  if (LICOES.some((l) => !vistas.includes(l.id))) return null;
  if (Math.hypot(x - CENA.perto[0], y - CENA.perto[1]) >= CENA.raio) return null;
  return cenaDasOndas(heroi);
}

/** O pedido do Brutus na Mochila (aba PEDIDOS). */
export const PEDIDO_DAS_ONDAS = {
  id: 'ondas',
  quem: 'Brutus',
  texto: 'Vencer as Ondas do Coliseu: entrar pela porta grande, seguir reto pelo átrio e pela galeria de baixo, passar pelo arco da ARENA e bater no gongo de bronze.',
};

/** O pedido vale enquanto as Ondas estão liberadas e ninguém venceu nenhuma onda ainda (o recorde do save). */
export function pedidoDasOndas(ondasLiberadas: boolean, recorde: number | undefined) {
  return ondasLiberadas && !(recorde && recorde > 0) ? [PEDIDO_DAS_ONDAS] : [];
}
