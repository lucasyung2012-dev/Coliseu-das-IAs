import {
  agir,
  ATRIBUTOS_INICIAIS,
  defDoTime,
  FOLEGO_MAX,
  noTerreno,
  novaLuta,
  passoLuta,
  podeTrocar,
  TROCA_FIRMAR_MS,
  TROCA_RECARGA_MS,
  trocar,
  type AtributosLuta,
  type DefInimigo,
  type EstadoLuta,
} from '@/game/historia/luta';
import { INIMIGOS } from '@/game/historia/inimigos';

/**
 * O TIME DE TRÊS (28/11/2026, pedido do Lucas: "fica muito fácil jogar com os três"): a troca tem
 * recarga e custo, o dono do lugar é mais forte, os inimigos do time também, e trocar logo depois
 * de defender vira o GOLPE DE REVEZAMENTO.
 */
const boneco: DefInimigo = {
  id: 'boneco',
  nome: 'Boneco',
  vida: 500,
  fases: [{ ataques: [{ nome: 'Pancada', tipo: 'corpo', sinalMs: 600, dano: 20, abertoMs: 900 }], pausaMs: [800, 800] }],
};
const com = (estilo: AtributosLuta['estilo']): AtributosLuta => ({ ...ATRIBUTOS_INICIAIS, estilo });
const fixo = () => 0;
const andar = (s0: EstadoLuta, a: AtributosLuta, ms: number) => {
  let s = s0;
  for (let t = 0; t < ms; t += 50) s = passoLuta(s, a, fixo);
  return s;
};
function bloquear(s0: EstadoLuta, a: AtributosLuta): EstadoLuta {
  let s = s0;
  for (let k = 0; k < 400 && !(s.inimigo.estado === 'sinal' && s.inimigo.estadoAte - s.tempo <= 150); k++) s = passoLuta(s, a, fixo);
  s = agir(s, 'escudo', a);
  for (let k = 0; k < 40 && s.inimigo.estado === 'sinal'; k++) s = passoLuta(s, a, fixo);
  return s;
}

describe('O time de três', () => {
  const cassius = com('guardiao');
  const helios = com('vidente');

  it('a troca recarrega em 6 segundos', () => {
    let s = trocar(novaLuta(boneco, cassius), helios);
    expect(s.eventos.some((e) => e.tipo === 'troca')).toBe(true);
    expect(podeTrocar(s)).toBe(false);
    expect(trocar(s, cassius)).toBe(s);
    s = andar(s, helios, TROCA_RECARGA_MS);
    expect(podeTrocar(s)).toBe(true);
  });

  it('quem entra chega com metade do fôlego e leva meio segundo para se firmar', () => {
    const s = trocar(novaLuta(boneco, cassius), helios);
    expect(s.jogador.folego).toBe(FOLEGO_MAX / 2);
    expect(agir(s, 'golpe', helios)).toBe(s);
    const firme = andar(s, helios, TROCA_FIRMAR_MS + 50);
    expect(agir(firme, 'golpe', helios)).not.toBe(firme);
  });

  it('trocar bem na hora do golpe é apanhar', () => {
    let s = novaLuta(boneco, cassius);
    for (let k = 0; k < 400 && !(s.inimigo.estado === 'sinal' && s.inimigo.estadoAte - s.tempo <= 150); k++) s = passoLuta(s, cassius, fixo);
    s = agir(s, 'escudo', cassius);
    s = trocar(s, helios);
    const vida = s.jogador.vida;
    for (let k = 0; k < 40 && s.inimigo.estado === 'sinal'; k++) s = passoLuta(s, helios, fixo);
    expect(s.jogador.vida).toBeLessThan(vida);
  });

  it('trocar logo depois de defender vira o GOLPE DE REVEZAMENTO', () => {
    const s = bloquear(novaLuta(boneco, cassius), cassius);
    expect(s.jogador.revezamentoAte ?? 0).toBeGreaterThan(s.tempo);
    const r = trocar(s, helios);
    expect(r.eventos.some((e) => e.tipo === 'revezamento')).toBe(true);
    expect(r.inimigo.estado).toBe('atordoado');
    expect(s.inimigo.vida - r.inimigo.vida).toBeGreaterThan(14);
    // passou a janela: vira troca comum
    const tarde = trocar(andar(s, cassius, 1300), helios);
    expect(tarde.eventos.some((e) => e.tipo === 'revezamento')).toBe(false);
  });

  it('o dono do lugar bate mais forte; os outros, mais fraco', () => {
    expect(noTerreno(cassius, 'cassius', 'cassius').forca).toBeGreaterThan(cassius.forca);
    expect(noTerreno(helios, 'helios', 'cassius').forca).toBeLessThan(helios.forca);
    expect(noTerreno(helios, 'helios', undefined)).toBe(helios);
  });

  it('os inimigos do time são mais fortes (sem estragar os originais)', () => {
    const def = INIMIGOS['leao-mecanico']!;
    const forte = defDoTime(def);
    expect(forte.vida).toBe(Math.round(def.vida * 1.3));
    const soma = (d: DefInimigo) => d.fases.flatMap((f) => f.ataques).reduce((n, at) => n + at.dano, 0);
    expect(soma(forte)).toBeGreaterThan(soma(def));
    expect(INIMIGOS['leao-mecanico']!.vida).toBe(def.vida);
  });
});
