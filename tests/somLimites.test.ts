import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { temAmbiente } from '@/ui/musica';

/**
 * OS LIMITES DO SOM (20/12/2026): no máximo 3 sons iguais ao mesmo tempo, tudo para na pausa,
 * nada de ruído de mar/vento nas lutas e um volume para cada tipo de som (Configurações).
 * Um AudioContext de mentira conta as peças criadas e as desligadas.
 */
let osciladores = 0;
let desligados = 0;
let relogio = 5;
function no(): Record<string, unknown> {
  const p = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} });
  const n: Record<string, unknown> = { gain: p(), frequency: p(), detune: p(), Q: p(), delayTime: p(), type: '', buffer: null, loop: false };
  n.connect = (d: unknown) => d;
  n.disconnect = () => {
    desligados++;
  };
  n.start = () => undefined;
  n.stop = () => undefined;
  return n;
}
class FalsoAudio {
  get currentTime() {
    return relogio;
  }
  sampleRate = 8000;
  state = 'running';
  destination = no();
  createGain = () => no();
  createBiquadFilter = () => no();
  createDelay = () => no();
  createOscillator = () => (osciladores++, no());
  createBufferSource = () => no();
  createBuffer = (_c: number, n: number) => ({ getChannelData: () => new Float32Array(n) });
  resume = () => Promise.resolve();
}

describe('Os limites do som', () => {
  beforeAll(() => {
    (window as unknown as { AudioContext: unknown }).AudioContext = FalsoAudio;
    localStorage.removeItem('coliseu.som.desligado');
  });
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('o mesmo golpe toca no máximo 3 vezes ao mesmo tempo; depois que acaba, pode de novo', async () => {
    vi.resetModules();
    const som = await import('@/ui/som');
    const { tocar } = await import('@/ui/somHistoria');
    som.desbloquear();
    const contar = () => {
      const antes = osciladores;
      tocar('golpe');
      return osciladores - antes;
    };
    expect(contar()).toBeGreaterThan(0);
    expect(contar()).toBeGreaterThan(0);
    expect(contar()).toBeGreaterThan(0);
    expect(contar()).toBe(0);
    expect(contar()).toBe(0);
    // outro som não é bloqueado pelos golpes
    const antes = osciladores;
    tocar('dano');
    expect(osciladores).toBeGreaterThan(antes);
    // o tempo passou: os golpes já acabaram
    relogio += 3;
    expect(contar()).toBeGreaterThan(0);
  });

  it('o mesmo vale para os sons do Arcade', async () => {
    vi.resetModules();
    const som = await import('@/ui/som');
    som.desbloquear();
    const contar = () => {
      const antes = osciladores;
      som.tocar('espadas');
      return osciladores - antes;
    };
    expect([contar(), contar(), contar()].every((n) => n > 0)).toBe(true);
    expect(contar()).toBe(0);
  });

  it('pausar para tudo o que está tocando (e libera para tocar de novo)', async () => {
    vi.resetModules();
    const som = await import('@/ui/som');
    const { tocar } = await import('@/ui/somHistoria');
    som.desbloquear();
    tocar('golpe');
    tocar('golpe');
    tocar('golpe');
    const antes = desligados;
    som.pararTodosOsSons();
    vi.advanceTimersByTime(100);
    expect(desligados).toBeGreaterThanOrEqual(antes + 3);
    const o = osciladores;
    tocar('golpe');
    expect(osciladores).toBeGreaterThan(o);
  });

  it('cada tipo de som tem o seu volume, lembrado neste aparelho', async () => {
    vi.resetModules();
    const som = await import('@/ui/som');
    expect(som.volumeDoTipo('musica')).toBe(1);
    som.mudarVolumeDoTipo('musica', 0.4);
    som.mudarVolumeDoTipo('vozes', 2);
    expect(som.volumeDoTipo('musica')).toBe(0.4);
    expect(som.volumeDoTipo('vozes')).toBe(1);
    expect(localStorage.getItem('coliseu.som.volume.musica')).toBe('0.4');
    vi.resetModules();
    const de_novo = await import('@/ui/som');
    expect(de_novo.volumeDoTipo('musica')).toBe(0.4);
    localStorage.removeItem('coliseu.som.volume.musica');
    localStorage.removeItem('coliseu.som.volume.vozes');
  });

  it('o ruído de fundo da música (ondas, vento, fogo) não toca na luta nem no primeiro compasso', () => {
    expect(temAmbiente({ ambiente: 'ondas' }, true, 5)).toBe(false);
    expect(temAmbiente({ ambiente: 'ondas' }, false, 0)).toBe(false);
    expect(temAmbiente({ ambiente: 'ondas' }, false, 1)).toBe(true);
    expect(temAmbiente({}, false, 3)).toBe(false);
  });

  it('a chegada dos bichos da água nas lutas não tem mais o som de onda do mar', () => {
    // (lido do código: importar a tela da luta inteira só para isso deixaria o teste lento)
    const luta = readFileSync(resolve(__dirname, '../src/features/coliseu/Luta.tsx'), 'utf8');
    const chefao = readFileSync(resolve(__dirname, '../src/features/coliseu/ChefaoEmEtapas.tsx'), 'utf8');
    const entradas = luta.slice(luta.indexOf('export const SONS_ENTRADA'), luta.indexOf('};', luta.indexOf('export const SONS_ENTRADA')));
    expect(entradas).toContain('agua:');
    expect(entradas).not.toContain("'onda'");
    expect(chefao).not.toMatch(/\['onda', \d+\]/);
  });
});
