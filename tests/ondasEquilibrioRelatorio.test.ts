// @vitest-environment node
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { INIMIGOS } from '@/game/historia/inimigos';
import { LISTA_DAS_ONDAS, ondaDaLista } from '@/game/historia/ondasColiseu';
import { HABILIDADES, jogarIda, jogarOnda, jogarSolo, TRUQUES, type Habilidade, type ResultadoOnda } from './botsOndas';

/**
 * O RELATÓRIO DO EQUILÍBRIO DAS ONDAS (20/12/2026). Demora (dezenas de minutos), então só roda quando pedem:
 *   ONDAS_RELATORIO=<pasta> ONDAS_PARTE=1/3 npx vitest run tests/ondasEquilibrioRelatorio.test.ts
 * Cada parte grava um JSON na pasta; ONDAS_JUNTAR=<arquivo.md> junta todas as partes numa tabela.
 */
const PASTA = process.env.ONDAS_RELATORIO;
const [PARTE, PARTES] = (process.env.ONDAS_PARTE ?? '1/1').split('/').map(Number) as [number, number];
const SEMENTES = Number(process.env.ONDAS_SEMENTES ?? 2);
const ONDAS_MEDIDAS = process.env.ONDAS_LISTA ? process.env.ONDAS_LISTA.split(',').map(Number) : Array.from({ length: 37 }, (_, n) => n);
const ROBOS = (process.env.ONDAS_ROBOS?.split(',') as Habilidade[] | undefined) ?? HABILIDADES;
const COM_TRUQUES = !process.env.ONDAS_SEM_TRUQUE;

interface Linha {
  n: number;
  r: Record<string, ResultadoOnda[]>;
}
interface Solo {
  id: string;
  r: Record<string, { venceu: boolean; tempo: number; danoPorMinuto: number; restou?: number }>;
}
interface Ida {
  hab: string;
  cartas: string;
  semente: number;
  ondas: number;
  vantagens: string[];
}

const minha = (k: number) => k % PARTES === PARTE - 1;

describe.skipIf(!PASTA)('relatório do equilíbrio das Ondas', () => {
  it('joga cada onda, cada inimigo sozinho e idas inteiras', () => {
    mkdirSync(PASTA!, { recursive: true });
    const linhas: Linha[] = [];
    const solos: Solo[] = [];
    const idas: Ida[] = [];
    // grava a cada pedaço (se a máquina estiver lenta, dá para ver o que já saiu)
    const salvar = () => writeFileSync(join(PASTA!, `parte-${PARTE}.json`), JSON.stringify({ linhas, solos, idas }));
    let tarefa = 0;
    for (const n of ONDAS_MEDIDAS) {
      if (!minha(tarefa++)) continue;
      const r: Linha['r'] = {};
      for (const h of ROBOS) r[h] = Array.from({ length: SEMENTES }, (_, k) => jogarOnda(n, h, k + 1));
      if (COM_TRUQUES) for (const h of TRUQUES) r[h] = [jogarOnda(n, h, 1)];
      linhas.push({ n, r });
      salvar();
    }
    if (!process.env.ONDAS_SEM_SOLO)
      for (const id of process.env.ONDAS_SOLO_IDS?.split(',') ?? LISTA_DAS_ONDAS) {
        if (!minha(tarefa++)) continue;
        const r: Solo['r'] = {};
        for (const h of ['medio', 'bom'] as const) r[h] = jogarSolo(id, h, 1, INIMIGOS[id]?.chefao ? 100 : 60);
        solos.push({ id, r });
        salvar();
      }
    if (!process.env.ONDAS_SEM_IDA)
      for (const hab of HABILIDADES)
        for (const cartas of ['sim', 'nao'] as const)
          for (let semente = 1; semente <= 1; semente++) {
            if (!minha(tarefa++)) continue;
            const r = jogarIda(hab, semente, cartas, 37);
            idas.push({ hab, cartas, semente, ondas: r.ondas, vantagens: r.vantagens });
            salvar();
          }
    salvar();
  }, 4 * 60 * 60 * 1000);
});

const SAIDA = process.env.ONDAS_JUNTAR;
describe.skipIf(!SAIDA || !PASTA)('junta as partes', () => {
  it('escreve a tabela', () => {
    writeFileSync(SAIDA!, tabela(PASTA!, process.env.ONDAS_TITULO ?? 'Equilíbrio das Ondas'));
  });
});

const pct = (x: number) => `${Math.round(x * 100)}%`;
const media = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export function tabela(pasta: string, titulo: string): string {
  const partes = readdirSync(pasta)
    .filter((f) => f.startsWith('parte-'))
    .map((f) => JSON.parse(readFileSync(join(pasta, f), 'utf8')) as { linhas: Linha[]; solos: Solo[]; idas: Ida[] });
  const linhas = partes.flatMap((p) => p.linhas).sort((a, b) => a.n - b.n);
  const solos = partes.flatMap((p) => p.solos).sort((a, b) => LISTA_DAS_ONDAS.indexOf(a.id) - LISTA_DAS_ONDAS.indexOf(b.id));
  const idas = partes.flatMap((p) => p.idas);
  const out: string[] = [`## ${titulo}`, ''];
  out.push('Cada onda jogada do começo, com a vida cheia, pelo Cassius de um save novo (sem treinos nem árvore).');
  out.push('Vitória = x de N (sementes diferentes no tempo de reação). Vida = quanto da vida perdeu (quem caiu conta 100%). Tempo = média das vitórias.');
  out.push('');
  out.push('| Onda | Quem vem | fraco | médio | bom | truque: queda | truque: forte | Nota |');
  out.push('|---|---|---|---|---|---|---|---|');
  for (const l of linhas) {
    const o = ondaDaLista(l.n);
    const quem = o.treino ? 'treino' : o.chefao ? `${INIMIGOS[o.chefao]!.nome} + ${o.ids.length - 1}` : `${o.ids.map((id) => INIMIGOS[id]!.nome.replace(/^(O|A|Os|As) /, '').split(/[ ,]/)[0]).join(', ')}`;
    const cel = (h: Habilidade) => {
      const rs = l.r[h] ?? [];
      const v = rs.filter((x) => x.venceu);
      return `${v.length}/${rs.length} · ${pct(media(rs.map((x) => x.perdeu)))} · ${v.length ? `${Math.round(media(v.map((x) => x.tempo)))}s` : '-'}`;
    };
    const notas: string[] = [];
    const vence = (h: Habilidade) => (l.r[h] ?? []).filter((x) => x.venceu).length;
    const perde = (h: Habilidade) => media((l.r[h] ?? []).map((x) => x.perdeu));
    if (vence('bom') === 0) notas.push('IMBATÍVEL para o bom');
    if (vence('fraco') === (l.r.fraco ?? []).length && perde('fraco') < 0.15 && l.n > 0) notas.push('trivial');
    for (const t of TRUQUES) if (vence(t) && perde(t) <= perde('bom') && l.n > 0) notas.push(`dá só com ${t}`);
    if ((l.r.medio ?? []).some((x) => x.motivo === 'tempo') || (l.r.bom ?? []).some((x) => x.motivo === 'tempo')) notas.push('demora demais');
    out.push(`| ${l.n + 1} | ${quem} | ${cel('fraco')} | ${cel('medio')} | ${cel('bom')} | ${cel('queda')} | ${cel('forte')} | ${notas.join('; ')} |`);
  }
  if (idas.length) {
    out.push('', '### Idas inteiras (a vida passa de uma onda para a outra, até cair; no máximo 37)', '');
    out.push('| Robô | Com cartas | Sem cartas | Cartas que pegou |');
    out.push('|---|---|---|---|');
    for (const h of HABILIDADES) {
      const c = idas.filter((i) => i.hab === h && i.cartas === 'sim');
      const s = idas.filter((i) => i.hab === h && i.cartas === 'nao');
      out.push(`| ${h} | ${c.map((i) => i.ondas).join(', ')} | ${s.map((i) => i.ondas).join(', ')} | ${c.map((i) => i.vantagens.join('+') || '-').join(' / ')} |`);
    }
  }
  if (solos.length) {
    out.push('', '### Cada inimigo sozinho (vida da onda dele; o gladiador não cai)', '');
    out.push('Tempo para derrubar (s) e quanto de vida ele tira do gladiador por minuto. "-" = não derrubou no tempo.', '');
    out.push('| # | Inimigo | médio | bom | Nota |');
    out.push('|---|---|---|---|---|');
    const vidaH = 120;
    for (const s of solos) {
      const k = LISTA_DAS_ONDAS.indexOf(s.id);
      const cel = (h: string) => {
        const r = s.r[h];
        if (!r) return '';
        return `${r.venceu ? Math.round(r.tempo) + 's' : `- (sobrou ${pct(r.restou ?? 1)})`} · ${Math.round(r.danoPorMinuto)}/min`;
      };
      const notas: string[] = [];
      if (!s.r.bom?.venceu) notas.push('o bom não derruba');
      if ((s.r.bom?.danoPorMinuto ?? 0) > vidaH) notas.push('bate demais no bom');
      if (s.r.medio?.venceu && (s.r.medio?.danoPorMinuto ?? 0) < 5 && (s.r.medio?.tempo ?? 99) < 15) notas.push('trivial');
      out.push(`| ${k + 1} | ${INIMIGOS[s.id]!.nome} | ${cel('medio')} | ${cel('bom')} | ${notas.join('; ')} |`);
    }
  }
  return out.join('\n') + '\n';
}
