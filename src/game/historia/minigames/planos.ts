/**
 * A MESA DO ESTRATEGISTA (Capítulo 1, porto; refeito em 03/12/2026). Antes era uma prova de
 * leitura (3 frases, escolha uma). Agora é montar o plano da noite em cima do mapa do porto:
 *  1. O QUE USAR: cada problema do mapa recebe a ferramenta certa.
 *  2. EM QUE ORDEM: os passos da noite numa linha do tempo (mais de uma ordem funciona).
 *  3. CADA COISA UMA VEZ: as ferramentas não repetem, e um problema aceita duas soluções.
 * Cada erro faz a noite andar uma hora; à meia-noite sem plano, recomeça.
 */

export type Ferramenta = 'chave' | 'gota' | 'ave' | 'saco' | 'barril' | 'corda' | 'tambor' | 'sino' | 'fogo';

export interface Problema {
  id: string;
  /** onde fica no mapa (% da largura e da altura) */
  x: number;
  y: number;
  rotulo: string;
  /** as ferramentas que resolvem */
  aceita: Ferramenta[];
  /** quando dá certo (curtinho) */
  certo: string;
  /** o que acontece com cada ferramenta errada (curtinho, engraçado) */
  errado: Partial<Record<Ferramenta, string>>;
  /** a frase para qualquer outra ferramenta errada */
  erradoPadrao: string;
}

export interface Rodada1ou3 {
  tipo: 'usar';
  titulo: string;
  problemas: Problema[];
  bandeja: Ferramenta[];
  /** cada ferramenta só uma vez */
  unica: boolean;
}

export interface Passo {
  f: Ferramenta;
  /** onde o Octavius vai no mapa */
  onde: string;
  rotulo: string;
}
export interface Rodada2 {
  tipo: 'ordem';
  titulo: string;
  passos: Passo[];
}
export type Rodada = Rodada1ou3 | Rodada2;

/** Os lugares do mapa (% da largura e da altura). */
export const LUGARES: Record<string, { x: number; y: number }> = {
  esperanca: { x: 22, y: 66 },
  deposito: { x: 47, y: 24 },
  lanternas: { x: 62, y: 50 },
  guincho: { x: 86, y: 30 },
  navio: { x: 80, y: 76 },
  farol: { x: 92, y: 62 },
  octavius: { x: 36, y: 46 },
};

export const RODADAS: Rodada[] = [
  {
    tipo: 'usar',
    titulo: 'O QUE USAR?',
    unica: false,
    bandeja: ['chave', 'gota', 'ave', 'tambor', 'fogo', 'sino'],
    problemas: [
      {
        id: 'deposito',
        ...LUGARES.deposito!,
        rotulo: 'DEPÓSITO TRANCADO',
        aceita: ['chave'],
        certo: 'A chave da Bússola abre o depósito. Carvão!',
        errado: { fogo: 'O depósito pegou fogo. O carvão também.', tambor: 'Bater na porta não abre a porta.' },
        erradoPadrao: 'A porta continua trancada.',
      },
      {
        id: 'lanternas',
        ...LUGARES.lanternas!,
        rotulo: 'LANTERNAS ACESAS',
        aceita: ['gota'],
        certo: 'Um balde d’água em cada uma. Escuro total.',
        errado: { fogo: 'Agora tem MAIS luz.', sino: 'O sino tocou e todo mundo olhou para as lanternas.' },
        erradoPadrao: 'As lanternas continuam acesas.',
      },
      {
        id: 'marco',
        ...LUGARES.esperanca!,
        rotulo: 'AVISAR O MARCO',
        aceita: ['ave'],
        certo: 'A Bússola leva o bilhete no bico.',
        errado: { tambor: 'O Marco ouviu. O porto inteiro também.', sino: 'Metade de Roma acordou junto com o Marco.' },
        erradoPadrao: 'O Marco não ficou sabendo de nada.',
      },
    ],
  },
  {
    tipo: 'ordem',
    titulo: 'EM QUE ORDEM?',
    passos: [
      { f: 'chave', onde: 'deposito', rotulo: 'ABRIR O DEPÓSITO' },
      { f: 'gota', onde: 'lanternas', rotulo: 'APAGAR AS LANTERNAS' },
      { f: 'saco', onde: 'esperanca', rotulo: 'LEVAR O CARVÃO' },
      { f: 'ave', onde: 'esperanca', rotulo: 'AVISAR O MARCO' },
    ],
  },
  {
    tipo: 'usar',
    titulo: 'CADA COISA SÓ UMA VEZ',
    unica: true,
    bandeja: ['ave', 'barril', 'corda', 'sino', 'tambor', 'fogo'],
    problemas: [
      {
        id: 'guarda',
        ...LUGARES.guincho!,
        rotulo: 'GUARDA NO GUINCHO',
        aceita: ['ave', 'barril'],
        certo: 'Ele foi ver o barulho lá longe.',
        errado: { sino: 'Ele tocou o sino de volta. Alarme!', fogo: 'Ele chamou os bombeiros. E a guarda.' },
        erradoPadrao: 'O guarda nem se mexeu.',
      },
      {
        id: 'sinal',
        ...LUGARES.esperanca!,
        rotulo: 'A SENHA PARA O MARCO',
        aceita: ['ave'],
        certo: '"O pássaro vai cantar." O Marco entendeu.',
        errado: { tambor: 'Senha com tambor não é segredo.', barril: 'Um barril rolando não é senha.' },
        erradoPadrao: 'O Marco ficou esperando a senha.',
      },
      {
        id: 'navio',
        ...LUGARES.navio!,
        rotulo: 'NAVIO DE GUERRA',
        aceita: ['corda'],
        certo: 'O leme amarrado. Ele só anda em círculos.',
        errado: { fogo: 'Isso é guerra, não plano.', barril: 'O barril bateu no casco e voltou.' },
        erradoPadrao: 'O navio de guerra continua pronto para seguir.',
      },
    ],
  },
];

export const HORA_INICIO = 21;
export const MEIA_NOITE = 24;

/** O que acontece se usar a ferramenta f no problema p. */
export function usar(p: Problema, f: Ferramenta): { ok: boolean; texto: string } {
  if (p.aceita.includes(f)) return { ok: true, texto: p.certo };
  return { ok: false, texto: p.errado[f] ?? p.erradoPadrao };
}

/**
 * Confere uma rodada de "usar" inteira: cada problema com a sua ferramenta. Na rodada de
 * ferramenta única, a mesma ferramenta em dois problemas falha no segundo.
 */
export function conferirUso(r: Rodada1ou3, escolha: Record<string, Ferramenta | undefined>) {
  const usadas = new Set<Ferramenta>();
  return r.problemas.map((p) => {
    const f = escolha[p.id];
    if (!f) return { id: p.id, ok: false, texto: 'Faltou um plano aqui.' };
    if (r.unica && usadas.has(f)) return { id: p.id, ok: false, texto: 'Essa já foi usada em outro lugar.' };
    usadas.add(f);
    return { id: p.id, ...usar(p, f) };
  });
}

/**
 * Confere a ordem da noite. Devolve o primeiro passo que dá errado (e por quê), ou null.
 * Regras: o carvão só sai com o depósito aberto E as lanternas apagadas; o Marco só pode ser
 * avisado depois do carvão a bordo (senão ele sai sem carvão).
 */
export function conferirOrdem(ordem: Ferramenta[]): { passo: number; texto: string } | null {
  const feito = new Set<Ferramenta>();
  for (let i = 0; i < ordem.length; i++) {
    const f = ordem[i]!;
    if (f === 'saco' && !feito.has('chave')) return { passo: i, texto: 'O depósito ainda estava trancado.' };
    if (f === 'saco' && !feito.has('gota')) return { passo: i, texto: 'Com as lanternas acesas, o guarda viu o carvão passando.' };
    if (f === 'ave' && !feito.has('saco')) return { passo: i, texto: 'O Marco saiu cedo demais: sem carvão, o Esperança não anda.' };
    feito.add(f);
  }
  return null;
}
