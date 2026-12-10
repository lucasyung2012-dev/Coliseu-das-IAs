import type { Livro } from '@/game/roma/livrosDaEstante';

/**
 * A CARA DO LIVRO (10/12/2026, o Lucas: "os livros na estante deixar muito mais bonito, com cara de livro,
 * porque isso só páginas em branco"). Tudo sai dos dados do livro, sempre igual para o mesmo livro:
 * - o desenho da capa (um ícone de Icones.tsx, pelo assunto do título; sem assunto, sorteado pelo título);
 * - o enfeite da moldura da capa (uma grade de pixels espelhada, sorteada pelo título);
 * - o jeito da lombada na estante (altura, grossura, se está encostada no vizinho);
 * - o número da página em algarismo romano (é Roma).
 */

/** Um número que é sempre o mesmo para o mesmo texto. */
export function numeroDoTexto(t: string): number {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** O assunto do título vira o desenho da capa (o primeiro que combinar). */
const ASSUNTOS: [RegExp, string][] = [
  [/estrela|céu|ceu|astro/i, 'estrela'],
  [/lua|noite|dormir|sono/i, 'lua'],
  [/sol\b|dia\b|almanaque|calend/i, 'sol'],
  [/coruja|ave|pássaro|passaro|pombo|bicho/i, 'ave'],
  [/raposa|fábula|fabula|lobo|loba/i, 'folha'],
  [/rio|mar|viagem|ulisses|navio|porto|barco/i, 'navio'],
  [/máquina|maquina|roldana|engrenagem|relógio|relogio|ampulheta/i, 'engrenagem'],
  [/mapa|morro|caminho/i, 'mapa'],
  [/roma|história|historia|templo|lei\b/i, 'templo'],
  [/herói|heroi|gladiador|minerva|aventura|luta/i, 'escudo'],
  [/canç|canc|música|musica|poema|verso/i, 'sino'],
  [/planta|cura|erva|jardim/i, 'folha'],
  [/receita|pão|pao|bolo|cozinha/i, 'saco'],
  [/conta|número|numero|mil\b|moeda|encomenda/i, 'moeda'],
  [/letra|caderno|ensinar|lição|licao|escrev|cópia|copia/i, 'pena'],
  [/pergunta|adivinha|segredo|mistério|misterio/i, 'interrogacao'],
  [/jogo|moinho|pedrinha/i, 'pedrinha'],
  [/ditado|avó|avo|conselho/i, 'coracao'],
  [/cortado|proibid|recolhid/i, 'cadeado'],
];
/** Sem assunto conhecido: um destes, pelo título. */
const SORTEADOS = ['estrela', 'folha', 'sol', 'coroa', 'globo', 'olho', 'vela', 'coracao'];

/** O desenho da capa (um nome de Icones.tsx). */
export function desenhoDaCapa(l: Pick<Livro, 'titulo' | 'carimbo'>): string {
  if (l.carimbo) return 'cadeado';
  for (const [re, icone] of ASSUNTOS) if (re.test(l.titulo)) return icone;
  return SORTEADOS[numeroDoTexto(l.titulo) % SORTEADOS.length]!;
}

/**
 * O enfeite da moldura: uma grade de 8 × 8 pixels espelhada dos dois lados (fica parecendo um bordado), feita
 * pelo título. '1' é ouro, '2' é a cor escura, '.' é vazio.
 */
export function enfeiteDaCapa(titulo: string): string[] {
  let h = numeroDoTexto(titulo) || 1;
  const prox = () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return (h >>> 0) / 4294967296;
  };
  const linhas: string[] = [];
  for (let y = 0; y < 8; y++) {
    let meia = '';
    for (let x = 0; x < 4; x++) {
      const r = prox();
      meia += r < 0.42 ? '1' : r < 0.6 ? '2' : '.';
    }
    linhas.push(meia + [...meia].reverse().join(''));
  }
  // espelhado de cima para baixo também
  return [...linhas.slice(0, 4), ...linhas.slice(0, 4).reverse()];
}

/** Como a lombada fica na estante: altura (0 a 1 do vão), grossura em pixels de desenho e a inclinação. */
export interface JeitoDaLombada {
  altura: number;
  grossura: number;
  inclina: number;
}

export function jeitoDaLombada(l: Pick<Livro, 'id' | 'titulo' | 'paginas' | 'forma'>, posicao: number): JeitoDaLombada {
  const n = numeroDoTexto(l.id + l.titulo);
  const forma = l.forma ?? 'livro';
  const altura = forma === 'tabuinha' ? 0.58 + (n % 7) / 100 : forma === 'rolo' ? 0.72 + (n % 9) / 100 : 0.82 + (n % 17) / 100;
  const grossura = forma === 'tabuinha' ? 9 : forma === 'rolo' ? 7 : Math.min(10, 6 + Math.ceil(l.paginas.length / 3) + (n % 3));
  // de vez em quando um livro encostado no vizinho (nunca o primeiro, que fica de pé no canto)
  const inclina = forma === 'livro' && posicao > 0 && n % 4 === 1 ? ((n >> 3) % 2 ? 6 : -6) : 0;
  return { altura, grossura, inclina };
}

/** O número da página em algarismo romano (1 a 3999). */
export function romano(n: number): string {
  const tabela: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let r = '';
  let k = Math.max(1, Math.min(3999, Math.floor(n)));
  for (const [v, s] of tabela) while (k >= v) {
    r += s;
    k -= v;
  }
  return r;
}

/** Uma cor mais escura (ou mais clara, com f > 1), para a sombra e o brilho da lombada e da capa. */
export function tom(cor: string, f: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(cor);
  if (!m) return cor;
  const v = parseInt(m[1]!, 16);
  const c = [(v >> 16) & 255, (v >> 8) & 255, v & 255].map((x) => Math.max(0, Math.min(255, Math.round(f > 1 ? x + (255 - x) * (f - 1) : x * f))));
  return `#${c.map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}
