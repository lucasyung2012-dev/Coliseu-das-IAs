import type { Visual } from '@/ui/pixel/gente';
import type { Fala } from '../historia/roteiro';
import { RUA, topoDe, type CoisaRoma, type Enfeite, type Guardado, type Hora, type PessoaRoma, type Predio } from './romaNova';

/**
 * OS BAIRROS A 10, GRUPO D (14/12/2026, o Lucas: "Todos têm que ficar com 10." e depois: "Eles podem ter áreas
 * livres, mas tem que fazer sentido. Sem poluição só para preencher."). Seis lugares que estavam bonitos mas
 * vazios ganham gente com rotina, bichos, coisas do ofício de cada um, curiosidades e uma tarefa pequena ligada
 * à história. Nada espalhado à toa: cada pessoa mora ou trabalha ali, cada coisa é do ofício de alguém.
 *
 * - o BECO DAS BANCAS: as quatro lojinhas abertas, as vendedoras na banca, o carregador que corta caminho, o
 *   menino dos recados e o gato do sal; a valeta de seixo no meio. A tarefa: as três PENAS DE CARVÃO (o sinal dos
 *   Copistas) levam à porta de trás do Clávio, o das chaves.
 * - a RUA DOS OFÍCIOS: cada artesão na porta da sua oficina (a cordoeira andando de costas, torcendo a corda pela
 *   rua inteira), os panos tingidos da Fausta secando por cima da rua, os barris do Fúlvio, o relógio de sol do
 *   Aurélio. A tarefa: a vó Tércia e o Tintino contam o que tem embaixo do pano (o sino da Biblioteca).
 * - o CÉLIO: o santuário lá no alto, as ruínas da villa velha com o chão de mosaico, o pastor com as ovelhas, a
 *   moça da vinha e o desenhista do mirante. A tarefa: as três pistas da villa contam de quem ela era (o
 *   construtor do Guardião 0).
 * - o JARDIM DO LAGO e o POMAR: a jardineira regando, o poeta no banco, o flautista na pérgola, o pintor e a viúva
 *   na beira do lago com os patos, o pomareiro e os netos colhendo fruta. A tarefa: os três versos escondidos do
 *   Versílio montam o poema inteiro.
 * - a ILHA DO TIBRE: o dormitório dos romeiros (quem dorme no templo para sonhar com a cura) e a casa da balsa,
 *   a enfermeira, os doentes, o barqueiro da balsa, o pescador da ponte e a cabra do leite. A tarefa: o livro das
 *   muitas curas da Hígia (a Lei quer um remédio só para toda doença).
 * - o CAIS DO PORTO: o cais dos armazéns, mais embaixo, com o armazém do grão e o das ânforas, o guindaste, o
 *   píer de tábua, os estivadores descarregando, a marinheira, o menino das gaivotas. A tarefa: a ânfora de fundo
 *   falso (os livros dos Copistas descem o rio escondidos no meio do azeite).
 *
 * Os nomes, as falas e os textos são RASCUNHO para o Lucas reescrever.
 */

type Estilo = NonNullable<Predio['estilo']>;
const e = (teto: string, parede: string, janela: string, porta: string): Estilo => ({ teto, parede, janela, porta });

/** As casas novas (todas abrem: as plantas de dentro estão em plantasBairrosD.ts). */
interface CasaNova {
  id: string;
  nome: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** A coluna da porta, contada do canto esquerdo. */
  porta: number;
  alto: number;
  telhado: string;
  parede: string;
  estilo: Estilo;
  /** O chão da faixa de trás (a linha do telhado). */
  atras: number;
}
export const CASAS_D: CasaNova[] = [
  // a Ilha do Tibre: o dormitório dos romeiros (no lado oeste da praça do templo) e a casa da balsa (no leste)
  { id: 'ilha-romeiros', nome: 'Dormitório dos Romeiros', x: 65, y: 148, w: 7, h: 5, porta: 3, alto: 1, telhado: '#4a7a6a', parede: '#ece6d4', estilo: e('lajes', 'cal', 'arco', 'arco'), atras: RUA.ILHA },
  { id: 'ilha-balsa', nome: 'Casa da Balsa do Fortúnio', x: 76, y: 151, w: 6, h: 4, porta: 3, alto: 1, telhado: '#5a4a3a', parede: '#d8ccb0', estilo: e('tabuas', 'tijolo', 'veneziana', 'tabuas'), atras: RUA.ILHA },
  // o Célio: a ala que sobrou da villa velha, no patamar plano do alto (a porta abre para o chão de mosaico)
  { id: 'celio-ala', nome: 'A Ala Velha da Villa', x: 253, y: 165, w: 6, h: 4, porta: 3, alto: 1, telhado: '#8a4a32', parede: '#e4d8bc', estilo: e('lajes', 'pedra', 'arco', 'dupla'), atras: RUA.SEBE },
  // o Cais dos Armazéns (embaixo do Mercado dos Bois)
  { id: 'cais-horreo', nome: 'Armazém do Grão do Lólio', x: 99, y: 166, w: 9, h: 5, porta: 4, alto: 1, telhado: '#8a5a3a', parede: '#e0cca8', estilo: e('telha', 'tijolo', 'grade', 'dupla'), atras: RUA.CAIS },
  { id: 'cais-armazem', nome: 'Armazém das Ânforas da Brísida', x: 109, y: 166, w: 8, h: 5, porta: 3, alto: 1, telhado: '#6a4a3a', parede: '#d4c4a4', estilo: e('velha', 'pedra', 'redonda', 'tabuas'), atras: RUA.CAIS },
];

/** Os bichos e as pessoas: o desenho de cada um (ninguém repete). */
const V = (corpo: Visual['corpo'], cabelo: Visual['cabelo'], rosto: Visual['rosto'], roupa: Visual['roupa'], carrega: Visual['carrega'], pele: string, corCabelo: string, corRoupa: string, corDetalhe: string, corCoisa?: string): Visual => ({ corpo, cabelo, rosto, roupa, carrega, pele, corCabelo, corRoupa, corDetalhe, ...(corCoisa ? { corCoisa } : {}) });

const DIA: Hora[] = ['manha', 'tarde'];
const SEMPRE: Hora[] = ['manha', 'tarde', 'noite'];
const p = (id: string, nome: string, quem: PessoaRoma['quem'], rota: [number, number][], visual: Visual, falas: string[], o: { pausa?: number; velocidade?: number; turno?: Hora[] } = {}): PessoaRoma => ({
  id, nome, quem, andar: 'rua', rota, pausa: o.pausa ?? 4500, velocidade: o.velocidade ?? 0.45, visual, turno: o.turno ?? DIA,
  falas: falas.map((texto) => ({ quem, texto } as Fala)),
});
/** Um bicho: fala como narrador não (o retrato é o desenho dele), e o turno é o dele. */
const bicho = (id: string, nome: string, rota: [number, number][], visual: Visual, falas: string[], turno: Hora[] = DIA, velocidade = 0.35): PessoaRoma => ({
  id, nome, quem: 'povo', andar: 'rua', rota, pausa: 3500, velocidade, visual, turno, falas: falas.map((texto) => ({ quem: 'povo' as const, texto })),
});

export const PESSOAS_D: PessoaRoma[] = [
  // ------------------------------------------------------------------ o Beco das Bancas
  p('beco-olivia', 'Olívia, a do azeite', 'feirante', [[223, 117], [226, 114]], V('velha', 'lenco', 'rugas', 'avental', 'jarro', '#d8a070', '#e0dcd4', '#6a7a3a', '#e8dcc0', '#c8a040'), [
    'Azeite da Sabina, prensado a frio! Quem traz a talha de casa paga menos. Quem traz a talha furada paga mais.',
    'Anoto tudo no meu caderninho. Quem não pode pagar hoje, paga depois. O caderninho é grosso, mas o coração é maior.',
  ], { pausa: 6000, velocidade: 0.3 }),
  p('beco-salustio', 'Salústio, o do sal', 'feirante', [[229, 114], [231, 116]], V('gordo', 'careca', 'bigode', 'avental', 'balde', '#e0a878', '#3a2414', '#f0ece0', '#9a9488', '#d8d8d0'), [
    'Sabia que o soldado recebia o pagamento em sal? Por isso se chama salário! ... Você já sabia? Todo mundo já sabia.',
    'O sal vem de Óstia, de carroça. Quando chove, o meu depósito chora sal. Eu recolho as lágrimas e vendo de novo.',
  ], { pausa: 5000 }),
  p('beco-quieta', 'Quieta, a dos cestos', 'feirante', [[233, 117], [236, 117]], V('mulher', 'trancas', 'sardas', 'tunica', 'cesto', '#c88a5a', '#4a2a14', '#8a6a3a', '#dcc8a0', '#b8904a'), [
    'O meu irmão, o Sérvio, diz que eu copio as cestas dele. Ele que copia as minhas! Desde os sete anos!',
    'Junco do Egito, palha da Campânia, vime do Tibre. Cesto bom aguenta peixe molhado e fofoca seca.',
  ], { pausa: 5500, velocidade: 0.35 }),
  p('beco-clavio', 'Clávio, o das chaves', 'povo', [[239, 114], [242, 114]], V('magro', 'curto', 'oculos', 'avental', 'chave', '#a86a40', '#2a1a10', '#5a5a64', '#8a6a3a', '#c8a040'), [
    'Faço chave para qualquer porta. Menos para a da Lei: a fechadura dela não tem buraco.',
    'Um grampo e um assobio. Com isso eu abro qualquer coisa. Mas só a porta de quem perdeu a chave, viu?',
    'Você anda olhando as paredes do beco. Bom. Quem olha parede acha coisa.',
  ], { pausa: 6000, velocidade: 0.3 }),
  p('beco-hostilio', 'Hostílio, o carregador', 'povo', [[217, 115], [243, 115]], V('homem', 'gorro', 'barba', 'tunica-curta', 'tabua', '#8a5030', '#2a1a10', '#7a5a3a', '#4a3a2a', '#a8844e'), [
    'Do Argileto para o Coliseu, pelo beco, é a metade do caminho. Eu passo aqui vinte vezes por dia. Já conheço cada buraco pelo nome.',
    'Hoje é tábua para o andaime do Colosso. Amanhã também. O Colosso nunca fica pronto e eu nunca fico rico.',
  ], { pausa: 1500, velocidade: 0.7 }),
  p('beco-pupo', 'Pupo, o menino dos recados', 'crianca', [[220, 114], [232, 116], [241, 117], [228, 117]], V('crianca', 'cacheado', 'sardas', 'tunica-curta', 'pombo', '#e0a878', '#a85a2a', '#c84a3a', '#f0d040', '#d8d8d0'), [
    'Recado, recado! Uma moeda e eu levo para qualquer canto da Baixada. Duas moedas e eu levo correndo.',
    'A Olívia mandou dizer para o Salústio que o sal estava salgado demais. Eu não entendi, mas eu entrego.',
  ], { pausa: 1200, velocidade: 0.95 }),
  p('beco-sabina', 'Dona Sabina, a freguesa', 'povo', [[218, 117], [228, 116], [238, 116]], V('gordo', 'coroa-flores', 'liso', 'vestido', 'bolsa', '#f0c8a0', '#6a3a1a', '#8a3a5a', '#e8d8b0', '#7a4a2a'), [
    'Eu venho ao beco toda manhã. Primeiro o azeite, depois o sal, depois a fofoca. A fofoca é de graça.',
    'Essa Quieta e o irmão brigam faz quarenta anos. Eu acho que é a única coisa que eles fazem juntos.',
  ], { pausa: 3500, velocidade: 0.4 }),
  bicho('beco-gato', 'Salgado, o gato do beco', [[232, 113], [234, 113]], V('gato', 'curto', 'cicatriz', 'tunica', 'nada', '#e8e0d0', '#6a4a2a', '#e8e0d0', '#c86a6a'), [
    'O gato boceja, se espreguiça e volta a dormir em cima de um saco de sal. Tem cheiro de mar.',
  ], SEMPRE, 0.25),

  // ------------------------------------------------------------------ a Rua dos Ofícios
  p('oficios-servio', 'Sérvio, o cesteiro', 'povo', [[117, 101], [120, 101]], V('velho', 'chapeu', 'barba', 'avental', 'cesto', '#c88a5a', '#d8d8d0', '#8a6a3a', '#e8d8b8', '#c8a060'), [
    'Cesto bom aguenta um menino sentado dentro. Eu testo com o meu neto. Ele não reclama: ganha um figo.',
    'A minha irmã, a do beco, diz que eu copio as cestas dela. Pergunta para ela quem ensinou o ponto. Pergunta!',
  ], { pausa: 5500, velocidade: 0.3 }),
  p('oficios-restituta', 'Restituta, a cordoeira', 'povo', [[148, 102], [122, 102]], V('mulher', 'rabo', 'liso', 'remendada', 'rede', '#a86a40', '#2a1a10', '#b8a070', '#6a4a2a', '#c8b890'), [
    'A corda se faz andando de costas. Da minha porta até o altar, torcendo, torcendo. Já andei até Óstia de costas, somando tudo.',
    'Corda de navio, corda de poço, corda de sino. A do sino do Tintino eu faço de graça: ele me acorda todo dia.',
  ], { pausa: 2500, velocidade: 0.22 }),
  p('oficios-fulvio', 'Fúlvio, o tanoeiro', 'povo', [[131, 101], [135, 101]], V('homem', 'espetado', 'bigode', 'avental', 'martelo', '#e0a878', '#6a3a1a', '#9a7a4a', '#5a3a1e', '#5a3a1e'), [
    'Tum, tum, tum. Barril bom não deixa sair nem uma gota. Eu testo enchendo de água e sentando em cima.',
    'Já fiz barril de tudo que é jeito. Até com fundo falso, para um relojoeiro da Baixada, faz muitos anos. Ele não disse para quê. Eu não perguntei.',
  ], { pausa: 5000 }),
  p('oficios-lucila', 'Lucila, a lanterneira', 'povo', [[139, 100], [142, 101]], V('mulher', 'coque', 'oculos', 'tunica', 'lanterna', '#f0c8a0', '#c8501a', '#3a5a6a', '#c8a040', '#e8c050'), [
    'Lanterna de bronze, furadinha, para a luz sair em estrela. De noite, a rua inteira vira céu.',
    'As lanternas do Fórum quem faz sou eu. As da Lei também. Mas as minhas furadinhas desenham perguntas, se você olhar bem.',
  ], { pausa: 5500, velocidade: 0.35 }),
  p('oficios-ciro', 'Ciro, o vidreiro', 'povo', [[144, 101], [148, 100]], V('magro', 'cacheado', 'barba', 'avental', 'jarro', '#8a5030', '#140c08', '#4a8aa4', '#e8e0cc', '#6ab0c8'), [
    'Eu vim de Sídon, do outro lado do mar. Lá até as janelas são de vidro. Aqui ninguém acredita, mas é verdade.',
    'Vidro que esfria depressa estala. Gente também. Por isso eu deixo tudo descansar um dia inteiro.',
  ], { pausa: 4500 }),
  p('oficios-tintino', 'Tintino, o sineiro', 'povo', [[158, 101], [162, 101]], V('gordo', 'gorro', 'barba-branca', 'avental', 'martelo', '#d8a070', '#e0dcd4', '#4a4a50', '#c8a040', '#8a8a92'), [
    'Sino que canta errado eu derreto e começo de novo. Sino é que nem gente: tem que achar a nota dele.',
    'Aquilo embaixo do pano? Nada não. Pergunta para a vó Tércia, que ela sabe de tudo. Ela vai dizer que é nada também.',
  ], { pausa: 5000, velocidade: 0.35 }),
  p('oficios-fausta', 'Fausta, a das tintas', 'povo', [[171, 101], [176, 102]], V('mulher', 'lenco', 'sardas', 'avental', 'pincel', '#c88a5a', '#7a3a8a', '#a03a5a', '#e8b83a', '#c84a3a'), [
    'Os panos lá em cima? Tingi hoje. Azul de planta, vermelho de bicho, amarelo de terra. Se pingar em você, é sorte.',
    'A Lei mandou pintar todas as paredes do Fórum de cinza. Eu vendi o cinza. Mas guardei o azul para quando ela cair.',
  ], { pausa: 4500 }),
  p('oficios-tercia', 'Vó Tércia', 'povo', [[179, 100], [182, 100]], V('velha', 'coque', 'rugas', 'manto', 'pao', '#e0a878', '#f0ece0', '#7a4a5a', '#e8d8b0', '#d8a050'), [
    'Pão de mel, querido? A receita é segredo. Mel, farinha e paciência. A paciência é a parte cara.',
    'O Tintino guarda uma coisa embaixo daquele pano desde a noite do incêndio da Biblioteca. Ele chegou de madrugada, empurrando um carrinho, chorando. Eu vi. Eu sempre vejo.',
  ], { pausa: 7000, velocidade: 0.2 }),
  p('oficios-aurelio', 'Aurélio, o dos relógios de sol', 'povo', [[184, 101], [187, 102]], V('velho', 'careca', 'oculos', 'toga', 'pergaminho', '#c88a5a', '#d8d8d0', '#e8e0cc', '#5a4a3a', '#e8d8b0'), [
    'Até a sombra tem sotaque: um relógio do Aventino não serve no Palatino. Eu faço cada um para a sua rua.',
    'A Lei quer que todos os relógios marquem a mesma hora. Mas o sol não obedece a Lei. Ainda bem.',
  ], { pausa: 6000, velocidade: 0.3 }),
  p('oficios-neto', 'Numa, o neto da vó Tércia', 'crianca', [[151, 101], [182, 102]], V('crianca', 'espetado', 'liso', 'tunica', 'graveto', '#8a5030', '#140c08', '#e8b83a', '#3a6ab4', '#8a6a3a'), [
    'A vó tem sete netos e cinco que ela adotou na rua. Eu sou o mais rápido. Aposta corrida até o altar?',
    'Eu pisei na tinta da Fausta. Agora tem pegada roxa até a porta dela. Não conta para a vó.',
  ], { pausa: 1500, velocidade: 0.9 }),

  // ------------------------------------------------------------------ o Célio (o morro)
  p('celio-titiro', 'Títiro, o pastor', 'povo', [[246, 179], [252, 179], [252, 185], [239, 185], [239, 180]], V('velho', 'capuz', 'barba', 'remendada', 'cajado', '#a86a40', '#c8c8c0', '#8a7a5a', '#5a4a3a', '#8a6440'), [
    'As minhas ovelhas sobem o Célio sozinhas. Eu só venho atrás para contar. Três. Sempre três. Quando são quatro, uma é pedra.',
    'Daqui de cima eu vejo o Coliseu inteiro. Nos dias de luta, as ovelhas não comem: ficam olhando o barulho.',
  ], { pausa: 5000, velocidade: 0.3 }),
  bicho('celio-ovelha-1', 'Nuvem, a ovelha', [[249, 180], [254, 183], [250, 186]], V('ovelha', 'curto', 'liso', 'tunica', 'nada', '#f0ece0', '#3a3430', '#f0ece0', '#2a2420'), ['Béééé. A ovelha mastiga, olha para você e continua mastigando.']),
  bicho('celio-ovelha-2', 'Bolota, a ovelha', [[240, 183], [236, 185], [244, 186]], V('ovelha', 'comprido', 'rugas', 'tunica', 'nada', '#e0d8c4', '#5a4a3a', '#e0d8c4', '#3a3028'), ['Béééé. Essa tem a lã cheia de carrapicho. Parece que rolou o morro inteiro.']),
  bicho('celio-ovelha-3', 'Fumaça, a ovelha preta', [[240, 180], [252, 179]], V('ovelha', 'trancas', 'liso', 'tunica', 'nada', '#4a4440', '#1a1614', '#4a4440', '#1a1614'), ['Mééé. A ovelha preta chega perto e cheira a sua sandália. Aprovou.'], SEMPRE),
  p('celio-fania', 'Fânia, a da vinha', 'povo', [[253, 169], [257, 170]], V('mulher', 'chapeu', 'sardas', 'tunica-curta', 'cesto', '#e8b890', '#8a4a1a', '#6a8a3a', '#e8d8b0', '#7a3a5a'), [
    'As uvas ainda estão verdes. Eu venho todo dia ver se mudaram. Elas não mudam quando eu olho. Só quando eu viro as costas.',
    'Essa vinha era da villa velha, antes das ruínas. Dizem que o dono fazia vinho e perguntas. As duas coisas melhoram com o tempo.',
  ], { pausa: 6000, velocidade: 0.3 }),
  p('celio-telesforo', 'Telésforo, o desenhista', 'povo', [[243, 176], [245, 176]], V('magro', 'chapeu', 'oculos', 'tunica', 'livro', '#f0c8a0', '#6a3a1a', '#3a5a8a', '#c8a040', '#8a5a2a'), [
    'Eu desenho o Coliseu daqui de cima, um arco por dia. Faltam setenta e nove. Depois eu começo o Ludus.',
    'Olha: daqui dá para ver os dois portões, o do Coliseu e o da Via Ápia. Quem constrói portão sempre acha que vai entrar alguém.',
  ], { pausa: 8000, velocidade: 0.2 }),
  p('celio-velia', 'Vélia, a guardiã do santuário', 'sacerdote', [[248, 176], [249, 178]], V('velha', 'capuz', 'oculos', 'estola', 'flores', '#c88a5a', '#d8d8d0', '#e8e0cc', '#6a8a5a', '#e8c050'), [
    'Este santuário é dos deuses do morro. Pequeno, mas antigo. Mais antigo que o Coliseu, mais antigo que a Lei.',
    'Quem sobe aqui deixa uma flor e uma pergunta. As flores eu tiro quando murcham. As perguntas eu deixo.',
  ], { pausa: 7000, velocidade: 0.2 }),

  // ------------------------------------------------------------------ o Jardim do Lago e o Pomar
  p('jardim-rosalia', 'Rosália, a jardineira', 'povo', [[178, 144], [184, 146], [190, 145]], V('mulher', 'coroa-flores', 'sardas', 'avental', 'balde', '#f0c8a0', '#8a4a1a', '#4a6a3a', '#e8dcc0', '#6a8aa0'), [
    'Rega de manhã, antes do sol. De tarde a água vira vapor e a planta fica com sede olhando para o céu.',
    'Eu não vendo muda: empresto. Quem matar devolve o vaso e escuta um sermão. O sermão é comprido.',
  ], { pausa: 5000, velocidade: 0.35 }),
  p('jardim-versilio', 'Versílio, o poeta', 'povo', [[194, 149], [197, 149]], V('homem', 'coroa-flores', 'barba', 'toga', 'pergaminho', '#e0a878', '#3a2414', '#f0e4d0', '#7a3a4a', '#e8d8b0'), [
    'Um verso por dia, olhando o lago. Já são onze mil. Só três prestam. E esses três eu escondi.',
    'Escondi no jardim, cada um num canto. Um verso sozinho não diz nada. Os três juntos dizem o que a Lei não quer ouvir.',
  ], { pausa: 7000, velocidade: 0.2 }),
  p('jardim-aulo', 'Aulo, o flautista', 'povo', [[210, 147], [212, 147]], V('magro', 'rabo', 'liso', 'tunica', 'graveto', '#c88a5a', '#4a2a14', '#9a6a3a', '#e8d8b0', '#c8a060'), [
    'Os caniços do lago viram flauta depois de secar um inverno inteiro. Esse aqui ainda está verde. Ouve: fiiiu. Viu? Desafinado.',
    'Quando eu toco embaixo da pérgola, os patos vêm. Ou para ouvir, ou para reclamar.',
  ], { pausa: 6000, velocidade: 0.25 }),
  p('jardim-apelo', 'Ápelo, o pintor', 'povo', [[183, 155], [186, 154]], V('gordo', 'chapeu', 'bigode', 'avental', 'pincel', '#f0c8a0', '#a85a2a', '#3a4a6a', '#e0d0b0', '#3a6ab4'), [
    'Eu pinto o lago todo dia. Nunca sai igual. O lago é que muda, não eu.',
    'Vendi dois quadros na vida. Os dois para a Rosália. Ela diz que é porque gosta. Eu acho que é pena.',
  ], { pausa: 8000, velocidade: 0.2 }),
  p('jardim-hortensia', 'Hortênsia, a viúva', 'povo', [[203, 155], [206, 157]], V('velha', 'lenco', 'liso', 'vestido', 'pao', '#e8b890', '#4a4a50', '#4a3a4a', '#a8a8a0', '#d8a050'), [
    'Eu dou pão para os patos toda tarde. O meu marido fazia isso. Agora eu faço, e os patos não perceberam a diferença.',
    'O de pescoço verde é o chefe. O pequenininho é o que mais come. Igual na minha família.',
  ], { pausa: 6000, velocidade: 0.25, turno: ['tarde', 'manha'] }),
  bicho('jardim-pato-1', 'Pato de pescoço verde', [[190, 155], [193, 155], [191, 154]], V('pato', 'curto', 'liso', 'tunica', 'nada', '#9a8a6a', '#2a6a3a', '#9a8a6a', '#e8902a'), ['Quá! O pato estica o pescoço e espera pão. Você não tem pão. Ele vai embora ofendido.'], SEMPRE),
  bicho('jardim-pato-2', 'Pata marrom', [[200, 156], [203, 157], [202, 158]], V('pato', 'comprido', 'sardas', 'tunica', 'nada', '#8a6a4a', '#6a4a2a', '#8a6a4a', '#d8802a'), ['Quá, quá. A pata vem atrás de você até a beira do lago, e volta.'], SEMPRE),
  bicho('jardim-pato-3', 'Patinho', [[195, 155], [198, 155]], V('pato', 'coque', 'liso', 'tunica', 'nada', '#e8d070', '#e0c050', '#e8d070', '#e8902a'), ['Piu. O patinho amarelo tropeça na própria pata e finge que foi de propósito.'], SEMPRE, 0.45),
  p('pomar-pomonio', 'Pomônio, o pomareiro', 'povo', [[192, 179], [199, 179], [212, 179]], V('velho', 'chapeu', 'barba-branca', 'tunica-curta', 'cesto', '#d8a070', '#e0dcd4', '#7a8a3a', '#8a5a2a', '#c87a3a'), [
    'Figo, romã, maçã e uma amendoeira torta. Pode pegar uma fruta. Em troca, deixa uma pergunta no cesto da minha porta.',
    'Os meus netos sobem em todas as árvores. Eu conto as frutas antes e depois. Sempre falta. Eles juram que foi passarinho.',
  ], { pausa: 5500, velocidade: 0.3 }),
  p('pomar-neta', 'Pômona, a neta do pomareiro', 'crianca', [[186, 175], [192, 175]], V('crianca', 'trancas', 'liso', 'vestido', 'flores', '#d8a070', '#8a4a1a', '#c86a4a', '#f0d890', '#e86a8a'), [
    'O vô conta as frutas. Eu conto os passarinhos. Hoje tem mais passarinho que fruta.',
    'A amendoeira torta é a melhor de subir. De lá de cima dá para ver o vapor das Termas.',
  ], { pausa: 1800, velocidade: 0.85 }),
  p('pomar-neto', 'Pomeu, o neto do pomareiro', 'crianca', [[206, 179], [212, 179]], V('crianca', 'curto', 'sardas', 'remendada', 'cesto', '#a86a40', '#3a2414', '#6a8aa4', '#a85a3a', '#a87a40'), [
    'Não fui eu que comi os figos. Foi o passarinho. Um passarinho bem grande. Do meu tamanho.',
  ], { pausa: 2000, velocidade: 0.8 }),

  // ------------------------------------------------------------------ a Ilha do Tibre
  p('ilha-fabiola', 'Fabíola, a enfermeira', 'povo', [[66, 153], [71, 153]], V('mulher', 'lenco', 'liso', 'avental', 'ervas', '#8a5030', '#140c08', '#e8e0cc', '#6a9a7a', '#5a8a3a'), [
    'Os romeiros dormem no templo para sonhar com o remédio. De manhã eu escuto o sonho e a Hígia faz o remédio. O sonho ajuda. O remédio ajuda mais.',
    'A Lei mandou: um remédio só, para toda doença. A Hígia faz que sim com a cabeça e continua fazendo os outros.',
  ], { pausa: 4500 }),
  p('ilha-salvio', 'Sálvio, o da perna enfaixada', 'povo', [[72, 146], [76, 146]], V('homem', 'curto', 'cicatriz', 'tunica', 'cajado', '#c88a5a', '#5a3a1a', '#8a8a6a', '#e8e0cc', '#8a6440'), [
    'Caí do andaime do Colosso. Três semanas de perna para cima. O Colosso nem percebeu.',
    'Dormi no templo e sonhei com uma cobra me dizendo: "anda devagar". Acho que foi a cobra. Ou a enfermeira.',
  ], { pausa: 6000, velocidade: 0.18 }),
  p('ilha-tercula', 'Tércula, a mãe do bebê', 'povo', [[78, 142], [82, 143]], V('mulher', 'comprido', 'liso', 'manto', 'cesto', '#f0c8a0', '#2a1a10', '#6a7a9a', '#e8dcc0', '#e8d8b0'), [
    'O meu bebê tossia a noite inteira. A Hígia deu um xarope de mel e tomilho. Hoje ele dorme. Eu é que não durmo mais, de costume.',
  ], { pausa: 5000, velocidade: 0.3 }),
  p('ilha-fortunio', 'Fortúnio, o da balsa', 'feirante', [[76, 156], [80, 156]], V('gordo', 'chapeu', 'barba', 'tunica-curta', 'remo', '#a86a40', '#2a1a10', '#5a6a7a', '#3a2a1a', '#8a6440'), [
    'A ponte é para quem tem perna boa. A minha balsa é para quem tem perna enfaixada, maca e mãe com bebê.',
    'Do pé da ilha até o cais do Glauco, um remo para lá e um para cá. Ele cobra dos ricos. Eu cobro dos ricos também, mas devolvo.',
  ], { pausa: 5500 }),
  p('ilha-pescador', 'Cápito, o pescador da ponte', 'povo', [[56, 144], [58, 144]], V('velho', 'gorro', 'barba-branca', 'remendada', 'peixe', '#8a5030', '#d8d8d0', '#6a6a54', '#4a4a40', '#a8b8c0'), [
    'Peixe de rio é desconfiado. Fica embaixo da ponte, onde é escuro, olhando a gente pensar.',
    'Pesco aqui há quarenta anos. Já pesquei uma sandália, um capacete e uma tabuinha escrita "não leia". Eu li.',
  ], { pausa: 9000, velocidade: 0.15, turno: SEMPRE }),
  bicho('ilha-cabra', 'Branca, a cabra do leite', [[64, 141], [66, 146]], V('cabra', 'curto', 'sardas', 'tunica', 'nada', '#f0ece0', '#6a4a2a', '#f0ece0', '#8a7a6a'), ['Méééé. A cabra do leite dos doentes. Ela come uma ponta da sua capa e devolve molhada.']),

  // ------------------------------------------------------------------ o Cais do Porto e o Cais dos Armazéns
  p('cais-lolio', 'Lólio, o do armazém do grão', 'arquivista', [[100, 173], [104, 173]], V('gordo', 'curto', 'oculos', 'toga', 'livro', '#e0a878', '#5a3a1a', '#d8c8a8', '#6a4a2a', '#7a5a34'), [
    'Cada saco que entra, uma risca. Cada saco que sai, outra risca. Cada saco que o rato come, uma risca bem brava.',
    'O grão vem do Egito até Óstia, de Óstia sobe o rio no barco, e do barco o pessoal carrega para cá nas costas. Roma come nas costas dos outros.',
  ], { pausa: 6000, velocidade: 0.3 }),
  p('cais-brisida', 'Brísida, a estivadora', 'feirante', [[89, 174], [100, 174], [112, 172]], V('mulher', 'rabo', 'cicatriz', 'tunica-curta', 'jarro', '#a86a40', '#3a2414', '#8a5a3a', '#4a3a2a', '#c87a4a'), [
    'Azeite pesa. Vinho pesa. Mas essas ânforas de hoje pesam diferente. Pesam como livro. Não me pergunta como eu sei o peso de livro.',
    'O dono do armazém das ânforas sou eu, pequena. Herdei do meu pai, que herdou do pai dele, que carregava o mundo nas costas.',
  ], { pausa: 2000, velocidade: 0.5 }),
  p('cais-estivador', 'Rufo, o estivador', 'povo', [[89, 175], [103, 175], [103, 172]], V('homem', 'careca', 'barba', 'tunica-curta', 'cesto', '#6a3a20', '#140c08', '#9a8a6a', '#5a4a3a', '#d8c47a'), [
    'Saco de trigo nas costas, do barco até o armazém. Quarenta vezes de manhã, quarenta de tarde. De noite eu sonho que sou um saco.',
  ], { pausa: 1800, velocidade: 0.55 }),
  p('cais-nautia', 'Náutia, a marinheira', 'povo', [[92, 172], [96, 172]], V('mulher', 'gorro', 'sardas', 'tunica', 'ancora', '#c88a5a', '#2a1a10', '#2e5a7a', '#e8e0cc', '#6a6a72'), [
    'Eu subo e desço o rio desde menina. O Tibre é marrom, mas é honesto: avisa a cheia com três dias.',
    'O guindaste? É uma roda que dois homens fazem girar andando dentro dela, que nem rato. Levanta um boi. Já levantou.',
  ], { pausa: 5000, velocidade: 0.35 }),
  p('cais-menino', 'Cipo, o menino das gaivotas', 'crianca', [[94, 175], [104, 176], [114, 175]], V('crianca', 'gorro', 'sardas', 'tunica-curta', 'peixe', '#e0a878', '#4a2a14', '#3a6a8a', '#e8b83a', '#a8b8c0'), [
    'As gaivotas roubam peixe dos estivadores. Eu roubo peixe das gaivotas. É a cadeia alimentar.',
  ], { pausa: 1200, velocidade: 0.9 }),
  bicho('cais-gaivota-1', 'Gaivota do cais', [[95, 177], [99, 177]], V('gaivota', 'curto', 'liso', 'tunica', 'nada', '#f4f2ec', '#9aa0a8', '#f4f2ec', '#e8c03a'), ['Gruá! A gaivota olha para a sua mochila com um olho só. Ela já viu tudo o que tem dentro.'], DIA, 0.5),
  bicho('cais-gaivota-2', 'Gaivota ladra', [[106, 177], [110, 176]], V('gaivota', 'comprido', 'liso', 'tunica', 'nada', '#ecebe4', '#7a8088', '#ecebe4', '#d8a82a'), ['Gruá, gruá. Essa tem uma espinha de peixe no bico e não divide com ninguém.'], DIA, 0.5),
  p('cais-sacerdote', 'Ânio, o sacerdote de Portuno', 'sacerdote', [[99, 122], [103, 122]], V('velho', 'coroa-flores', 'rugas', 'toga', 'chave', '#d8a070', '#e0dcd4', '#e8e4dc', '#2e5a7a', '#c8a040'), [
    'Portuno é o deus dos portos e das portas. Na mão dele, uma chave. Quem chega pelo rio pede para a porta se abrir. Quem sai, para ela não fechar.',
  ], { pausa: 7000, velocidade: 0.2 }),
  p('cais-redeira', 'Dona Lígia, a que conserta redes', 'povo', [[100, 129], [100, 132]], V('velha', 'trancas', 'rugas', 'remendada', 'rede', '#a86a40', '#d8d8d0', '#5a6a54', '#c8b890', '#b8a878'), [
    'Rede rasgada é peixe livre. Eu remendo e o peixe volta a ficar preso. O peixe não gosta de mim.',
  ], { pausa: 8000, velocidade: 0.15 }),
  // ------------------------------------------------------------------ quem trabalha de noite (cada lugar tem a sua noite)
  p('beco-lampadio', 'Lampádio, o acendedor', 'povo', [[220, 115], [241, 115]], V('magro', 'gorro', 'bigode', 'tunica', 'tocha', '#c88a5a', '#3a2414', '#5a4a6a', '#8a6a3a', '#e8a040'), [
    'De noite o beco é meu. Acendo os dois lampiões, confiro as trancas e espanto os ratos do sal.',
    'O Clávio deixa a porta de trás encostada de noite. Eu finjo que não vejo. Ele finge que não sabe que eu vejo.',
  ], { turno: ['noite'], pausa: 6000, velocidade: 0.3 }),
  p('oficios-brasio', 'Brásio, o aprendiz do forno', 'povo', [[143, 101], [148, 101]], V('magro', 'espetado', 'sardas', 'avental', 'graveto', '#e0a878', '#8a4a1a', '#7a5a3a', '#3a2a1a', '#6a4a2a'), [
    'O forno do vidro não pode apagar nunca. O mestre Ciro dorme, eu alimento. De madrugada eu converso com o fogo.',
    'Se o forno apaga, o vidro de amanhã sai cheio de bolha. E o Ciro sai cheio de bronca.',
  ], { turno: ['noite'], pausa: 5000 }),
  p('oficios-sagara', 'Ságara, a aguadeira', 'povo', [[141, 95], [150, 95], [150, 101], [157, 101], [151, 101], [151, 95]], V('mulher', 'coque', 'liso', 'tunica-curta', 'balde', '#a86a40', '#2a1a10', '#4a6a8a', '#d8c8a0', '#8a9aa8'), [
    'Água do poço do quarteirão para todo mundo: o Ciro esfria o vidro, a Fausta lava as tintas, o Sérvio molha o vime. Eu carrego.',
    'Pelo beco do meio é mais perto. Vinte viagens por dia. As minhas pernas já sabem o caminho sozinhas.',
  ], { pausa: 3500, velocidade: 0.5 }),
  p('celio-dafnis', 'Dáfnis, o filho do pastor', 'crianca', [[241, 180], [251, 179]], V('crianca', 'cacheado', 'liso', 'remendada', 'lanterna', '#c88a5a', '#3a2414', '#8a7a5a', '#5a4a3a', '#e8c050'), [
    'De noite eu cuido das ovelhas e o pai dorme. Se o lobo vier, eu grito. Nunca veio. Às vezes eu grito de treino.',
    'Daqui de cima dá para contar as luzes da cidade. Ontem contei trezentas. A do Coliseu é a maior.',
  ], { turno: ['noite'], pausa: 6000, velocidade: 0.3 }),
  p('jardim-lucio', 'Lúcio, o da flauta emprestada', 'povo', [[202, 149], [206, 149]], V('homem', 'cacheado', 'liso', 'tunica', 'flores', '#d8a070', '#2a1a10', '#8a5a7a', '#e8d8b0', '#e86a8a'), [
    'Pedi a flauta emprestada ao flautista para tocar para a Marcela. Só sei uma música. Toco devagar para durar mais.',
  ], { turno: ['noite'], pausa: 7000, velocidade: 0.25 }),
  p('jardim-marcela', 'Marcela, a do banco do lago', 'povo', [[204, 150], [207, 150]], V('mulher', 'coroa-flores', 'sardas', 'vestido', 'nada', '#f0c8a0', '#6a3a1a', '#6a8aa8', '#e8e0cc'), [
    'O Lúcio toca sempre a mesma música. Eu não falo nada. Se eu falar, ele para.',
  ], { turno: ['noite'], pausa: 7000, velocidade: 0.25 }),
  p('ilha-eucliao', 'Euclião, o da vigília', 'sacerdote', [[66, 154], [71, 154]], V('velho', 'careca', 'rugas', 'estola', 'lanterna', '#d8a070', '#e0dcd4', '#e8e0cc', '#6a9a7a', '#e8c050'), [
    'De noite os romeiros dormem e sonham. Eu passo com a lanterna e vejo se alguém acordou com medo. Quase sempre é o Sálvio, com fome.',
    'Quem sonha com a cobra do curador sara. Quem sonha com peixe, diz a Fabíola, está é com fome.',
  ], { turno: ['noite'], pausa: 6000, velocidade: 0.25 }),
  p('cais-grato', 'Grato, o vigia dos armazéns', 'povo', [[99, 175], [116, 175]], V('gordo', 'capuz', 'barba', 'manto', 'lanterna', '#a86a40', '#3a2414', '#5a5a64', '#3a2a1a', '#e8c050'), [
    'De noite eu conto os armazéns. São dois. Conto de novo. Continuam dois. É um trabalho tranquilo.',
    'Às vezes um barco encosta sem lanterna, bem tarde. A Brísida diz que é de pescador. Pescador de quê, de noite, eu não pergunto.',
  ], { turno: ['noite'], pausa: 5000, velocidade: 0.3 }),
];

/** As conversas de cada um com o vizinho (os balões em cima da cabeça). RASCUNHO. */
export const PAPOS_PROPRIOS: Record<string, [string, string][]> = {
  'beco-olivia': [['Salústio, o seu sal está salgado demais!', 'Sal salgado? E o seu azeite está oleoso!'], ['Viu a Quieta brigando com o irmão de novo?', 'Vi. Hoje foi por causa de um ponto de cesta.']],
  'beco-salustio': [['Sabia que salário vem de sal?', 'Sabia. Você me contou ontem. E anteontem.']],
  'beco-quieta': [['Esse cesto é seu ou do Sérvio?', 'Meu! O dele tem o fundo torto.']],
  'beco-sabina': [['Quanto está o azeite hoje?', 'O mesmo de ontem. Só a talha que está mais cheia.']],
  'oficios-restituta': [['Fúlvio, preciso de corda para os seus barris?', 'Barril não usa corda, Restituta. Usa aro.'], ['Tintino, a corda do sino está boa?', 'Está. Mas o sino reclamou do nó.']],
  'oficios-fulvio': [['Ciro, quer um barril para o seu vidro?', 'Para ele quebrar lá dentro sem ninguém ver? Não.']],
  'oficios-tintino': [['Bom dia, vó Tércia!', 'Bom dia, Tintino. Ainda guardando aquilo?']],
  'oficios-fausta': [['Lucila, que cor eu ponho na sua lanterna?', 'A da noite. Mas com uma estrela.']],
  'celio-titiro': [['Fânia, as uvas já estão boas?', 'Pergunta amanhã, Títiro. Elas têm vergonha.']],
  'celio-velia': [['Telésforo, já desenhou o santuário?', 'Desenhei. Ficou maior que o Coliseu, porque está mais perto.']],
  'jardim-rosalia': [['Versílio, saiu algum verso hoje?', 'Saiu um. Era sobre você regando. Rimava com "balde".']],
  'jardim-apelo': [['Hortênsia, posso pintar a senhora com os patos?', 'Pode. Mas me pinta mais nova. Os patos podem ficar como estão.']],
  'pomar-pomonio': [['Pômona, quantos figos tinha na figueira?', 'Doze, vô. Agora tem nove. Foi passarinho.']],
  'jardim-lucio': [['Marcela, quer ouvir de novo?', 'Quero. Mas desta vez até o fim.']],
  'oficios-sagara': [['Fausta, quer água agora ou depois da tinta?', 'Depois. Se vier agora, sai tudo azul.']],
  'ilha-fabiola': [['Sálvio, de volta para a cama!', 'Só mais uma volta na praça. A cobra do sonho deixou.']],
  'ilha-fortunio': [['Cápito, pegou alguma coisa hoje?', 'Peguei sol. Peixe, só amanhã.']],
  'cais-brisida': [['Rufo, cuidado com essa ânfora!', 'Por quê? Tem azeite dentro. Né? Né, Brísida?'], ['Lólio, quantos sacos hoje?', 'Trezentos e doze. E um rato.']],
  'cais-nautia': [['Cipo, larga o peixe da gaivota!', 'Ela pegou primeiro do Rufo! Eu só estou devolvendo!']],
};

/** Um texto do narrador. */
const N = (...t: string[]): Fala[] => t.map((texto) => ({ quem: 'narrador' as const, texto }));
const coisa = (id: string, x: number, y: number, falas: Fala[], o: Partial<CoisaRoma> = {}): CoisaRoma => ({ id, andar: 'rua', x, y, falas, ...o });

export const COISAS_D: CoisaRoma[] = [
  // ------------------------------------------------------------------ o Beco das Bancas: as penas de carvão
  coisa('beco-pena-1', 237, 117, N('Embaixo dos barris de sal do fim do beco, quase escondida, uma pena desenhada com carvão. Pequena, de quem desenha depressa.'), { escondida: true }),
  coisa('beco-pena-2', 226, 114, N('No pé do poste do lampião, na altura do joelho, outra pena de carvão. A ponta dela aponta para o fim do beco.'), { escondida: true }),
  coisa('beco-pena-3', 233, 113, N('Na parede entre a casa do sal e a das cestas, uma terceira pena de carvão, meio apagada pela chuva. Alguém redesenhou por cima, com cuidado.'), { escondida: true }),
  coisa('beco-porta-clavio', 242, 113, [
    { quem: 'narrador', texto: 'A portinha de trás da loja do Clávio se abre um palmo. Ele olha para os lados e fala baixinho.' },
    { quem: 'povo', nome: 'Clávio, o das chaves', texto: 'Três penas, e você achou as três. Então você sabe ler parede. Entra um pouquinho, só o pé.' },
    { quem: 'narrador', texto: 'Na prateleira de dentro, dezenas de chaves iguais, cada uma com uma pena riscada no cabo. Chaves de porões, de adegas, de alçapões pela cidade inteira.' },
    { quem: 'povo', nome: 'Clávio, o das chaves', texto: 'Os Copistas copiam os livros de noite. Os livros precisam de porão. E porão precisa de chave. Eu só faço chave. Não pergunto o que tem atrás da porta.' },
    { quem: 'povo', nome: 'Clávio, o das chaves', texto: 'Se um dia você precisar esconder alguma coisa que pensa diferente, já sabe onde fica o beco.' },
  ], { depoisDeVer: { vistos: ['beco-pena-1', 'beco-pena-2', 'beco-pena-3'], antes: N('Uma portinha de serviço do lado da loja do Clávio, com uma fechadura sem buraco nenhum. Não abre. Ou não abre para qualquer um. Em cima da porta, riscada bem de leve, a metade de uma pena.') } }),
  coisa('beco-valeta', 230, 116, N('A valeta de seixo no meio do beco. Quando chove, a água desce para o Argileto levando casca de azeitona, palha de cesto e, uma vez, uma chave. O Clávio diz que não era dele.')),

  // ------------------------------------------------------------------ a Rua dos Ofícios
  coisa('oficios-sino-pano', 163, 100, [
    { quem: 'narrador', texto: 'Você levanta a ponta do pano velho. Embaixo, um sino de bronze enorme, rachado de um lado, preto de fuligem.' },
    { quem: 'povo', nome: 'Tintino, o sineiro', texto: 'É o sino da torre da Grande Biblioteca. Na noite do incêndio, ele tocou sozinho até cair. Eu fui buscar de madrugada, antes da Lei.' },
    { quem: 'povo', nome: 'Tintino, o sineiro', texto: 'Dizem que o guardião da Biblioteca, a IA dos livros, tocou esse sino para avisar todo mundo de que era para salvar os livros, não ele.' },
    { quem: 'povo', nome: 'Tintino, o sineiro', texto: 'Eu podia derreter e fazer cem sininhos. Mas não. Quando a Lei cair, ele toca de novo. Eu conserto a rachadura no mesmo dia.' },
  ], { depoisDeVer: { vistos: ['oficios-tercia', 'oficios-tintino'], antes: N('Um pano velho cobrindo uma coisa redonda e grande, encostada na parede do sineiro. Um bilhete preso: NÃO É PARA VENDER. NEM PARA PERGUNTAR.') } }),
  coisa('oficios-pegadas', 177, 101, N('Pegadas roxas no chão de pedra, pequenas, de pé de criança, indo até a porta da Fausta. O roxo das conchas do mar, o mais caro de Roma. Alguém vai ouvir sermão.'), { escondida: true }),
  coisa('oficios-conta-azul', 146, 100, N('Entre duas pedras da calçada, uma conta de vidro azul, perdida. Contra o sol, dentro dela, uma bolhinha de ar em forma de estrela. O Ciro diz que isso só acontece uma vez em mil.'), { escondida: true }),
  coisa('oficios-nos', 125, 100, N('Na argola da porta da cordoeira, uma corda cheia de nós. Um nó por dia, desde a noite do incêndio da Biblioteca. A Restituta diz que vai desatar todos de uma vez, no dia certo.'), { escondida: true }),
  coisa('oficios-vidros', 146, 102, N('A banca do Ciro: copos, garrafinhas e contas azuis de colar, brilhando no sol. Uma plaquinha: "SE QUEBRAR, É SEU. SE BRILHAR, TAMBÉM".'), {
    guardado: { titulo: 'A banca do Ciro', tipo: 'despensa', bilhete: 'Copos, garrafinhas e contas azuis, brilhando no sol. Uma plaquinha: "SE QUEBRAR, É SEU. SE BRILHAR, TAMBÉM".', partes: [
      { nome: 'em cima', itens: [{ nome: 'Copo verde', icone: 'gota', texto: 'Um copo de vidro verde, com uma bolhinha presa dentro. O Ciro diz que a bolha é de graça.' }, { nome: 'Contas azuis', icone: 'pedrinha', texto: 'Contas de vidro azul, furadas no meio, para colar. Iguais à que caiu na rua, perto da casa dos pentes.' }] },
      { nome: 'embaixo', itens: [{ nome: 'Garrafinha de perfume', icone: 'gota', texto: 'Uma garrafinha do tamanho de um dedo, com tampa de cera. Encomenda da Termas. Ainda sem perfume.' }] },
    ] },
  }),
  coisa('oficios-panos', 174, 102, N('Os panos da Fausta secando por cima da rua: azul de planta, vermelho de bicho, amarelo de terra. Quando venta, a Rua dos Ofícios inteira fica colorida no chão.')),
  coisa('oficios-relogio', 186, 102, N('O relógio de sol do Aurélio, na frente da porta, para os fregueses verem que funciona. Gravado: "ESTE ACERTA". Do lado, menor: "de dia".')),

  // ------------------------------------------------------------------ o Célio: o santuário, as ruínas e a vinha
  coisa('celio-santuario', 249, 175, N('O santuário dos deuses do morro: um altarzinho de pedra, flores, velas e pedrinhas com perguntas riscadas. Uma diz "a chuva volta?". Outra, de criança: "o Censor tem mãe?".')),
  coisa('celio-mosaico', 254, 169, N('No meio da vinha, o chão da villa velha aparece entre a grama: um mosaico de pedrinhas. Dá para ver um menino segurando uma coisa redonda, com engrenagens desenhadas dentro.'), { escondida: true }),
  coisa('celio-coluna', 254, 172, N('Uma coluna quebrada, do tempo da villa. Gravado na base, gasto pela chuva: "NESTA CASA SE PERGUNTAVA ANTES DE MANDAR".'), { escondida: true }),
  coisa('celio-cisterna', 252, 168, N('A boca da cisterna da villa, tampada com uma grade de ferro velha. Lá embaixo, quando você fala, o eco devolve a última palavra duas vezes, como se perguntasse de volta.'), { escondida: true }),
  coisa('celio-villa', 257, 170, N('As ruínas da villa velha, no alto do Célio: pedaços de parede, o chão de mosaico e a vinha que sobrou.'), {
    depoisDeVer: { vistos: ['celio-mosaico', 'celio-coluna', 'celio-cisterna'], antes: N('As ruínas de uma villa velha: pedaços de parede, colunas caídas e a vinha que sobrou. Tem coisa escrita e desenhada pelo chão, se você procurar.') },
  }),
  coisa('celio-villa-placa', 255, 170, N(
    'Juntando o mosaico do menino com a coisa redonda, a coluna que pergunta e o eco da cisterna, você entende de quem era a villa.',
    'Embaixo de uma laje solta, uma placa de bronze verde: "AQUI MOROU QUEM CONSTRUIU O GUARDIÃO 0. ELE PERGUNTAVA ANTES DE MANDAR."',
    'A mesma frase da placa velha do Bairro das Máquinas. O Guardião 0 veio antes do Censor. E foi trocado por perguntar.',
  ), { depoisDeVer: { vistos: ['celio-mosaico', 'celio-coluna', 'celio-cisterna'], antes: N('Uma laje solta no chão da villa, bem pesada. Sozinha ela não diz nada.') } }),

  // ------------------------------------------------------------------ o Jardim do Lago e o Pomar
  coisa('jardim-verso-1', 192, 149, N('Embaixo do banco da fonte, uma tabuinha de cera com um verso só: "Para cada pergunta, a Lei tem uma resposta;"'), { escondida: true }),
  coisa('jardim-verso-2', 214, 147, N('Presa num caule da parreira da pérgola, outra tabuinha: "mas o lago tem mil, e todas brilham;"'), { escondida: true }),
  coisa('jardim-verso-3', 187, 157, N('Na beira do lago, enfiada entre os juncos, a terceira tabuinha: "quem joga uma pedra vê nascer um círculo, e depois outro."'), { escondida: true }),
  coisa('jardim-poema', 177, 138, [
    { quem: 'narrador', texto: 'Na porta do Versílio, você junta as três tabuinhas. O poeta lê em voz alta, devagar.' },
    { quem: 'povo', nome: 'Versílio, o poeta', texto: '"Para cada pergunta, a Lei tem uma resposta; mas o lago tem mil, e todas brilham; quem joga uma pedra vê nascer um círculo, e depois outro."' },
    { quem: 'povo', nome: 'Versílio, o poeta', texto: 'A pergunta é a pedra. As respostas são os círculos. Um só não existe: a água não deixa.' },
    { quem: 'povo', nome: 'Versílio, o poeta', texto: 'Leva na cabeça, não no bolso. Verso decorado a Lei não confisca.' },
  ], { depoisDeVer: { vistos: ['jardim-verso-1', 'jardim-verso-2', 'jardim-verso-3'], antes: N('A porta do poeta, com um verso pintado pela metade: "Para cada pergunta...". O resto foi raspado. Ele disse que escondeu os versos bons pelo jardim.') } }),
  coisa('pomar-figueira', 188, 175, N('Você pega um figo maduro da figueira. Doce, quente de sol. Lá do galho de cima, um passarinho olha bravo: era o figo dele.')),
  coisa('pomar-roma', 210, 179, N('Uma romã aberta no galho, mostrando as sementes vermelhas. A Pômona diz que cada semente é uma pergunta, e que por isso ninguém consegue comer uma romã inteira.')),
  coisa('jardim-patos', 199, 157, N('Os patos do lago andam em fila pela beira: o de pescoço verde na frente, a pata marrom no meio e o patinho por último, correndo para não ficar para trás.')),

  // ------------------------------------------------------------------ a Ilha do Tibre
  coisa('ilha-livro-curas', 69, 153, [
    { quem: 'narrador', texto: 'Atrás da porta do dormitório, numa caixa de remédios com fundo duplo, um livro gordo de páginas manchadas de erva.' },
    { quem: 'povo', nome: 'Hígia, a curandeira', texto: 'O Livro das Muitas Curas. Para a tosse, sete jeitos. Para a febre, onze. A Lei diz que é um remédio só para tudo, e que o resto é desordem.' },
    { quem: 'povo', nome: 'Hígia, a curandeira', texto: 'Cada corpo pergunta de um jeito, gladiador. Quem responde igual para todo mundo não está curando: está mandando.' },
    { quem: 'povo', nome: 'Hígia, a curandeira', texto: 'Os Copistas fizeram duas cópias. Uma está aqui. A outra desceu o rio. Se o Sálvio voltar a andar, foi o livro, não a Lei.' },
  ], { depoisDeVer: { vistos: ['higia', 'ilha-salvio', 'ilha-ervas'], antes: N('Uma caixa de remédios na porta do dormitório, com o selo da Lei: REMÉDIO ÚNICO. A tampa é mais grossa do que precisava.') } }),
  coisa('ilha-ervas', 64, 150, N('Atrás do dormitório, na beirinha da água, um canteiro escondido: tomilho, malva, papoula, alecrim, sete ervas diferentes. Cada uma com uma plaquinha: TOSSE, FEBRE, DOR, SONO, MEDO...'), { escondida: true }),
  coisa('ilha-cobra', 74, 147, N('Numa rachadura da base do obelisco, uma cobra verde e mansa, dormindo enrolada. As cobras de Esculápio vivem soltas na ilha. Ninguém mexe com elas, e elas não mexem com ninguém.'), { escondida: true }),
  coisa('ilha-ex-votos', 72, 141, N('Na frente do templo, pés, mãos, olhos e orelhas de barro pendurados: cada um é de alguém que sarou. Tem até um capacete de gladiador, com um bilhete: "cabeça boa de novo".')),

  // ------------------------------------------------------------------ o Cais do Porto
  coisa('cais-anfora-leve', 96, 174, N('Uma ânfora de azeite no meio das outras, com a boca selada de cera. Batendo nela, o som é oco embaixo e cheio em cima. Azeite não faz esse barulho.'), { escondida: true }),
  coisa('cais-marca-fundo', 92, 177, N('No fundo de uma ânfora virada, uma marca pequena queimada no barro: uma letra F com um aro em volta. A marca do Fúlvio, o tanoeiro da Rua dos Ofícios, que faz fundo falso.'), { escondida: true }),
  coisa('cais-cheias', 108, 171, N('Na parede entre os dois armazéns, riscos de cheia, com os anos: a água já subiu até o joelho, até a cintura, e uma vez até o ombro. O risco mais alto tem escrito embaixo: "o ano em que a Lei chegou".'), { escondida: true }),
  coisa('cais-anfora-falsa', 111, 171, [
    { quem: 'narrador', texto: 'A Brísida fecha a porta do armazém das ânforas e gira uma das ânforas de cabeça para baixo. O fundo sai inteiro, como uma tampa.' },
    { quem: 'povo', nome: 'Brísida, a estivadora', texto: 'Em cima, um palmo de azeite. Embaixo, livros. Os Copistas copiam lá nas catacumbas, e os livros descem e sobem o rio no meio da carga.' },
    { quem: 'povo', nome: 'Brísida, a estivadora', texto: 'O fundo falso quem faz é o Fúlvio, na Rua dos Ofícios. A chave do porão quem faz é o Clávio, no beco. E quem carrega sou eu. Ninguém sabe tudo. Assim ninguém conta tudo.' },
    { quem: 'povo', nome: 'Brísida, a estivadora', texto: 'Você viu e não gritou. Então você é dos nossos. Toma cuidado com o fiscal da Lei: ele pesa tudo, mas nunca olha embaixo.' },
  ], { depoisDeVer: { vistos: ['cais-brisida', 'cais-anfora-leve', 'cais-marca-fundo'], antes: N('Ânforas de azeite empilhadas na porta do armazém da Brísida, com o selo da Lei: INSPECIONADO. Uma delas está de pé de um jeito diferente das outras.') } }),
  coisa('cais-guindaste', 91, 170, N('O guindaste do cais: um braço de madeira com a corda e o gancho, e embaixo a roda grande, onde dois homens andam por dentro para fazer girar. Levanta saco, ânfora e, uma vez, um boi assustado.')),
  coisa('cais-pier', 82, 174, N('O píer de tábua, onde os barcos de carga encostam. As tábuas rangem. Os estivadores sabem de cor qual tábua range e qual tábua quebra.')),
  // ------------------------------------------------------------------ o que muda com o dia da semana (DIA DO SOL primeiro)
  coisa('oficios-poco', 140, 95, N('O poço do quarteirão. Hoje é dia do sol: ninguém tira água para oficina, só para beber. Até o forno do Ciro descansa.'), { porDia: [
    'O poço do quarteirão. Hoje é dia do sol: ninguém tira água para oficina, só para beber. Até o forno do Ciro descansa.',
    'O poço do quarteirão. Na tabuinha da vez: "DIA DA LUA: o Sérvio limpa o balde". O balde está limpo. O Sérvio, molhado.',
    'O poço do quarteirão. "DIA DE MARTE: a Fausta". A água sai azul até o meio da manhã.',
    'O poço do quarteirão. "DIA DE MERCÚRIO: o Fúlvio troca a corda". A corda nova é da Restituta. A velha virou varal.',
    'O poço do quarteirão. "DIA DE JÚPITER: o Ciro". Ele tira água para o vidro e devolve um copo para cada vizinho.',
    'O poço do quarteirão. "DIA DE VÊNUS: a vó Tércia". Ela não carrega nada: senta do lado e conta quem passou.',
    'O poço do quarteirão. "DIA DE SATURNO: a Ságara lava o poço". Hoje tem fila para tudo, menos para ajudar.',
  ] }),
  coisa('pomar-colheita', 212, 177, N('A tabuinha da colheita do Pomônio: "DIA DO SOL: o pomar descansa". Os netos descansam colhendo escondido.'), { porDia: [
    'A tabuinha da colheita do Pomônio: "DIA DO SOL: o pomar descansa". Os netos descansam colhendo escondido.',
    'A tabuinha da colheita: "DIA DA LUA: figos". O cesto da Pômona já está pela metade. A barriga do Pomeu também.',
    'A tabuinha da colheita: "DIA DE MARTE: romãs". Romã madura racha sozinha. O Pomônio diz que é de felicidade.',
    'A tabuinha da colheita: "DIA DE MERCÚRIO: maçãs do pé velho". O pé velho dá pouco, mas dá doce.',
    'A tabuinha da colheita: "DIA DE JÚPITER: levar fruta para a Ilha". Um cesto vai para os doentes da Fabíola.',
    'A tabuinha da colheita: "DIA DE VÊNUS: peras". As de baixo são das crianças, as de cima, dos passarinhos.',
    'A tabuinha da colheita: "DIA DE SATURNO: podar". Os galhos cortados vão para o forno do vidreiro.',
  ] }),
  coisa('jardim-sementes', 185, 139, N('O baú das sementes da Rosália.'), {
    guardado: { titulo: 'O baú das sementes da Rosália', tipo: 'bau', bilhete: 'Na tampa, com a letra da Rosália: "O que se planta hoje, outro colhe. Planta assim mesmo."', partes: [
      { nome: 'os saquinhos', itens: [{ nome: 'Sementes de violeta', icone: 'saco', texto: 'Para o canteiro da viúva. Ela pediu violeta porque era a flor do marido.' }, { nome: 'Sementes de girassol', icone: 'sol', texto: 'Para a beira do lago. Os patos comem metade antes de nascer.' }] },
      { nome: 'no fundo', itens: [{ nome: 'Caderno das mudas', icone: 'caderno', texto: 'Quando cada coisa foi plantada e por quem. A primeira linha é de quarenta anos atrás: "o loureiro do canto, pela minha mãe".' }] },
    ] },
  }),
  coisa('ilha-balsa-tabela', 75, 155, N('A tabuinha de giz do Fortúnio: "DIA DO SOL: balsa de graça para quem vai rezar". A fila é comprida e reza baixinho.'), { porDia: [
    'A tabuinha de giz do Fortúnio: "DIA DO SOL: balsa de graça para quem vai rezar". A fila é comprida e reza baixinho.',
    'A tabuinha do Fortúnio: "DIA DA LUA: o rio subiu um palmo". Embaixo, um risco na parede marca o palmo.',
    'A tabuinha do Fortúnio: "DIA DE MARTE: levei 31 pessoas, 2 cabras e 1 poeta". O poeta não pagou.',
    'A tabuinha do Fortúnio: "DIA DE MERCÚRIO: remendar a balsa". A balsa está virada de barriga para cima, secando.',
    'A tabuinha do Fortúnio: "DIA DE JÚPITER: chegam as frutas do Pomar". Um cesto para os doentes, um figo para o barqueiro.',
    'A tabuinha do Fortúnio: "DIA DE VÊNUS: duas ânforas, de noite. Não perguntei." O giz está meio apagado de propósito.',
    'A tabuinha do Fortúnio: "DIA DE SATURNO: a Fabíola atravessa para comprar ervas". Volta sempre com mais do que levou.',
  ] }),
  coisa('cais-chegadas', 106, 174, N('O quadro das chegadas do cais, escrito pelo Lólio: "DIA DO SOL: nada chega. O rio também descansa."'), { porDia: [
    'O quadro das chegadas do cais, escrito pelo Lólio: "DIA DO SOL: nada chega. O rio também descansa."',
    'O quadro das chegadas: "DIA DA LUA: trigo do Egito, de Óstia, no barco grande". Hoje o guindaste não para.',
    'O quadro das chegadas: "DIA DE MARTE: azeite da Hispânia, para a Brísida". Ela mesma confere cada ânfora. Sozinha.',
    'O quadro das chegadas: "DIA DE MERCÚRIO: sal de Óstia, para o Salústio do Beco". As gaivotas não se interessam.',
    'O quadro das chegadas: "DIA DE JÚPITER: vinho da Campânia". O Rufo carrega com muito cuidado. Às vezes prova.',
    'O quadro das chegadas: "DIA DE VÊNUS: mármore para o Fórum". Quatro homens por bloco e o guindaste gemendo.',
    'O quadro das chegadas: "DIA DE SATURNO: o barco da Lei inspeciona". Todo mundo arruma tudo duas vezes.',
  ] }),
  coisa('cais-descarga', 93, 175, N('Sacos de trigo recém-descarregados, ainda molhados de rio. O Lólio conta, o Rufo carrega, as gaivotas esperam um saco furado.'), { hora: 'manha' }),
];

/**
 * As bancas do Beco que abrem (14/12/2026, "bancas que funcionam"): as três bancas do Beco já falavam
 * (bancas.ts); agora o botão vira ABRIR e mostra o que cada uma vende de perto. O bilhete é a fala da vendedora.
 */
export const BANCAS_D: Record<string, Guardado> = {
  'fala-recanto-banca-azeitonas': { titulo: 'A banca das azeitonas', tipo: 'despensa', bilhete: 'Azeitona verde, azeitona preta, azeitona com alho! Prova uma. Se não gostar, a próxima é mais salgada.', partes: [
    { nome: 'os potes', itens: [{ nome: 'Azeitona com alho', icone: 'pedrinha', texto: 'A mais vendida. A Olívia diz que espanta resfriado e namorado chato.' }, { nome: 'Azeitona preta', icone: 'pedrinha', texto: 'Curtida no sal do Salústio, da banca do lado. Os dois brigam pelo preço e dividem o lucro.' }] },
    { nome: 'embaixo', itens: [{ nome: 'Caderninho da Olívia', icone: 'caderno', texto: 'Quem levou fiado. A lista é comprida. Do lado de muitos nomes: "esse paga quando puder".' }] },
  ] },
  'fala-recanto-banca-mel': { titulo: 'A banca do mel', tipo: 'despensa', bilhete: 'Mel do Monte Híbla, o melhor que existe! As abelhas trabalham o dia inteiro e nunca reclamam. Aprende com elas.', partes: [
    { nome: 'os potes', itens: [{ nome: 'Mel claro', icone: 'gota', texto: 'Mel de flor de laranjeira, quase branco. Caro. A vendedora deixa provar com a ponta do dedo.' }, { nome: 'Favo inteiro', icone: 'presente', texto: 'Um favo de cera inteiro, numa folha de figueira. As crianças do beco ficam olhando de longe.' }] },
    { nome: 'embaixo', itens: [{ nome: 'Velas de cera', icone: 'vela', texto: 'A cera que sobra vira vela. As melhores vão para o santuário do Célio.' }] },
  ] },
  'fala-recanto-banca-cestos': { titulo: 'A banca dos cestos da Quieta', tipo: 'despensa', bilhete: 'Cesto de vime, cesto de junco, cesto com tampa para quem tem segredo. Os grandes servem até de berço.', partes: [
    { nome: 'pendurados', itens: [{ nome: 'Cesto de pão', icone: 'saco', texto: 'Trançado bem fechado, para o pão não esfriar. A Quieta diz que o do irmão deixa entrar vento.' }, { nome: 'Cesto com tampa', icone: 'cadeado', texto: 'Com uma tampa que encaixa justo. "Para quem tem segredo", diz a Quieta, e olha para a porta do Clávio.' }] },
    { nome: 'no chão', itens: [{ nome: 'Berço de vime', icone: 'coracao', texto: 'Um cesto grande, com alça. Já embalou três bebês do beco. Volta sempre para a banca, cada vez mais macio.' }] },
  ] },
};

/** O que tem em cada lugar (o desenho em pé; o chão embaixo de cada um fica do jeito certo em `montarBairrosD`). */
export const ENFEITES_D: Enfeite[] = [
  // o beco: a vendinha de chaves do Clávio e o varal da Quieta não (o beco é estreito): só o que já tem e a valeta
  // a Rua dos Ofícios: o que cada oficina põe na porta
  { id: 'd-oficios-barris-fulvio', tipo: 'barris', x: 130, y: 103 },
  { id: 'd-oficios-banca-ciro', tipo: 'banca', x: 145, y: 103 },
  { id: 'd-oficios-relogio-aurelio', tipo: 'relogio-sol', x: 186, y: 103 },
  { id: 'd-oficios-panos-fausta', tipo: 'varal', x: 171, y: 101, ate: 178 },
  { id: 'd-oficios-cordas-restituta', tipo: 'rede-secando', x: 123, y: 103 },
  // o poço do quarteirão, na calçada de trás: a água de todas as oficinas (a Ságara carrega pelo beco do meio)
  { id: 'd-oficios-poco', tipo: 'poco', x: 138, y: 94 },
  // o Célio: o santuário lá no alto e as ruínas da villa
  { id: 'd-celio-altar', tipo: 'altar-esquina', x: 250, y: 174 },
  { id: 'd-celio-loureiro', tipo: 'loureiro', x: 251, y: 175 },
  { id: 'd-celio-coluna-1', tipo: 'coluna', x: 254, y: 171 },
  { id: 'd-celio-coluna-2', tipo: 'coluna', x: 259, y: 170 },
  { id: 'd-celio-poco', tipo: 'poco', x: 251, y: 167 },
  // o Pomar: a escada e os cestos da colheita
  { id: 'd-pomar-carrinho', tipo: 'carrinho-farinha', x: 196, y: 175 },
  // o Cais dos Armazéns: o guindaste, as ânforas, os cabeços, os barcos de carga e a carroça
  { id: 'd-cais-guindaste', tipo: 'guindaste', x: 90, y: 171 },
  { id: 'd-cais-anforas-1', tipo: 'anforas-cais', x: 95, y: 173 },
  { id: 'd-cais-anforas-2', tipo: 'anforas-cais', x: 91, y: 176 },
  { id: 'd-cais-anforas-3', tipo: 'anforas-cais', x: 113, y: 172 },
  { id: 'd-cais-barris', tipo: 'barris', x: 105, y: 172 },
  { id: 'd-cais-carroca', tipo: 'carroca', x: 116, y: 174 },
  { id: 'd-cais-lampiao-1', tipo: 'lampiao', x: 98, y: 172 },
  { id: 'd-cais-lampiao-2', tipo: 'lampiao', x: 117, y: 172 },
];

/**
 * Monta os bairros do grupo D no chão (depois dos recantos e antes das margens verdes e do muro): os chãos novos,
 * as casas novas, o que é sólido de cada enfeite. Devolve as casas (para o mapa juntar com as outras).
 */
export function montarBairrosD(rua: Uint8Array, W: number, H: number): { predios: Predio[]; enfeites: Enfeite[]; coisas: CoisaRoma[]; pessoas: PessoaRoma[] } {
  const em = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H;
  const v = (x: number, y: number) => (em(x, y) ? rua[y * W + x]! : -1);
  const set = (x: number, y: number, t: number) => em(x, y) && (rua[y * W + x] = t);
  /** Troca um chão por outro (só onde é o de antes: não estraga o que já tem coisa em cima). */
  const troca = (x0: number, y0: number, x1: number, y1: number, de: number[], para: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (de.includes(v(x, y))) set(x, y, para);
  };

  // ---------------------------------------------------------------- o Beco das Bancas
  // a valeta de seixo no meio do beco (a água desce para o Argileto) e a soleira de lajota em cada porta
  troca(217, 116, 242, 116, [RUA.TERRA], RUA.SEIXO);
  for (const px of [224, 230, 235, 240]) troca(px - 1, 113, px + 1, 113, [RUA.TERRA], RUA.LAJOTA);

  // ---------------------------------------------------------------- a Rua dos Ofícios
  // a soleira de lajota na porta de cada oficina e os becos de subir em tijolo
  for (const px of [118, 124, 133, 140, 145, 155, 160, 167, 174, 180, 186]) troca(px - 1, 100, px + 1, 100, [RUA.CALCADA], RUA.LAJOTA);
  for (const bx of [128, 150, 170]) troca(bx, 94, bx + 1, 99, [RUA.CALCADA], RUA.TIJOLO);

  // ---------------------------------------------------------------- o Célio: o chão de mosaico da villa velha
  troca(253, 169, 258, 171, [RUA.TRILHA, RUA.GRAMA], RUA.MOSAICO);
  // o santuário: um terreirinho de pedra na frente do altar
  troca(248, 175, 250, 176, [RUA.TRILHA, RUA.GRAMA], RUA.PEDRA);

  // ---------------------------------------------------------------- a Ilha do Tibre: o canteiro das ervas
  troca(64, 149, 64, 152, [RUA.ILHA, RUA.GRAMA], RUA.TERRA);

  // ---------------------------------------------------------------- o Cais dos Armazéns (embaixo do Mercado dos Bois)
  // o cais continua para o sul, até a água; a beira é de molhe e o píer de tábua entra no rio
  const beira = (y: number) => {
    let x = 118;
    while (x > 60 && v(x, y) !== RUA.RIO) x--;
    return x; // a última água (a beira do cais começa logo depois)
  };
  const agua: Enfeite[] = [];
  for (let y = 165; y <= 178; y++) {
    const xe = beira(y);
    for (let x = xe + 1; x <= 118; x++) if (v(x, y) === RUA.FORA) set(x, y, x <= xe + 1 ? RUA.MOLHE : RUA.CAIS);
  }
  // o píer: tábuas por cima da água, onde os barcos de carga encostam
  for (const y of [174, 175]) {
    const xe = beira(y);
    for (let x = xe - 3; x <= xe; x++) set(x, y, RUA.PONTE);
  }
  // os barcos de carga amarrados (um de cada lado do píer) e os cabeços na beira
  for (const [k, y] of [[1, 172], [2, 177]] as const) {
    const xe = beira(y);
    agua.push({ id: `d-cais-barco-${k}`, tipo: 'barco-rio', x: xe - 3, y });
    agua.push({ id: `d-cais-cabeco-${k}`, tipo: 'cabeco', x: xe + 2, y });
    set(xe + 2, y, RUA.COLUNA);
  }
  // a calçada de basalto na frente das portas dos armazéns
  troca(101, 171, 106, 171, [RUA.CAIS], RUA.BASALTO);
  troca(110, 171, 114, 171, [RUA.CAIS], RUA.BASALTO);

  // ---------------------------------------------------------------- as casas novas
  const predios: Predio[] = CASAS_D.map((c) => ({
    id: c.id, nome: c.nome, x: c.x, y: c.y, w: c.w, h: c.h, alto: c.alto, tipo: 'fundo' as const, jeito: 'cidade' as const,
    telhado: c.telhado, parede: c.parede, porta: c.x + c.porta, estilo: c.estilo,
  }));
  predios.forEach((pr, i) => {
    for (let y = pr.y; y < pr.y + pr.h; y++) for (let x = pr.x; x < pr.x + pr.w; x++) set(x, y, RUA.PAREDE);
    for (let y = topoDe(pr); y < pr.y; y++) for (let x = pr.x; x < pr.x + pr.w; x++) set(x, y, CASAS_D[i]!.atras);
  });

  // ---------------------------------------------------------------- o que é sólido de cada enfeite
  for (const en of ENFEITES_D) {
    const { x, y } = en;
    if (en.tipo === 'lampiao' || en.tipo === 'loureiro' || en.tipo === 'altar-esquina') set(x, y, RUA.ARVORE);
    else if (en.tipo === 'banca') for (let k = 0; k < 3; k++) set(x + k, y, RUA.BANCA);
    else if (en.tipo === 'barris') for (let k = 0; k < 2; k++) set(x + k, y, RUA.MOVEL);
    else if (en.tipo === 'poco' || en.tipo === 'anforas-cais' || en.tipo === 'rede-secando' || en.tipo === 'carrinho-farinha') for (let k = 0; k < 2; k++) set(x + k, y, RUA.COLUNA);
    else if (en.tipo === 'coluna' || en.tipo === 'relogio-sol' || en.tipo === 'cabeco' || en.tipo === 'entulho') set(x, y, RUA.COLUNA);
    else if (en.tipo === 'carroca') for (let k = 0; k < 3; k++) set(x + k, y, RUA.MOVEL);
    else if (en.tipo === 'guindaste') for (let k = 0; k < 2; k++) set(x + k, y, RUA.COLUNA);
  }
  return { predios, enfeites: [...ENFEITES_D, ...agua], coisas: COISAS_D, pessoas: PESSOAS_D };
}
