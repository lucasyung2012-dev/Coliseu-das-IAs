import { VISUAIS_ESGOTO } from './visuais';
import { ALTURA, BAIXO, LARGURA, RUA, type CoisaRoma, type Passagem, type PessoaRoma } from './romaNova';

/**
 * O ESGOTO DE ROMA (05/12/2026, o Lucas: "agora ele é muito pequeno e uma linha... a gente tem que dar um
 * propósito pra ele, e relacionar com a história"). Por baixo da cidade inteira:
 *
 * - a CLOACA MÁXIMA: a galeria grande, com a água no meio e a calçada de pedra dos dois lados (e tábuas para
 *   atravessar). Sai do esgoto da Baixada, passa por baixo do Fórum e desemboca no Tibre, do lado do cais;
 * - de cada lado saem as GALERIAS MENORES, uma para cada bairro, cada uma com o seu jeito e uma sala no fim;
 * - cada bairro tem o seu BUEIRO: desce aqui, sobe lá (atalho entre os bairros).
 *
 * E a história: os livros que a Lei confisca vão para o porão do Fórum. Do porão sai um túnel tapado (que o
 * Helios abre). Ele dá no esgoto, e as TRÊS ESTRELAS de giz nas paredes levam até o SALÃO DAS TRÊS
 * ESTRELAS, o esconderijo de quem salva os livros e ajuda os foragidos. De lá, os livros saem pela boca da
 * Cloaca, de barco, até Óstia (o caixote das três estrelas no armazém). O jacaré do capítulo 4 morava aqui,
 * no ninho da Baixada.
 *
 * Todas as falas são RASCUNHO para o Lucas reescrever.
 */

/** O chão de rua onde dá para pôr um bueiro (rua de verdade, fora das casas). */
const CHAO_DE_RUA = new Set<number>([
  RUA.PEDRA, RUA.TERRA, RUA.BASALTO, RUA.SEIXO, RUA.LAJOTA, RUA.TIJOLO, RUA.CASCALHO, RUA.CALCADA, RUA.APIA, RUA.SAIBRO, RUA.CAIS, RUA.TRASTEVERE, RUA.PISADO, RUA.TRAVERTINO, RUA.TERRACO,
]);

/**
 * AS COISAS GRANDES DAS SALAS DO ESGOTO (05/12/2026, o Lucas: "detalhar mais os esgotos"). Cada sala com
 * as coisas de quem usa ela. Não dá para passar por elas (ficam encostadas, sem fechar caminho).
 */
export type MovelEsgoto =
  // o Salão das Três Estrelas
  | 'estante-salvos' | 'braseiro-esgoto' | 'mesa-copista-esgoto' | 'banco-esgoto' | 'caixotes-estrela' | 'barril-agua-esgoto' | 'remos-esgoto' | 'prensa-livros'
  // o Arquivo Afogado
  | 'estante-caida' | 'tabuas-cera' | 'urna-votos' | 'cadeira-senado'
  // a Sala do Eco
  | 'coluna-eco' | 'anfora-eco'
  // o Corredor das Feras
  | 'carrinho-carne' | 'ossos-feras' | 'balde-feras'
  // a Cripta Velha (antes chamada Ossuário; o Ossário da história fica nas catacumbas)
  | 'pilha-cranios' | 'altar-ossos'
  // as Raízes do Campo
  | 'saco-raiz' | 'cogumelos-raiz' | 'caixote-raiz'
  // a Cisterna Velha
  | 'coluna-cisterna' | 'anfora-cisterna'
  // o Ninho do Jacaré
  | 'ossada-jacare' | 'cascas-ovo';
export const MOVEIS_ESGOTO: { x: number; y: number; tipo: MovelEsgoto }[] = [
  // o Salão das Três Estrelas (124..144 × 147..157; o Ênio anda pela fileira 150 e desce na coluna 137)
  { x: 129, y: 147, tipo: 'estante-salvos' }, { x: 130, y: 147, tipo: 'estante-salvos' }, { x: 138, y: 147, tipo: 'estante-salvos' }, { x: 139, y: 147, tipo: 'estante-salvos' },
  { x: 133, y: 154, tipo: 'mesa-copista-esgoto' }, { x: 134, y: 154, tipo: 'prensa-livros' },
  { x: 128, y: 154, tipo: 'banco-esgoto' }, { x: 129, y: 154, tipo: 'banco-esgoto' },
  { x: 126, y: 156, tipo: 'caixotes-estrela' }, { x: 127, y: 156, tipo: 'caixotes-estrela' },
  { x: 143, y: 156, tipo: 'barril-agua-esgoto' }, { x: 142, y: 147, tipo: 'remos-esgoto' },
  { x: 125, y: 147, tipo: 'estante-salvos' }, { x: 126, y: 147, tipo: 'estante-salvos' }, { x: 139, y: 154, tipo: 'mesa-copista-esgoto' },
  { x: 143, y: 152, tipo: 'caixotes-estrela' }, { x: 143, y: 153, tipo: 'caixotes-estrela' }, { x: 124, y: 155, tipo: 'barril-agua-esgoto' },
  { x: 130, y: 154, tipo: 'banco-esgoto' }, { x: 132, y: 156, tipo: 'braseiro-esgoto' },
  // o Arquivo Afogado (163..177 × 107..114; a entrada é pelas colunas 169 e 170)
  { x: 164, y: 113, tipo: 'estante-caida' }, { x: 165, y: 113, tipo: 'estante-caida' },
  { x: 175, y: 108, tipo: 'tabuas-cera' }, { x: 176, y: 108, tipo: 'tabuas-cera' },
  { x: 172, y: 114, tipo: 'urna-votos' }, { x: 177, y: 111, tipo: 'cadeira-senado' },
  { x: 165, y: 109, tipo: 'tabuas-cera' }, { x: 167, y: 109, tipo: 'urna-votos' }, { x: 173, y: 111, tipo: 'tabuas-cera' }, { x: 175, y: 112, tipo: 'cadeira-senado' },
  { x: 163, y: 108, tipo: 'tabuas-cera' }, { x: 167, y: 113, tipo: 'tabuas-cera' }, { x: 176, y: 113, tipo: 'estante-caida' }, { x: 177, y: 113, tipo: 'estante-caida' },
  // a Sala do Eco (o círculo em volta de 131,178)
  { x: 127, y: 174, tipo: 'coluna-eco' }, { x: 136, y: 174, tipo: 'coluna-eco' }, { x: 127, y: 182, tipo: 'coluna-eco' }, { x: 136, y: 182, tipo: 'coluna-eco' },
  { x: 129, y: 183, tipo: 'anfora-eco' }, { x: 134, y: 183, tipo: 'anfora-eco' },
  // o Corredor das Feras (240..252 × 150..156)
  { x: 249, y: 156, tipo: 'carrinho-carne' }, { x: 243, y: 156, tipo: 'ossos-feras' }, { x: 241, y: 156, tipo: 'balde-feras' }, { x: 251, y: 152, tipo: 'ossos-feras' },
  // a Cripta Velha (antes chamada Ossuário; o Ossário da história fica nas catacumbas) (244..258 × 196..203)
  { x: 245, y: 197, tipo: 'pilha-cranios' }, { x: 257, y: 197, tipo: 'pilha-cranios' }, { x: 257, y: 202, tipo: 'pilha-cranios' }, { x: 251, y: 202, tipo: 'altar-ossos' }, { x: 247, y: 203, tipo: 'pilha-cranios' }, { x: 255, y: 203, tipo: 'pilha-cranios' },
  // as Raízes do Campo (82..97 × 95..105)
  { x: 87, y: 96, tipo: 'saco-raiz' }, { x: 82, y: 97, tipo: 'caixote-raiz' }, { x: 92, y: 101, tipo: 'cogumelos-raiz' }, { x: 85, y: 104, tipo: 'cogumelos-raiz' },
  { x: 84, y: 96, tipo: 'saco-raiz' }, { x: 93, y: 96, tipo: 'saco-raiz' }, { x: 83, y: 103, tipo: 'cogumelos-raiz' }, { x: 95, y: 97, tipo: 'caixote-raiz' },
  // a Cisterna Velha (a calçada em volta da água)
  { x: 263, y: 44, tipo: 'coluna-cisterna' }, { x: 277, y: 44, tipo: 'coluna-cisterna' }, { x: 277, y: 56, tipo: 'coluna-cisterna' }, { x: 274, y: 56, tipo: 'anfora-cisterna' },
  // o Ninho do Jacaré
  { x: 207, y: 81, tipo: 'ossada-jacare' }, { x: 206, y: 88, tipo: 'cascas-ovo' },
];

type Ponto = [number, number];

export function montarEsgoto(baixo: Uint8Array, rua: Uint8Array): { passagens: Passagem[]; coisas: CoisaRoma[]; pessoas: PessoaRoma[]; tira: string[] } {
  const W = LARGURA;
  // fica só o que já era do jeito certo: o esgoto da Baixada (o caminho do capítulo 4) e o túnel do Ludus
  const antes = baixo.slice();
  baixo.fill(BAIXO.ROCHA);
  const guarda = (x0: number, y0: number, x1: number, y1: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) baixo[y * W + x] = antes[y * W + x]!;
  };
  guarda(188, 54, 259, 107);

  const B = (x0: number, y0: number, x1: number, y1: number, v: number) => {
    for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) if (x >= 0 && y >= 0 && x < W && y < ALTURA) baixo[y * W + x] = v;
  };
  /** Só onde ainda é rocha (não estraga o que já tem). */
  const Bf = (x0: number, y0: number, x1: number, y1: number, v: number) => {
    for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++)
      for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) if (x >= 0 && y >= 0 && x < W && y < ALTURA && baixo[y * W + x] === BAIXO.ROCHA) baixo[y * W + x] = v;
  };
  /** Um caminho torto (de ponto em ponto, em linhas retas), com a largura e o chão. */
  const caminho = (pontos: Ponto[], larg: number, v: number) => {
    for (let k = 1; k < pontos.length; k++) {
      const [ax, ay] = pontos[k - 1]!;
      const [bx, by] = pontos[k]!;
      if (ax === bx) Bf(ax, ay, ax + larg - 1, by, v);
      else Bf(ax, ay, bx, ay + larg - 1, v);
    }
  };
  /** Umas poças pelo caminho (o esgoto não é seco). */
  const pocas = (x0: number, y0: number, x1: number, y1: number, semente: number) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const k = y * W + x;
        const v = baixo[k]!;
        if ((v === BAIXO.TUNEL || v === BAIXO.TIJOLO) && Math.abs(Math.sin(x * 12.9 + y * 78.2 + semente) * 43758.5) % 1 < 0.12) baixo[k] = BAIXO.POCA;
      }
  };

  // ------------------------------------------------------------------ a Cloaca Máxima
  // o trecho de cima: do esgoto da Baixada para o oeste, por baixo da Via Lata
  B(150, 97, 191, 98, BAIXO.CALCADA);
  B(152, 99, 189, 101, BAIXO.CANAL);
  B(190, 99, 191, 101, BAIXO.CALCADA);
  B(155, 102, 191, 103, BAIXO.CALCADA);
  B(190, 92, 193, 96, BAIXO.TIJOLO); // a ligação com o esgoto da Baixada
  // o trecho do meio: desce por baixo do Fórum
  B(150, 97, 151, 143, BAIXO.CALCADA);
  B(152, 99, 154, 141, BAIXO.CANAL);
  B(155, 102, 156, 143, BAIXO.CALCADA);
  // o trecho de baixo: vai para o oeste, por baixo do Largo do Porto, até a boca no rio
  B(98, 137, 151, 138, BAIXO.CALCADA);
  B(96, 139, 154, 141, BAIXO.CANAL);
  B(98, 142, 156, 143, BAIXO.CALCADA);
  // as tábuas para atravessar a água
  B(170, 99, 171, 101, BAIXO.PASSARELA);
  B(152, 120, 154, 121, BAIXO.PASSARELA);
  B(124, 139, 125, 141, BAIXO.PASSARELA);
  // a boca: a água sai no Tibre por uma grade grande
  B(96, 135, 103, 136, BAIXO.CALCADA);
  B(96, 144, 103, 146, BAIXO.CALCADA);
  B(98, 135, 98, 146, BAIXO.CALCADA);
  B(95, 136, 95, 145, BAIXO.GRADE);
  // o bueiro do cais desce aqui
  B(105, 131, 107, 136, BAIXO.TIJOLO);
  // a boca do túnel tapado do porão do Fórum (o Helios abre do outro lado)
  B(157, 120, 160, 124, BAIXO.TIJOLO);
  // a sala de baixo do bueiro do Fórum já está na calçada (156, 118)

  // ------------------------------------------------------------------ as galerias dos bairros
  // 1. O FÓRUM: o Arquivo Afogado (os votos velhos do Senado, jogados fora pela Lei)
  caminho([[169, 104], [169, 106]], 2, BAIXO.TIJOLO);
  B(163, 107, 177, 114, BAIXO.POCA);
  B(165, 108, 167, 109, BAIXO.LAJE);
  B(172, 111, 175, 112, BAIXO.LAJE);
  // 2. O SALÃO DAS TRÊS ESTRELAS: o esconderijo (um caminho estreito e torto, só para quem segue as estrelas)
  caminho([[147, 144], [147, 146], [146, 146], [146, 149], [145, 149]], 1, BAIXO.TUNEL);
  B(124, 147, 144, 157, BAIXO.LAJE);
  B(124, 147, 124, 147, BAIXO.ROCHA);
  B(144, 147, 144, 147, BAIXO.ROCHA);
  B(124, 157, 124, 157, BAIXO.ROCHA);
  B(144, 157, 144, 157, BAIXO.ROCHA);
  // 3. O PALATINO E O CIRCO: a Galeria do Eco, com a sala redonda do mosaico
  caminho([[129, 158], [129, 166], [131, 166], [131, 172]], 2, BAIXO.TIJOLO);
  for (let y = 172; y <= 184; y++) {
    const meia = Math.round(Math.sqrt(Math.max(0, 42 - (y - 178) ** 2)));
    Bf(131 - meia, y, 132 + meia, y, BAIXO.MOSAICO);
  }
  caminho([[138, 178], [168, 178], [168, 186], [196, 186]], 2, BAIXO.TIJOLO);
  pocas(138, 178, 197, 187, 3);
  // 4. O COLISEU: o Corredor das Feras, com as jaulas velhas e a grade do Hipogeu
  caminho([[247, 108], [247, 149]], 2, BAIXO.TIJOLO);
  B(240, 150, 252, 156, BAIXO.TUNEL);
  for (const x of [241, 244, 250]) B(x, 150, x + 1, 150, BAIXO.GRADE); // as jaulas
  B(239, 150, 239, 156, BAIXO.GRADE); // o Hipogeu (trancado)
  B(229, 150, 238, 156, BAIXO.LAJE);
  B(252, 154, 252, 155, BAIXO.TUNEL); // encontra o túnel do Ludus
  // O TÚNEL DO LUDUS (05/12/2026: o Ludus foi para o leste do Coliseu): da arena desce para o sul, e no
  // meio vira para o leste até o alçapão do pátio do Ludus
  B(253, 154, 254, 178, BAIXO.TUNEL);
  B(255, 163, 308, 164, BAIXO.TUNEL);
  B(307, 142, 308, 164, BAIXO.TUNEL); // sobe até a escada atrás da forja (o Ludus novo)
  pocas(240, 108, 252, 156, 7);
  // 5. A VIA ÁPIA: a Cripta Velha (do fim do túnel do Ludus para o sul)
  caminho([[253, 179], [253, 195]], 2, BAIXO.TUNEL);
  B(244, 196, 258, 203, BAIXO.OSSOS);
  // 6. O CAMPO DE MARTE: a Galeria das Raízes (as raízes do pinheiro velho atravessam o teto)
  caminho([[110, 136], [110, 112], [112, 112], [112, 104], [96, 104]], 2, BAIXO.TIJOLO);
  B(82, 95, 97, 105, BAIXO.RAIZ);
  // 7. O OBSERVATÓRIO: a Cisterna Velha (embaixo da pedra do sol) e a Escada da Água, que desce até a Baixada
  B(262, 43, 278, 57, BAIXO.CALCADA);
  B(265, 46, 275, 54, BAIXO.CISTERNA);
  caminho([[262, 57], [262, 88], [254, 88], [254, 92]], 2, BAIXO.TIJOLO);
  pocas(254, 57, 264, 92, 11);
  // 8. A BAIXADA: o Ninho do Jacaré (o do capítulo 4), num canto do esgoto
  caminho([[200, 90], [200, 92]], 2, BAIXO.TUNEL);
  B(195, 80, 208, 89, BAIXO.TUNEL);
  B(198, 82, 205, 87, BAIXO.LODO);
  // 9. O TÚNEL DO CONTRABANDO: da boca da Cloaca, por baixo do rio, até a Margem Velha
  caminho([[99, 146], [99, 150], [46, 150]], 2, BAIXO.TUNEL);
  pocas(46, 146, 101, 152, 5);

  // as coisas grandes das salas
  for (const m of MOVEIS_ESGOTO) baixo[m.y * W + m.x] = BAIXO.MOVEL;

  // ------------------------------------------------------------------ os bueiros novos (um em cada bairro)
  const passagens: Passagem[] = [];
  /** Acha o chão de rua mais perto e faz o poço até a galeria. */
  const bueiro = (id: string, perto: Ponto, liga: Ponto) => {
    let melhor: Ponto | null = null;
    let dist = 1e9;
    for (let dy = -12; dy <= 12; dy++)
      for (let dx = -12; dx <= 12; dx++) {
        const x = perto[0] + dx;
        const y = perto[1] + dy;
        if (x < 1 || y < 1 || x >= W - 1 || y >= ALTURA - 1) continue;
        if (!CHAO_DE_RUA.has(rua[y * W + x]!)) continue;
        // longe das paredes (não fica colado numa porta nem embaixo de um telhado)
        let livre = true;
        for (const [ax, ay] of [[0, -1], [0, 1], [-1, 0], [1, 0]] as const) if (!CHAO_DE_RUA.has(rua[(y + ay) * W + x + ax]!)) livre = false;
        if (!livre) continue;
        const d = Math.hypot(dx, dy);
        if (d < dist) {
          dist = d;
          melhor = [x, y];
        }
      }
    if (!melhor) return;
    const [x, y] = melhor;
    // o poço: de lá até a galeria, em L
    caminho([[x, y], [x, liga[1]], [liga[0], liga[1]]], 1, BAIXO.TIJOLO);
    passagens.push({ id, tipo: 'bueiro', a: { andar: 'rua', x, y }, b: { andar: 'baixo', x, y } });
  };
  bueiro('bueiro-via-sacra', [176, 127], [170, 112]);
  bueiro('bueiro-campo', [90, 108], [90, 104]);
  bueiro('bueiro-palatino', [140, 168], [130, 168]);
  bueiro('bueiro-circo', [196, 190], [196, 187]);
  bueiro('bueiro-coliseu', [229, 162], [247, 140]);
  bueiro('bueiro-apia', [238, 210], [244, 200]);
  bueiro('bueiro-trastevere', [44, 152], [46, 151]);
  bueiro('bueiro-observatorio', [268, 32], [268, 43]);

  // ------------------------------------------------------------------ o que tem para ver lá embaixo
  const n = (texto: string) => ({ quem: 'narrador' as const, texto });
  const coisas: CoisaRoma[] = [
    // a Cloaca e as três estrelas de giz (a trilha até o Salão)
    { id: 'cloaca-maxima', andar: 'baixo', x: 156, y: 126, falas: [n('A Cloaca Máxima: o esgoto mais velho de Roma, alto como uma casa. A água desce devagar para o rio. Na parede, marcas de giz de quem passou antes: setas, nomes e, de vez em quando, três estrelas.')] },
    { id: 'giz-estrela-1', andar: 'baixo', x: 151, y: 110, falas: [n('Três estrelas de giz na parede, pequenas, quase apagadas. Embaixo delas, uma seta apontando para o sul.')] },
    { id: 'giz-estrela-2', andar: 'baixo', x: 149, y: 138, falas: [n('De novo as três estrelas. Desta vez a seta aponta para uma fresta na parede, do outro lado da água. Alguém deixou uma tábua ali perto.')] },
    { id: 'giz-estrela-3', andar: 'baixo', x: 146, y: 146, falas: [n('As três estrelas, agora pintadas com cuidado. E uma frase: "Livro escondido não é livro perdido."')] },
    { id: 'boca-cloaca', andar: 'baixo', x: 100, y: 137, falas: [n('A boca da Cloaca: a água passa pela grade e cai no Tibre. Daqui dá para ouvir o rio e os barcos do cais. Quem quer sumir de Roma sem passar pela ponte conhece esse caminho.')] },
    { id: 'tunel-tapado', andar: 'baixo', x: 159, y: 122, falas: [n('O túnel que vem do porão do Fórum. Do lado de cá, os tijolos novos têm marcas de dedo: alguém já passou por aqui carregando caixotes pesados.')] },
    // as salas
    { id: 'arquivo-afogado', andar: 'baixo', x: 166, y: 108, falas: [n('O Arquivo Afogado: pilhas de tábuas de cera do Senado, jogadas no esgoto. São votos antigos. Em quase todos dá para ler a mesma palavra riscada: NÃO.')] },
    { id: 'mesa-mapas', andar: 'baixo', x: 128, y: 149, falas: [n('Uma mesa com o mapa do esgoto inteiro, desenhado à mão. Uma linha vermelha vai do porão do Fórum até a boca da Cloaca, e de lá, pelo rio, até Óstia.')] },
    { id: 'livros-salvos', andar: 'baixo', x: 134, y: 148, falas: [n('Prateleiras de tábua, cheias de livros com o carimbo da Lei. Alguém pôs um pano em cada um, para a umidade não estragar. Em cada pano, três estrelas bordadas.')] },
    { id: 'camas-palha', andar: 'baixo', x: 141, y: 155, falas: [n('Camas de palha, uma do lado da outra. Tem uma tigela em cada uma. Quem foge da Lei dorme aqui antes de ir para o rio.')] },
    { id: 'parede-estrelas', andar: 'baixo', x: 125, y: 152, falas: [n('Na parede do fundo, três estrelas pintadas, grandes como escudos. Embaixo, uma palavra: OS TRÊS. A tinta ainda está fresca.'), n('Num canto, em letra miúda: "Nove marcas, nove bairros. A primeira mora no Fórum, na base de uma coluna. Cada uma ensina a próxima."')] },
    { id: 'sala-eco', andar: 'baixo', x: 131, y: 176, falas: [n('A Sala do Eco: um mosaico redondo, velho, com um peixe no meio. Qualquer barulho aqui volta três vezes. Riscado no chão: "Fale baixo. A sala conta tudo para o Palatino lá em cima."')] },
    { id: 'jaulas-feras', andar: 'baixo', x: 245, y: 151, falas: [n('Jaulas velhas, de quando os leões subiam daqui para a arena. Numa delas, arranhões fundos na pedra. Noutra, alguém deixou um pote de água fresca.')] },
    { id: 'grade-hipogeu', andar: 'baixo', x: 240, y: 153, falas: [n('Uma grade grossa, trancada com corrente nova. Do outro lado, o Hipogeu, embaixo da arena. Encostando o ouvido: tum. Tum. Como um coração de ferro.')] },
    { id: 'ossuario', andar: 'baixo', x: 250, y: 198, falas: [n('A Cripta Velha: ossos arrumados nas paredes, em desenhos. Cada nicho tem um nome riscado. Num deles, bem novo, alguém escreveu: "Esperem por nós."')] },
    { id: 'raizes-campo', andar: 'baixo', x: 88, y: 99, falas: [n('As raízes do pinheiro velho do Campo atravessam o teto. Amarrados nelas, sacos de pano bem fechados, longe da água. Dentro de um deles, um livro de poesia.')] },
    { id: 'cisterna-velha', andar: 'baixo', x: 270, y: 44, falas: [n('A Cisterna Velha: água parada, limpa e funda, embaixo do Observatório. No fundo, moedas. Na borda, gravado na pedra: "A água corre para todos."')] },
    { id: 'escada-agua', andar: 'baixo', x: 263, y: 70, falas: [n('A Escada da Água: o túnel desce do morro até a Baixada, em degraus gastos. Escorre um fio de água pelo meio, que nunca para.')] },
    { id: 'ninho-jacare', andar: 'baixo', x: 196, y: 84, falas: [n('Um ninho de lodo e ossos. No meio, um dente de ferro do tamanho de um braço, quebrado. O rastro na lama vai para a Cloaca e some na água.')] },
    { id: 'tunel-contrabando', andar: 'baixo', x: 72, y: 150, falas: [n('Aqui, o rio passa por cima. Dá para ouvir a água e sentir o frio. Encostados na parede, caixotes vazios com três estrelas pintadas na tampa.')] },
  ];
  // a música do ECO (já estava no nicho do esgoto da Baixada) e o resto fica como era
  const tira = ['cloaca-maxima', 'boca-cloaca'];

  const pessoas: PessoaRoma[] = [
    {
      id: 'ennio', nome: 'Ênio, o copista das estrelas', quem: 'copista', andar: 'baixo', pausa: 5000, velocidade: 0.4,
      rota: [[131, 150], [137, 150], [137, 153]],
      falas: [
        { quem: 'copista', texto: 'Shh. Aqui embaixo a gente fala baixo. Os livros escutam.' },
        { quem: 'copista', texto: 'Cada livro que chega do porão, eu copio duas vezes. Um fica aqui. O outro vai para o rio, e do rio para longe.' },
        { quem: 'copista', texto: 'Quem pintou as estrelas? Ninguém sabe. Eu só sigo.' },
      ],
    },
    {
      id: 'tita', nome: 'Tita, a limpadora do esgoto', quem: 'povo', andar: 'baixo', pausa: 3000, velocidade: 0.6,
      rota: [[160, 102], [185, 102]],
      falas: [
        { quem: 'povo', texto: 'Trinta anos limpando a Cloaca. Já achei anel, já achei espada, já achei um senador. Vivo.' },
        { quem: 'povo', texto: 'Está vendo essas estrelas de giz? Eu nunca apago. Não sei quem desenha, mas desenha com carinho.' },
        { quem: 'povo', texto: 'O jacaré? Sumiu. Agora o esgoto é só meu e dos ratos. E de uns caixotes que passam de noite.' },
      ],
    },
    {
      id: 'caio-barqueiro', nome: 'Caio, o barqueiro da noite', quem: 'feirante', andar: 'baixo', pausa: 4000, velocidade: 0.5,
      rota: [[60, 150], [84, 150]],
      falas: [
        { quem: 'feirante', texto: 'Eu? Só estou passando. Com esse caixote. Que não é meu. E está vazio.' },
        { quem: 'feirante', texto: 'Por cima, a ponte, com o guarda. Por baixo, o túnel, sem guarda. Qual você escolheria?' },
      ],
    },
  ].map((p) => ({ ...p, visual: VISUAIS_ESGOTO[p.id] })) as PessoaRoma[];

  return { passagens, coisas, pessoas, tira };
}
