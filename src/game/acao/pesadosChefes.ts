import type { RitmoPesado } from './pesadosOndas';

/**
 * O FORTE E O TERRÍVEL DOS 16 CHEFÕES DAS ONDAS (22/12/2026, parte 3 dos três tipos de ataque). Os comuns já têm
 * os da turma (pesadosOndas.ts); cada chefão ganha os SEUS, feitos à mão, com a cara dele (a arma, o jeito):
 * - o ATAQUE FORTE: o mesmo dos comuns (brilha amarelo, quebra a defesa comum: só a defesa na hora certa ou a
 *   esquiva), só que com o nome e a força dele;
 * - o GOLPE TERRÍVEL é a HORA DELE: avisa mais (AVISO_CHEFE_MIN a AVISO_CHEFE_MAX segundos), o círculo vermelho no
 *   chão é maior (`raio`), o nome aparece no meio da tela e depois ele fica CANSADO mais tempo (`cansa`: a hora de
 *   bater com tudo). Não dá para defender: só pular ou sair do círculo.
 * O motor é o mesmo da parte 1 e 2 (motor.ts: passoPesado). O golpe de arena de cada um (GOLPES_DE_CHEFE, em
 * ataquesProprios.ts) e as fases continuam iguais: o forte e o terrível vêm junto, de vez em quando. O terrível
 * fica mais frequente nas fases de depois (RITMO_CHEFES), mas nunca colado em outro pesado, e a arena inteira
 * espera a vez (um pesado de cada vez, como os comuns).
 */
export interface PesadoDeChefe {
  forte: { nome: string; dano: number };
  terrivel: { nome: string; dano: number; aviso: number; raio: number; cansa: number };
}

/** O terrível do chefão avisa entre estes segundos (os comuns: 1,2 a 1,6). */
export const AVISO_CHEFE_MIN = 1.4;
export const AVISO_CHEFE_MAX = 1.8;

// RASCUNHO: os nomes do forte e do terrível de cada chefão (o Lucas reescreve). O dano é em relação ao golpe mais
// forte dele (forcaGolpe, como nos comuns: a curva da onda multiplica depois).
export const PESADOS_DE_CHEFE: Record<string, PesadoDeChefe> = {
  // a lua que cobre o sol: a garra de sombra; e a noite que cai de uma vez em volta dele
  eclipse: { forte: { nome: 'Garra da lua', dano: 1.3 }, terrivel: { nome: 'Noite ao meio-dia', dano: 1.8, aviso: 1.7, raio: 4.4, cansa: 2.6 } },
  // o bote de sombra; e o pulo que fecha a caçada em volta
  'cacador-sombras': { forte: { nome: 'Bote das sombras', dano: 1.35 }, terrivel: { nome: 'Fim da caçada', dano: 1.8, aviso: 1.5, raio: 4, cansa: 2.4 } },
  // a âncora de corrente: a pancada; e a âncora que afunda o chão
  'almirante-ferrugem': { forte: { nome: 'Âncora pesada', dano: 1.4 }, terrivel: { nome: 'Âncora no fundo', dano: 1.9, aviso: 1.6, raio: 4.2, cansa: 2.6 } },
  // o escudo da lei; e o decreto que bate no chão
  'pretor-de-aco': { forte: { nome: 'Escudo da lei', dano: 1.3 }, terrivel: { nome: 'Decreto de aço', dano: 1.8, aviso: 1.5, raio: 4, cansa: 2.4 } },
  // a baqueta; e a batida do tambor que treme a arena
  'feitor-tambor': { forte: { nome: 'Baqueta de ferro', dano: 1.3 }, terrivel: { nome: 'Tambor de guerra', dano: 1.8, aviso: 1.6, raio: 4.6, cansa: 2.4 } },
  // o livro fechado na cara; e o borrão de tinta que apaga tudo em volta
  arquivista: { forte: { nome: 'Tomo fechado', dano: 1.3 }, terrivel: { nome: 'Borrão de tinta', dano: 1.8, aviso: 1.6, raio: 4.2, cansa: 2.6 } },
  // a porta de ferro da barriga; e a erupção da caldeira
  fornalha: { forte: { nome: 'Porta de ferro', dano: 1.35 }, terrivel: { nome: 'Erupção da fornalha', dano: 1.9, aviso: 1.7, raio: 4.4, cansa: 2.8 } },
  // o saco de moedas; e o imposto que cai em cima de todo mundo
  cobrador: { forte: { nome: 'Saco de moedas', dano: 1.3 }, terrivel: { nome: 'Imposto final', dano: 1.8, aviso: 1.5, raio: 4, cansa: 2.4 } },
  // a comporta que fecha; e o aqueduto que estoura
  'guardiao-aqueduto': { forte: { nome: 'Golpe da comporta', dano: 1.35 }, terrivel: { nome: 'Aqueduto rompido', dano: 1.8, aviso: 1.6, raio: 4.4, cansa: 2.6 } },
  // o cajado da profecia; e a profecia que se cumpre (a luz desce)
  'sibila-corrompida': { forte: { nome: 'Cajado da profecia', dano: 1.3 }, terrivel: { nome: 'Profecia cumprida', dano: 1.8, aviso: 1.8, raio: 4.2, cansa: 2.4 } },
  // o sabre de abordagem; e os canhões no convés
  'almirante-aco': { forte: { nome: 'Sabre de abordagem', dano: 1.35 }, terrivel: { nome: 'Bordada no convés', dano: 1.9, aviso: 1.5, raio: 4.2, cansa: 2.6 } },
  // o tapa da mão enorme; e o pisão que racha o chão
  'gigante-sombras': { forte: { nome: 'Tapa do gigante', dano: 1.4 }, terrivel: { nome: 'Pisão da montanha', dano: 2, aviso: 1.7, raio: 4.8, cansa: 2.8 } },
  // o tentáculo que chicoteia; e o maremoto
  leviata: { forte: { nome: 'Chicote de tentáculo', dano: 1.3 }, terrivel: { nome: 'Maremoto', dano: 1.9, aviso: 1.6, raio: 4.6, cansa: 2.6 } },
  // a garra de bronze; e o rugido do rei da arena
  'leao-mecanico': { forte: { nome: 'Garra de bronze', dano: 1.35 }, terrivel: { nome: 'Rugido do rei', dano: 1.8, aviso: 1.4, raio: 4, cansa: 2.4 } },
  // o carimbo do censor; e a Resposta Única (o olho que cala a arena)
  'censor-tita': { forte: { nome: 'Carimbo do censor', dano: 1.35 }, terrivel: { nome: 'Resposta Única', dano: 1.9, aviso: 1.6, raio: 4.6, cansa: 2.8 } },
  // o golpe emprestado de um chefão; e o núcleo que solta tudo de uma vez
  nucleo: { forte: { nome: 'Golpe emprestado', dano: 1.35 }, terrivel: { nome: 'Colapso do núcleo', dano: 2, aviso: 1.8, raio: 4.8, cansa: 3 } },
};

/**
 * O RITMO DO CHEFÃO (por fase: 0, 1, 2). primeiro: quantos segundos depois de entrar pode vir o primeiro; cada: o
 * tempo entre um e outro dele; arena: depois de um pesado dele, quanto a arena inteira espera para o próximo do
 * mesmo tipo (de qualquer um). O terrível vai ficando mais frequente a cada fase, mas sempre bem mais raro que o forte.
 */
export const RITMO_CHEFES = {
  forte: { primeiro: 9, cada: [15, 12.5, 10], arena: 5 },
  terrivel: { primeiro: 20, cada: [34, 27, 21], arena: 18 },
} as const;

/** O ritmo do forte e do terrível do chefão em cada fase (o aviso e a força vêm da ficha dele). */
export function ritmoDoChefe(id: string): { forte: RitmoPesado; terrivel: RitmoPesado }[] | undefined {
  const p = PESADOS_DE_CHEFE[id];
  if (!p) return undefined;
  const { forte: f, terrivel: t } = RITMO_CHEFES;
  return [0, 1, 2].map((k) => ({
    forte: { primeiro: f.primeiro, cada: f.cada[k]!, arena: f.arena, aviso: 1, forca: 1 },
    terrivel: { primeiro: t.primeiro, cada: t.cada[k]!, arena: t.arena, aviso: p.terrivel.aviso, forca: 1 },
  }));
}
