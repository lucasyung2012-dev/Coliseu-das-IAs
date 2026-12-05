import { FORAGIDOS } from '../historia/ruas';
import { PASSEIOS, PECAS_SEGREDO, type BairroId } from '../historia/roma';
import { deAntes } from './blocos';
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
  'foragido-bigorna': [186, 112], // perto do Ludus
};
/** Os que já moram no mapa novo (medido no mapa novo, sem levar). */
const ONDE_FORAGIDO_NOVO: Record<string, [number, number]> = {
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
      falas: [...f.falas.map((texto) => ({ quem: f.quem, texto })), { quem: 'narrador', texto: 'FORAGIDO ACHADO! (+5 peças)' }],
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
    coisas.push({ id: `roma-segredo-${b}`, andar: 'rua', x: lugar[0], y: lugar[1], segredo: true, falas: [{ quem: 'narrador', texto: `SEGREDO DE ROMA: ${texto} (+${PECAS_SEGREDO} peças)` }] });
  }
  return { pessoas, coisas };
}

/** Dá prêmio no save? */
export const daPremio = (id: string) => id.startsWith('foragido-') || id.startsWith('roma-segredo-');
