import type { SomPlateia } from '@/game/acao/plateia';

/**
 * OS SONS DA PLATEIA respeitam o botão de som (10/12/2026): com o som desligado, nada é tocado.
 * Um AudioContext de mentira conta quantas peças de som foram criadas.
 */
let criados = 0;
function no(): Record<string, unknown> {
  const p = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} });
  const n: Record<string, unknown> = { gain: p(), frequency: p(), detune: p(), Q: p(), delayTime: p(), type: '', buffer: null, loop: false };
  n.connect = (d: unknown) => d;
  n.disconnect = () => undefined;
  n.start = () => undefined;
  n.stop = () => undefined;
  return n;
}
class FalsoAudio {
  currentTime = 0;
  sampleRate = 8000;
  state = 'running';
  destination = no();
  createGain = () => no();
  createBiquadFilter = () => no();
  createDelay = () => no();
  createOscillator = () => (criados++, no());
  createBufferSource = () => (criados++, no());
  createBuffer = (_c: number, n: number) => ({ getChannelData: () => new Float32Array(n) });
  resume = () => Promise.resolve();
}

const SONS: SomPlateia[] = ['murmurio', 'viva', 'grito', 'oh', 'aplausos', 'ola', 'rugido'];

describe('Os sons da plateia', () => {
  beforeAll(() => {
    (window as unknown as { AudioContext: unknown }).AudioContext = FalsoAudio;
    localStorage.removeItem('coliseu.som.desligado');
  });

  it('com o som ligado, cada som da plateia toca alguma coisa', async () => {
    vi.resetModules();
    const som = await import('@/ui/som');
    const { tocar } = await import('@/ui/somHistoria');
    som.desbloquear();
    expect(som.somLigado()).toBe(true);
    for (const s of SONS) {
      const antes = criados;
      tocar(s);
      expect(criados, s).toBeGreaterThan(antes);
    }
  });

  it('com o som desligado (o botão de som), nenhum som da plateia toca', async () => {
    vi.resetModules();
    const som = await import('@/ui/som');
    const { tocar } = await import('@/ui/somHistoria');
    som.desbloquear();
    som.alternarSom();
    expect(som.somLigado()).toBe(false);
    const antes = criados;
    for (const s of SONS) tocar(s);
    expect(criados).toBe(antes);
    som.alternarSom();
    localStorage.removeItem('coliseu.som.desligado');
  });
});
