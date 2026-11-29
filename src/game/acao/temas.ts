/**
 * O TEMA DE CADA ARENA (28/11/2026): qual é o lugar (para o fundo) e as duas COISAS DO CENÁRIO que dá para usar.
 * O Lucas: "o cenário pode ser influente, útil ou não útil, mas não a ponto de atrapalhar e te matar". Então as
 * coisas só ajudam: batem nos inimigos, curam o gladiador ou deixam o inimigo tonto. Nunca acertam você.
 * Com o Octavius (o mestre dos planos), tudo vale o dobro e volta mais rápido.
 */
export type TemaArena = 'ludus' | 'coliseu' | 'biblioteca' | 'porto' | 'navio' | 'telhados' | 'subterraneo' | 'rua' | 'forum' | 'templo' | 'aqueduto';

export function temaDoLugar(lugar?: string): TemaArena {
  const l = lugar ?? '';
  if (/coliseu|arena|camarote/.test(l)) return 'coliseu';
  if (/biblioteca/.test(l)) return 'biblioteca';
  if (/navio|galera|frota|mar-|conves/.test(l)) return 'navio';
  if (/porto|cais|docas|praia/.test(l)) return 'porto';
  if (/observatorio|telhado/.test(l)) return 'telhados';
  if (/catacumba|hipogeu|esgoto|tunel|cofre|cela|porao/.test(l)) return 'subterraneo';
  if (/templo|oraculo/.test(l)) return 'templo';
  if (/aqueduto/.test(l)) return 'aqueduto';
  if (/forum|tribuna/.test(l)) return 'forum';
  if (/rua|beco|mercado|subura|roma|jaula|praca/.test(l)) return 'rua';
  return 'ludus';
}

/** O que a coisa faz quando você bate nela. */
export type EfeitoAdereco = 'explode' | 'cai' | 'cura' | 'clarao' | 'agua' | 'coluna' | 'mastro' | 'chamine' | 'tambor' | 'comporta';
/** As coisas que só ficam ali (o chefão bate nelas, ou você se esconde atrás): bater não faz nada. */
export const PARADOS: EfeitoAdereco[] = ['coluna', 'mastro', 'chamine'];
export interface DefAdereco {
  nome: string;
  efeito: EfeitoAdereco;
  /** O jeito de desenhar. */
  desenho: 'barril' | 'estante' | 'lustre' | 'balde' | 'flores' | 'gancho' | 'canhao' | 'telha' | 'tocha' | 'fonte' | 'espelho' | 'pedra' | 'armas' | 'coluna' | 'mastro' | 'chamine' | 'tambor' | 'comporta' | 'caixote' | 'grade';
}

export const ADERECOS: Record<TemaArena, [DefAdereco, DefAdereco]> = {
  ludus: [
    { nome: 'BALDE DO BRUTUS', efeito: 'cura', desenho: 'balde' },
    { nome: 'SUPORTE DE ARMAS', efeito: 'cai', desenho: 'armas' },
  ],
  coliseu: [
    { nome: 'FLORES DA PLATEIA', efeito: 'cura', desenho: 'flores' },
    { nome: 'JARRO DE ÓLEO', efeito: 'explode', desenho: 'barril' },
  ],
  biblioteca: [
    { nome: 'ESTANTE', efeito: 'cai', desenho: 'estante' },
    { nome: 'LUSTRE', efeito: 'clarao', desenho: 'lustre' },
  ],
  porto: [
    { nome: 'BARRIL', efeito: 'explode', desenho: 'barril' },
    { nome: 'GANCHO DO GUINDASTE', efeito: 'cai', desenho: 'gancho' },
  ],
  navio: [
    { nome: 'CANHÃO DO CONVÉS', efeito: 'explode', desenho: 'canhao' },
    { nome: 'BARRIL DE ÁGUA', efeito: 'cura', desenho: 'barril' },
  ],
  telhados: [
    { nome: 'TELHA SOLTA', efeito: 'cai', desenho: 'telha' },
    { nome: 'LANTERNA', efeito: 'clarao', desenho: 'tocha' },
  ],
  subterraneo: [
    { nome: 'TOCHA', efeito: 'clarao', desenho: 'tocha' },
    { nome: 'PEDRA SOLTA', efeito: 'cai', desenho: 'pedra' },
  ],
  rua: [
    { nome: 'FONTE', efeito: 'cura', desenho: 'fonte' },
    { nome: 'BARRIL DA FEIRA', efeito: 'explode', desenho: 'barril' },
  ],
  forum: [
    { nome: 'FONTE', efeito: 'cura', desenho: 'fonte' },
    { nome: 'ESTANDARTE DO CENSOR', efeito: 'cai', desenho: 'armas' },
  ],
  templo: [
    { nome: 'ESPELHO DE BRONZE', efeito: 'clarao', desenho: 'espelho' },
    { nome: 'BRASEIRO', efeito: 'explode', desenho: 'tocha' },
  ],
  aqueduto: [
    { nome: 'ÁGUA DO CANAL', efeito: 'cura', desenho: 'fonte' },
    { nome: 'PEDRA DO ARCO', efeito: 'cai', desenho: 'pedra' },
  ],
};
