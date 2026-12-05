import { VISUAIS_APIA_NOVA } from './visuais';
import { RUA, type CoisaRoma, type Enfeite, type PessoaRoma, type Predio, type TipoMovel } from './romaNova';

/**
 * A VIA ÁPIA MAIOR (05/12/2026, o Lucas: "a Via Ápia muito pequena" e "o Ludus e a rua lá de baixo estão
 * muito juntos"). A Via Ápia desceu (agora tem um bosque de ciprestes entre ela e o muro do Ludus) e
 * cresceu, já nas coordenadas novas:
 * - a estrada continua para o leste até a PORTA ÁPIA, o arco onde a cidade acaba. Do lado de cá, o posto
 *   da Lei (ninguém sai de Roma sem o selo do Tabulário) e a pousada da última milha, onde dormem os
 *   viajantes que chegam;
 * - atrás dos túmulos de sempre, a Rua dos Ciprestes, com o Túmulo dos Gladiadores, o lapidário (que grava
 *   os nomes) e a casa das carpideiras (as que choram pelos outros: a Lei proibiu chorar dentro da cidade);
 * - embaixo, o Campo dos Ciprestes, com os sarcófagos e o segundo mausoléu.
 * As falas são RASCUNHO para o Lucas reescrever.
 */

type Ret = (x0: number, y0: number, x1: number, y1: number, v: number) => void;

const N = { y: 203, h: 5, alto: 1 };
const S = { y: 216, h: 5, alto: 1 };

export const APIA_NOVA: Predio[] = [
  // na beira da estrada, perto da Porta
  { id: 'posto-porta', nome: 'Posto da Porta Ápia', x: 262, w: 9, ...N, tipo: 'casa', jeito: 'posto-porta', telhado: '#5a5a64', parede: '#c8c0b0', porta: 266 },
  { id: 'pousada-milha', nome: 'Pousada da Última Milha', x: 271, w: 6, ...N, tipo: 'casa', jeito: 'pousada-milha', telhado: '#8a5a3a', parede: '#e4d4b4', porta: 273 },
  // a Rua dos Ciprestes
  { id: 'tumba-gladiadores', nome: 'Túmulo dos Gladiadores', x: 229, w: 9, ...S, tipo: 'casa', jeito: 'tumba-gladiadores', telhado: '#7a6a5a', parede: '#d8ccb4', porta: 233 },
  { id: 'lapidario', nome: 'Lapidário do Ápio', x: 250, w: 8, ...S, tipo: 'casa', jeito: 'lapidario', telhado: '#6a6a6a', parede: '#c8c4bc', porta: 253 },
  { id: 'casa-carpideiras', nome: 'Casa das Carpideiras', x: 266, w: 8, ...S, tipo: 'casa', jeito: 'casa-carpideiras', telhado: '#3a3040', parede: '#d8d0c8', porta: 269 },
];

export const DENTRO_APIA_NOVA: Record<string, [number, number, TipoMovel][]> = {
  'posto-porta': [[0, 0, 'registro-saidas'], [5, 0, 'lancas-posto'], [6, 2, 'mesa-selos'], [0, 2, 'catre-guarda']],
  'pousada-milha': [[0, 0, 'camas-viajantes'], [3, 0, 'bauleiros'], [3, 2, 'mesa-pousada']],
  'tumba-gladiadores': [[0, 0, 'elmos-votivos'], [1, 0, 'elmos-votivos'], [5, 0, 'lapide-sem-nome'], [6, 2, 'coroa-ferro'], [0, 2, 'tocheiro-tumba']],
  lapidario: [[0, 0, 'lapides-prontas'], [4, 0, 'cinzel-parede'], [5, 2, 'pedra-meio-gravada']],
  'casa-carpideiras': [[0, 0, 'veus-pretos'], [4, 0, 'jarros-lagrimas'], [5, 2, 'banco-choro']],
};

export const PISOS_APIA_NOVA: Record<string, { tipo: 'tabuas' | 'ladrilho' | 'mosaico' | 'terra' | 'pedra' | 'xadrez' | 'marmore' | 'palha'; cor: string; cor2: string }> = {
  'posto-porta': { tipo: 'pedra', cor: '#8a8a84', cor2: '#5e5e5a' },
  'pousada-milha': { tipo: 'tabuas', cor: '#a07850', cor2: '#7a5636' },
  'tumba-gladiadores': { tipo: 'marmore', cor: '#c8c0ac', cor2: '#8a7a64' },
  lapidario: { tipo: 'pedra', cor: '#d0ccc4', cor2: '#a8a49c' },
  'casa-carpideiras': { tipo: 'ladrilho', cor: '#5a5060', cor2: '#3a3440' },
};

export const OLHAR_APIA_NOVA: Record<string, [number, number, string]> = {
  'posto-porta': [6, 2, 'Os selos de saída, cada um com o carimbo do Tabulário. Na gaveta de baixo, um selo diferente: sem carimbo nenhum, só três estrelas. O guarda jura que nunca viu.'],
  'pousada-milha': [3, 2, 'O livro da pousada, onde os viajantes escrevem de onde vieram. Cápua, Nápoles, Brindisi. Uma linha diz só: "de depois do mapa". A letra é de criança.'],
  'tumba-gladiadores': [5, 0, 'Uma lápide sem nome, a maior de todas. Embaixo, gravado pequeno: "o primeiro a dizer não". Alguém deixa uma flor nova toda manhã.'],
  lapidario: [5, 2, 'Uma pedra pela metade. O Ápio começou a gravar um nome e parou no meio: CA... A Lei mandou parar. Ele guardou a pedra.'],
  'casa-carpideiras': [5, 2, 'O banco onde as carpideiras ensaiam o choro. Cada uma tem o seu jeito. Na parede, uma lista: "pelos que a Lei apagou". A lista não cabe na parede.'],
};

export const ENFEITES_APIA_NOVA: Enfeite[] = [
  // o bosque entre o Ludus e a Via Ápia
  { id: 'cipreste-bosque-1', tipo: 'cipreste', x: 231, y: 194 },
  { id: 'cipreste-bosque-2', tipo: 'cipreste', x: 237, y: 197 },
  { id: 'cipreste-bosque-3', tipo: 'cipreste', x: 243, y: 194 },
  { id: 'pinheiro-bosque-1', tipo: 'pinheiro', x: 249, y: 197 },
  { id: 'cipreste-bosque-4', tipo: 'cipreste', x: 255, y: 194 },
  { id: 'pinheiro-bosque-2', tipo: 'pinheiro', x: 260, y: 198 },
  { id: 'banco-bosque', tipo: 'banco', x: 240, y: 199 },
  // a estrada até a Porta
  { id: 'porta-apia-norte', tipo: 'arco-pilar', x: 278, y: 208 },
  { id: 'porta-apia-sul', tipo: 'arco-pilar', x: 278, y: 213 },
  { id: 'porta-apia-viga', tipo: 'arco-viga', x: 278, y: 208, ate: 213 },
  { id: 'marco-milha-2', tipo: 'marco', x: 270, y: 212 },
  { id: 'lampiao-porta', tipo: 'lampiao', x: 277, y: 208 },
  // a Rua dos Ciprestes
  { id: 'lampiao-ciprestes-1', tipo: 'lampiao', x: 238, y: 221 },
  { id: 'lampiao-ciprestes-2', tipo: 'lampiao', x: 259, y: 221 },
  // o Campo dos Ciprestes
  { id: 'mausoleu-2', tipo: 'mausoleu', x: 244, y: 227 },
  { id: 'sarcofago-campo-1', tipo: 'sarcofago', x: 230, y: 225 },
  { id: 'sarcofago-campo-2', tipo: 'sarcofago', x: 256, y: 225 },
  { id: 'sarcofago-campo-3', tipo: 'sarcofago', x: 268, y: 227 },
  { id: 'cipreste-campo-1', tipo: 'cipreste', x: 226, y: 227 },
  { id: 'cipreste-campo-2', tipo: 'cipreste', x: 236, y: 228 },
  { id: 'cipreste-campo-3', tipo: 'cipreste', x: 251, y: 228 },
  { id: 'cipreste-campo-4', tipo: 'cipreste', x: 262, y: 226 },
  { id: 'cipreste-campo-5', tipo: 'cipreste', x: 274, y: 225 },
];

export const PESSOAS_APIA_NOVA: PessoaRoma[] = [
  {
    id: 'galba-porta', nome: 'Galba, o guarda da Porta', quem: 'guarda', andar: 'rua', pausa: 6000, velocidade: 0.3,
    rota: [[275, 210], [275, 211]],
    falas: [
      { quem: 'guarda', texto: 'Daqui para fora, só com o selo do Tabulário. Daqui para dentro, entra quem quiser. A Lei se preocupa mais com quem sai.' },
      { quem: 'guarda', texto: 'Às vezes eu olho a estrada indo embora e penso: e se eu fosse junto? Aí eu lembro que sou eu que confiro o selo.', emocao: 'pensando' },
    ],
  },
  {
    id: 'marcia-pousada', nome: 'Márcia, a da pousada', quem: 'feirante', andar: 'rua', pausa: 4500, velocidade: 0.45,
    rota: [[263, 208], [270, 208]],
    falas: [
      { quem: 'feirante', texto: 'Cama, sopa e banho de bacia! Quem chega pela Ápia chega cansado e com histórias. Eu cobro a cama. As histórias eu ouço de graça.' },
      { quem: 'feirante', texto: 'Dizem que lá longe, depois do mar, tem uma cidade onde as máquinas votam. Eu não acredito. Mas anoto.' },
    ],
  },
  {
    id: 'crixo', nome: 'Crixo, o velho gladiador', quem: 'povo', andar: 'rua', pausa: 5500, velocidade: 0.3,
    rota: [[229, 221], [236, 221]],
    falas: [
      { quem: 'povo', texto: 'No meu tempo, quem lutava no Coliseu era gente. Eu lutei vinte anos. Hoje quem luta são vocês. Não sei se ficou melhor ou pior. Ficou diferente.' },
      { quem: 'povo', texto: 'Venho aqui todo dia falar com os meus amigos. Eles estão ali dentro. A Lei tirou os nomes das lápides. Eu sei de cor todos.', emocao: 'triste' },
    ],
  },
  {
    id: 'apio-lapidario', nome: 'Ápio, o lapidário', quem: 'povo', andar: 'rua', pausa: 4000, velocidade: 0.5,
    rota: [[249, 222], [257, 222]],
    falas: [
      { quem: 'povo', texto: 'Eu gravo nomes em pedra. Pedra dura mais que gente, mais que Lei, mais que tudo. Por isso a Lei não gosta de mim.' },
      { quem: 'povo', texto: 'Me mandaram raspar um nome no Túmulo dos Gladiadores. Eu raspei. Gravei de novo do outro lado, onde ninguém olha.' },
    ],
  },
  {
    id: 'tercia', nome: 'Tércia, a carpideira', quem: 'povo', andar: 'rua', pausa: 5000, velocidade: 0.4,
    rota: [[265, 221], [273, 221]],
    falas: [
      { quem: 'povo', texto: 'Eu choro pelos outros. É o meu ofício. Dentro da cidade é proibido, então quem precisa chorar me paga e eu choro aqui fora.' },
      { quem: 'povo', texto: 'Tem um choro que eu nunca consegui fazer: o de quem não sabe por quem está chorando. Às vezes, perto do Tabulário, eu sinto esse.', emocao: 'triste' },
    ],
  },
];

export const COISAS_APIA_NOVA: CoisaRoma[] = [
  { id: 'porta-apia', andar: 'rua', x: 281, y: 210, falas: [{ quem: 'narrador', texto: 'A Porta Ápia: aqui a cidade acaba e a estrada continua sozinha, reta, até sumir. Riscado no arco, bem alto: "um dia". Ainda não.' }] },
  { id: 'marco-milha', andar: 'rua', x: 270, y: 211, falas: [{ quem: 'narrador', texto: 'O segundo marco da Via Ápia: "ROMA II". Embaixo do II alguém riscou um III, apagou, e riscou de novo.' }] },
  { id: 'bosque-ciprestes', andar: 'rua', x: 246, y: 196, falas: [{ quem: 'narrador', texto: 'O bosque de ciprestes entre o Ludus e a estrada. Do muro do Ludus dá para ouvir as espadas de madeira. Daqui, só o vento nos ciprestes.' }] },
  { id: 'mausoleu-campo', andar: 'rua', x: 245, y: 225, falas: [{ quem: 'narrador', texto: 'O segundo mausoléu, mais velho que o primeiro. Na porta de bronze, uma engrenagem gravada no lugar do nome. Igual às do Bairro das Máquinas.' }] },
];

/** O chão: o bosque, a estrada até a Porta, a Rua dos Ciprestes e o campo embaixo. */
export function montarApiaNova(R: Ret, Rf: Ret) {
  // o bosque entre o Ludus e a Via Ápia, com o caminho do Ludus descendo pelo meio
  Rf(222, 192, 262, 201, RUA.GRAMA);
  R(224, 192, 228, 201, RUA.PISADO);
  // a estrada continua até a Porta, e a calçada na frente do posto e da pousada
  R(262, 209, 283, 211, RUA.APIA);
  R(262, 208, 277, 208, RUA.CALCADA);
  // a grama atrás dos túmulos, os caminhos que descem da estrada e a Rua dos Ciprestes
  Rf(222, 212, 279, 215, RUA.GRAMA);
  R(223, 212, 224, 220, RUA.PISADO);
  R(240, 212, 241, 220, RUA.PISADO);
  R(262, 212, 264, 220, RUA.PISADO);
  R(223, 221, 279, 222, RUA.PISADO);
  // o Campo dos Ciprestes
  Rf(222, 223, 279, 229, RUA.GRAMA);
}

export function solidoApiaNova(e: Enfeite, R: Ret) {
  if (e.tipo === 'cipreste' || e.tipo === 'pinheiro' || e.tipo === 'lampiao') R(e.x, e.y, e.x, e.y, RUA.ARVORE);
  if (e.tipo === 'banco') R(e.x, e.y, e.x + 2, e.y, RUA.BANCO);
  if (e.tipo === 'arco-pilar') R(e.x, e.y - 1, e.x + 2, e.y, RUA.COLUNA);
  if (e.tipo === 'marco') R(e.x, e.y, e.x, e.y, RUA.COLUNA);
  if (e.tipo === 'mausoleu') R(e.x, e.y - 1, e.x + 2, e.y, RUA.COLUNA);
  if (e.tipo === 'sarcofago') R(e.x, e.y, e.x + 1, e.y, RUA.COLUNA);
}

export const pessoasApiaNova = (): PessoaRoma[] => PESSOAS_APIA_NOVA.map((p) => ({ ...p, visual: VISUAIS_APIA_NOVA[p.id] }));
