/**
 * AS DICAS DA CIDADE (20/12/2026, os jogadores de teste: "a cidade não diz o que fazer"). Na primeira vez que
 * alguém entra em Roma, uma dica desenhada: como andar, como girar a câmera e o botão de usar. Aparece uma vez
 * só (guardada no aparelho, numa chave própria, fora do save).
 *
 * E o OBJETIVO no topo: dentro da história, o próximo lugar da história (a bandeira no minimapa também).
 * Os textos são RASCUNHO para o Lucas.
 */
export const CHAVE_DICAS = 'coliseu.roma-nova.dicas-vistas';

export function dicaJaVista(): boolean {
  try {
    return localStorage.getItem(CHAVE_DICAS) === '1';
  } catch {
    return false;
  }
}

export function guardarDicaVista() {
  try {
    localStorage.setItem(CHAVE_DICAS, '1');
  } catch {
    /* sem localStorage: a dica volta da próxima vez, sem problema */
  }
}

/** "Vá ao/à ..." de cada lugar da história. */
const PARA_ONDE: Record<string, string> = {
  forum: 'AO FÓRUM',
  subura: 'À BAIXADA',
  coliseu: 'AO COLISEU',
  ludus: 'AO LUDUS',
  observatorio: 'AO OBSERVATÓRIO',
  aqueduto: 'AO AQUEDUTO',
  templo: 'AO TEMPLO DE APOLO',
  biblioteca: 'À BIBLIOTECA',
  porto: 'AO PORTO DE ÓSTIA',
  catacumbas: 'ÀS CATACUMBAS',
};

/** O objetivo curto do topo da tela (ou null, se a história não tem um próximo lugar conhecido). */
export function objetivoDaHistoria(proximo: string | null | undefined): string | null {
  if (!proximo) return null;
  const para = PARA_ONDE[proximo];
  return para ? `VÁ ${para}` : null;
}
