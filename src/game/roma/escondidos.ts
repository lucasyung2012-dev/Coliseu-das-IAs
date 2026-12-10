import { FORAGIDOS } from '../historia/ruas';
import { PASSEIOS, PECAS_SEGREDO, type BairroId } from '../historia/roma';
import { deAntes } from './blocos';
import { TODAS_AS_MISSOES, idDaMissao, missaoDe } from './missoes';
import { CURIOSIDADES } from './curiosidades';
import { baseDe, LARGURA, livreRoma, RUA, solido, type CoisaRoma, type PessoaRoma, type Roma } from './romaNova';

/**
 * OS FORAGIDOS E OS SEGREDOS NA ROMA NOVA (05/12/2026, a troca completa da Roma antiga).
 * - Os 6 FORAGIDOS (as IAs que fugiram) só aparecem à noite, cada um num beco escondido de um bairro.
 *   Achar e conversar guarda no save do mesmo jeito da Roma antiga ("foragido-x", 5 peças cada).
 * - Os SEGREDOS (as três estrelas pintadas): um em cada bairro, com o mesmo texto e o mesmo id da Roma
 *   antiga ("roma-segredo-<bairro>", 3 peças). Quem já achou na Roma antiga não acha de novo.
 * Os lugares são escolhidos sozinhos: o canto mais escondido (mais parede em volta) perto de cada bairro.
 */

/** Perto de onde fica cada foragido (medido no mapa de antes; deAntes leva para o novo). */
const ONDE_FORAGIDO: Record<string, [number, number]> = {
  'foragido-ferrolho': [168, 86], // atrás do Coliseu
  'foragido-pavio': [134, 28], // na Baixada
  'foragido-tecla': [52, 40], // no Campo de Marte, perto da Biblioteca
  'foragido-garoa': [30, 100], // embaixo da ponte, na beira do Tibre
};
/** Os que já moram no mapa novo (medido no mapa novo, sem levar). */
const ONDE_FORAGIDO_NOVO: Record<string, [number, number]> = {
  'foragido-bigorna': [284, 131], // na rua do Ludus, do lado de fora (ela não pode entrar)
  'foragido-parafusinha': [12, 90], // no Pátio das Sucatas do Bairro das Máquinas
};

/** Perto de onde fica o segredo de cada bairro da Roma antiga (medido no mapa de antes). */
const ONDE_SEGREDO: Partial<Record<BairroId, [number, number]>> = {
  biblioteca: [46, 44],
  porto: [50, 104],
  observatorio: [116, 12],
  subura: [150, 30],
  forum: [104, 74],
  catacumbas: [178, 132],
  aqueduto: [172, 16],
  templo: [104, 100],
  coliseu: [184, 80],
};

/**
 * A TRILHA DAS ESTRELAS (06/12/2026): os nove segredos em corrente. Cada um, além das três estrelas, tem
 * um desenho a carvão que mostra onde fica o próximo. Começa no Fórum; o último aponta para baixo, para
 * o Salão das Três Estrelas, e lá a pedra das estrelas abre o REFÚGIO (só com as nove achadas).
 * Os desenhos ficam guardados no caderno do explorador. Falas em rascunho (o Lucas reescreve).
 */
export const ORDEM_DA_TRILHA: BairroId[] = ['forum', 'subura', 'coliseu', 'catacumbas', 'templo', 'porto', 'biblioteca', 'observatorio', 'aqueduto'];
export const PISTA_DA_TRILHA: Partial<Record<BairroId, string>> = {
  forum: 'um beco apertado, com roupa pendurada de uma janela para a outra.',
  subura: 'um arco enorme cheio de buracos, como um queijo de pedra.',
  coliseu: 'uma estrada comprida saindo da cidade, com pinheiros e túmulos dos dois lados.',
  catacumbas: 'um telhado com colunas e uma fumacinha subindo do altar.',
  templo: 'um barco amarrado num poste alto, com uma gaivota em cima e um bonequinho pulando para alcançar o topo.',
  porto: 'uma pilha de livros com uma vela acesa no alto.',
  biblioteca: 'uma luneta no alto de um morro, apontada para três pontinhos, e uma lua fina em cima: é coisa da noite.',
  observatorio: 'arcos e mais arcos, com água correndo lá em cima.',
  aqueduto: 'uma tampa de bueiro com três estrelas de giz e uma seta para baixo.',
};
/**
 * (10/12/2026) Duas marcas da trilha pedem uma mecânica, e a pista de antes já avisa com o desenho:
 * - a do OBSERVATÓRIO foi pintada com tinta que só aparece no escuro: só existe de noite;
 * - a do PORTO fica lá no alto de um poste do cais: só alcança PULANDO de frente para ela.
 * Os ids e o prêmio são os mesmos (quem já achou não perde nada).
 */
export const JEITO_DA_MARCA: Partial<Record<BairroId, { hora?: 'noite'; noAlto?: boolean; antes: string }>> = {
  observatorio: { hora: 'noite', antes: 'No escuro, três estrelas acendem na parede, pintadas com uma tinta que brilha fraquinho. De dia, ninguém vê nada aqui.' },
  porto: { noAlto: true, antes: 'Pulando, dá para ver lá no alto do poste do cais, onde ninguém olha.' },
};

/** A pedra das estrelas, na parede do fundo do Salão (no mapa novo, lá embaixo). */
const REFUGIO: [number, number] = [124, 154];

/** Até onde dá para chegar andando pela rua, a partir do começo (sem passar por caminho fechado). */
function alcance(r: Roma): Set<number> {
  const livre = (x: number, y: number) => !solido(r, 'rua', x + 0.5, y + 0.5);
  const visto = new Set<number>([r.inicio[1] * LARGURA + r.inicio[0]]);
  const fila: [number, number][] = [[r.inicio[0], r.inicio[1]]];
  while (fila.length) {
    const [x, y] = fila.pop()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = x + dx;
      const ny = y + dy;
      const k = ny * LARGURA + nx;
      if (visto.has(k) || !livre(nx, ny)) continue;
      visto.add(k);
      fila.push([nx, ny]);
    }
  }
  return visto;
}

/** O canto mais escondido perto de um ponto: chão livre com mais paredes em volta (e longe de tudo). */
function esconderijo(r: Roma, perto: [number, number], ocupados: Set<string>, chega: Set<number>, raio = 12, minimo = 2): [number, number] | null {
  let melhor: { x: number; y: number; nota: number } | null = null;
  for (let dy = -raio; dy <= raio; dy++) {
    for (let dx = -raio; dx <= raio; dx++) {
      const x = perto[0] + dx;
      const y = perto[1] + dy;
      if (ocupados.has(`${x},${y}`) || !chega.has(y * LARGURA + x)) continue;
      // só na rua (nada dentro das casas)
      if (r.grades.rua[y * LARGURA + x] === RUA.MADEIRA || r.predios.some((p) => x >= p.x && x < p.x + p.w && y >= p.y && y <= baseDe(p))) continue;
      if (!livreRoma(r, 'rua', x + 0.5, y + 0.8)) continue;
      let paredes = 0;
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) if (!livreRoma(r, 'rua', x + ax + 0.5, y + ay + 0.8)) paredes++;
      // beco sem saída (3 paredes) é o melhor; precisa de pelo menos 2 e de um lado livre
      if (paredes < minimo || paredes > 3) continue;
      const nota = paredes * 10 - Math.hypot(dx, dy) * 0.5;
      if (!melhor || nota > melhor.nota) melhor = { x, y, nota };
    }
  }
  if (!melhor && raio < 24) return esconderijo(r, perto, ocupados, chega, raio + 8, 1);
  return melhor ? [melhor.x, melhor.y] : null;
}

export function montarEscondidos(r: Roma): { pessoas: PessoaRoma[]; coisas: CoisaRoma[] } {
  const ocupados = new Set<string>();
  for (const c of r.coisas) ocupados.add(`${c.x},${c.y}`);
  for (const p of r.pessoas) for (const [x, y] of p.rota) ocupados.add(`${x},${y}`);
  const chega = alcance(r);
  const pessoas: PessoaRoma[] = [];
  for (const f of FORAGIDOS) {
    const antes = ONDE_FORAGIDO[f.id];
    const novo = ONDE_FORAGIDO_NOVO[f.id];
    if (!antes && !novo) continue;
    const perto = novo ?? deAntes(...antes!);
    const lugar = esconderijo(r, perto, ocupados, chega);
    if (!lugar) continue;
    ocupados.add(`${lugar[0]},${lugar[1]}`);
    pessoas.push({
      id: f.id,
      nome: `${f.nome}, o foragido`,
      quem: f.quem,
      andar: 'rua',
      rota: [lugar],
      pausa: 99999,
      velocidade: 0,
      soNoite: true,
      falas: [
        ...f.falas.map((texto) => ({ quem: f.quem, texto })),
        ...(missaoDe(f.id) ? [{ quem: f.quem, texto: missaoDe(f.id)!.pedido }] : []),
        { quem: 'narrador', texto: 'FORAGIDO ACHADO! (+5 peças)' },
      ],
    });
  }
  const coisas: CoisaRoma[] = [];
  for (const [b, antes] of Object.entries(ONDE_SEGREDO) as [BairroId, [number, number]][]) {
    const perto = deAntes(...antes);
    const texto = PASSEIOS[b]?.segredo;
    if (!texto) continue;
    const lugar = esconderijo(r, perto, ocupados, chega);
    if (!lugar) continue;
    ocupados.add(`${lugar[0]},${lugar[1]}`);
    const pista = PISTA_DA_TRILHA[b];
    const jeito = JEITO_DA_MARCA[b];
    coisas.push({
      id: `roma-segredo-${b}`,
      andar: 'rua',
      x: lugar[0],
      y: lugar[1],
      segredo: true,
      ...(jeito?.hora ? { hora: jeito.hora } : {}),
      ...(jeito?.noAlto ? { noAlto: true } : {}),
      falas: [
        ...(jeito ? [{ quem: 'narrador' as const, texto: jeito.antes }] : []),
        { quem: 'narrador', texto: `SEGREDO DE ROMA: ${texto} (+${PECAS_SEGREDO} peças)` },
        ...(pista ? [{ quem: 'narrador' as const, texto: `Do lado das estrelas, um desenho a carvão: ${pista}` }] : []),
      ],
    });
  }
  // as coisas que os foragidos pedem (já estão lá desde o começo)
  // (a 2ª e a 3ª de cada um ficam perto da porta de um prédio que existe no mapa novo)
  for (const m of TODAS_AS_MISSOES) {
    const p = m.pertoDe ? r.predios.find((x) => x.id === m.pertoDe) : undefined;
    const perto: [number, number] | undefined = p ? [p.porta ?? Math.floor(p.x + p.w / 2), baseDe(p) + 2] : m.perto ? (m.novo ? m.perto : deAntes(...m.perto)) : undefined;
    if (!perto) continue;
    const lugar = m.exato && !ocupados.has(`${m.exato[0]},${m.exato[1]}`) ? m.exato : esconderijo(r, perto, ocupados, chega, p ? 8 : 12);
    if (!lugar) continue;
    ocupados.add(`${lugar[0]},${lugar[1]}`);
    const id = idDaMissao(m);
    coisas.push({ id: `missao-${id}`, andar: 'rua', x: lugar[0], y: lugar[1], missao: id, falas: [{ quem: 'narrador', texto: m.antes }] });
  }
  // os easter eggs: perto de um prédio, no canto mais escondido (sem "!")
  for (const k of CURIOSIDADES) {
    const p = r.predios.find((x) => x.id === k.perto);
    if (!p) continue;
    const lugar = esconderijo(r, [p.porta ?? Math.floor(p.x + p.w / 2), baseDe(p) + 2], ocupados, chega, 8);
    if (!lugar) continue;
    ocupados.add(`${lugar[0]},${lugar[1]}`);
    coisas.push({ id: `curiosidade-${k.id}`, andar: 'rua', x: lugar[0], y: lugar[1], escondida: true, hora: k.hora, porDia: k.porDia, noAlto: k.alto, falas: (k.falas.length ? k.falas : (k.porDia ?? []).slice(0, 1)).map((texto) => ({ quem: 'narrador' as const, texto })) });
  }
  // o fim da trilha: o Refúgio, no fundo do Salão das Três Estrelas (lá embaixo, no esgoto)
  coisas.push({
    id: 'refugio-estrelas',
    andar: 'baixo',
    x: REFUGIO[0],
    y: REFUGIO[1],
    falas: [
      { quem: 'narrador', texto: 'As nove marcas, uma em cada canto de Roma. A pedra das três estrelas cede com um empurrão: atrás dela, uma salinha seca, com uma lamparina acesa.' },
      { quem: 'narrador', texto: 'O REFÚGIO. Uma mesa, três cadeiras e um caderno aberto com o nome de cada um que seguiu a trilha até o fim. A última linha está em branco, esperando.' },
      { quem: 'narrador', texto: 'Na parede, um mapa de Roma com as nove estrelas ligadas por um risco. Juntas, desenham uma coisa só: um olho aberto.' },
    ],
    fechadaAte: {
      achados: ORDEM_DA_TRILHA.map((b) => `roma-segredo-${b}`),
      falas: [{ quem: 'narrador', texto: 'Uma pedra da parede, diferente das outras, com três estrelas riscadas e nove buraquinhos em volta. Alguns parecem esperar alguma coisa. Quem achar todas as marcas de Roma volta aqui.' }],
    },
  });
  return { pessoas, coisas };
}

/** Dá prêmio no save? */
export const daPremio = (id: string) => id.startsWith('foragido-') || id.startsWith('roma-segredo-');
