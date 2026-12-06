import type { Falante } from '@/game/historia/roteiro';

/**
 * A LETRA DE CADA UM (06/12/2026, o Lucas: "pra cada personagem uma fonte diferente, pra deixar bem
 * personalizado"). Cada personagem fala com a sua fonte de pixel; quem não está na lista usa a letra
 * de Roma (Pixelify Sans). As classes ficam em src/styles/index.css (cada fonte tem um tamanho
 * próprio pra todas parecerem do mesmo tamanho). Pra trocar a fonte de alguém, é só mudar aqui.
 */
const FONTES: Partial<Record<Falante, string>> = {
  cassius: 'fonte-cassius', // Tiny5: firme e redonda
  octavius: 'fonte-octavius', // VT323: tela de computador antigo
  helios: 'fonte-helios', // DotGothic16: fina e brilhante
  livia: 'fonte-livia', // Handjet: alta e elegante
  'livia-pequena': 'fonte-livia',
  brutus: 'fonte-brutus', // Jersey 10: grossa, de lutador
  censor: 'fonte-censor', // Silkscreen: larga e mandona, de carimbo
  pistao: 'fonte-pistao', // Micro 5: miúda, de engrenagem
  sibila: 'fonte-sibila', // Bitcount Prop Double: letras de pontinhos, como estrelas, num brilho lilás
};

/** A classe da fonte de quem fala. */
export function fonteDe(quem: Falante): string {
  return FONTES[quem] ?? 'fonte-roma';
}
