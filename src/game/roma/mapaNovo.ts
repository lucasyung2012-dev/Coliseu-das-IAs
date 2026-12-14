import { ALTURA_ANTES, LARGURA_ANTES, blocoDe, deAntes, type Bloco } from './blocos';
import { costa, noRio } from './geografia';
import { montarEsgoto } from './esgoto';
import { abrir, coisasDeDentro, descansosDeDentro, moveisDeDentro } from './interiores';
import { MARGENS, acertarMargens, montarMargens } from './margens';
import { COISAS_FAROL, PASSAGENS_FAROL } from './farol';
import { CAMPO_NORTE, COISAS_CAMPO_NORTE, ENFEITES_CAMPO_NORTE, montarCampoNorte, pessoasCampoNorte, solidoCampoNorte } from './campoNorte';
import { APIA_NOVA, COISAS_APIA_NOVA, ENFEITES_APIA_NOVA, montarApiaNova, pessoasApiaNova, solidoApiaNova } from './apiaNova';
import { COISAS_LUDUS, ENFEITES_LUDUS, LUDUS, OBSTACULO_LUDUS, PASSAGENS_LUDUS, montarLudus, pessoasLudus, solidoLudus } from './ludus';
import { COISAS_MAQUINAS, ENFEITES_MAQUINAS, MAQUINAS, montarMaquinas, pessoasMaquinas, solidoMaquinas } from './maquinas';
import { encherCidade } from './cidade';
import { montarMorros, montarRelevoDosMorros } from './morros';
import { BLOCOS } from './blocos';
import { coisasDasBancas } from './bancas';
import { montarRecantos } from './recantos';
import { montarBairrosVivos } from './bairrosVivos';
import { BANCAS_D, montarBairrosD } from './bairrosD';

const LIGAR_CIDADE = false;
import { ALTURA, BAIXO, CIMA, LARGURA, RUA, SALA, criarGrade, retangulo, ruaSolida, topoDe, type Andar, type Predio, type Roma } from './romaNova';

/**
 * O MAPA NOVO (05/12/2026). Pega Roma do jeito que cada bairro foi desenhado (no mapa de antes) e leva cada
 * bairro para o lugar dele no mapa grande (blocos.ts). Depois desenha o que fica ENTRE os bairros: o rio com
 * a ilha solta no meio, as ruas largas e as praças que ligam um bairro ao outro (mais de uma ligação por
 * bairro, para ninguém ficar separado), o esgoto e o muro em volta de tudo.
 */

const naRua = (a: Andar) => !a.startsWith('sala:');

/** Leva um ponto (se for na rua, no telhado ou embaixo; as salas têm o seu próprio mapa). */
function mover<T extends { x: number; y: number }>(p: T, andar: Andar = 'rua'): T {
  if (!naRua(andar)) return p;
  const [x, y] = deAntes(p.x, p.y);
  return { ...p, x, y };
}

function moverPredio(p: Predio): Predio {
  const b = blocoDe(p.x, p.y) as Bloco;
  const [dx, dy] = b.d;
  const d = p.divisoria;
  return {
    ...p,
    x: p.x + dx,
    y: p.y + dy,
    porta: p.porta === undefined ? undefined : p.porta + dx,
    divisoria: d && (d.deitada ? { ...d, x: d.x + dy, de: d.de + dx, ate: d.ate + dx, vao: d.vao + dx } : { ...d, x: d.x + dx, de: d.de + dy, ate: d.ate + dy, vao: d.vao + dy }),
  };
}

/** (14/12/2026) Os quadradinhos da faixa atrás de um prédio que viraram uma coisa que não se atravessa (6b). */
export const FAIXAS_SOLIDAS: string[] = [];

export function montarMapaNovo(antiga: Roma): Roma {
  const W = LARGURA;
  FAIXAS_SOLIDAS.length = 0;
  const rua = criarGrade(W, ALTURA, RUA.FORA);
  const telhado = criarGrade(W, ALTURA, CIMA.VAZIO);
  const baixo = criarGrade(W, ALTURA, BAIXO.ROCHA);

  // 1. cada bairro no seu lugar (e a marca de onde é bairro, para a cidade nova não encostar no miolo deles)
  const bairro = new Uint8Array(W * ALTURA);
  for (let y = 0; y < ALTURA_ANTES; y++)
    for (let x = 0; x < LARGURA_ANTES; x++) {
      const k = y * LARGURA_ANTES + x;
      const r = antiga.grades.rua[k]!;
      const t = antiga.grades.telhado[k]!;
      const bx = antiga.grades.baixo[k]!;
      if (r === RUA.FORA && t === CIMA.VAZIO && bx === BAIXO.ROCHA) continue;
      const b = blocoDe(x, y);
      if (!b) continue;
      const n = (y + b.d[1]) * W + x + b.d[0];
      rua[n] = r;
      if (r !== RUA.FORA) bairro[n] = 1;
      telhado[n] = t;
      baixo[n] = bx;
    }

  const R = (x0: number, y0: number, x1: number, y1: number, v: number) => retangulo(rua, W, x0, y0, x1, y1, v);
  const vazio = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < ALTURA && rua[y * W + x] === RUA.FORA;
  /** Só pinta onde ainda não tem nada (não estraga os bairros). */
  const Rf = (x0: number, y0: number, x1: number, y1: number, v: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (vazio(x, y)) rua[y * W + x] = v;
  };

  // 2. o Tibre: entra pelo norte com a mesma largura, abre num oval em volta da ilha e desce até o mar
  //    (o que o bloco da ilha trouxe de rio fora desse desenho vira margem)
  for (let y = 0; y < ALTURA; y++)
    for (let x = 0; x < W; x++) {
      const k = y * W + x;
      if (rua[k] === RUA.RIO && !noRio(x, y) && y < costa(x) + 1) rua[k] = RUA.FORA;
    }
  for (let y = 0; y < ALTURA; y++)
    for (let x = 0; x < W; x++) {
      if (y >= costa(x) + 1) continue;
      if (noRio(x, y)) Rf(x, y, x, y, RUA.RIO);
    }
  R(67, 111, 96, 111, RUA.MURETA); // a beirada embaixo da rua do Campo de Marte
  // A ILHA DE VERDADE (05/12/2026, o Lucas: "essa ilha não é uma ilha"): maior, com chão de terra e grama
  // em volta do convés de pedra, árvores na beira da água e a proa de pedra na ponta de baixo (a ilha tem
  // forma de navio). Água dos dois lados, e só se chega pelas duas pontes.
  const ilha = { x: 73.5, y: 145, rx: 11.5, ry: 21 };
  const arvoresIlha: { x: number; y: number }[] = [];
  for (let y = ilha.y - ilha.ry - 1; y <= ilha.y + ilha.ry + 1; y++)
    for (let x = ilha.x - ilha.rx - 1; x <= ilha.x + ilha.rx + 1; x++) {
      const ex = (x + 0.5 - ilha.x) / ilha.rx;
      const ey = (y + 0.5 - ilha.y) / ilha.ry;
      // a ponta de baixo afina (a proa do navio)
      const proa = ey > 0.55 ? 1 + (ey - 0.55) * 1.6 : 1;
      const d = Math.hypot(ex * proa, ey);
      if (d > 1) continue;
      const k = y * W + x;
      if (rua[k] !== RUA.RIO) continue; // o que o bairro já tem (o convés, os templos, as pontes) fica
      if (ey > 0.78) rua[k] = RUA.MOLHE; // a proa de pedra
      else if (d > 0.82) {
        rua[k] = RUA.ARVORE;
        if ((x * 7 + y * 13) % 5 === 0) arvoresIlha.push({ x, y });
      } else rua[k] = RUA.GRAMA;
    }
  // as pontes compridas: a Céstio (Margem Velha - ilha) e a Fabrício (ilha - cais)
  R(51, 144, 60, 146, RUA.PONTE);
  R(87, 144, 96, 146, RUA.PONTE);

  // 3. as ligações entre os bairros (ruas largas e praças)
  // o Campo de Marte desce para o cais (pela beira do rio) e para o Largo do Porto, que entra no Fórum
  R(97, 111, 113, 112, RUA.CAIS);
  R(112, 107, 123, 110, RUA.PEDRA);
  R(114, 111, 123, 130, RUA.PEDRA);
  R(116, 113, 121, 128, RUA.BASALTO);
  // o cais desce até o Palatino pela beira (o Caminho do Porto)
  R(113, 156, 124, 158, RUA.CAIS);
  // a Via Lata: a rua larga que sai do Campo de Marte para o leste, por cima do Fórum
  R(111, 89, 186, 93, RUA.PEDRA);
  R(111, 90, 183, 92, RUA.BASALTO);
  // a subida do norte: da Via Lata até a escadaria do Observatório, passando pela porta oeste da Baixada
  R(183, 47, 187, 93, RUA.PEDRA);
  R(184, 48, 186, 92, RUA.BASALTO);
  R(184, 66, 187, 69, RUA.TIJOLO); // a entrada oeste da Baixada
  R(187, 47, 216, 51, RUA.PEDRA);
  R(188, 48, 216, 50, RUA.SAIBRO);
  R(217, 47, 220, 51, RUA.ESCADA_MONTE); // o pé da escadaria
  // A ESCADARIA LARGA (05/12/2026, o Lucas: "tá muito estreito... como subir"): 12 de largura, mais comprida
  // (sobe devagar), e lá em cima um terraço largo antes dos jardins
  R(209, 43, 220, 51, RUA.ESCADA_MONTE);
  R(209, 24, 220, 42, RUA.TERRACO);
  // o Argileto: da Baixada desce para o Fórum (mais largo)
  R(212, 108, 220, 113, RUA.LADEIRA);
  // da Baixada para o Coliseu
  R(244, 108, 252, 119, RUA.TIJOLO);
  // a praça entre a Via Sacra e o Coliseu
  R(216, 121, 223, 138, RUA.PEDRA);
  R(217, 124, 222, 135, RUA.BASALTO);
  // do Fórum para o Palatino (o Clivo, mais largo)
  R(164, 149, 171, 154, RUA.PEDRA);
  // O LUDUS AO LADO DO COLISEU: a rua que sai da praça para o leste e vira até o portão do Ludus (um pouco
  // torta, como rua de verdade), o túnel de baixo fica em esgoto.ts
  R(262, 130, 280, 134, RUA.PEDRA);
  R(270, 129, 278, 129, RUA.PEDRA);
  R(278, 131, 286, 137, RUA.PEDRA);
  R(281, 135, 283, 137, RUA.PISADO);
  // O LUDUS NOVO (06/12/2026): bem maior, com os quartos, a ala de treino e o fundo (ludus.ts)
  montarLudus(R);
  // do Circo para a Via Ápia
  R(216, 189, 223, 192, RUA.APIA);

  // 4. o que fica em volta: a Margem Velha, a praia e Óstia
  const margens = acertarMargens(montarMargens(rua, W, R, Rf));
  // 4a. o Bairro das Máquinas e o Tabulário da Lei, em cima da Margem Velha
  montarMaquinas(R, Rf);
  // 4b. a Via Ápia maior (o bosque, a estrada até a Porta, a Rua dos Ciprestes)
  montarApiaNova(R, Rf);
  // 4c. o Campo de Marte do Norte (o Panteão, o Teatro, o Mausoléu e a Rua dos Livros)
  montarCampoNorte(rua, W, R, Rf);
  const novos = [...MARGENS, ...MAQUINAS, ...APIA_NOVA, ...CAMPO_NORTE, ...LUDUS].map(abrir);
  for (const p of novos) {
    R(p.x, p.y, p.x + p.w - 1, p.y + p.h - 1, RUA.PAREDE);
    if (p.tipo === 'pequeno') {
      R(p.x + 1, p.y + 1, p.x + p.w - 2, p.y + p.h - 2, RUA.MADEIRA);
      rua[(p.y + p.h - 1) * W + p.porta!] = RUA.MADEIRA;
    }
    R(p.x, topoDe(p), p.x + p.w - 1, p.y - 1, RUA.PAREDE); // ninguém passa por trás
  }
  const moveisNovos = moveisDeDentro(novos);
  for (const m of moveisNovos) rua[m.y * W + m.x] = RUA.MOVEL;
  for (const e of margens.enfeites) {
    if (e.tipo === 'pinheiro' || e.tipo === 'cipreste' || e.tipo === 'lampiao') R(e.x, e.y, e.x, e.y, RUA.ARVORE);
    if (e.tipo === 'banco') R(e.x, e.y, e.x + 2, e.y, RUA.BANCO);
    if (e.tipo === 'cabeco') R(e.x, e.y, e.x, e.y, RUA.COLUNA);
    if (e.tipo === 'rede-secando' || e.tipo === 'anforas-cais' || e.tipo === 'poco') R(e.x, e.y, e.x + 1, e.y, RUA.COLUNA);
  }
  for (const e of ENFEITES_MAQUINAS) solidoMaquinas(e, R);
  for (const e of ENFEITES_APIA_NOVA) solidoApiaNova(e, R);
  for (const e of ENFEITES_CAMPO_NORTE) solidoCampoNorte(e, R);
  for (const e of ENFEITES_LUDUS) solidoLudus(e, R);
  // 4d. os morros e os bosques com lago, nos espaços vazios entre os bairros
  const morros = montarMorros(rua, W, ALTURA);
  // 4e. OS RECANTOS (08/12/2026, o Lucas: "por que aqui tá fechado?"): os blocos vazios viram lugares
  const recantos = montarRecantos(rua, W, ALTURA, morros.marca);
  // 14/12/2026: os bairros vivos (bairrosVivos.ts): a Rua do Fornalheiro das Termas e o que faltava em sete bairros
  const vivos = montarBairrosVivos(rua, W, ALTURA);
  // 4f. (14/12/2026) OS BAIRROS A 10 do grupo D: o beco, a Rua dos Ofícios, o Célio, o Jardim, a Ilha e o Cais
  const bairrosD = montarBairrosD(rua, W, ALTURA);

  // AS MARGENS VERDES: entre o rio e os bairros, capim alto e árvores (não se anda: a beira do rio é mato)
  const margemVerde: number[] = [];
  for (let y = 60; y < ALTURA; y++)
    for (let x = 36; x < 116; x++) {
      if (!vazio(x, y) || y >= costa(x)) continue;
      let perto = false;
      for (let dy = -5; dy <= 5 && !perto; dy++) for (let dx = -5; dx <= 5 && !perto; dx++) if (rua[(y + dy) * W + x + dx] === RUA.RIO) perto = true;
      if (perto) margemVerde.push(y * W + x);
    }
  for (const k of margemVerde) rua[k] = RUA.ARVORE;
  const arvoresMargem = margemVerde.filter((k) => (k * 2654435761) % 1000 < 55).map((k) => ({ x: k % W, y: Math.floor(k / W) }));
  const arvores = [...arvoresIlha, ...arvoresMargem].map((a, i) => ({ id: `arvore-rio-${i}`, tipo: (i % 3 ? 'pinheiro' : 'cipreste') as 'pinheiro' | 'cipreste', x: a.x, y: a.y }));

  // 4b. a cidade em volta: DESLIGADA (05/12/2026, o Lucas: "tá muito poluído, todas as casas iguais,
  // casa aleatória em qualquer lugar"). Volta refeita: poucas ruas largas e prédios de verdade na beira.
  const cidade = LIGAR_CIDADE ? encherCidade(rua, bairro) : { predios: [], enfeites: [], trechos: [] };

  // 4c. AS PLACAS DO CAMINHO (05/12/2026, o Lucas: "como que chega a Óstia mesmo?" e "não achei onde a
  // gente olha pela cidade"): no cais da ponte, na passagem da Margem Velha e no pé da escadaria
  const placas: { id: string; x: number; y: number; texto: string }[] = [
    { id: 'placa-ostia-cais', x: 100, y: 143, texto: 'Uma placa de madeira com uma seta para o oeste: ÓSTIA E O MAR. Pelas duas pontes, atravessando a ilha, depois a Margem Velha e a Rua Velha, sempre descendo. Embaixo, riscado: "ou pede carona pro Glauco".' },
    { id: 'placa-ostia-margem', x: 38, y: 147, texto: 'Uma placa presa na cerca viva: MARGEM VELHA, pela passagem. ÓSTIA, lá embaixo, no fim da Rua Velha. Alguém desenhou uma onda do lado.' },
    { id: 'placa-mirante', x: 207, y: 47, texto: 'Uma placa de pedra no pé da escadaria: OBSERVATÓRIO E MIRANTE. Lá em cima, no terraço, dá para ver Roma inteira até o mar. Embaixo, mais novo: "vale cada degrau".' },
  ];
  for (const k of placas) rua[k.y * W + k.x] = RUA.PLACA;

  // 5. o esgoto (por baixo de tudo)
  const esgoto = montarEsgoto(baixo, rua);

  // 6. o muro: em volta de tudo que se anda (o rio não precisa de muro)
  const muro: number[] = [];
  for (let y = 0; y < ALTURA; y++)
    for (let x = 0; x < W; x++) {
      if (rua[y * W + x] !== RUA.FORA) continue;
      // o mar também não precisa de muro: a praia e o cais chegam na água
      if (y + 0.5 > costa(x + 0.5)) continue;
      let perto = false;
      for (let dy = -1; dy <= 1 && !perto; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= ALTURA) continue;
          const v = rua[ny * W + nx]!;
          if (v !== RUA.FORA && v !== RUA.RIO && v !== RUA.MURO) perto = true;
        }
      if (perto) muro.push(y * W + x);
    }
  // na beira das trilhas e dos lagos dos morros, o muro é mato baixo (cerca viva), não pedra de cidade
  const doMorro = (k: number) => {
    const x = k % W;
    const y = (k / W) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < W && ny < ALTURA && morros.marca[ny * W + nx] && morros.marca[ny * W + nx] !== 3) return true;
    }
    return false;
  };
  for (const k of muro) rua[k] = doMorro(k) ? RUA.SEBE : RUA.MURO;
  for (const g of esgoto.passagens) if (g.tipo === 'bueiro') rua[g.a.y * W + g.a.x] = RUA.BUEIRO;

  // 6b. ATRÁS DOS PRÉDIOS (06/12/2026, o Lucas: "um monte de barreira invisível"): no 2D, as linhas atrás de
  // cada prédio eram o telhado subindo (ninguém passava). No 3D o prédio é uma caixa de verdade e essas linhas
  // ficavam chão que não deixava passar. Agora viram o chão da rua de trás (onde tem rua atrás).
  const todos = [...antiga.predios.map(moverPredio), ...novos, ...cidade.predios, ...recantos.predios, ...vivos.predios, ...bairrosD.predios];
  const debaixo = new Uint8Array(W * ALTURA);
  for (const p of todos) for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) if (x >= 0 && y >= 0 && x < W && y < ALTURA) debaixo[y * W + x] = 1;
  const andavel = (v: number) => v !== RUA.PAREDE && v !== RUA.FORA && v !== RUA.MURO && v !== RUA.RIO && v !== RUA.MOVEL && v !== RUA.LAGO && v !== RUA.PISCINA && v !== RUA.MURETA && v !== RUA.SEBE;
  for (const p of todos) {
    if (p.jeito === 'coliseu') continue; // o Coliseu é redondo: a arena e a parede dele ficam
    for (let x = p.x; x < p.x + p.w; x++) {
      // o chão logo atrás da faixa (se for rua, a faixa vira essa rua)
      const atras = topoDe(p) - 1;
      if (atras < 0) continue;
      // (14/12/2026, caça aos bugs: os postes brancos atrás das oficinas) se atrás tem uma coisa sólida (a
      // engrenagem, o barril, o banco), a faixa vira o chão do lado dela, e não mais a coisa copiada para baixo
      const SOLIDO_DE_ENFEITE = [RUA.COLUNA, RUA.ARVORE, RUA.BANCO, RUA.BANCA, RUA.FONTE, RUA.ENTULHO, RUA.PLACA] as number[];
      // (14/12/2026, o Posto da Guarda do Tabulário com as árvores do Pesqueiro atrás) a procura anda pela linha de
      // trás e para num muro: o chão do outro lado de um muro não é o chão daqui (a faixa virava um chão sem chegada)
      let v = rua[atras * W + x]!;
      const fechado = [false, false];
      for (let d = 1; d <= 3 && SOLIDO_DE_ENFEITE.includes(v); d++)
        [x - d, x + d].forEach((xx, lado) => {
          const u = rua[atras * W + xx];
          if (fechado[lado] || !SOLIDO_DE_ENFEITE.includes(v)) return;
          if (u === undefined || !andavel(u)) fechado[lado] = true;
          else if (!SOLIDO_DE_ENFEITE.includes(u)) v = u;
        });
      if (!andavel(v) || SOLIDO_DE_ENFEITE.includes(v)) continue;
      for (let y = topoDe(p); y < p.y; y++)
        if (y >= 0 && !debaixo[y * W + x] && rua[y * W + x] === RUA.PAREDE) {
          // o que ainda assim não se atravessa fica anotado (tests/faixaAtrasDosPredios.test.ts confere que não tem nenhum)
          if (ruaSolida(v)) FAIXAS_SOLIDAS.push(`${p.id}: ${x},${y} virou ${v} (o que está em ${x},${atras})`);
          rua[y * W + x] = v;
        }
    }
  }

  // 6c. NADA SOLTO (06/12/2026, o Lucas: "nada tá conectado"): todo pedaço andável grande que ficou preso
  // (cercado de mato ou de árvore) ganha uma trilha até o resto da cidade, pelo caminho mais curto
  ligarSoltos(rua, W, ALTURA, inicioNovo(antiga));
  // 6d. AS MONTANHAS: o espaço escuro entre os bairros vira patamares (o morro do Observatório tem o dele)
  const [ox, oy] = BLOCOS.find((b) => b.id === 'observatorio')!.d;
  montarRelevoDosMorros(rua, W, ALTURA, morros.marca, (x, y) => x >= 56 + ox && x <= 132 + ox && y <= 48 + oy);

  // 7. tudo o que mora em cada bairro vai junto
  const passagens = antiga.passagens
    .filter((g) => !esgoto.tira.includes(g.id))
    .map((g) => ({ ...g, a: mover(g.a, g.a.andar), b: mover(g.b, g.b.andar) }));
  // a sala do porto de Óstia agora também tem porta (a Praça das Corporações), não só o barco
  const salaOstia = antiga.salas.ostia;
  const salas = { ...antiga.salas };
  if (salaOstia) {
    const g = salaOstia.grade.slice();
    g[6 * salaOstia.w] = SALA.SAIDA;
    salas.ostia = { ...salaOstia, grade: g, entrada: [1, 6] };
  }
  // (10/12, caça aos bugs: a árvore da beira do rio que ficou no meio de uma rua pintada depois não entra; o tronco não se atravessa)
  const enfeitesFinais = [...margens.enfeites, ...ENFEITES_LUDUS, ...ENFEITES_MAQUINAS, ...ENFEITES_APIA_NOVA, ...ENFEITES_CAMPO_NORTE, ...morros.enfeites, ...recantos.enfeites, ...vivos.enfeites, ...bairrosD.enfeites, ...arvores.filter((a) => rua[a.y * W + a.x] === RUA.ARVORE), ...cidade.enfeites, ...placas.map((k) => ({ id: k.id, tipo: 'placa' as const, x: k.x, y: k.y })), ...antiga.enfeites.map((e) => {
      const b = blocoDe(e.x, e.y) as Bloco;
      return { ...e, x: e.x + b.d[0], y: e.y + b.d[1], ate: e.ate === undefined ? undefined : e.ate + (e.tipo === 'varal' ? b.d[0] : b.d[1]) };
    })].filter((e) => !bairrosD.predios.some((p) => e.x >= p.x && e.x < p.x + p.w && e.y >= topoDe(p) && e.y < p.y + p.h)); // (14/12) nada de árvore dentro das casas novas
  return {
    ...antiga,
    salas,
    obstaculos: antiga.obstaculos.map((o) => {
      if (!naRua(o.andar)) return o;
      const [x, y] = deAntes(o.x, o.y);
      const f = o.fecha;
      const fecha: [number, number, number, number] | undefined = f && [...deAntes(f[0], f[1]), ...deAntes(f[2], f[3])];
      return { ...o, x, y, fecha };
    }).concat(OBSTACULO_LUDUS),
    grades: { rua, telhado, baixo },
    predios: todos,
    enfeites: enfeitesFinais,
    pessoas: [...antiga.pessoas.map((p) => (naRua(p.andar) ? { ...p, rota: p.rota.map(([x, y]) => deAntes(x, y)) } : p)), ...esgoto.pessoas, ...margens.pessoas, ...pessoasMaquinas(), ...pessoasApiaNova(), ...pessoasCampoNorte(), ...pessoasLudus(), ...vivos.pessoas, ...bairrosD.pessoas],
    coisas: [...antiga.coisas.filter((c) => !esgoto.tira.includes(c.id)).map((c) => mover(c, c.andar)), ...esgoto.coisas, ...margens.coisas, ...COISAS_LUDUS, ...COISAS_FAROL, ...COISAS_MAQUINAS, ...COISAS_APIA_NOVA, ...COISAS_CAMPO_NORTE, ...morros.coisas, ...recantos.coisas, ...vivos.coisas, ...bairrosD.coisas, ...coisasDeDentro(novos), ...placas.map((k) => ({ id: k.id, andar: 'rua' as const, x: k.x, y: k.y, falas: [{ quem: 'narrador' as const, texto: k.texto }] })), ...coisasDasBancas(enfeitesFinais).map((c) => (BANCAS_D[c.id] ? { ...c, guardado: BANCAS_D[c.id] } : c))],
    passagens: [...passagens, ...esgoto.passagens, ...PASSAGENS_LUDUS, ...PASSAGENS_FAROL],
    moveis: [...antiga.moveis.map((m) => mover(m)), ...moveisNovos],
    descansos: [...antiga.descansos.map((d) => mover(d, d.andar)), ...descansosDeDentro(novos)],
    inicio: deAntes(antiga.inicio[0], antiga.inicio[1]),
    pronto: { x0: 0, y0: 0, x1: W - 1, y1: ALTURA - 1 },
  };
}

/** O começo do jogo no mapa novo (de onde se mede o que está ligado). */
function inicioNovo(antiga: Roma): [number, number] {
  return deAntes(antiga.inicio[0], antiga.inicio[1]);
}

/**
 * Liga cada pedaço andável solto (de 10 quadradinhos ou mais) ao pedaço principal: procura o caminho mais curto
 * passando só por mato, árvore, cerca viva ou mureta (nunca por prédio, muro da cidade, rio ou lago) e abre
 * uma trilha de terra nele.
 */
function ligarSoltos(rua: Uint8Array, W: number, H: number, inicio: [number, number]) {
  const mole = new Set<number>([RUA.ARVORE, RUA.SEBE, RUA.MURETA, RUA.FORA, RUA.ENTULHO]);
  for (let volta = 0; volta < 12; volta++) {
    const reg = new Int32Array(W * H).fill(-1);
    const tam: number[] = [];
    for (let k = 0; k < W * H; k++) {
      if (reg[k] !== -1 || ruaSolida(rua[k]!)) continue;
      const id = tam.length;
      let n = 0;
      const fila = [k];
      reg[k] = id;
      while (fila.length) {
        const q = fila.pop()!;
        n++;
        const x = q % W;
        const y = (q / W) | 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const j = ny * W + nx;
          if (reg[j] !== -1 || ruaSolida(rua[j]!)) continue;
          reg[j] = id;
          fila.push(j);
        }
      }
      tam.push(n);
    }
    const principal = reg[inicio[1] * W + inicio[0]]!;
    const solto = tam.findIndex((n, i) => i !== principal && n >= 10);
    if (solto < 0 || principal < 0) return;
    // a busca sai do pedaço solto, anda só pelo que é mole e para no primeiro quadradinho do principal
    const de = new Int32Array(W * H).fill(-2);
    const fila: number[] = [];
    for (let k = 0; k < W * H; k++) if (reg[k] === solto) {
      de[k] = -1;
      fila.push(k);
    }
    let achou = -1;
    for (let i = 0; i < fila.length && achou < 0; i++) {
      const q = fila[i]!;
      const x = q % W;
      const y = (q / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1) continue;
        const j = ny * W + nx;
        if (de[j] !== -2) continue;
        if (reg[j] === principal) {
          de[j] = q;
          achou = j;
          break;
        }
        if (!mole.has(rua[j]!)) continue;
        de[j] = q;
        fila.push(j);
      }
    }
    if (achou < 0) {
      // não tem por onde: o pedaço vira mato (não fica chão que engana)
      for (let k = 0; k < W * H; k++) if (reg[k] === solto) rua[k] = RUA.ARVORE;
      continue;
    }
    for (let k = de[achou]!; k >= 0 && reg[k] !== solto; k = de[k]!) rua[k] = RUA.TRILHA;
  }
}
