import type { TipoMovel } from './romaNova';

/**
 * OS DETALHES A MAIS (05/12/2026, o Lucas: "detalhar todos os interiores"): mais coisas dentro das casas
 * que estavam vazias, cada uma do ofício de quem mora ali. Contados do canto de dentro do prédio,
 * como os móveis de sempre (a coluna da porta fica livre).
 */
export const DETALHES: Record<string, [number, number, TipoMovel][]> = {
  'concordia': [[0, 0, 'pomba-pedestal'], [7, 0, 'oferendas-concordia'], [0, 6, 'banco-marmore'], [7, 6, 'vaso-oliveira']],
  'basilica': [[0, 0, 'tribuna-juiz'], [17, 0, 'arquivo-processos'], [0, 5, 'banco-espera-basilica'], [17, 5, 'tabuas-leis']],
  'castelo-agua': [[5, 0, 'cano-chumbo'], [0, 3, 'balde-agua'], [6, 5, 'medidor-agua'], [3, 5, 'ferramentas-aguadeiro']],
  'templo-apolo': [[4, 0, 'louros-pendurados'], [11, 0, 'disco-sol'], [1, 3, 'banco-templo'], [12, 3, 'cesto-louro']],
  'casa-pescador': [[6, 0, 'varal-peixe-seco'], [0, 3, 'cama-pescador'], [6, 3, 'lampiao-pescador']],
  'pergaminheiro': [[4, 0, 'rolos-pergaminho'], [0, 3, 'tina-cal'], [4, 3, 'facas-raspar']],
  'mercado-boi': [[9, 0, 'sino-leilao'], [0, 3, 'cocho-boi'], [9, 3, 'placa-precos']],
  'casa-aquario': [[5, 0, 'nivel-agua'], [0, 3, 'bacia-amostras']],
  'casa-lumen': [[5, 0, 'telescopio-pequeno'], [0, 3, 'bau-lumen'], [5, 3, 'mesa-chas']],
  'cocheira-verdes': [[3, 0, 'bandeira-verde'], [0, 3, 'escova-cavalo'], [5, 3, 'trofeu-verde']],
  'mapas-ceu': [[5, 0, 'pilha-mapas'], [0, 3, 'banco-desenhista'], [5, 3, 'tinteiro-azul']],
  'escola-musica': [[1, 0, 'partituras-parede'], [0, 3, 'bancos-alunos'], [7, 3, 'cimbalos']],
  'moinho': [[4, 0, 'engrenagem-moinho'], [0, 3, 'pedra-afiar-mo'], [7, 3, 'cesto-trigo']],
  'termas-agripa': [[3, 0, 'mosaico-golfinho'], [0, 3, 'jarros-perfume'], [7, 3, 'toalhas-termas']],
  'copistas': [[6, 0, 'estante-copias'], [6, 3, 'lamparina-copista']],
  'insula-varais': [[1, 0, 'varal-dentro'], [1, 3, 'bercinho']],
  'oficina-canos': [[0, 3, 'pilha-canos'], [6, 3, 'ferramentas-encanador']],
  'oficina-lentes': [[0, 3, 'cristais-brutos'], [6, 3, 'lupa-pe']],
  'lamparinas': [[0, 1, 'molde-lamparina'], [0, 7, 'lamparina-pendurada'], [3, 7, 'cesto-pavios']],
};
