import { passoAcao, SEM_ENTRADA, type Entrada, type EstadoAcao } from '@/game/acao/motor';
import { ARVORES } from '@/game/historia/arvore';
import { criarSaveUnica, type SaveHistoria } from '@/game/historia/saves';
import { contarMeta, montarTreino, TREINOS } from '@/game/historia/treinos';

/**
 * OS 36 TREINOS DA FORJA (06/12/2026). Cada um é jogado aqui por um "jogador de mentira" (um robô simples que
 * aperta os botões), para ter certeza de que a meta dá para cumprir com a habilidade nova.
 */
const save = (): SaveHistoria => ({ ...criarSaveUnica(), teste: true, pecas: 2000 });
const DT = 1 / 60;
type Robo = (s: EstadoAcao, quadro: number) => Partial<Entrada>;

function jogar(id: string, robo: Robo, segundos = 40) {
  let s = montarTreino(save(), id);
  const vistos: { tipo: string; texto?: string; t: number }[] = [];
  let ultimo = 0;
  let maxX = s.heroi.x;
  const meta = TREINOS[id]!.meta;
  for (let k = 0; k < segundos / DT; k++) {
    s = passoAcao(s, { ...SEM_ENTRADA, ...robo(s, k) }, DT);
    for (const ev of s.eventos) if (ev.id > ultimo) {
      vistos.push(ev);
      ultimo = ev.id;
      if (meta.zeraCom?.includes(ev.tipo)) maxX = s.heroi.x;
    }
    maxX = Math.max(maxX, s.heroi.x);
    if (meta.corda !== undefined && s.heroi.x > meta.corda) return { feitos: 0, s, maxX, vistos };
    if (s.fim) break;
    if (!meta.vencer && meta.chegarX === undefined && contarMeta(meta, vistos) >= meta.quantos) break;
  }
  return { feitos: contarMeta(meta, vistos), s, maxX, vistos };
}

const perto = (s: EstadoAcao) => s.inimigos.filter((i) => i.estado !== 'morto').sort((a, b) => Math.abs(a.x - s.heroi.x) - Math.abs(b.x - s.heroi.x))[0];
/** Bate de perto: anda até o mais perto e toca o golpe. */
const bater: Robo = (s, k) => {
  const i = perto(s);
  if (!i) return {};
  const d = i.x - s.heroi.x;
  if (Math.abs(d) > 1.4) return d > 0 ? { dir: true } : { esq: true };
  return { golpe: k % 14 < 2, ...(Math.sign(d) !== s.heroi.dir ? (d > 0 ? { dir: true } : { esq: true }) : {}) };
};
/** Bate variando: toque, segurar (forte), pular e bater, esquivar e bater. */
const variado: Robo = (s, k) => {
  const f = k % 160;
  // (20/12/2026) o segurar continua seguro até soltar, mesmo se o inimigo recuou um pouco com o golpe (senão o robô
  // soltava antes da hora e o forte nunca saía; com o gladiador virando sozinho para quem está atrás, isso aparecia)
  if (f >= 40 && f < 70 && s.heroi.segurandoDesde !== null) return { golpe: true };
  const b = bater(s, k);
  if (b.golpe === undefined) return b;
  if (f < 40) return { golpe: f % 14 < 2 };
  if (f < 80) return { golpe: f < 70 };
  if (f < 120) return { pular: f < 83, golpe: f > 95 && f < 98 };
  return { esquiva: f < 122, golpe: f > 125 && f < 128 };
};
/** Defende na hora certa: aperta quando o tiro (ou o golpe) chega perto. */
const defenderNaHora: Robo = (s) => {
  const h = s.heroi;
  const tiro = s.projeteis.some((p) => p.de === 'inimigo' && Math.abs(p.x - h.x) < 1.6 && Math.sign(p.vx) === -Math.sign(p.x - h.x || 1));
  const golpe = s.inimigos.some((i) => i.estado === 'ataca' && Math.abs(i.x - h.x) < 2.6);
  return { defesa: tiro || golpe };
};

/** Carrega o GOLPE CARREGADO até encher e solta; quando vem tiro, larga e defende (apanhar carregando perde a carga). */
const carregarEntreTiros: Robo = (s) => {
  const h = s.heroi;
  if (defenderNaHora(s, 0).defesa) return { defesa: true };
  // cansado ou logo depois da defesa perfeita (o golpe ali vira contra-ataque): espera
  if (h.cansado || h.folego < 45 || (s.t < h.devolverAte && h.segurandoDesde === null)) return {};
  // (a página voa com qualquer carga: solta logo)
  const carregou = h.carregandoDesde != null && s.t - h.carregandoDesde > 0.3;
  return { golpe: !carregou };
};

describe('os 36 treinos da forja', () => {
  it('todo nível da árvore tem o seu treino, e a luta do treino já vem com o nível novo', () => {
    for (const a of Object.values(ARVORES))
      for (const no of a.nos) {
        expect(TREINOS[no.id], no.id).toBeTruthy();
        const s = montarTreino(save(), no.id);
        const quem = no.id.split('.')[0] as 'cassius';
        expect(s.arvore?.[quem]?.poderes, no.id).toContain(no.id);
        expect(s.naoPerde).toBe(true);
        expect(s.equipe).toEqual([quem]);
        // os bonecos levantam de novo (menos nas provas de vencer)
        expect(!!s.renasce, no.id).toBe(!TREINOS[no.id]!.meta.vencer);
      }
  });

  it('quem cai levanta de novo (o treino só acaba na meta)', () => {
    let s = montarTreino(save(), 'cassius.livros.3');
    s = { ...s, inimigos: s.inimigos.map((i) => ({ ...i, vida: 0, estado: 'morto' as const })) };
    for (let k = 0; k < 120; k++) s = passoAcao(s, SEM_ENTRADA, DT);
    expect(s.fim).toBeNull();
    expect(s.inimigos.filter((i) => i.estado !== 'morto').length).toBe(2);
  });

  it('Cassius, Chuva de pedras: 6 defesas perfeitas', () => {
    expect(jogar('cassius.escudo.1', defenderNaHora).feitos).toBeGreaterThanOrEqual(6);
  });
  it('Cassius, Arqueiros de palha: devolve 5 tiros', () => {
    expect(jogar('cassius.escudo.2', defenderNaHora).feitos).toBeGreaterThanOrEqual(5);
  });
  it('Cassius, A fila: 5 bonecos numa investida só', () => {
    const r = jogar('cassius.gladio.3', (_s, k) => {
      const t = k * DT;
      if (t < 1.5) return {};
      return { dir: true, golpe: t > 2.0 && t < 2.05 };
    }, 4);
    expect(r.feitos).toBeGreaterThanOrEqual(5);
  });
  it('Cassius, Escudos de madeira: quebra o escudo de 3 com o golpe carregado', () => {
    const r = jogar('cassius.gladio.2', (s, k) => {
      const i = perto(s);
      if (!i) return {};
      const d = i.x - s.heroi.x;
      if (Math.abs(d) > 1.3) return d > 0 ? { dir: true } : { esq: true };
      return { golpe: k % 90 < 70 };
    });
    expect(r.feitos).toBeGreaterThanOrEqual(3);
  });
  it('Cassius, A prova do Brutus: dá para vencer', () => {
    const r = jogar('cassius.final.3', bater, 200);
    expect(r.s.fim, `Brutus com ${r.s.inimigos[0]?.vida} de vida em ${r.s.t.toFixed(0)}s`).toBe('vitoria');
  });
  it('Octavius, Dois de uma vez: prende dois com uma rede só, 3 vezes', () => {
    // a rede sai no botão de defesa: joga quando os dois estão a menos de 6
    const r = jogar('octavius.rede.3', (s, k) => {
      const i = perto(s);
      const d = (i?.x ?? 0) - s.heroi.x;
      return { defesa: Math.abs(d) < 6 && k % 40 < 2, ...(Math.sign(d) !== s.heroi.dir ? (d > 0 ? { dir: true } : { esq: true }) : {}) };
    });
    expect(r.feitos).toBeGreaterThanOrEqual(3);
  });
  it('Octavius, A chuva: 6 bonecos numa chuva de barris só', () => {
    expect(jogar('octavius.final.2', (_s, k) => ({ especial: k === 30 }), 5).feitos).toBeGreaterThanOrEqual(6);
  });
  it('Helios, A fila de bonecos: 5 num feixe só', () => {
    // segura o golpe até a barra encher e solta: com o poder, o raio vira o FEIXE
    const r = jogar('helios.luz.2', (_s, k) => ({ golpe: k % 120 < 70 }));
    expect(r.feitos).toBeGreaterThanOrEqual(5);
  });
  it('Helios, As tochas: as quatro antes da vela acabar', () => {
    // anda de tocha em tocha (a mais perto que ainda está apagada) e acende com o golpe
    const acesas = new Set<string>();
    const r = jogar('helios.luz.3', (s, k) => {
      for (const e of s.eventos) if (e.tipo === 'meta' && e.texto?.includes('tocha-')) acesas.add(e.texto.split('|')[1]!);
      const alvo = s.aderecos.filter((a) => !acesas.has(a.id)).sort((a, b) => Math.abs(a.x - s.heroi.x) - Math.abs(b.x - s.heroi.x))[0];
      if (!alvo) return {};
      const d = alvo.x - s.heroi.x;
      if (Math.abs(d) > 1) return d > 0 ? { dir: true } : { esq: true };
      return { golpe: k % 12 < 2, ...(Math.sign(d) !== s.heroi.dir ? (d > 0 ? { dir: true } : { esq: true }) : {}) };
    }, 30);
    expect(r.feitos).toBe(4);
  });
  it('Helios, Os espetos: quica em 4 bonecos', () => {
    const r = jogar('helios.lanca.2', (s, k) => {
      const i = perto(s);
      const d = (i?.x ?? 0) - s.heroi.x;
      if (s.heroi.noChao) return Math.abs(d) > 1.5 ? (d > 0 ? { dir: true } : { esq: true }) : { pular: k % 20 < 3 };
      return { golpe: s.heroi.vy < 0 && k % 6 < 2, ...(Math.abs(d) > 0.3 ? (d > 0 ? { dir: true } : { esq: true }) : {}) };
    });
    expect(r.feitos).toBeGreaterThanOrEqual(4);
  });
  it('Helios, Pelas costas: esquiva e bate nas costas 5 vezes', () => {
    const r = jogar('helios.sombra.3', (s, k) => {
      const i = perto(s);
      const d = (i?.x ?? 0) - s.heroi.x;
      if (Math.abs(d) > 3) return d > 0 ? { dir: true } : { esq: true };
      const f = k % 50;
      return { esquiva: f < 2, golpe: f > 6 && f < 9 };
    });
    expect(r.feitos).toBeGreaterThanOrEqual(5);
  });
  it('Helios, Invisível: atravessa a sala durante o eclipse sem ser tocado', () => {
    const r = jogar('helios.final.2', (_s, k) => ({ especial: k === 5, dir: k > 10 }), 8);
    expect(r.maxX).toBeGreaterThanOrEqual(TREINOS['helios.final.2']!.meta.chegarX!);
  });

  it('Cassius, Alvos longe: 4 páginas sem passar da corda', () => {
    const r = jogar('cassius.livros.2', carregarEntreTiros, 60);
    expect(r.feitos).toBeGreaterThanOrEqual(4);
  });
  it('Cassius, Debaixo da chuva: atravessa com a muralha que anda', () => {
    const r = jogar('cassius.final.1', (_s, k) => ({ especial: k === 5, dir: k > 20 }), 10);
    expect(r.maxX).toBeGreaterThanOrEqual(16);
  });
  it('Octavius, Um barril, quatro bonecos: 4 numa reação em cadeia', () => {
    const r = jogar('octavius.planos.3', (s, k) => {
      const d = 8.5 - s.heroi.x;
      if (Math.abs(d) > 1) return d > 0 ? { dir: true } : { esq: true };
      return { golpe: k % 30 < 2 };
    }, 30);
    expect(r.feitos).toBeGreaterThanOrEqual(4);
  });
  it('Octavius, Atravessar a piscina: fisga 3 postes com o arpão', () => {
    // o arpão é o golpe forte (segurar) do Octavius
    const r = jogar('octavius.tridente.2', (_s, k) => ({ golpe: k % 60 < 30, dir: k % 60 === 59 }), 30);
    expect(r.feitos).toBeGreaterThanOrEqual(3);
  });
  it('Octavius, O laço: 3 ratos presos no laço', () => {
    const r = jogar('octavius.planos.2', (_s, k) => ({ esquiva: k % 240 < 2 }), 60);
    expect(r.feitos).toBeGreaterThanOrEqual(3);
  });
  it('Helios, Engana o Brutus: ele bate na sombra 3 vezes', () => {
    const r = jogar('helios.sombra.2', (s, k) => {
      const i = perto(s);
      const ataca = !!i && (i.estado === 'aviso' || i.estado === 'ataca') && Math.abs(i.x - s.heroi.x) < 3;
      return { esquiva: ataca && k % 20 < 2 };
    }, 60);
    expect(r.feitos).toBeGreaterThanOrEqual(3);
  });
  it('Helios, Atrás da corda: 5 acertos de longe com a lança', () => {
    const r = jogar('helios.lanca.1', (s, k) => {
      const i = perto(s);
      const d = (i?.x ?? 99) - s.heroi.x;
      return d < 2.6 ? { golpe: k % 14 < 2 } : {};
    }, 60);
    expect(r.feitos).toBeGreaterThanOrEqual(5);
  });
  it('Helios, No escuro: derruba 4 guardas cegos', () => {
    const r = jogar('helios.final.1', (s, k) => ({ ...bater(s, k), especial: s.heroi.animo >= 100 && k % 30 === 0 }), 90);
    expect(r.feitos).toBeGreaterThanOrEqual(4);
  });

  // defende na hora e, logo depois, responde com o golpe (o contra)
  const contra: Robo = (s, k) => (s.t < s.heroi.devolverAte ? { golpe: k % 4 < 2 } : defenderNaHora(s, k));
  it('Cassius, O Brutus ataca: 5 contra-golpes', () => {
    expect(jogar('cassius.escudo.3', contra, 90).feitos).toBeGreaterThanOrEqual(5);
  });
  it('Cassius, O boneco que aprende: 4 golpes diferentes', () => {
    const r = jogar('cassius.livros.1', variado, 60);
    expect(r.feitos).toBeGreaterThanOrEqual(4);
  });
  it('Cassius, O boneco blindado: 5 no ponto fraco', () => {
    expect(jogar('cassius.livros.3', variado, 60).feitos).toBeGreaterThanOrEqual(5);
  });
  it('Cassius, Cercado: o giro do fim da sequência acerta 4 vezes', () => {
    expect(jogar('cassius.gladio.1', (_s, k) => ({ golpe: k % 12 < 2 }), 40).feitos).toBeGreaterThanOrEqual(4);
  });
  it('Cassius, O desabamento: 4 derrubados pelos livros', () => {
    expect(jogar('cassius.final.2', (s) => ({ especial: s.heroi.animo >= 100 && s.inimigos.filter((i) => i.estado !== 'morto' && i.x - s.heroi.x > 0.3 && i.x - s.heroi.x < 4).length >= 4 }), 30).feitos).toBeGreaterThanOrEqual(4);
  });
  it('Octavius, Os ratos fugiram: 5 presos na rede', () => {
    const r = jogar('octavius.rede.1', (s, k) => {
      const d = (perto(s)?.x ?? 0) - s.heroi.x;
      return { defesa: k % 40 < 2, ...(Math.sign(d) !== s.heroi.dir ? (d > 0 ? { dir: true } : { esq: true }) : {}) };
    }, 60);
    expect(r.feitos).toBeGreaterThanOrEqual(5);
  });
  it('Octavius, Para dentro do círculo: puxa 4', () => {
    const r = jogar('octavius.rede.2', (s, k) => {
      const d = (perto(s)?.x ?? 0) - s.heroi.x;
      return { defesa: k % 30 < 2, ...(Math.sign(d) !== s.heroi.dir ? (d > 0 ? { dir: true } : { esq: true }) : {}) };
    }, 60);
    expect(r.feitos).toBeGreaterThanOrEqual(4);
  });
  it('Octavius, Corrida das alavancas: 6 coisas antes da ampulheta', () => {
    const r = jogar('octavius.planos.1', (s, k) => {
      const alvo = [...s.aderecos].filter((a) => s.t >= a.prontoEm && a.armadoAte === undefined).sort((a, b) => Math.abs(a.x - s.heroi.x) - Math.abs(b.x - s.heroi.x))[0];
      if (!alvo) return {};
      const d = alvo.x - s.heroi.x;
      if (Math.abs(d) > 0.9) return d > 0 ? { dir: true } : { esq: true };
      return { golpe: k % 12 < 2, ...(Math.sign(d) !== s.heroi.dir ? (d > 0 ? { dir: true } : { esq: true }) : {}) };
    }, 45);
    expect(r.feitos).toBeGreaterThanOrEqual(6);
  });
  it('Octavius, Por baixo do golpe: 5 rolagens na hora', () => {
    const r = jogar('octavius.tridente.1', (s, k) => {
      const i = perto(s);
      // (o ataque forte e o terrível: rola no fim do aviso amarelo/vermelho)
      const fimDoAviso = !!i?.pesado && i.pesado.fase === 'aviso' && i.pesado.ate - s.t < 0.08;
      return { esquiva: fimDoAviso || (!!i && i.estado === 'ataca' && !i.pesado && Math.abs(i.x - s.heroi.x) < 2.6 && k % 8 < 2) };
    }, 90);
    expect(r.feitos).toBeGreaterThanOrEqual(5);
  });
  it('Octavius, Rede e tridente: prende e finaliza 5 vezes', () => {
    const r = jogar('octavius.tridente.3', (s, k) => {
      const i = perto(s);
      const d = (i?.x ?? 0) - s.heroi.x;
      if (i && s.t >= i.presoAte) return { defesa: k % 30 < 2, ...(Math.sign(d) !== s.heroi.dir ? (d > 0 ? { dir: true } : { esq: true }) : {}) };
      return bater(s, k);
    }, 90);
    expect(r.feitos).toBeGreaterThanOrEqual(5);
  });
  it('Octavius, No alvo: 3 barris nos bonecos (com a mira)', () => {
    const r = jogar('octavius.final.1', (s, k) => ({ especial: s.heroi.animo >= 100 && k % 20 === 0, golpe: (s.heroi.miraAte ?? 0) > s.t && k % 10 < 2 }), 60);
    expect(r.feitos).toBeGreaterThanOrEqual(3);
  });
  it('Octavius, A prova do Brutus: Brutus e dois aprendizes', () => {
    expect(jogar('octavius.final.3', bater, 300).s.fim).toBe('vitoria');
  });
  it('Helios, Cegar e passar: cega 3 guardas', () => {
    expect(jogar('helios.luz.1', defenderNaHora, 60).feitos).toBeGreaterThanOrEqual(3);
  });
  it('Helios, Armadura de bronze: vence os blindados', () => {
    expect(jogar('helios.lanca.3', bater, 200).s.fim).toBe('vitoria');
  });
  it('Helios, O corredor: atravessa sem apanhar', () => {
    const r = jogar('helios.sombra.1', (s, k) => {
      const i = s.inimigos.find((x) => x.estado !== 'morto' && x.x > s.heroi.x && x.x - s.heroi.x < 2.4);
      return i ? { esquiva: k % 6 < 2, dir: true } : { dir: true };
    }, 20);
    expect(r.maxX).toBeGreaterThanOrEqual(18.5);
  });
  it('Helios, A prova do Brutus no escuro', () => {
    expect(jogar('helios.final.3', bater, 300).s.fim).toBe('vitoria');
  });
});
