/**
 * O TAMANHO DE CADA MÓVEL (08/12/2026, o Lucas: "móvel em qualquer lugar, tamanho de um bloco só,
 * pequenininho. Ajuste os móveis do tamanho que devem ser, o lugar que deve ser").
 *
 * Cada móvel tem a sua pegada no chão: a LARGURA (ao longo da parede em que ele encosta) e a FUNDURA (para
 * dentro do cômodo). A cama tem 1 de largura e 2 de fundura (a cabeceira na parede, o pé para o meio); a
 * estante tem 2 de largura e 1 de fundura; o balcão tem 3 de largura; o forno grande tem 2 × 2. O que é
 * pequeno (cesto, balde, vaso, banquinho) continua num quadradinho só.
 *
 * A FRENTE é para onde o móvel olha (o lado de usar). Ele fica de costas para a parede: a frente 'sul' é a
 * do móvel encostado na parede de cima, 'leste' na da esquerda, 'oeste' na da direita, 'norte' na de baixo.
 * Na planta, (x, y) é o canto de cima à esquerda da pegada; a frente vem da parede em que ele encosta, ou do
 * quarto valor do móvel quando a planta diz (o tapete no meio do cômodo, a mesa virada).
 */

export type Frente = 'sul' | 'leste' | 'norte' | 'oeste';
/** O número da frente no 3D (0 = sul, 1 = leste, 2 = norte, 3 = oeste). */
export const NUM_FRENTE: Record<Frente, 0 | 1 | 2 | 3> = { sul: 0, leste: 1, norte: 2, oeste: 3 };

/** Os do chão (de pisar por cima): nunca atrapalham o caminho. */
export const DE_PISAR = new Set<string>(['tapete', 'tapete-azul', 'tapete-grande', 'tapete-azul-grande', 'esteira', 'passadeira']);
export const ehDePisar = (tipo: string) => DE_PISAR.has(tipo);
/**
 * Os de pendurar na parede (09/12/2026, o Lucas: "parece que dá para passar, mas não passa"): o quadro, a
 * janela, o retrato, a lamparina, as ervas e as panelas penduradas ficam no alto da parede, finos; o chão
 * embaixo deles aparece inteiro, então ele também deixa passar (e nada mais fica em cima dele).
 */
export const DE_PAREDE = new Set<string>([
  'afresco', 'retrato-livia', 'janela-arco', 'ervas-penduradas', 'panelas-penduradas', 'raizes-penduradas', 'lamparina-pendurada', 'quadro-vinhos',
  // os ganchos, os mapas e as prateleirinhas presas na parede (moveis3d: ganchos, mapa e prat)
  'ganchos-toalha', 'ferraduras-parede', 'ferramentas-jardim', 'ferramentas-parede', 'mapa-canos', 'mapa-estrelas', 'mapa-galerias', 'mapa-mar',
  'prateleira-exvotos', 'prateleira-miniaturas', 'prateleira-tinteiros', 'prateleira-velas', 'prateleira-vidrinhos',
  // 10/12: o quadro dos moradores no patamar dos prédios de apartamento
  'quadro-moradores',
  // 10/12: os de pendurar das casas grandes da Baixada (moveis3d/grandesBaixada1.ts)
  'sandalias-na-parede', 'tesouras-na-parede', 'relevo-na-parede', 'rosas-na-parede', 'partituras-na-parede', 'panos-na-parede', 'peles-na-parede', 'escudo-na-parede', 'canos-na-parede', 'engrenagens-na-parede',
  // 10/12: os finos de parede das casas grandes da Baixada (as caixinhas de recado, a lousa, os serrotes, os
  // canos, os arreios): no 3D já eram finos, colados na parede, e o chão embaixo deles parecia livre
  'nichos-cartas', 'mapa-rotas-pombo', 'lousa-lino', 'selo-lei-parede', 'serrotes-parede', 'cinzel-parede', 'canos-parede', 'arreios', 'chicote-parede', 'engrenagens-parede', 'chaves-quartos',
  // 10/12: os de pendurar dos prédios grandes do rio (moveis3d/grandesRio.ts)
  'remos-na-parede', 'redes-na-parede', 'redes-votivas-na-parede', 'serrotes-na-parede', 'peixe-seco-na-parede', 'arcos-na-parede', 'aljavas-na-parede', 'anzois-na-parede', 'portas-na-parede', 'chave-na-parede',
  // 10/12: o quadro dos números da Dédala (moveis3d/grandesMaquinas.ts)
  'quadro-engrenagens', 'mascaras-na-parede', 'relogios-na-parede', 'lista-na-parede',
  // 10/12: os de pendurar das casas dos recantos (moveis3d/recantos.ts)
  'aros-na-parede', 'pentes-na-parede', 'flautas-na-parede',
  // 10/12: os finos de parede dos prédios grandes do leste (a lousa das apostas, os quadros, a trombeta, as cartas do céu)
  'lousa-apostas', 'tabela-corridas', 'quadrinhos-coliseu', 'trombeta-parede', 'carta-constelacao', 'astrolabio-parede', 'veus-pretos', 'lapides-prontas',
  // 10/12: os finos de parede das casas do Ludus (o escudo do Brutus, os remos do Octavius, o céu do Helios, as
  // tochas do salão escuro): no 3D já eram finos, colados na parede
  'escudo-brutus', 'remos-octavius', 'ceu-helios', 'tocha-salao',
]);
export const ehDeParede = (tipo: string) => DE_PAREDE.has(tipo);
/** Deixa passar por cima (ou por baixo): o do chão e o da parede. */
export const deixaPassar = (tipo: string) => ehDePisar(tipo) || ehDeParede(tipo);

/** As medidas que não seguem a regra do nome: [largura, fundura]. */
const MEDIDAS: Record<string, [number, number]> = {
  // os tapetes: um por cômodo, no meio (embaixo da mesa ou na frente da cama); a passadeira é a do corredor
  tapete: [3, 2], 'tapete-azul': [3, 2], 'tapete-grande': [4, 3], 'tapete-azul-grande': [4, 3], esteira: [2, 2], passadeira: [4, 1],
  // camas de casal e as que já são largas
  'cama-grande': [2, 2], 'camas-viajantes': [2, 2], maca: [1, 2], 'maca-ticio': [1, 2],
  // os divãs de comer (deitado, do lado da mesa)
  'leito-mesa': [2, 1], diva: [2, 1], sofa: [3, 1],
  // o lavatório da casa grande
  latrina: [2, 1],
  // as mesas grandes
  'mesa-comprida': [3, 1], 'mesa-banquete': [2, 2], 'mesa-mapa': [2, 2], 'mesa-pratos': [2, 1],
  // a cozinha
  fogao: [2, 1], 'balcao-potes': [2, 1], 'lareira-taverna': [2, 1], 'forno-pequeno-barro': [1, 1], 'forno-pao': [2, 2], 'forno-pedra': [2, 2], 'forno-redondo': [2, 2],
  // a oficina, o tear e as prensas
  tear: [2, 1], 'prensa-uva': [2, 2], 'prensa-roupa': [2, 1], 'prensa-livros': [2, 1], 'roda-polir': [2, 1], 'engrenagem-moinho': [2, 1], 'mo-pedra': [2, 2],
  'maquina-coberta': [2, 2], 'maquina-olho': [2, 2], 'tribuna-juiz': [2, 1], andaime: [2, 1], 'casco-barco': [3, 2], 'biga-quebrada': [2, 2],
  'parede-engrenagens': [2, 1], 'tabuas-empilhadas': [2, 1], 'pilha-canos': [2, 1], 'tonel-trastevere': [2, 2], 'balanca-grande': [2, 1], 'balanca-ferro': [2, 1],
  // a água
  'tanque-agua': [2, 1], 'tanque-lavar': [2, 1], 'tanque-frio': [2, 2], 'tanque-divisor': [2, 2], impluvio: [2, 2], piscina: [2, 2], 'banheira-marmore': [2, 2],
  // os bichos
  'baia-mula': [2, 2], 'baia-corrida': [2, 2], feno: [2, 1], 'feno-mercado': [2, 1], cocho: [2, 1], 'cocho-boi': [2, 1],
  // os varais e os panos
  'varal-dentro': [2, 1], 'varal-lencois': [2, 1], 'varal-roupa': [2, 1], 'varal-peixe-seco': [2, 1], 'peixe-seco-na-parede': [2, 1], 'panos-secando': [2, 1], 'bastidor-rede': [2, 1],
  // os barris juntos
  'barris-vinho': [2, 1], 'barris-taverna': [2, 1],
  // os do altar
  altar: [2, 1], 'altar-jano': [2, 1],
  // 09/12: o jardim do fundo da casa da Lívia (o canteiro, a cerca viva, a horta e as ervas)
  'canteiro-flores': [2, 1], 'cerca-viva': [2, 1], horta: [3, 2], 'canteiro-ervas': [2, 1],
  // 10/12: as casas grandes da Baixada (o varal das linguiças, o tanque do castelo, a carteira dupla da escola,
  // a mó grande do moinho e o banco de registros da água)
  'varal-linguicas': [2, 1], 'varal-ervas': [2, 1], 'tanque-castelo': [6, 4], 'carteira-dupla': [2, 1], 'mo-grande': [3, 3], 'registros-agua': [3, 1], 'funil-trigo': [2, 2], 'balanca-sacos': [2, 1],
  // 10/12: as casas grandes do Bairro das Máquinas e do Campo de Marte (moveis3d/grandesMaquinas.ts)
  eolipila: [2, 2], 'quadro-engrenagens': [2, 1], 'eixo-engrenagens': [3, 2], 'fole-grande': [2, 1], 'cenario-pintado': [2, 1], 'bastidor-livros': [2, 1], 'palco-ensaio': [3, 2],
  // 10/12: as casas dos recantos (a roda da cordoeira e os colchões empilhados)
  'roda-cordoeiro': [2, 1], 'colchoes-empilhados': [2, 1],
  // o elevador: o poço na parede, 2 de largura
  elevador: [2, 1], 'elevador-quebrado': [2, 1],
};

/** Os bancos compridos (2 de largura); o 'banco' sozinho é o banquinho de sentar na mesa. */
const BANCO_COMPRIDO = /^(banco-(comprido|espera|marmore|templo|espera-basilica|vestiario|banho|canto|suor|porta-velha|choro)|bancos-)/;
/** Os de um quadradinho mesmo que o nome pareça de móvel grande. */
const PEQUENO = /^(mesa-pavio|forno-pequeno|cama-gato|bercinho|berco)/;

/** [largura, fundura] do móvel (sem girar). */
export function tamanhoDoMovel(tipo: string): [number, number] {
  const m = MEDIDAS[tipo];
  if (m) return m;
  if (PEQUENO.test(tipo)) return [1, 1];
  if (/^(cama|beliche|catre|leito-cura|rede-cama)/.test(tipo)) return [1, 2];
  if (/^(mesa|escrivaninha|bancada)/.test(tipo)) return [2, 1];
  if (/^balcao/.test(tipo)) return [3, 1];
  if (/^(estante|prateleira|armario|arquivo-|nichos-|despensa|comoda)/.test(tipo) && tipo !== 'estante-queimada') return [2, 1];
  if (/^(forja|fornalha|forno-)/.test(tipo)) return [2, 2];
  if (BANCO_COMPRIDO.test(tipo)) return [2, 1];
  return [1, 1];
}

/** A pegada no chão da sala (x, y, largura e altura em quadradinhos), com o móvel virado para `frente`. */
export function pegada(x: number, y: number, tipo: string, frente: Frente): { x: number; y: number; w: number; h: number } {
  const [l, f] = tamanhoDoMovel(tipo);
  return frente === 'sul' || frente === 'norte' ? { x, y, w: l, h: f } : { x, y, w: f, h: l };
}

/**
 * Para onde o móvel olha quando a planta não diz: de costas para a parede em que encosta (a de cima
 * primeiro, depois a da esquerda, a da direita e a de baixo); no meio do cômodo, para o sul.
 */
export function frenteNoComodo(x: number, y: number, tipo: string, r: [number, number, number, number]): Frente {
  const [x0, y0, x1, y1] = r;
  if (y === y0) return 'sul';
  if (x === x0) return 'leste';
  const lo = pegada(x, y, tipo, 'oeste');
  if (lo.x + lo.w - 1 === x1) return 'oeste';
  const no = pegada(x, y, tipo, 'norte');
  if (no.y + no.h - 1 === y1) return 'norte';
  return 'sul';
}

/** A pegada e a frente de um móvel da planta ([x, y, tipo] ou [x, y, tipo, frente]) no seu cômodo. */
export function pegadaNoComodo(m: readonly [number, number, string, Frente?], r: [number, number, number, number]) {
  const frente = m[3] ?? frenteNoComodo(m[0], m[1], m[2], r);
  return { ...pegada(m[0], m[1], m[2], frente), frente };
}

/**
 * Os móveis que guardam coisas (baú, cômoda, despensa, armário, gaveteiro, estante, cofrinho): todos abrem
 * (o botão vira ABRIR e a tela mostra o móvel de perto).
 */
export function tipoDeGuardado(tipo: string): 'bau' | 'gaveteiro' | 'estante' | 'despensa' | 'barril' | 'forno' | null {
  if (/^bau/.test(tipo) || tipo === 'bauleiros' || tipo === 'cofrinho' || tipo === 'caixa-lembrancas' || tipo === 'caixote-livros' || tipo === 'malas-viajantes') return 'bau';
  if (tipo === 'comoda' || tipo === 'arquivo-gaveteiro' || tipo === 'gaveta-lacrada' || tipo === 'arquivo-processos') return 'gaveteiro';
  if (tipo === 'despensa' || /^armario/.test(tipo)) return 'despensa';
  if (/^estante/.test(tipo) && tipo !== 'estante-queimada') return 'estante';
  // 20/12/2026 (o Lucas: "barris... tudo que conseguir abrir"): o barril abre a tampa e o forno da casa abre a porta
  if (tipo === 'barril' || tipo === 'barril-azul') return 'barril';
  if (tipo === 'forno' || /^forno-(pao|pedra|redondo|pequeno-barro|tulia)$/.test(tipo)) return 'forno';
  return null;
}
