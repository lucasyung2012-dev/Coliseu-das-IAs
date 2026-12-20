import { avisarMudancaRoma } from '@/game/dadosRoma';

/**
 * OS PEDIDOS DA BEIRA DO RIO (14/12/2026, o Lucas: "Todos têm que ficar com 10"). Coisas pequenas que o povo
 * pede, sem prêmio de luta: só a história do lugar andando. Ficam numa chave própria, fora do save (igual aos
 * pedidos dos foragidos), então não mexem no save de ninguém.
 *
 * - AS PÁGINAS DO RIO (o Lino, no Pesqueiro): três páginas de livro fugiram do varal dele e o rio levou.
 *   Uma ficou nos juncos da pracinha do trapiche, uma na roda do moinho da Margem Velha e uma nas pedras do
 *   molhe de Óstia. Juntando as três, o Lino seca e a Nona leva para quem sabe ler bem.
 * - O PÃO DAS TRÊS ESTRELAS (a Túlia, no forno da Margem Velha): o pão do faroleiro, lá em Óstia. Ele manda
 *   dizer que o fogo fica aceso esta noite (os caixotes que descem a Rua Velha de noite precisam da luz).
 *
 * As falas são RASCUNHO para o Lucas. `dela`: quem fala é a pessoa com quem se conversa (senão, o narrador).
 */
export interface EstadoTarefas {
  pedidas: string[];
  passos: string[];
  feitas: string[];
}
export interface FalaTarefa {
  dela: boolean;
  texto: string;
}
export interface Resposta {
  e: EstadoTarefas;
  falas: FalaTarefa[];
  /** O pedido acabou agora (toca a música de vitória). */
  fechou?: boolean;
}

export const CHAVE_TAREFAS = 'coliseu.roma-nova.tarefas';
export const VAZIO: EstadoTarefas = { pedidas: [], passos: [], feitas: [] };

export function lerTarefas(): EstadoTarefas {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_TAREFAS) ?? 'null') as Partial<EstadoTarefas> | null;
    const lista = (x: unknown) => (Array.isArray(x) ? x.filter((k): k is string => typeof k === 'string') : []);
    return v ? { pedidas: lista(v.pedidas), passos: lista(v.passos), feitas: lista(v.feitas) } : VAZIO;
  } catch {
    return VAZIO;
  }
}
export function guardarTarefas(e: EstadoTarefas) {
  try {
    localStorage.setItem(CHAVE_TAREFAS, JSON.stringify(e));
    avisarMudancaRoma();
  } catch {
    // sem lugar para guardar: o pedido continua só até fechar o jogo
  }
}

const ela = (texto: string): FalaTarefa => ({ dela: true, texto });
const narra = (texto: string): FalaTarefa => ({ dela: false, texto });
const com = (lista: string[], id: string) => (lista.includes(id) ? lista : [...lista, id]);

export const PAGINAS = 'paginas-do-rio';
export const PAO = 'pao-das-tres-estrelas';
/** A coisa de cada página (no Pesqueiro, no moinho e no molhe) e o passo que ela marca. */
export const PAGINAS_DO_RIO: Record<string, string> = {
  'tarefa-pagina-juncos': 'pagina-juncos',
  'tarefa-pagina-moinho': 'pagina-moinho',
  'tarefa-pagina-molhe': 'pagina-molhe',
};
const ONDE: Record<string, string> = {
  'pagina-juncos': 'nos juncos da pracinha, aqui embaixo',
  'pagina-moinho': 'na roda do moinho, na Margem Velha',
  'pagina-molhe': 'nas pedras do molhe, lá em Óstia',
};
const achadas = (e: EstadoTarefas) => Object.values(PAGINAS_DO_RIO).filter((p) => e.passos.includes(p));

/** Conversar com alguém que tem (ou fecha) um pedido. Sem pedido nenhum, null (a pessoa fala o de sempre). */
export function tarefaComPessoa(e: EstadoTarefas, id: string): Resposta | null {
  if (id === 'lino' && !e.feitas.includes(PAGINAS)) {
    if (!e.pedidas.includes(PAGINAS))
      return {
        e: { ...e, pedidas: com(e.pedidas, PAGINAS) },
        falas: [
          ela('Shh. Ah, é você. Me ajuda numa coisa? O vento derrubou o meu varal de páginas e o rio levou três.'),
          ela('Uma ficou nos juncos da pracinha, aqui embaixo. Outra o rio levou até a roda do moinho, na Margem Velha. E a terceira... foi parar lá em Óstia, nas pedras do molhe.'),
          ela('Eu não posso largar a linha. Se você achar, traz para mim. Com cuidado: papel molhado rasga só de olhar.'),
        ],
      };
    const n = achadas(e);
    if (n.length < 3) {
      const falta = Object.values(PAGINAS_DO_RIO).filter((p) => !n.includes(p));
      return { e, falas: [ela(n.length ? `Já são ${n.length}! Falta${falta.length > 1 ? 'm' : ''} ${falta.length}: ${falta.map((p) => ONDE[p]).join(' e ')}.` : `Achou alguma? Uma está ${ONDE['pagina-juncos']}. As outras, ${ONDE['pagina-moinho']} e ${ONDE['pagina-molhe']}.`)] };
    }
    return {
      e: { ...e, feitas: com(e.feitas, PAGINAS) },
      fechou: true,
      falas: [
        narra('Você entrega as três páginas. O Lino abre cada uma em cima da mão, devagar, como se fosse peixe vivo.'),
        ela('As três! Olha só: a tinta quase nem borrou. Vou secar no varal de novo, agora com pedra em cima.'),
        ela('Depois a Nona leva para quem sabe ler bem. Eu só sei ler peixe. Obrigado. O rio devolve o que é de quem cuida.'),
      ],
    };
  }
  if (id === 'tulia' && !e.feitas.includes(PAO)) {
    if (!e.pedidas.includes(PAO))
      return {
        e: { ...e, pedidas: com(e.pedidas, PAO) },
        falas: [
          ela('Você vai descer até Óstia? Leva este pão para o Aurélio, o faroleiro. Faz três dias que ele não sobe para buscar.'),
          ela('É o pão das três estrelas, olha a marca em cima. Ele sabe o que quer dizer. E pergunta para ele se o fogo fica aceso esta noite.'),
          narra('A Túlia embrulha um pão redondo num pano. Em cima, três estrelas riscadas com a ponta da faca.'),
        ],
      };
    if (!e.passos.includes('pao-entregue')) return { e, falas: [ela('O pão ainda está quentinho? Corre, que o Aurélio fica no cais de Óstia, perto da casa dele, do lado do farol.')] };
    return {
      e: { ...e, feitas: com(e.feitas, PAO) },
      fechou: true,
      falas: [
        narra('Você conta para a Túlia o que o faroleiro disse.'),
        ela('O fogo fica aceso. Ótimo. Então hoje à noite tem gente que vai dormir tranquila, e gente que vai trabalhar tranquila.'),
        ela('Não pergunta quem. Toma um pão para você também, este sem estrela. Só com sal, do jeito da minha avó.'),
      ],
    };
  }
  if (id === 'aurelio' && e.pedidas.includes(PAO) && !e.passos.includes('pao-entregue'))
    return {
      e: { ...e, passos: com(e.passos, 'pao-entregue') },
      falas: [
        narra('Você entrega o pão da Túlia. O Aurélio vê as três estrelas e sorri sem mostrar os dentes.'),
        ela('A Túlia não esquece. Diz para ela que o fogo fica aceso esta noite. A noite inteira, até o sol vir me render.'),
        ela('E diz que o mar está calmo. Ela vai entender.'),
      ],
    };
  return null;
}

/** Tocar numa coisa de um pedido. Antes de ouvir o pedido (ou depois de feito), null: a coisa fala o de sempre. */
export function tarefaComCoisa(e: EstadoTarefas, id: string): Resposta | null {
  const passo = PAGINAS_DO_RIO[id];
  if (!passo || !e.pedidas.includes(PAGINAS) || e.feitas.includes(PAGINAS)) return null;
  if (e.passos.includes(passo)) return { e, falas: [narra('Não tem mais nada aqui. A página já está com você, dobrada no pano para não rasgar.')] };
  const novo = { ...e, passos: com(e.passos, passo) };
  const n = achadas(novo).length;
  const como: Record<string, string> = {
    'pagina-juncos': 'Você afasta os juncos devagar e solta a página, encharcada. Dá para ler só umas palavras: "...e a criança perguntou ao rio...".',
    'pagina-moinho': 'Você espera a roda girar e pega a página na volta certa, antes da pá afundar de novo. No canto, desenhada a tinta, uma estrela pequena.',
    'pagina-molhe': 'Você descola a página das pedras, entre uma onda e outra. Está quase seca de sol. A letra é redonda, de quem escreve com calma.',
  };
  return { e: novo, falas: [narra(como[passo]!), narra(n < 3 ? `Já são ${n} de 3 páginas. O Lino está esperando no Pesqueiro.` : 'As três páginas! Agora é levar para o Lino, no Pesqueiro.')] };
}
