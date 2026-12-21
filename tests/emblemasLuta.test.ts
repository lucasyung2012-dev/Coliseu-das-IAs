import type { Quem } from '@/game/acao/golpes';
import { golpearHeroi, novaLutaAcao, novaLutaHistoria, novoInimigo, passoAcao, SEGURAR_FORTE, SEM_ENTRADA, avisarEmblema, type Entrada, type EstadoAcao, type Inimigo } from '@/game/acao/motor';
import { EMBLEMAS } from '@/game/historia/arvore';

/** OS EMBLEMAS NA LUTA (16/12/2026): cada emblema age de verdade e avisa na tela ("EMBLEMA: <nome>"). */
const DT = 1 / 60;
function rodar(s0: EstadoAcao, e: Partial<Entrada>, segundos: number): EstadoAcao {
  let s = s0;
  for (let k = 0; k < Math.round(segundos / DT); k++) s = passoAcao(s, { ...SEM_ENTRADA, ...e }, DT);
  return s;
}
const com = (emblemas: string[], quem: Quem = 'cassius'): EstadoAcao => {
  const s = novaLutaAcao(quem);
  return { ...s, inimigos: [] as Inimigo[], arvore: { [quem]: { nivel: 0, poderes: emblemas.map((e) => `emblema.${e}`) } } };
};
const alvo = (s: EstadoAcao, dx: number): EstadoAcao => {
  const i: Inimigo = { ...novoInimigo('incinerador', s.heroi.x + dx, 'alvo'), vida: 500, vidaMax: 500, estado: 'atordoado', estadoAte: 999 };
  return { ...s, inimigos: [i] };
};
// (21/12/2026) o golpe rápido sai no aperto e a batida dele segura o tempo um instante: segura mais para carregar
const forte = (s: EstadoAcao) => rodar(rodar(s, { golpe: true }, SEGURAR_FORTE + 0.5), {}, 0.5);
const avisos = (s: EstadoAcao) => s.eventos.filter((ev) => ev.tipo === 'emblema').map((ev) => ev.texto);

describe('os emblemas na luta de ação', () => {
  it('a BRASA DA FORNALHA: o golpe forte bate mais e avisa', () => {
    const sem = forte(alvo(com([]), 1.2));
    const comB = forte(alvo(com(['fornalha']), 1.2));
    const tirouSem = 500 - sem.inimigos[0]!.vida;
    const tirouCom = 500 - comB.inimigos[0]!.vida;
    expect(tirouSem).toBeGreaterThan(0);
    expect(tirouCom).toBeGreaterThan(tirouSem);
    expect(avisos(comB)).toContain('fornalha');
    expect(avisos(sem)).toHaveLength(0);
  });
  it('o ESCUDO DO PRETOR: recebe menos dano e avisa', () => {
    const a = com([]);
    const b = com(['pretor-de-aco']);
    golpearHeroi(a, 20, a.heroi.x + 1, false);
    golpearHeroi(b, 20, b.heroi.x + 1, false);
    expect(b.heroi.vida).toBeGreaterThan(a.heroi.vida);
    expect(avisos(b)).toContain('pretor-de-aco');
  });
  it('a ESCAMA DO LEVIATÃ: mais vida no começo, com o aviso', () => {
    const arv = (p: string[]) => ({ cassius: { nivel: 0, poderes: p } });
    const sem = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [], arvore: arv([]) });
    const comL = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [], arvore: arv(['emblema.leviata']) });
    expect(comL.heroi.vidaMax).toBeGreaterThan(sem.heroi.vidaMax);
    expect(avisos(comL)).toContain('leviata');
  });
  it('a ÂNCORA ENFERRUJADA: a esquiva gasta menos fôlego', () => {
    const esquivar = (s: EstadoAcao) => rodar(rodar(s, { esquiva: true }, 0.03), {}, 0.03);
    const a = esquivar(com([], 'octavius'));
    const b = esquivar(com(['almirante-ferrugem'], 'octavius'));
    expect(b.heroi.folego).toBeGreaterThan(a.heroi.folego);
    expect(avisos(b)).toContain('almirante-ferrugem');
  });
  it('o aviso tem espera: não pisca a cada golpe', () => {
    const s = com(['nucleo']);
    avisarEmblema(s, 'nucleo', 0);
    avisarEmblema(s, 'nucleo', 0);
    expect(avisos(s)).toHaveLength(1);
    s.t += 20;
    avisarEmblema(s, 'nucleo', 0);
    expect(avisos(s)).toHaveLength(2);
  });
  it('todo emblema da forja existe no motor (nenhum fica sem fazer nada)', async () => {
    const fonte = (await import('node:fs')).readFileSync('src/game/acao/motor.ts', 'utf8');
    for (const id of Object.keys(EMBLEMAS)) expect(fonte.includes(`'${id}'`) || fonte.includes(`emblema.${id}`), id).toBe(true);
  });
});
