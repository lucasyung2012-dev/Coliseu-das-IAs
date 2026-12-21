import { ANIMO_MAX, CARGA_CHEIA, CARREGADO, dentroDoOval, ehIntervalo, passoAcao, SEM_ENTRADA, vezesVisto, type Entrada, type EstadoAcao, type Inimigo } from '@/game/acao/motor';
import { dentroDaArea } from '@/game/acao/ataquesProprios';
import { escolherVantagem, montarOndas, ondaDaLista, opcoesDoIntervalo } from '@/game/historia/ondasColiseu';
import { criarSaveUnica, type SaveHistoria } from '@/game/historia/saves';

/**
 * OS JOGADORES-ROBÔ DAS ONDAS (20/12/2026): jogam as Ondas com o motor de verdade, sem tela, para medir a curva
 * de dificuldade. Três jeitos de jogar e dois "truques" (repetir uma coisa só):
 * - fraco: anda até o inimigo mais perto e aperta golpe sem parar;
 * - medio: o mesmo, e segura a defesa virado para quem avisou (golpe, tiro ou desenho no chão);
 * - bom: sai do desenho no chão andando (ou esquivando, ou pulando o anel), defende na hora certa,
 *   descansa quando o fôlego acaba e solta o especial;
 * - queda: só pula e bate no ar (o truque de que o Lucas reclamou);
 * - forte: só segura e solta o golpe forte.
 * - iniciante (21/12/2026): quem está começando: anda até o inimigo e aperta GOLPE, ESCUDO ou ESQUIVA ao acaso;
 *   percebe o aviso tarde e só às vezes levanta o escudo (quase nunca na hora certa), às vezes fica parado sem
 *   saber o que fazer e não chega tão perto quanto devia.
 * Cada robô demora um pouco para reagir (um tempo que varia com a semente), então a mesma onda dá resultados diferentes.
 */
export type Habilidade = 'fraco' | 'medio' | 'bom' | 'queda' | 'forte' | 'iniciante' | 'leitor' | 'spam' | 'spamAr' | 'carregado';
/**
 * Os robôs que LEEM o inimigo (21/12/2026, os três tipos de ataque e a memória nova). Todos defendem igual ao "bom"
 * e ainda leem o ATAQUE FORTE (amarelo: defesa na hora certa) e o GOLPE TERRÍVEL (vermelho: pula ou sai de perto);
 * muda só o jeito de bater:
 * - leitor: varia (sequência, golpe no ar, golpe carregado) olhando o que o inimigo já viu, e guarda o golpe
 *   carregado para quando ele está tonto ou cansado;
 * - spam: só a sequência, sem parar; spamAr: só pula e bate no ar; carregado: só o golpe carregado (cheio).
 */
const LEEM: Habilidade[] = ['leitor', 'spam', 'spamAr', 'carregado'];
export const HABILIDADES: Habilidade[] = ['fraco', 'medio', 'bom'];
export const TRUQUES: Habilidade[] = ['queda', 'forte'];

export const DT = 1 / 30;

/** Um número aleatório que se repete com a mesma semente (mulberry32). */
export function sorteio(semente: number) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const vivo = (i: Inimigo) => i.estado !== 'morto' && i.tipo !== 'boneco' && i.vida > 0;
const dist = (ax: number, az: number, bx: number, bz: number) => Math.hypot(ax - bx, az - bz);

interface Ameaca {
  chave: string;
  /** De onde vem (para virar a defesa). */
  x: number;
  /** Quando bate. */
  em: number;
  /** Desenho no chão em que ele está dentro (dá para sair andando). */
  area?: boolean;
  pula?: boolean;
}

/** O que está para acertar o gladiador agora. */
function ameacas(s: EstadoAcao): Ameaca[] {
  const h = s.heroi;
  const hz = h.z ?? 0;
  const out: Ameaca[] = [];
  for (const i of s.inimigos) {
    if (!vivo(i)) continue;
    if (i.golpe === 'proprio' && i.areas) {
      for (const [k, a] of i.areas.entries()) {
        if (a.feito || i.acertou) continue;
        if (!dentroDaArea(a, h.x, hz)) continue;
        out.push({ chave: `${i.id}|${a.desde}|${k}`, x: a.forma === 'circulo' ? a.x : i.x, em: a.em, area: true, pula: a.pula });
      }
      continue;
    }
    const d = dist(i.x, i.z ?? 0, h.x, hz);
    if ((i.estado === 'aviso' || i.estado === 'ataca') && d < (i.gen?.chefe || i.chefe ? 5 : 3.6)) {
      out.push({ chave: `${i.id}|${i.vez}|${i.estado === 'aviso' ? i.estadoAte.toFixed(2) : 'a'}`, x: i.x, em: i.estado === 'aviso' ? i.estadoAte : s.t });
    }
    if (i.varre && !i.varre.acertou) out.push({ chave: `${i.id}|varre|${i.varre.ate}`, x: i.varre.x, em: s.t + Math.abs(i.varre.x - h.x) / Math.max(1, Math.abs(i.varre.vx)), pula: !i.varre.alto });
  }
  for (const p of s.projeteis) {
    if (p.de !== 'inimigo') continue;
    const pz = p.z ?? hz;
    const d = dist(p.x, pz, h.x, hz);
    if (d > 5) continue;
    // vindo para cá?
    const vem = (h.x - p.x) * p.vx + (hz - pz) * (p.vz ?? 0) > 0;
    if (!vem) continue;
    const vel = Math.max(1, Math.hypot(p.vx, p.vz ?? 0));
    out.push({ chave: `p${p.id}`, x: p.x, em: s.t + d / vel });
  }
  return out;
}

/** O lugar seguro mais perto (fora de todos os desenhos no chão que ainda vão cair). */
function lugarSeguro(s: EstadoAcao): { x: number; z: number } | null {
  const h = s.heroi;
  const hz = h.z ?? 0;
  const L = s.largura ?? 36;
  const P = s.profundo ?? 36;
  const areas = s.inimigos.flatMap((i) => (vivo(i) && i.golpe === 'proprio' && i.areas && !i.acertou ? i.areas.filter((a) => !a.feito) : []));
  if (!areas.some((a) => dentroDaArea(a, h.x, hz))) return null;
  let melhor: { x: number; z: number } | null = null;
  let nota = Infinity;
  for (const r of [1, 1.6, 2.3, 3.1, 4, 5.2]) {
    for (let k = 0; k < 16; k++) {
      const ang = (k / 16) * Math.PI * 2;
      const x = h.x + Math.cos(ang) * r;
      const z = hz + Math.sin(ang) * r;
      if (dentroDoOval(L, P, x, z, 1).fora) continue;
      if (areas.some((a) => dentroDaArea(a, x, z))) continue;
      if (r < nota) {
        nota = r;
        melhor = { x, z };
      }
    }
    if (melhor) return melhor;
  }
  return melhor;
}

/** Aponta as setas para (x, z). */
function andarPara(e: Entrada, s: EstadoAcao, x: number, z: number, folga = 0.25) {
  const h = s.heroi;
  const dx = x - h.x;
  const dz = z - (h.z ?? 0);
  e.dir = dx > folga;
  e.esq = dx < -folga;
  e.cima = dz > folga;
  e.baixo = dz < -folga;
}

/** Um robô: recebe o estado e devolve as teclas deste quadro. */
export function criarBot(hab: Habilidade, semente: number): (s: EstadoAcao) => Entrada {
  const r = sorteio(semente);
  // quanto tempo ele demora para perceber um aviso
  const reacao = () => (hab === 'bom' ? 0.12 : 0.22) + r() * (hab === 'bom' ? 0.12 : 0.22);
  const visto = new Map<string, number>();
  let segurando = 0;
  let tecla = false;
  let quadro = 0;
  // o bom percebe quando o chefão não está apanhando (precisa da coisa do cenário: espelho, barril de água...)
  let vidaChefe = -1;
  let mudouEm = 0;
  let cenarioAte = 0;
  // o iniciante: o que ele está apertando agora e até quando
  let acao: 'nada' | 'golpe' | 'defesa' | 'esquiva' = 'nada';
  let acaoAte = 0;
  // os que leem: o jeito de bater de agora e até quando
  let jeito: 'golpe' | 'ar' | 'forte' | 'correndo' | 'recua' | null = null;
  let afastou = false;
  let jeitoAte = 0;
  const le = LEEM.includes(hab);
  const ehBom = hab === 'bom' || le;
  return (s: EstadoAcao) => {
    quadro++;
    if (hab === 'iniciante') return iniciante(s);
    if (le) {
      const p = lerPesado(s);
      if (p) return p;
    }
    const e: Entrada = { ...SEM_ENTRADA, cima: false, baixo: false };
    const h = s.heroi;
    const hz = h.z ?? 0;
    const alvos = s.inimigos.filter((i) => vivo(i) && !i.escondido);
    alvos.sort((a, b) => dist(a.x, a.z ?? 0, h.x, hz) - dist(b.x, b.z ?? 0, h.x, hz));
    const alvo = alvos[0];
    const d = alvo ? dist(alvo.x, alvo.z ?? 0, h.x, hz) : Infinity;

    // as ameaças que ele já percebeu (cada uma só depois do tempo de reação)
    let perigo: Ameaca[] = [];
    if (hab === 'medio' || ehBom) {
      for (const a of ameacas(s)) {
        if (!visto.has(a.chave)) visto.set(a.chave, s.t + reacao());
        if (s.t >= visto.get(a.chave)!) perigo.push(a);
      }
      if (visto.size > 400) for (const k of [...visto.keys()].slice(0, 200)) visto.delete(k);
      perigo = perigo.sort((a, b) => a.em - b.em);
    }

    if (ehBom) {
      // o especial: com gente perto (ou um chefão)
      if (h.animo >= ANIMO_MAX && alvo && (alvos.filter((i) => dist(i.x, i.z ?? 0, h.x, hz) < 4).length >= 2 || alvo.gen?.chefe || alvo.chefe) && d < 4) {
        e.especial = !tecla;
        tecla = !tecla;
        return e;
      }
      const noChao = perigo.find((a) => a.area);
      if (noChao) {
        const falta = noChao.em - s.t;
        if (noChao.pula && falta < 0.25 && h.noChao && !h.cansado) {
          e.pular = true;
          return e;
        }
        const ok = lugarSeguro(s);
        if (ok) {
          andarPara(e, s, ok.x, ok.z, 0.05);
          if (falta < 0.3 && !h.cansado && s.t >= h.esquivaPronta) e.esquiva = quadro % 2 === 0;
          return e;
        }
        // não tem para onde fugir: defende virado para o golpe
        e.defesa = true;
        e.dir = noChao.x > h.x;
        e.esq = noChao.x < h.x;
        return e;
      }
      const golpe = perigo.find((a) => !a.area);
      if (golpe && golpe.em - s.t < 0.22) {
        if (golpe.pula && h.noChao && !h.cansado) {
          e.pular = true;
          return e;
        }
        e.defesa = true;
        e.dir = golpe.x > h.x + 0.05;
        e.esq = golpe.x < h.x - 0.05;
        return e;
      }
      // cansado: dá um passo para trás e respira
      if (h.cansado && alvo && d < 3) {
        andarPara(e, s, h.x + (h.x - alvo.x), hz + (hz - (alvo.z ?? 0)));
        return e;
      }
    }

    if (hab === 'medio' && perigo.length) {
      const a = perigo[0]!;
      if (a.em - s.t < 0.5) {
        e.defesa = true;
        e.dir = a.x > h.x + 0.05;
        e.esq = a.x < h.x - 0.05;
        return e;
      }
    }

    if (!alvo) {
      tecla = false;
      return e;
    }
    // anda até ele (o golpe de perto alcança uns 1,9 no chão; o empurrão de cada golpe afasta um pouco)
    const encosta = alvo.gen?.chefe || alvo.chefe ? 2 : 1.2;
    if (d > encosta) andarPara(e, s, alvo.x, alvo.z ?? 0);
    if (hab === 'queda') {
      // pula perto dele e bate lá em cima
      if (d < 2.6) {
        if (h.noChao) e.pular = quadro % 2 === 0;
        else if (h.vy < 2) {
          e.golpe = !tecla;
          tecla = !tecla;
        }
      }
      return e;
    }
    if (ehBom) {
      const chefe = s.inimigos.find((i) => vivo(i) && (i.gen?.chefe || i.chefe || i.tipo === 'fornalha' || i.tipo === 'arquivista' || i.tipo === 'leao'));
      if (chefe) {
        if (chefe.vida !== vidaChefe) {
          vidaChefe = chefe.vida;
          mudouEm = s.t;
        }
        // 5 segundos batendo nele sem tirar vida: vai usar a coisa do cenário mais perto que estiver pronta
        if (s.t - mudouEm > 5 && s.t > cenarioAte && s.aderecos.some((a) => s.t >= a.prontoEm)) {
          cenarioAte = s.t + 3;
          mudouEm = s.t + 3;
        }
        if (s.t < cenarioAte) {
          const a = s.aderecos.filter((x) => s.t >= x.prontoEm && x.armadoAte === undefined).sort((p, q) => dist(p.x, p.z ?? 0, h.x, hz) - dist(q.x, q.z ?? 0, h.x, hz))[0];
          if (a) {
            const da = dist(a.x, a.z ?? 0, h.x, hz);
            if (da > 0.9) andarPara(e, s, a.x, a.z ?? 0, 0.1);
            else {
              e.golpe = !tecla;
              tecla = !tecla;
            }
            if (da < 1.6 && quadro % 2 === 0) {
              e.golpe = !tecla;
              tecla = !tecla;
            }
            return e;
          }
          cenarioAte = 0;
        }
      } else vidaChefe = -1;
    }
    if (hab === 'bom' && alvo && d < 2.6) {
      // voando alto: pula e cai em cima (a queda pega em roda no chão e no ar)
      if (alvo.y > 1.6 && !alvo.golpe) {
        if (h.noChao && s.t >= (h.quedaPronta ?? 0) && !h.cansado) e.pular = quadro % 2 === 0;
        else if (!h.noChao && h.vy < 2) {
          e.golpe = !tecla;
          tecla = !tecla;
        }
        return e;
      }
      // com escudo ou armadura (o golpe comum quase não entra): segura o golpe forte
      if ((alvo.gen?.escudo || alvo.gen?.familia === 'mirmilao' || alvo.gen?.familia === 'escudeiro') && alvo.estado !== 'atordoado' && !h.cansado && d < 1.9) {
        segurando += DT;
        e.golpe = segurando < 0.42;
        if (segurando > 0.5) segurando = 0;
        return e;
      }
    }
    if (le) return bater(s, e, alvo, d);
    if (hab === 'forte') {
      if (d < 2.4) {
        segurando += DT;
        e.golpe = segurando < 0.42;
        if (segurando > 0.5) segurando = 0;
      } else segurando = 0;
      return e;
    }
    if (d < (alvo.gen?.chefe || alvo.chefe ? 2.8 : 1.9)) {
      e.golpe = !tecla;
      tecla = !tecla;
    }
    return e;
  };
  /** O ATAQUE FORTE (amarelo) e o GOLPE TERRÍVEL (vermelho) de quem está perto: o que fazer agora (ou nada). */
  function lerPesado(s: EstadoAcao): Entrada | null {
    const h = s.heroi;
    const hz = h.z ?? 0;
    const i = s.inimigos.find((x) => vivo(x) && x.pesado && !x.pesado.acertou && dist(x.x, x.z ?? 0, h.x, hz) < 6);
    const p = i?.pesado;
    if (!i || !p) return null;
    // percebe o brilho depois do tempo de reação (como os outros avisos)
    // (cada golpe pesado remarca o próximo: forteEm e terrivelEm mudam, então a chave é de um golpe só)
    const chave = `pesado|${i.id}|${i.forteEm}|${i.terrivelEm}`;
    if (!visto.has(chave)) visto.set(chave, s.t + reacao());
    if (s.t < visto.get(chave)!) return null;
    jeito = null;
    segurando = 0;
    const e: Entrada = { ...SEM_ENTRADA, cima: false, baixo: false };
    const d = dist(i.x, i.z ?? 0, h.x, hz);
    const falta = p.fase === 'aviso' ? p.ate - s.t : 0;
    if (p.tipo === 'terrivel') {
      // contra o golpe no ar: fica no chão e sai de perto; no chão: pula bem na hora (ou sai de perto, se dá tempo)
      if (p.alto || (falta > 0.5 && d < 4.2)) {
        andarPara(e, s, h.x + (h.x - i.x || 1) * 3, hz);
        return e;
      }
      if (falta < 0.22 && h.noChao) e.pular = true;
      return e;
    }
    // o forte: a defesa na hora certa (quando o golpe vai chegar: o fim do aviso e o passo até encostar)
    const chega = falta + Math.max(0, d - 2.1) / 7;
    if (chega < 0.1) {
      e.defesa = true;
      e.dir = i.x > h.x + 0.05;
      e.esq = i.x < h.x - 0.05;
    }
    return e;
  }
  /** Os que leem: o jeito de bater de cada um. */
  function bater(s: EstadoAcao, e: Entrada, alvo: Inimigo, d: number): Entrada {
    const h = s.heroi;
    const perto = d < (alvo.gen?.chefe || alvo.chefe ? 2.6 : 1.8);
    const tonto = alvo.estado === 'atordoado' && alvo.estadoAte - s.t > CARGA_CHEIA + 0.3;
    const podeCarregar = !h.cansado && h.folego >= CARREGADO.folego + 5;
    // segurando o carregado: solta quando enche (ou se o inimigo acordou)
    if (h.segurandoDesde !== null && (jeito === 'forte' || hab === 'carregado')) {
      const cheio = h.carregandoDesde != null && s.t - h.carregandoDesde >= CARGA_CHEIA;
      e.golpe = !cheio;
      if (cheio) jeito = null;
      return e;
    }
    if (hab === 'carregado') {
      if (perto && podeCarregar) e.golpe = true;
      return e;
    }
    if (hab === 'spam') {
      if (perto) {
        e.golpe = !tecla;
        tecla = !tecla;
      }
      return e;
    }
    if (hab === 'spamAr') {
      if (d < 2.6) {
        if (h.noChao) e.pular = quadro % 2 === 0;
        else if (h.vy < 2) {
          e.golpe = !tecla;
          tecla = !tecla;
        }
      }
      return e;
    }
    // o leitor: depois da defesa na hora certa, o contra-ataque (não conta na memória)
    if (s.t < h.devolverAte && perto && jeito !== 'forte') {
      e.golpe = !tecla;
      tecla = !tecla;
      return e;
    }
    if (jeito && s.t >= jeitoAte) jeito = null;
    // tonto: bate (tonto não defende nada); tonto por bastante tempo, o golpe carregado
    if (alvo.estado === 'atordoado' && jeito !== 'forte') {
      if (tonto && podeCarregar) {
        jeito = 'forte';
        jeitoAte = s.t + 2;
      } else if (perto) {
        e.golpe = !tecla;
        tecla = !tecla;
        return e;
      }
    }
    // escolhe o jeito que o inimigo menos viu
    if (!jeito) {
      const ops = (['golpe', 'correndo', 'ar'] as const).filter((j) => vezesVisto(s, j) < 2);
      if (podeCarregar && vezesVisto(s, 'forte') === 0) ops.push('forte' as never);
      jeito = ops.length ? [...ops].sort((a, b) => vezesVisto(s, a) - vezesVisto(s, b))[0]! : 'recua';
      afastou = false;
      jeitoAte = s.t + (jeito === 'golpe' ? 0.6 : jeito === 'ar' ? 0.9 : jeito === 'recua' ? 0.8 : jeito === 'correndo' ? 2.5 : 2);
    }
    if (jeito === 'recua') {
      // sem jeito novo: dá um passo para trás e espera ele esquecer (ou se abrir)
      if (d < 2.4) andarPara(e, s, h.x + (h.x - alvo.x || 1) * 2, h.z ?? 0);
      return e;
    }
    if (jeito === 'correndo') {
      // afasta um pouco e volta correndo (o golpe correndo)
      if (!afastou && d < 3.4) {
        andarPara(e, s, h.x + (h.x - alvo.x || 1) * 2, h.z ?? 0);
        return e;
      }
      afastou = true;
      andarPara(e, s, alvo.x, alvo.z ?? 0, 0);
      if (perto && h.correndoDesde !== null && s.t - h.correndoDesde >= 0.45) {
        e.golpe = true;
        jeito = null;
      }
      return e;
    }
    if (!perto) return e;
    if (jeito === 'forte') {
      e.golpe = true;
      return e;
    }
    if (jeito === 'ar') {
      if (h.noChao) e.pular = quadro % 2 === 0;
      else if (h.vy < 2) {
        e.golpe = !tecla;
        tecla = !tecla;
      }
      return e;
    }
    e.golpe = !tecla;
    tecla = !tecla;
    return e;
  }
  function iniciante(s: EstadoAcao): Entrada {
    const e: Entrada = { ...SEM_ENTRADA, cima: false, baixo: false };
    const h = s.heroi;
    const hz = h.z ?? 0;
    const alvo = s.inimigos.filter((i) => vivo(i) && !i.escondido).sort((a, b) => dist(a.x, a.z ?? 0, h.x, hz) - dist(b.x, b.z ?? 0, h.x, hz))[0];
    if (!alvo) return e;
    const d = dist(alvo.x, alvo.z ?? 0, h.x, hz);
    // percebe o aviso tarde (0,35 a 0,9 s) e, metade das vezes, levanta o escudo (segura um tempo)
    for (const a of ameacas(s)) {
      if (visto.has(a.chave)) continue;
      visto.set(a.chave, s.t);
      if (r() < 0.5) {
        acao = 'defesa';
        acaoAte = -(s.t + 0.35 + r() * 0.55);
      }
    }
    if (visto.size > 400) for (const k of [...visto.keys()].slice(0, 200)) visto.delete(k);
    // a defesa "marcada" (negativa) começa quando ele percebe
    if (acaoAte < 0 && s.t >= -acaoAte) acaoAte = s.t + 0.3 + r() * 0.4;
    if (acao === 'defesa' && acaoAte > s.t) {
      e.defesa = true;
      e.dir = alvo.x > h.x + 0.05;
      e.esq = alvo.x < h.x - 0.05;
      return e;
    }
    if (acaoAte >= 0 && s.t >= acaoAte) {
      acao = 'nada';
      // escolhe a próxima tecla ao acaso: muito GOLPE, um pouco de ESCUDO e de ESQUIVA
      const x = r();
      if (x < 0.22) {
        // fica parado olhando, sem saber o que fazer
        acaoAte = s.t + 0.5 + r() * 1;
      } else if (d < (alvo.gen?.chefe || alvo.chefe || alvo.tipo === 'leao' ? 3.2 : 2.6)) {
        const y = r();
        acao = y < 0.65 ? 'golpe' : y < 0.85 ? 'defesa' : 'esquiva';
        acaoAte = s.t + (acao === 'golpe' ? 0.1 : acao === 'defesa' ? 0.25 + r() * 0.3 : 0.07) + r() * 0.25;
      } else acaoAte = s.t + 0.1;
    }
    // não chega tão perto quanto devia (parte dos golpes pega no ar)
    const encosta = alvo.gen?.chefe || alvo.chefe || alvo.tipo === 'leao' ? 2.4 : 1.7;
    if (d > encosta && acao !== 'defesa' && acaoAte - s.t < 0.5) andarPara(e, s, alvo.x, alvo.z ?? 0);
    if (acao === 'golpe') {
      e.golpe = !tecla;
      tecla = !tecla;
    } else tecla = false;
    if (acao === 'defesa') e.defesa = true;
    if (acao === 'esquiva') {
      e.esquiva = !tecla;
      tecla = !tecla;
    }
    return e;
  }
}

export const saveDeTeste = (): SaveHistoria => ({ ...criarSaveUnica(new Date(2026, 11, 20)), teste: true, pecas: 0 });

/** A arena montada de cada onda (montar a fila inteira demora; o motor não mexe no estado que recebe). */
const montadas = new Map<number, EstadoAcao>();
export function arenaDaOnda(n: number): EstadoAcao {
  let s = montadas.get(n);
  if (!s) {
    s = montarOndas(saveDeTeste(), 'cassius', n);
    montadas.set(n, s);
  }
  return s;
}
export const esquecerArenas = () => montadas.clear();

/** A ordem em que os robôs gostam das cartas do intervalo. */
export const CARTAS_PREFERIDAS = ['vida', 'defesa', 'forca', 'cura', 'animo', 'folego'];
/**
 * As cartas que um jogador já teria chegando na onda n (uma por intervalo que passou), escolhidas como na ida
 * de verdade: a preferida entre as 3 que aparecem.
 */
export function cartasAte(n: number): string[] {
  const ja: string[] = [];
  for (let v = 1; v <= n; v++) {
    if (!ehIntervalo(v)) continue;
    const ops = opcoesDoIntervalo(v, ja);
    ja.push([...ops].sort((a, b) => CARTAS_PREFERIDAS.indexOf(a.id) - CARTAS_PREFERIDAS.indexOf(b.id))[0]!.id);
  }
  return ja;
}

export interface ResultadoOnda {
  venceu: boolean;
  tempo: number;
  /** A parte da vida máxima que ele perdeu (0 a 1; perdeu tudo = 1). */
  perdeu: number;
  motivo: 'venceu' | 'caiu' | 'tempo';
}

/** Uma onda só, com a vida cheia e as cartas que ele já teria (cartasAte; `vantagens: []` = sem cartas). */
export function jogarOnda(n: number, hab: Habilidade, semente: number, o: { limite?: number; save?: SaveHistoria; vantagens?: string[] } = {}): ResultadoOnda {
  let s = o.save ? montarOndas(o.save, 'cassius', n) : arenaDaOnda(n);
  for (const v of o.vantagens ?? cartasAte(n)) s = escolherVantagem({ ...s, intervalo: { onda: 0, desde: 0 } }, v);
  s = { ...s, proximaOndaEm: null };
  const bot = criarBot(hab, semente * 7 + n * 131 + 1);
  const limite = o.limite ?? 150;
  const max = s.heroi.vidaMax;
  const vida0 = s.heroi.vida;
  let t = 0;
  for (; t < limite; t += DT) {
    const antes = s.heroi.vida;
    s = passoAcao(s, bot(s), DT);
    if (s.fim === 'derrota') return { venceu: false, tempo: t, perdeu: 1, motivo: 'caiu' };
    // venceu: a vida de antes da cura do fim da onda
    if (s.onda > n) return { venceu: true, tempo: t, perdeu: Math.max(0, (vida0 - antes) / max), motivo: 'venceu' };
  }
  return { venceu: false, tempo: limite, perdeu: Math.max(0, (vida0 - s.heroi.vida) / max), motivo: 'tempo' };
}
export interface ResultadoSolo {
  venceu: boolean;
  tempo: number;
  /** Vida que ele tirou do gladiador por minuto de luta. */
  danoPorMinuto: number;
  /** A parte da vida dele que sobrou no fim (0 = caiu). */
  restou: number;
}
/** Um inimigo sozinho na arena contra o gladiador (com vida de sobra, para medir quanto ele bate e quanto aguenta). */
export function jogarSolo(id: string, hab: Habilidade, semente: number, limite = 90): ResultadoSolo {
  let n = 1;
  for (let k = 0; k < 60; k++) if (ondaDaLista(k).ids.includes(id)) {
    n = k;
    break;
  }
  let s = arenaDaOnda(n);
  const um = s.inimigos.filter((i) => i.id.startsWith(`onda-${id}-`)).slice(0, 1);
  // continua sendo as Ondas (a vez de atacar, os morcegos baixos...): para quando ele cai, antes da próxima onda
  s = { ...s, naoPerde: true, inimigos: um, proximaOndaEm: null, heroi: { ...s.heroi, vida: 99999, vidaMax: 99999 } };
  const bot = criarBot(hab, semente * 11 + id.length);
  let t = 0;
  let levou = 0;
  for (; t < limite; t += DT) {
    const antes = s.heroi.vida;
    s = passoAcao(s, bot(s), DT);
    levou += Math.max(0, antes - s.heroi.vida);
    if (s.inimigos.every((i) => !vivo(i)) || s.onda > n) break;
  }
  const max = um.reduce((a, i) => a + i.vidaMax, 0);
  const caiu = s.onda > n || s.inimigos.every((i) => !vivo(i));
  const resta = caiu ? 0 : s.inimigos.filter((i) => i.id === um[0]?.id).reduce((a, i) => a + Math.max(0, i.vida), 0);
  return { venceu: caiu, tempo: t, danoPorMinuto: (levou / Math.max(1, t)) * 60, restou: max ? resta / max : 0 };
}

export interface ResultadoIda {
  /** Quantas ondas venceu (o recorde da ida). */
  ondas: number;
  vantagens: string[];
  tempo: number;
}
/**
 * Uma ida inteira, do treino até cair (a vida passa de uma onda para a outra, como no jogo).
 * cartas = 'sim': escolhe a carta do intervalo (a preferida dele entre as 3); 'nao': o intervalo passa sem carta.
 */
export function jogarIda(hab: Habilidade, semente: number, cartas: 'sim' | 'nao', maxOndas = 40, limitePorOnda = 150): ResultadoIda {
  let s = arenaDaOnda(0);
  const bot = criarBot(hab, semente * 13 + 5);
  const ordem = CARTAS_PREFERIDAS;
  let t = 0;
  let desde = 0;
  let onda = 0;
  while (s.onda < maxOndas) {
    if (s.intervalo) {
      if (cartas === 'sim') {
        const ops = opcoesDoIntervalo(s.intervalo.onda, s.vantagens ?? []);
        const id = [...ops].sort((a, b) => ordem.indexOf(a.id) - ordem.indexOf(b.id))[0]!.id;
        s = escolherVantagem(s, id);
      } else s = { ...s, intervalo: undefined, proximaOndaEm: s.t + 1.6 };
    }
    s = passoAcao(s, bot(s), DT);
    t += DT;
    if (s.onda !== onda) {
      onda = s.onda;
      desde = t;
    }
    if (s.fim === 'derrota' || t - desde > limitePorOnda) break;
  }
  return { ondas: s.onda, vantagens: s.vantagens ?? [], tempo: t };
}
