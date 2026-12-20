import * as THREE from 'three';

/**
 * O JEITO DE ANDAR NA ROMA 3D (passo 4, 05/12/2026). Os bonecos são desenhos em pé, então o andar vem do
 * corpo: um pulinho a cada passo, o corpo balança de um lado para o outro, encolhe um tiquinho ao pisar,
 * vira como uma folha de papel quando muda de lado (em vez de trocar de repente) e solta poeira ao correr.
 */

export interface Jeito {
  andando: boolean;
  correndo: boolean;
  esquerda: boolean;
  tempo: number;
  pulo: number;
  semente: number;
}

interface Memoria {
  virada: number;
  ultimo: number;
  fase: number;
  noAr: boolean;
}

/** Ajusta o corpo (já com os pés na origem) e devolve o balanço para a rotação em pé. */
export function andar(corpo: THREE.Object3D, sombra: THREE.Object3D | undefined, j: Jeito): number {
  const mem = (corpo.userData.andar ??= { virada: j.esquerda ? -1 : 1, ultimo: j.tempo, fase: 0, noAr: false }) as Memoria;
  const dt = Math.max(0, Math.min(80, j.tempo - mem.ultimo));
  mem.ultimo = j.tempo;
  // virar como papel: passa pelo fino em ~120 ms
  const alvo = j.esquerda ? -1 : 1;
  mem.virada += Math.sign(alvo - mem.virada) * Math.min(Math.abs(alvo - mem.virada), dt / 60);
  const fino = Math.abs(mem.virada) < 0.15 ? 0.15 * Math.sign(mem.virada || alvo) : mem.virada;
  // o passo
  const ritmo = j.correndo ? 70 : 110;
  if (j.andando && !j.pulo) mem.fase += dt / ritmo;
  else mem.fase = Math.round(mem.fase / Math.PI) * Math.PI;
  // (10/12/2026, o Lucas: "o andar tá meio wobbly, desengonçado") o pulinho era |seno|: batia no chão com um
  // bico (um tranco a cada passo) e era alto; o corpo balançava muito de lado (o desenho em pixel, girado,
  // fica todo serrilhado e "treme"). Agora o pulinho é redondo (seno ao quadrado: chega e sai do chão devagar),
  // mais baixo, e o balanço e o amasso são bem menores.
  const onda = Math.sin(mem.fase + j.semente);
  const pulinho = j.andando && !j.pulo ? onda * onda * (j.correndo ? 0.075 : 0.045) : 0;
  const pisando = j.andando && !j.pulo ? 1 - onda * onda : 0;
  const amassa = 1 - pisando * 0.025;
  corpo.scale.set(fino * (1 + pisando * 0.015), amassa, 1);
  corpo.position.y = j.pulo + pulinho;
  if (sombra) {
    const s = Math.max(0.45, 1 - j.pulo * 0.35);
    sombra.scale.set(s, 1, s);
  }
  mem.noAr = j.pulo > 0;
  return j.andando && !j.pulo ? Math.cos(mem.fase + j.semente) * (j.correndo ? 0.025 : 0.014) : 0;
}

/** A poeira dos pés: uns quadradinhos que sobem e somem. */
export function criarPoeira(cena: THREE.Scene) {
  const geo = new THREE.PlaneGeometry(0.16, 0.16);
  const nuvens: { m: THREE.Mesh; vida: number; vx: number; vz: number }[] = [];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#d9c9a0', transparent: true, opacity: 0, depthWrite: false }));
    m.visible = false;
    cena.add(m);
    nuvens.push({ m, vida: 0, vx: 0, vz: 0 });
  }
  let proxima = 0;
  let ultimo = 0;
  let fase = 0;
  let noAr = false;
  return {
    /** Chamado a cada quadro com o gladiador. */
    quadro(x: number, y: number, z: number, j: Jeito, olhar: THREE.Euler) {
      const dt = Math.max(0, Math.min(80, j.tempo - ultimo));
      ultimo = j.tempo;
      const soltar = (n: number, roda = false) => {
        for (let k = 0; k < n; k++) {
          const nv = nuvens[proxima]!;
          proxima = (proxima + 1) % nuvens.length;
          nv.vida = 1;
          // (20/12) caindo do pulo, a poeira abre numa rodinha para os lados (dá para sentir o "tum")
          const a = (k / n) * Math.PI * 2 + Math.random() * 0.5;
          nv.vx = roda ? Math.cos(a) * 0.0024 : (Math.random() - 0.5) * 0.0016;
          nv.vz = roda ? Math.sin(a) * 0.0012 : (Math.random() - 0.5) * 0.0008;
          nv.m.position.set(x + (Math.random() - 0.5) * 0.3, y + 0.05, z + 0.05);
          nv.m.visible = true;
        }
      };
      if (j.andando && j.correndo && !j.pulo) {
        const antes = Math.floor(fase / Math.PI);
        fase += dt / 70;
        if (Math.floor(fase / Math.PI) !== antes) soltar(1);
      }
      if (noAr && !j.pulo) soltar(6, true); // caiu do pulo
      noAr = j.pulo > 0;
      for (const nv of nuvens) {
        if (nv.vida <= 0) continue;
        nv.vida -= dt / 420;
        if (nv.vida <= 0) {
          nv.m.visible = false;
          continue;
        }
        nv.m.position.x += nv.vx * dt;
        nv.m.position.z += nv.vz * dt;
        nv.m.position.y += 0.0006 * dt;
        const t = 0.6 + (1 - nv.vida) * 0.9;
        nv.m.scale.set(t, t, t);
        (nv.m.material as THREE.MeshBasicMaterial).opacity = nv.vida * 0.7;
        nv.m.rotation.copy(olhar);
      }
    },
  };
}
