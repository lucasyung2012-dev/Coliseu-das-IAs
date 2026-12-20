import type { Cena } from './roteiro';
import { INIMIGOS } from './inimigos';

/**
 * Os nomes das coisas da história para as telas de teste (20/12/2026). Antes, o modo teste mostrava
 * "u3-cela (cutscene)" e o Lucas não entendia: agora diz "Filme", "Conversa", "Luta: Incinerador"...
 */
export const NOME_MINIGAME: Record<string, string> = {
  'esconder-livros': 'A Corrente de Livros', 'segurar-carroca': 'A Carroça Desgovernada', 'ler-marcas': 'O Labirinto das Penas', 'escolher-plano': 'A Mesa do Estrategista',
  furtivo: 'As Sombras', ritmo: 'A Manivela', proteger: 'O Escudo da Tribuna', armadilhas: 'A Dança dos Espetos', forja: 'Martelo a Dois', memoria: 'A Memória dos Golpes', corrida: 'A Corrida do Pátio', torre: 'A Torre de Caixotes',
  trio: 'A Muralha de Palha', remar: 'O Tambor do Feitor', tempestade: 'A Tempestade', perseguicao: 'A Fuga pela Baixada', canhoes: 'A Bordada', estrelas: 'A Rota de Óstia', barcos: 'A Naumaquia',
  telescopio: 'A Luneta', saltos: 'Os Saltos do Helios', espelhos: 'O Feixe de Sol', 'mapa-ceu': 'O Mapa do Céu', 'trio-meio': 'O Meio da Muralha', 'trio-escuro': 'Bonecos no Escuro', 'varal': 'O Varal do Vento', 'pedras-aqueduto': 'As Pedras do Aqueduto', 'farol': 'A Luz do Farol', 'chamines': 'As Sombras das Chaminés', 'roda-sol': 'A Roda de Sol', 'espelhos-povo': 'Os Espelhos do Povo', 'comporta': 'A Comporta do TUM', enigmas: 'As Portas da Sibila', revezamento: 'O Túnel das Três Trancas',
};

const TIPO: Record<Cena['tipo'], string> = {
  cutscene: 'Filme',
  conversa: 'Conversa',
  explorar: 'Explorar',
  luta: 'Luta',
  desafio: 'Minigame',
  ludus: 'No Ludus',
  fase: 'Fase',
  mundo: 'Andar no mapa',
  escolha: 'Escolha',
};

/** Um nome curto e claro para uma cena: o tipo e, quando tem, contra quem ou qual minigame. */
export function rotuloDaCena(c: Cena): string {
  if (c.tipo === 'luta') return `Luta: ${INIMIGOS[c.inimigo]?.nome ?? c.inimigo}`;
  if (c.tipo === 'desafio') return `Minigame: ${NOME_MINIGAME[c.desafio] ?? c.desafio}`;
  const comeco = c.tipo === 'cutscene' ? c.quadros[0]?.texto : c.tipo === 'conversa' ? c.falas[0]?.texto : undefined;
  return comeco ? `${TIPO[c.tipo]}: "${trecho(comeco)}"` : (TIPO[c.tipo] ?? c.tipo);
}

/** O começo de um texto, para reconhecer a cena (até umas 5 palavras). */
function trecho(t: string): string {
  const limpo = t.replace(/\s+/g, ' ').trim();
  return limpo.length <= 32 ? limpo : `${limpo.slice(0, 30).replace(/\s\S*$/, '')}...`;
}
