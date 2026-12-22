import { angulosDoBraco, gradeGladiador, type QuadroGolpe } from '@/ui/pixel/sprites';
import type { IaId } from '@/game/personagens';
import { prefereMenosMovimento } from '@/ui/movimento';
import { Fragment, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import Icone from '@/ui/pixel/Icones';
import { chavesDoEvento, type MetaTreino as Objetivo } from '@/game/historia/treinos';
import { CHAVES_HABILIDADE, type Contagem } from '@/game/historia/desafios';
import { RegistroLuta } from './registroLuta';
import { HudNoQuadro } from '../coliseu/HudJogo';
import { Link } from 'react-router-dom';
import { GLADIADORES_ACAO, type Momento, type Quem } from '@/game/acao/golpes';
import { contaRecorde, type DificuldadeLuta, dificuldadeLuta, escolherDificuldadeLuta, NOMES_DIFICULDADE_LUTA, ofereceuFacil, perdeuLuta, venceuLuta } from '@/game/acao/dificuldade';
import { ANIMO_MAX, raioDoTerrivel, cargaDoHeroi, folegoMaxDe, MEMORIA, vezesVisto, grandao, RAIO_MURALHA, chaoEm, golpeDe, ovalDaArena, portoesDaArena, pecasDoFim, ONDAS, novaLutaAcao, novaLutaHistoria, passoAcao, SEM_ENTRADA, TROCA_RECARGA, type Entrada, type EstadoAcao, type Heroi, type Inimigo, type QualChefe } from '@/game/acao/motor';
import { INIMIGOS } from '@/game/historia/inimigos';
import { ARVORES } from '@/game/historia/arvore';
import { novaLuta, type EstadoLuta } from '@/game/historia/luta';
import type { Lugar } from '@/game/historia/roteiro';
import type { Expressao } from '@/ui/pixel/expressoes';
import { desbloquear, pararTodosOsSons } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../coliseu/Cenarios';
import { GladiadorVestido } from '../coliseu/PecaVestida';
import { CartaoDaRara, comEquipamentoDeTeste, EmblemaIcone, PecaIcone } from '../coliseu/CartaoEquipamento';
import { nomeDaRara } from '@/game/historia/arvore';
import { COR_DA_RARIDADE, raridadeDaRara } from '@/game/historia/extrasEquipamento';
import { FrenteArena, FundoArena } from './FundoArena';
import { A_ISO, ALCAPOES, alturaDoChao, B_ISO, BASE_ISO, ChaoIso, EstadioIso, fatia, noMundo } from './EstadioIso';
import { DURA_GESTO, DURA_SAIDA, poseDaSaida, poseDoGesto, saidaDe, type EfeitoDeSaida, type Saida } from '@/game/acao/saidaPortao';
import { BrilhoPerfeito, FaiscaDefesa, FaiscasAcerto, PreparoInimigo, RastroGolpe, SoltaInimigo } from './EfeitosGolpe';
import { batidaNaDefesa, poseDefesa } from './levantarDefesa';
import { VIVO_BALANCA, VIVO_PISCA } from '@/ui/pixel/sprites';
import { pausaDoAcerto, piscando, respiraQuadro } from '@/game/acao/animacao';
import EscudoCassius from './EscudoCassius';
import ListaGolpes from './ListaGolpes';
import { RedeOctavius } from './DefesasPixel';
import { AlvoBarril, BarrilPixel, LivrosDesabando, NoiteEclipse, PilhaLivros, TabuasVoando, TransicaoFundura } from './EfeitosEspecial';
import { Arquibancada, DegrausArena, FloresDaPlateia, MapaArena, ParedesArena, PortaoJaula } from './ArenaPalco';
import { DesenhoAdereco } from './Aderecos';
import { novaPlateia, passoPlateia, reacaoAgora, type GritoPlateia } from '@/game/acao/plateia';
import { CinemaEspecial, colunasDoInimigo, SONS_ENTRADA, SpriteInimigo } from '../coliseu/Luta';
import { apresentacaoDe, defIdDe, type Apresentacao } from '@/game/acao/entrada';
import { CHEFES_ACAO } from '@/game/acao/chefesAcao';
import { FAMILIAS, ULTIMO_RECURSO } from '@/game/acao/familias';
import { golpeDe as golpeProprio } from '@/game/acao/ataquesProprios';
import { escolherVantagem, montarOndas, nivelDasCartas, ondaDaLista, ONDAS_NA_FILA } from '@/game/historia/ondasColiseu';
import BarraPixel, { degraus, useFantasma } from '@/ui/pixel/BarraPixel';
import { corAviso, usePreferencias } from '@/ui/preferencias';
import { IntervaloOndas } from './IntervaloOndas';
import { criarSaveUnica } from '@/game/historia/saves';
import { AreaNoChao, TerrivelNoChao } from './AreaNoChao';
import { areaLivreDaTela, avisoDaVez, palavrasDaVez, PRIORIDADE, setaNaBeirada, type AvisoLuta } from '@/game/acao/filaAvisos';
import { DesenhoForma, FORMA_PILAR } from './Formas';
import { EntradaCinema } from './EntradaCinema';
import { usePausado } from '../coliseu/Pausa';
import { BalaoProfessor, useAulasDaLuta } from '../coliseu/Professor';
import { HudContexto } from '../coliseu/HudJogo';
import { marcarAula, type AulaLuta } from '@/game/historia/tutoriais';
import type { EventoLuta } from '@/game/historia/luta';

/**
 * O PROTÓTIPO DA LUTA DE AÇÃO, versão 2 (28/11/2026, pedido do Lucas: "tela mais limpa, personagens maiores,
 * animações suaves, golpes por combinação para os três, botões gostosos no iPad e no celular").
 * - A câmera acompanha o gladiador (só 10 de largura aparecem), então os personagens ficam grandes.
 * - O fundo tem camadas que andam em velocidades diferentes (profundidade).
 * - Cada gladiador é animado quadro a quadro: anda balançando, estica no pulo, amassa ao cair, inclina no
 *   golpe, gira no corte giratório, deixa rastro na investida e a tela treme na queda.
 * - No toque (iPad e celular), os controles ficam por cima da tela, transparentes: o direcional na esquerda
 *   e os botões em arco na direita. No celular em pé, pede para virar. No computador, só o teclado.
 */
/** A largura da vista: 10 perto; a câmera abre até 16 para mostrar você e o inimigo ao mesmo tempo. */
/** As falas de luta de cada gladiador (rascunho: o Lucas reescreve do jeito dele). */
/** A cor do nome da dificuldade no canto da luta. */
const COR_DIFICULDADE = { facil: '#9fe85a', normal: '#f4e2b4', dificil: '#ff7a5a' } as const;
/**
 * A LUTA, para contar as derrotas seguidas (FICOU DIFÍCIL?): o modo, o lugar e quem começou a luta. Nas Ondas, só o
 * treino conta (toda ida às Ondas acaba quando ele cai).
 */
export function chaveDaLuta(s: EstadoAcao, lugar?: string): string | null {
  if (s.semFim) return 'ondas-treino';
  const quem = [...new Set(s.inimigos.filter((i) => i.tipo !== 'boneco' && !i.copia && !i.id.startsWith('filhote') && !i.id.includes('-r')).map((i) => i.gen?.defId ?? i.chefe ?? i.tipo))].sort();
  return `${s.modo}:${lugar ?? ''}:${quem.join(',')}`;
}


const FALAS_DE_LUTA: Record<Quem, Record<'entrar' | 'perfeito' | 'cenario' | 'especial' | 'dano', string[]>> = {
  cassius: {
    entrar: ['Deixa comigo. Eu li sobre isso.', 'Capítulo um: não cair.'],
    perfeito: ['Está escrito!', 'Página doze: defender.', 'Previsível.'],
    cenario: ['Uma estante bem colocada vale mil golpes.', 'Física também é estudo.'],
    especial: ['MURALHA DE LIVROS!'],
    dano: ['Isso não estava no livro...', 'Anotado. Não vai se repetir.'],
  },
  octavius: {
    entrar: ['Minha vez. Tenho um plano.', 'Relaxa, eu tenho três planos.'],
    perfeito: ['Tudo conforme o plano.', 'Plano A funcionou!'],
    cenario: ['Plano B: barril!', 'Eu adoro quando um plano dá certo.', 'Pescaria!'],
    especial: ['PLANO B!'],
    dano: ['Ok... isso não era o plano.', 'Plano C. Plano C!'],
  },
  helios: {
    entrar: ['A luz entra em cena.', 'Fiquem atrás de mim. Ou na frente. Tanto faz.'],
    perfeito: ['A luz devolve.', 'Refletido!'],
    cenario: ['Que se faça luz!', 'Toda sombra tem um interruptor.'],
    especial: ['ECLIPSE!'],
    dano: ['Nem toda sombra é fácil...', 'Isso foi... escuro.'],
  },
};

// 29/11/2026, o Lucas: "os bonecos estão muito gigantes; se eu deixar o bicho no canto, não vejo a parede".
// A câmera mostra mais da arena (13 perto, até 19 longe): todo mundo um pouco menor e as paredes aparecem.
const VISTA_PERTO = 13;
const VISTA_LONGE = 19;
/** Quanto da PAREDE aparece quando você está no canto (o limite da arena fica à vista). */
const MARGEM = 1.6;
/** O tamanho de cada inimigo (em unidades da arena). */
const TAMANHO: Record<string, number> = { boneco: 0.9, incinerador: 2, rato: 1, pretoriano: 1.8, besteiro: 1.6, leao: 3.6, fornalha: 3.4, arquivista: 2.6 };
/** A LARGURA DO HERÓI na arena (em unidades) e o tamanho do pixel dele: o desenho do gladiador tem 46 colunas. */
const LARGURA_HEROI = 1.8;
const PX_HEROI = LARGURA_HEROI / Math.max(...gradeGladiador('claude', 0, 'normal').map((l) => l.length));
/** UMA GRADE SÓ (o Igor, artista de pixel: "o chefão é duas vezes mais grosso que o herói"): o tamanho do inimigo
 *  vira um múltiplo inteiro do pixel do herói (1x, 2x, 3x), o mais perto do tamanho que ele tinha. */
function naGradeDoHeroi(tamanho: number, colunas: number | null | undefined): number {
  if (!colunas) return tamanho;
  const vezes = Math.max(1, Math.round(tamanho / (colunas * PX_HEROI)));
  return colunas * PX_HEROI * vezes;
}
const CHAO = 17; // % da altura onde fica o chão
/** A ARENA NA DIAGONAL: quanto do chão cabe na tela, e como o chão vira tela (x vai para a direita e para cima; z para a esquerda e para cima). */
const VISTA_ISO = 30;
/** O espaço da linha dos controles do teclado embaixo da arena (a arena encolhe um pouco para ela caber na tela). */
const LINHA_TECLAS = '2.6rem';
/** Quantos inimigos faltam (os de pé e os que ainda vão chegar de reforço). */
/** O treino que não se perde fecha sozinho depois disto (segundos), se não foi feito antes. */
const TREINO_SEM_FIM = 150;
/** A frase quando a vida chega no mínimo num treino que não se perde. */
const FRASE_DE_PE = 'Ainda de pé! Esta luta você não perde: aprenda os golpes.'; // RASCUNHO
/** O respiro depois da apresentação (segundos em que os inimigos esperam). */
const RESPIRO = 1.5;
const quantosFaltam = (n: number) => `${n} ${n === 1 ? 'INIMIGO' : 'INIMIGOS'}`;
/** No toque: quanto da largura da tela fica para a luta (o resto, na direita, é dos botões). */
const UTIL_TOQUE = 0.74;

/** O que a plateia grita (rascunho: o Lucas reescreve do jeito dele). */
const GRITOS: Record<GritoPlateia, string[]> = {
  uhu: ['UHHH!', 'BRAVO!', 'DE NOVO!', 'ISSO!', 'VAI!', 'QUE GOLPE!', 'GLÓRIA!'],
  oh: ['OHHH!', 'AI!', 'LEVANTA!', 'AGUENTA!'],
  ola: ['ÊÊÊÊ!', 'ROMA!', 'MAIS UMA!', 'ÊÊÊ!'],
  chefao: ['UOOOOH!', 'OLHA O TAMANHO!', 'CUIDADO!', 'É AGORA!'],
};

/**
 * A AGENDA DA SAÍDA PELO PORTÃO (as Ondas): quem sai quando (um depois do outro; o chefão por último, com mais
 * tempo) e de onde (o portão mais perto do lugar dele, ou o alçapão, para os bichos da água).
 */
interface SaidaAgendada {
  saida: Saida;
  comeca: number;
  dura: number;
  de: { x: number; z: number };
}
function agendaDaSaida(inimigos: Inimigo[], ids: string[], L: number, P: number): Map<string, SaidaAgendada> {
  const m = new Map<string, SaidaAgendada>();
  const portoes = portoesDaArena(L, P);
  const alcapoes = ALCAPOES.map(([u, v]) => noMundo(L, P, u, v));
  const passo = Math.min(0.3, 1.5 / Math.max(1, ids.length - 1));
  ids.forEach((id, j) => {
    const i = inimigos.find((q) => q.id === id);
    if (!i) return;
    const saida = saidaDe(defIdDe(i));
    const z = i.z ?? 0;
    const perto = <T extends { x: number; z: number }>(l: T[]) => [...l].sort((a, b) => Math.hypot(a.x - i.x, a.z - z) - Math.hypot(b.x - i.x, b.z - z))[0]!;
    let de: { x: number; z: number };
    if (saida.jeito === 'alcapao') de = perto(alcapoes);
    else {
      const g = perto(portoes);
      de = { x: g.x + g.ix * 0.25, z: g.z + g.iz * 0.25 };
    }
    const chefao = INIMIGOS[defIdDe(i)]?.chefao;
    const comeca = chefao ? (ids.length - 1) * passo + 0.4 : j * passo;
    m.set(id, { saida, comeca, dura: DURA_SAIDA[saida.jeito] * (chefao ? 1.25 : 1), de });
  });
  return m;
}
const quantoDuraASaida = (ag: Map<string, SaidaAgendada>) => Math.max(1.7, ...[...ag.values()].map((a) => a.comeca + a.dura + DURA_GESTO + 0.35));

/** As cores e o jeito de cada efeito da saída pelo portão. */
const EFEITOS: Record<EfeitoDeSaida, { cores: string[]; jeito: 'sobe' | 'voa' | 'anel' | 'raio' | 'flutua'; tam: number; forma: 'bola' | 'quadrado' | 'losango' | 'tira' }> = {
  poeira: { cores: ['#d8c098', '#c0a478'], jeito: 'sobe', tam: 0.55, forma: 'bola' },
  vapor: { cores: ['#f4f4f4', '#d8dce4'], jeito: 'sobe', tam: 0.6, forma: 'bola' },
  fumaca: { cores: ['#5a3a6a', '#3a2a4a', '#8a4ad8'], jeito: 'sobe', tam: 0.6, forma: 'bola' },
  brasa: { cores: ['#ff8a3a', '#ffd04a', '#ff4a1a'], jeito: 'flutua', tam: 0.18, forma: 'quadrado' },
  faisca: { cores: ['#ffe060', '#fff6c0'], jeito: 'voa', tam: 0.14, forma: 'quadrado' },
  agua: { cores: ['#5ab0ff', '#9fd8ff'], jeito: 'voa', tam: 0.18, forma: 'bola' },
  pedra: { cores: ['#8a8a8a', '#b0a898'], jeito: 'voa', tam: 0.2, forma: 'quadrado' },
  terra: { cores: ['#6a4a2a', '#8a6a3a'], jeito: 'voa', tam: 0.22, forma: 'quadrado' },
  estrela: { cores: ['#ffe08a', '#fff6c0'], jeito: 'flutua', tam: 0.22, forma: 'losango' },
  luz: { cores: ['#fff0a0', '#ffd04a'], jeito: 'raio', tam: 0.12, forma: 'tira' },
  moeda: { cores: ['#f2c14e', '#e8a020'], jeito: 'voa', tam: 0.22, forma: 'bola' },
  folha: { cores: ['#4aa04a', '#7ac04a'], jeito: 'flutua', tam: 0.2, forma: 'losango' },
  som: { cores: ['#f4e2b4'], jeito: 'anel', tam: 1, forma: 'bola' },
  papel: { cores: ['#f4ecd8', '#d8ccb0'], jeito: 'flutua', tam: 0.26, forma: 'quadrado' },
  raio: { cores: ['#8adfff', '#ffffff'], jeito: 'raio', tam: 0.1, forma: 'tira' },
};
function EfeitoSaida({ efeito, vida, semente, left, bottom, kx, ky }: { efeito: EfeitoDeSaida; vida: number; semente: number; left: number; bottom: number; kx: number; ky: number }) {
  const e = EFEITOS[efeito];
  const L = vida;
  if (e.jeito === 'anel')
    return (
      <>
        {[0, 0.25, 0.5].map((d, k) => {
          const v = Math.max(0, L - d);
          if (v <= 0) return null;
          return <span key={k} className="pointer-events-none absolute block rounded-[50%] border-[0.4vmin]" style={{ left: `${left}%`, bottom: `${bottom + 1.2 * ky}%`, width: `${(0.6 + v * 3) * kx}%`, aspectRatio: '1.8 / 1', translate: '-50% 50%', borderColor: e.cores[0], opacity: 1 - v, zIndex: 34 }} />;
        })}
      </>
    );
  return (
    <>
      {Array.from({ length: 9 }, (_, k) => {
        const a = (k / 9) * Math.PI * 2 + semente;
        const r = ((semente * 31 + k * 17) % 10) / 10;
        let dx = 0;
        let dy = 0;
        let giro = 0;
        let tam = e.tam;
        let op = 1 - L;
        if (e.jeito === 'sobe') {
          dx = Math.cos(a) * (0.6 + r * 0.6) * L;
          dy = 0.2 + (0.6 + r) * L;
          tam = e.tam * (0.6 + L * 1.3);
          op = 0.75 * (1 - L);
        } else if (e.jeito === 'voa') {
          dx = Math.cos(a) * (0.8 + r) * L * 1.4;
          dy = 0.4 + (1.6 + Math.sin(a) * 0.6 + r) * L - 3 * L * L;
          giro = L * 720 * (r - 0.5);
          op = L > 0.7 ? (1 - L) / 0.3 : 1;
        } else if (e.jeito === 'flutua') {
          dx = Math.cos(a) * 0.7 * L + Math.sin(L * 10 + k) * 0.15;
          dy = 0.3 + (1 + r) * 1.3 * L;
          giro = Math.sin(L * 8 + k) * 40;
        } else {
          // raio: tiras que saem do meio
          dx = Math.cos(a) * (0.4 + L * 1.6);
          dy = 1 + Math.sin(a) * (0.3 + L * 1.2);
          giro = (-a * 180) / Math.PI;
          op = efeito === 'raio' ? (Math.floor(L * 20 + k) % 2 ? 1 : 0.2) * (1 - L) : 1 - L;
        }
        const cor = e.cores[k % e.cores.length]!;
        const forma = e.forma;
        return (
          <span
            key={k}
            className="pointer-events-none absolute block"
            style={{
              left: `${left + dx * kx}%`,
              bottom: `${bottom + dy * ky}%`,
              width: `${(forma === 'tira' ? 0.9 : tam) * kx}%`,
              aspectRatio: forma === 'tira' ? `${0.9 / tam} / 1` : '1 / 1',
              translate: '-50% 50%',
              rotate: `${giro + (forma === 'losango' ? 45 : 0)}deg`,
              borderRadius: forma === 'bola' ? '50%' : undefined,
              background: efeito === 'estrela' ? (L > 0.5 ? '#8a8a9a' : cor) : cor,
              boxShadow: efeito === 'brasa' || efeito === 'faisca' || efeito === 'luz' || efeito === 'raio' ? `0 0 1vmin ${cor}` : efeito === 'moeda' ? 'inset 0 0 0 0.25vmin #a86a10' : undefined,
              opacity: Math.max(0, op),
              zIndex: 34,
            }}
          />
        );
      })}
    </>
  );
}

/** O mapinha do Coliseu: a oval vista de cima (como na tela), você e eles. */
function MapaColiseu({ L, P, heroi, inimigos, nome }: { L: number; P: number; heroi: { x: number; z: number; cor: string }; inimigos: { id: string; x: number; z: number; chefe: boolean }[]; nome?: string }) {
  const o = ovalDaArena(L, P);
  // u para a direita, v para o fundo (em cima no mapinha)
  const pos = (x: number, z: number) => {
    const u = (x - o.cx - (z - o.cz)) * Math.SQRT1_2;
    const v = (x - o.cx + (z - o.cz)) * Math.SQRT1_2;
    return { left: `${50 + (u / o.ru) * 46}%`, top: `${50 - (v / o.rv) * 42}%` };
  };
  return (
    <div className="pointer-events-none absolute left-1/2 top-[13.5%] z-50 w-[17%] -translate-x-1/2">
      {nome && <p className="mb-[0.3vmin] text-center font-pixel text-[1.25vmin] tracking-wider text-[#f4e2b4]/80">{nome}</p>}
      <div className="relative aspect-[2.6/1] w-full rounded-[50%] border-[0.5vmin] border-[#b8a888]/80 bg-[#c9a26a]/45" style={{ boxShadow: 'inset 0 0 0 0.5vmin #6a5a4a88, 0 0 0 0.3vmin #000a' }}>
        {inimigos.map((i) => (
          <span key={i.id} className="absolute block -translate-x-1/2 -translate-y-1/2 rounded-sm border border-black" style={{ ...pos(i.x, i.z), width: i.chefe ? '1.8vmin' : '1vmin', height: i.chefe ? '1.8vmin' : '1vmin', background: '#ff3a3a', boxShadow: i.chefe ? '0 0 0.8vmin #ff3a3a' : undefined }} />
        ))}
        <span className="absolute block h-[1.4vmin] w-[1.4vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border-[0.25vmin] border-black" style={{ ...pos(heroi.x, heroi.z), background: heroi.cor }} />
      </div>
    </div>
  );
}
const sxIso = (x: number, z: number) => (x - z) * A_ISO;
const syIso = (x: number, z: number) => (x + z) * B_ISO;
/** Na diagonal, o gladiador fica nesta altura da tela (%). */

const TECLAS: Record<string, 'esq' | 'dir' | 'pular' | 'golpe' | 'defesa' | 'esquiva' | 'especial'> = {
  a: 'esq',
  arrowleft: 'esq',
  d: 'dir',
  arrowright: 'dir',
  w: 'pular',
  arrowup: 'pular',
  ' ': 'pular',
  j: 'golpe',
  k: 'defesa',
  l: 'esquiva',
  u: 'especial',
};
type Botao = (typeof TECLAS)[string];
/** A ARENA NA DIAGONAL (as Ondas): as teclas andam na direção da TELA (para cima na tela = para o fundo). */
const TELA_TECLA: Record<string, 'r' | 'l' | 'u' | 'd'> = { d: 'r', arrowright: 'r', a: 'l', arrowleft: 'l', w: 'u', arrowup: 'u', s: 'd', arrowdown: 'd' };
/**
 * A direção na tela vira a direção no chão: na diagonal, o chão anda (x) para a direita e para cima, e a fundura (z)
 * para a esquerda e para cima. Então direita na tela = x+ e z-; para cima na tela = x+ e z+.
 */
function telaParaChao(e: Entrada, sx: number, sy: number) {
  const dx = sx + sy;
  const dz = sy - sx;
  e.dir = dx > 0.3;
  e.esq = dx < -0.3;
  e.cima = dz > 0.3;
  e.baixo = dz < -0.3;
}
const TROCAS: Record<string, Quem> = { '1': 'cassius', '2': 'octavius', '3': 'helios' };
const ORDEM: Quem[] = ['cassius', 'octavius', 'helios'];
const ease3 = (x: number) => 1 - Math.pow(1 - x, 3);
const SONS: Partial<Record<string, Parameters<typeof tocar>[0]>> = { acerto: 'golpe', dano: 'dano', bloqueio: 'escudoMetal', perfeito: 'reflexo', esquivou: 'esquiva', especial: 'especial', caiu: 'vitoria', impacto: 'pesada', preso: 'plano', troca: 'selecionar', reflexo: 'reflexo', peca: 'tlin', semanimo: 'falha', espera: 'falha', tonto: 'riposta', descarregou: 'falha' };
/** OS TRÊS TIPOS DE ATAQUE: o som do ataque forte (amarelo) e o do golpe terrível (vermelho), diferentes do resto. */
const SOM_PESADO = { 1: 'guarda', 2: 'tambor' } as const;

/** No menu ESCOLHA A LUTA: as três lutas do Censor são variações (cada uma com uma regra a mais). */
const NOME_NO_MENU: Record<string, string> = {
  'censor-tita': 'O CENSOR, TITÃ',
  'censor-tita-octavius': 'O CENSOR, TITÃ: COM CORRENTES',
  'censor-tita-helios': 'O CENSOR, TITÃ: NO ESCURO',
};

const IA_DE: Record<Quem, IaId> = { cassius: 'claude', octavius: 'chatgpt', helios: 'gemini' };

/**
 * O BRAÇO DA ARMA QUADRO A QUADRO (19/12/2026, o Lucas: "golpes com mais quadros"). Antes eram 3 poses
 * (preparo, golpe, fim). Agora o braço gira de verdade, de 10 em 10 graus: puxa para trás no preparo, desce
 * passando um pouco do ponto (como uma mola) e volta devagar. Cada golpe tem o seu caminho:
 * o 1º corta de cima para baixo, o 2º volta de baixo para cima, o 3º e o devolver são estocadas retas,
 * o golpe forte puxa bem para trás antes. Apanhando, a arma cai e balança.
 */
function anguloDoBraco(h: Heroi, gq: ReturnType<typeof golpeDe> | null, t: number): QuadroGolpe | undefined {
  const ang = angulosDoBraco(IA_DE[h.quem]);
  if (!ang) return undefined;
  const q = (v: number) => Math.round(v / 10) * 10;
  if (t < h.feridoAte) {
    const resta = Math.max(0, Math.min(1, (h.feridoAte - t) / 0.35));
    return q(55 * resta + Math.sin(t * 38) * 12 * resta) || undefined;
  }
  if (!h.golpe || !gq) return undefined;
  const p = h.golpe.t;
  const macio = (k: number) => k * k * (3 - 2 * k);
  const sai = (k: number) => 1 - (1 - k) * (1 - k);
  const mola = (k: number) => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
  const m = h.golpe.momento;
  if (gq.queda) return h.golpe.caiu ? undefined : ang.segue;
  // a arma esticada (girando, correndo, atirando): puxa e fica esticada no ataque
  if (gq.ambos || gq.avanco || gq.tiro) {
    if (p < gq.antes) return q(ang.prepara * sai(p / Math.max(0.01, gq.antes)));
    if (p <= gq.antes + gq.ativo + gq.depois * 0.4) return ang.golpe;
    const k = macio(Math.min(1, (p - gq.antes - gq.ativo - gq.depois * 0.4) / Math.max(0.01, gq.depois * 0.6)));
    return q(ang.golpe * (1 - k)) || undefined;
  }
  // de onde para onde vai o braço em cada golpe
  const forte = m === 'forte';
  const estocada = m === 'seq3' || m === 'devolver';
  const de = m === 'seq2' ? ang.segue * 0.85 : estocada ? ang.prepara * 0.6 : ang.prepara * (forte ? 1.5 : 1);
  const ate = m === 'seq2' ? ang.prepara * 0.7 : estocada ? ang.golpe : ang.segue;
  if (p < gq.antes) return q(de * sai(p / Math.max(0.01, gq.antes))) || undefined;
  if (p <= gq.antes + gq.ativo) {
    const k = Math.min(1, (p - gq.antes) / Math.max(0.01, gq.ativo));
    return q(de + (ate - de) * mola(k));
  }
  const k = macio(Math.min(1, (p - gq.antes - gq.ativo) / Math.max(0.01, gq.depois)));
  return q(ate * (1 - k)) || undefined;
}

/** O contorno preto dos números da luta (dos quatro lados e a sombra), para ler em cima do fogo e do clarão. */
const CONTORNO_NUMERO = '0.35vmin 0.35vmin 0 #000, -0.2vmin 0 0 #000, 0.2vmin 0 0 #000, 0 -0.2vmin 0 #000, 0 0.2vmin 0 #000';

/** A pose do gladiador agora: deslocamento, giro e esticada (tudo calculado do estado, quadro a quadro). */
function pose(h: Heroi, t: number) {
  let dx = 0;
  let dy = 0;
  let rot = 0;
  let sx = 1;
  let sy = 1;
  let giroY = 0;
  const g = h.golpe ? golpeDe(h, h.golpe.momento) : null;
  // ANIMAÇÕES MAIS SUAVES (29/11/2026): curvas em vez de saltos. O golpe tem preparo (agacha e puxa para trás),
  // o ataque passa um pouquinho do ponto e volta (como uma mola) e a volta é macia. Apanhando, ele balança e assenta.
  const sai = (k: number) => 1 - (1 - k) * (1 - k); // começa rápido, termina devagar
  const mola = (k: number) => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2); // passa do ponto e volta
  const macio = (k: number) => k * k * (3 - 2 * k);
  if (t < h.feridoAte) {
    const resta = Math.max(0, Math.min(1, (h.feridoAte - t) / 0.35));
    // (19/12/2026) a pose de apanhou: joga o corpo para trás, encolhe e treme, e volta assentando
    rot = -18 * resta + Math.sin(t * 40) * 4 * resta;
    dx = -0.24 * resta;
    dy = 0.04 * resta;
    sx = 1 + 0.06 * resta;
    sy = 1 - 0.09 * resta;
  } else if (h.golpe && g) {
    const p = h.golpe.t;
    if (p < g.antes) {
      const k = sai(p / Math.max(0.01, g.antes));
      rot = -12 * k;
      dx = -0.06 * k;
      sx = 1 - 0.05 * k;
      sy = 1 - 0.04 * k;
    } else if (p <= g.antes + g.ativo) {
      const k = Math.min(1, (p - g.antes) / Math.max(0.01, g.ativo));
      const m = mola(k);
      rot = g.ambos ? 0 : -12 + 26 * m;
      dx = g.ambos ? 0 : 0.22 * m;
      sx = 1 + 0.08 * m;
      sy = 1 - 0.05 * m;
      if (g.ambos) giroY = macio(k) * 360;
    } else {
      const k = macio(Math.min(1, (p - g.antes - g.ativo) / Math.max(0.01, g.depois)));
      rot = 14 * (1 - k);
      dx = 0.22 * (1 - k);
      sx = 1 + 0.03 * (1 - k);
    }
    if (g.queda && !h.golpe.caiu) {
      sy = 1.12;
      sx = 0.9;
      rot = 0;
    }
    if (g.avanco && p >= g.antes && p <= g.antes + g.ativo) {
      sx = 1.12;
      sy = 0.92;
      rot = 6;
    }
  } else if (!h.noChao) {
    sy = h.vy > 0 ? 1.08 : 0.97;
    sx = h.vy > 0 ? 0.94 : 1.02;
    rot = h.vy > 0 ? -3 : 3;
  } else if (h.defendendo) {
    sy = 0.94;
    sx = 1.03;
    rot = -2;
  } else if (Math.abs(h.vx) > 0.5) {
    // andando: o passo sobe e desce macio, e ele inclina para a frente (mais quanto mais rápido)
    const passo = Math.sin(t * 13);
    dy = Math.abs(passo) * 0.08;
    rot = 3 + Math.min(4, Math.abs(h.vx) * 0.6) + passo * 1.2;
    sy = 1 - Math.abs(passo) * 0.035;
    sx = 1 + Math.abs(passo) * 0.015;
  } else {
    // parado: respira em 2 quadros (20/12/2026, pixel de verdade: o peito sobe 1 pixel e desce, sem esticar macio)
    const q = respiraQuadro(t);
    sy = q ? 1.021 : 1;
    sx = q ? 0.994 : 1;
  }
  const desdePouso = t - h.pousouEm;
  if (h.noChao && desdePouso < 0.14 && !h.golpe) {
    const k = 1 - desdePouso / 0.14;
    sy *= 1 - 0.12 * k;
    sx *= 1 + 0.1 * k;
  }
  return { dx, dy, rot, sx, sy, giroY };
}

/** O boneco de palha (no lugar do Brutus, que aparecia como "boneco de treino"). */
function BonecoDePalha() {
  return (
    <svg viewBox="0 0 24 40" className="block w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x="11" y="14" width="2" height="26" fill="#6a4220" />
      <rect x="6" y="9" width="12" height="18" fill="#d8b860" />
      <rect x="6" y="9" width="12" height="2" fill="#b89840" />
      <rect x="2" y="13" width="20" height="4" fill="#c8a850" />
      <rect x="9" y="15" width="6" height="6" fill="#c0283c" />
      <rect x="11" y="17" width="2" height="2" fill="#f0e6cc" />
      <rect x="8" y="2" width="8" height="7" fill="#d8b860" />
      <rect x="7" y="3" width="1" height="5" fill="#b89840" />
      <rect x="16" y="3" width="1" height="5" fill="#b89840" />
      <rect x="6" y="38" width="12" height="2" fill="#4a3018" />
    </svg>
  );
}

/** A arena também serve para as lutas da história (28/11/2026, "levar para a história"). */
/**
 * O AVISO DO MEIO (a fila de avisos): um de cada vez. A fase e a onda nova ficam grandes, sem caixa; o perigo vem
 * numa faixa com a borda acesa; o resto, numa caixinha. O emblema que agiu mostra o desenho dele.
 */
function AvisoDoMeio({ a, t }: { a: AvisoLuta; t: number }) {
  const cor = a.cor ?? '#f2c14e';
  const some = Number.isFinite(a.ate) ? Math.max(0, Math.min(1, (a.ate - t) / 0.3)) : 1;
  if (a.chave.startsWith('emblema:')) {
    // O EMBLEMA AGIU (16/12/2026, o Lucas: "destaca mais"): o desenho e o nome, na cor da raridade
    const rara = a.chave.split(':')[1]!;
    const corR = COR_DA_RARIDADE[raridadeDaRara(rara)];
    return (
      <span key={a.chave} className="aviso-meio-emblema flex items-center gap-[1vmin] whitespace-nowrap rounded-[0.6vmin] border-[0.5vmin] bg-[#120c1a]/90 py-[0.6vmin] pl-[0.6vmin] pr-[1.6vmin]" style={{ borderColor: corR, boxShadow: `0 0 0 0.3vmin #000, 0 0 2.4vmin ${corR}` }}>
        <EmblemaIcone rara={rara} className="w-[4.4vmin]" brilha={false} />
        <span className="flex flex-col items-start leading-none">
          <span className="font-pixel text-[1.5vmin] text-white/70">EMBLEMA:</span>
          <span className="font-pixel text-[2.4vmin]" style={{ color: corR, textShadow: '0.25vmin 0.25vmin 0 #000' }}>{a.texto}</span>
        </span>
      </span>
    );
  }
  const grande = a.chave.startsWith('fase-') || a.chave.startsWith('onda-') || a.chave.startsWith('troca-');
  if (grande || a.chave.startsWith('golpe-'))
    return (
      <span key={a.chave} className="aviso-meio whitespace-nowrap font-pixel leading-none" style={{ color: cor, fontSize: grande ? '5vmin' : '3.6vmin', textShadow: '0.4vmin 0.4vmin 0 #000, -0.2vmin -0.2vmin 0 #000', opacity: some }}>
        {a.texto}
      </span>
    );
  const perigo = a.prioridade >= PRIORIDADE.perigo;
  return (
    <span key={a.chave} className={`aviso-meio max-w-[80%] rounded font-pixel leading-snug ${perigo ? 'aviso-fundo border-[0.4vmin] bg-black/85 px-[1.6vmin] py-[0.7vmin]' : 'bg-black/80 px-[1.4vmin] py-[0.6vmin]'}`} style={{ color: perigo ? '#fff6e0' : cor, borderColor: perigo ? cor : undefined, fontSize: perigo ? 'max(11px, 2.3vmin)' : 'max(11px, 2.1vmin)', textShadow: '0.3vmin 0.3vmin 0 #000', opacity: some }}>
      {a.texto}
    </span>
  );
}

export interface PropsArena {
  /** A luta já montada (a da história). Sem isso, é o protótipo, com o menu de ondas e chefão. */
  inicial?: () => EstadoAcao;
  /** O cenário do lugar da história, lá atrás. */
  lugar?: Lugar;
  /** Treino: o que precisa fazer (os eventos que contam) e quantas vezes. */
  objetivo?: Objetivo;
  /** Sair sem terminar (o treino da forja: não gasta nada). */
  onSair?: () => void;
  /** Venceu (ou terminou o treino): quanto tempo levou. */
  onFim?: (r: { segundos: number; vidaPct: number; perfeitas: number; pecas: number; ondas?: number; dificuldade?: DificuldadeLuta }) => void;
  /** As Ondas do Coliseu: o recorde de antes (aparece em cima, do lado da onda de agora). */
  recorde?: number;
  /** Uma dica na tela agora (a onda de treino das Ondas), ou nada. */
  dica?: (s: EstadoAcao) => string | null;
  /** O prêmio raro desta luta (a peça rara do chefão), para mostrar no fim. */
  premio?: string;
  /** O id da peça rara do prêmio (para o cartão com a raridade, o poder e o extra). */
  premioRara?: string;
  /** A peça do chefão que cada gladiador veste (aparece no ombro). */
  vestidas?: Partial<Record<Quem, string>>;
  /** Caiu e vai tentar de novo (conta para a nota da plateia). */
  onCaiu?: () => void;
  /** OS TUTORIAIS (tutoriais.ts): alguém explica no canto e espera o jogador fazer. Cada uma, uma vez só. */
  aulas?: AulaLuta[];
  /** Uma aula acabou: guardar no save para não repetir. */
  onAula?: (id: string) => void;
}

export default function LutaAcao() {
  // SÓ PARA TESTE (dev): #/luta-acao?ondas=N abre as Ondas já na onda N; ?so=<id> deixa só esse inimigo, na onda dele (para ver o
  // ataque próprio dele de perto). No jogo de verdade (build) isto não existe.
  const hash = import.meta.env.DEV ? window.location.hash : '';
  const so = /[?&]so=([a-z0-9-]+)/.exec(hash)?.[1];
  const ondasTeste = /[?&]ondas=(\d+)/.exec(hash)?.[1] ?? (so ? String(Array.from({ length: ONDAS_NA_FILA }, (_, n) => n).find((n) => ondaDaLista(n).ids.includes(so)) ?? 1) : undefined);
  const equipTeste = /[?&]equip=1/.test(hash);
  // SÓ PARA TESTE (dev): #/luta-acao?inimigo=<id> abre uma luta da História (de lado) só com esse inimigo de
  // inimigos.ts, que não perde (para ver o ataque FORTE amarelo e o GOLPE TERRÍVEL vermelho de perto); &quem= também vale
  const inimigoTeste = /[?&]inimigo=([a-z0-9-]+)/.exec(hash)?.[1];
  if (inimigoTeste && INIMIGOS[inimigoTeste]) {
    const quem = (/[?&]quem=(cassius|octavius|helios)/.exec(hash)?.[1] as Quem | undefined) ?? 'cassius';
    return <ArenaAcao inicial={() => ({ ...novaLutaHistoria({ quem, equipe: [quem], inimigos: [INIMIGOS[inimigoTeste]!], treino: true, lugar: 'coliseu' }), naoPerde: true })} lugar="coliseu-arena" />;
  }
  if (ondasTeste !== undefined) {
    return (
      <ArenaAcao
        vestidas={equipTeste ? comEquipamentoDeTeste({ vestidas: {} }).vestidas : undefined}
        inicial={() => {
          // &equip=1: o save de teste vem com peças raras, a vestida e 2 emblemas em cada um (para ver o equipamento)
          const base = { ...criarSaveUnica(), teste: true };
          const s0 = montarOndas(equipTeste ? comEquipamentoDeTeste(base) : base, (/[?&]quem=(cassius|octavius|helios)/.exec(hash)?.[1] as Quem | undefined) ?? 'cassius', Number(ondasTeste));
          // &quem=octavius: começa com esse gladiador; &animo=1: o ânimo enche sozinho (para ver os especiais); &intervalo=1: começa no intervalo (as cartas)
          let s: EstadoAcao = { ...s0, animoLivre: /[?&]animo=1/.test(hash) || undefined };
          // &cartas=forca,forca,vida: já começa com essas cartas do intervalo; &folego=N: começa com esse fôlego (0 = cansado)
          for (const id of /[?&]cartas=([a-z,]+)/.exec(hash)?.[1]?.split(',') ?? []) s = escolherVantagem({ ...s, intervalo: { onda: 5, desde: 0 } }, id);
          s = { ...s, proximaOndaEm: null };
          const folegoTeste = /[?&]folego=(\d+)/.exec(hash)?.[1];
          if (folegoTeste !== undefined) s = { ...s, heroi: { ...s.heroi, folego: Number(folegoTeste), cansado: Number(folegoTeste) === 0 || undefined, gastouEm: 9999 } };
          if (/[?&]intervalo=1/.test(hash)) return { ...s, naoPerde: true, onda: Math.max(5, s.onda), inimigos: s.inimigos.map((i) => ({ ...i, vida: 0, estado: 'morto' as const })), intervalo: { onda: Math.max(5, s.onda), desde: -5 }, proximaOndaEm: Number.POSITIVE_INFINITY };
          if (!so) return { ...s, naoPerde: true };
          const um = s.inimigos.filter((i) => i.id.startsWith(`onda-${so}-`)).slice(0, 1).map((i) => ({ ...i, proprioPronto: 0 }));
          return { ...s, naoPerde: true, semFim: undefined, inimigos: um };
        }}
        lugar="coliseu-arena"
      />
    );
  }
  return <ArenaAcao />;
}

export function ArenaAcao({ inicial, lugar, objetivo, onFim, onCaiu, onSair, premio, premioRara, vestidas, recorde, dica, aulas, onAula }: PropsArena = {}) {
  const [estadoVivo, setEstado] = useState<EstadoAcao>(() => inicial?.() ?? novaLutaAcao());
  // (20/12/2026) Configurações > ACESSIBILIDADE: avisos com forma e cores seguras
  const { daltonico } = usePreferencias();
  // O PROTÓTIPO COM A ÁRVORE TODA (06/12/2026): #/luta-acao?arvore=tudo liga todos os níveis dos três, para testar
  useEffect(() => {
    if (inicial || estadoVivo.arvore || !/[?&]arvore=tudo/.test(window.location.hash)) return;
    const tudo = (q: Quem) => ({ nivel: 12, poderes: ARVORES[q].nos.map((n) => n.id) });
    setEstado((e) => ({ ...e, arvore: { cassius: tudo('cassius'), octavius: tudo('octavius'), helios: tudo('helios') } }));
  }, [inicial, estadoVivo.arvore]);
  /**
   * O REPLAY DO GOLPE FINAL E A FOTO DA VITÓRIA (29/11/2026, o Lucas: "modo foto ou replay depois de vencer um
   * chefão, para mostrar para os amigos"). A luta guarda os últimos 4 segundos; depois de vencer um chefão, VER O
   * GOLPE FINAL passa esse pedaço em câmera lenta, com as faixas de cinema, e para numa FOTO com moldura e legenda
   * (para tirar print no iPad). Enquanto isso, a tela desenha o quadro guardado no lugar da luta de verdade.
   */
  const gravacao = useRef<EstadoAcao[]>([]);
  const [replay, setReplay] = useState<{ comeco: number; foto: boolean } | null>(null);
  const [quadroReplay, setQuadroReplay] = useState(0);
  const estado: EstadoAcao = replay ? (gravacao.current[Math.min(quadroReplay, gravacao.current.length - 1)] ?? estadoVivo) : estadoVivo;
  const historia = !!inicial;
  // FICOU DIFÍCIL? A luta em que ele perdeu 3 vezes seguidas (o FÁCIL é oferecido uma vez só por luta)
  const [ofertaFacil, setOfertaFacil] = useState<string | null>(null);
  useEffect(() => {
    const f = estadoVivo.fim;
    if (!f) return;
    const chave = chaveDaLuta(estadoVivo, lugar);
    if (!chave) return;
    if (f === 'vitoria' || (estadoVivo.semFim && estadoVivo.onda > 0)) venceuLuta(chave);
    else if (perdeuLuta(chave)) setOfertaFacil(chave);
  }, [estadoVivo.fim]);
  // UMA PAUSA SÓ (20/12/2026, os jogadores: "dois botões de pausa lado a lado"): na história, o MENU do quadro já
  // é a pausa; o II da luta só aparece quando não tem esse MENU (o protótipo das Ondas, as lutas soltas)
  const hudDoQuadro = useContext(HudContexto);
  const pausaDoQuadro = historia && !!hudDoQuadro;
  // A LUTA NA TELA INTEIRA (29/11/2026, o Lucas no iPad: "está muito pequenininho"): na história, enquanto a luta
  // está aberta, a página larga (arcade.css: body.luta-acao-aberta) e só fica a barrinha do MENU e do mapa em cima.
  useEffect(() => {
    if (!historia) return;
    document.body.classList.add('luta-acao-aberta');
    return () => document.body.classList.remove('luta-acao-aberta');
  }, [historia]);
  const [feitos, setFeitos] = useState(0);
  // a meta do treino: quando contou por último (janela), as coisas diferentes, e o aviso de zerar
  const ultimaConta = useRef(-99);
  const diferentes = useRef(new Set<string>());
  const [avisoMeta, setAvisoMeta] = useState<{ texto: string; t: number } | null>(null);
  // O QUADRO DO BRUTUS: o que aconteceu nesta luta (vai para o save quando ela termina)
  const registro = useContext(RegistroLuta);
  const contagem = useRef<Contagem>({});
  const somar = (k: string, n = 1) => {
    contagem.current[k] = (contagem.current[k] ?? 0) + n;
  };
  const registrar = (extra: Contagem) => {
    registro?.({ ...contagem.current, ...extra });
    contagem.current = {};
  };
  const perfeitas = useRef(0);
  // O ESPECIAL DE CINEMA (28/11/2026): a luta para, entra a faixa na diagonal com o gladiador grande e o nome do golpe.
  const [cinema, setCinema] = useState<{ tipo: EventoLuta['tipo']; id: number } | null>(null);
  const cinemaRef = useRef(false);
  cinemaRef.current = !!cinema;
  // A ENTRADA DE CINEMA de cada inimigo (29/11/2026): a luta espera ele chegar.
  const [apresenta, setApresenta] = useState<(Apresentacao & { n: number }) | null>(null);
  const apresentaRef = useRef(false);
  apresentaRef.current = !!apresenta;
  const apresentaAgora = useRef<(Apresentacao & { n: number }) | null>(null);
  apresentaAgora.current = apresenta;
  /**
   * O RESPIRO (20/12/2026, o Thiago: "-11 nos primeiros 3 s, logo depois de pular a apresentação"): a apresentação
   * acabou (ou foi pulada), os inimigos esperam 1,5 s parados antes de lutar. Nas Ondas, só depois da do chefão.
   */
  const darRespiro = (a: Apresentacao | null) => {
    if (!a) return;
    setEstado((e) => (e.semFim && !a.chefao ? e : { ...e, preparoAte: e.t + RESPIRO }));
  };
  const apresentados = useRef(new Set<string>());
  // O INTERVALO das Ondas: enquanto ele está na tela, o gladiador não recebe os botões (a arena descansa)
  const intervaloRef = useRef(false);
  intervaloRef.current = !!estadoVivo.intervalo;
  const sonsEntrada = useRef<number[]>([]);
  const pularEntrada = () => {
    sonsEntrada.current.forEach((id) => window.clearTimeout(id));
    sonsEntrada.current = [];
    darRespiro(apresentaAgora.current);
    setApresenta(null);
  };
  // A pausa de fora (o MENU da história, o mapa, Roma à noite por cima): a luta espera.
  const pausaExterna = usePausado();
  const spritesGen = useRef(new Map<string, EstadoLuta>());
  const entrada = useRef<Entrada>({ ...SEM_ENTRADA });
  /**
   * O TOQUE RÁPIDO (20/12/2026): apertou e soltou antes do próximo quadro (um toque bem curto no GOLPE, uma tecla
   * batida de leve) — o aperto fica guardado aqui até o motor ver um quadro com ele, senão ele se perdia.
   */
  const apertou = useRef(new Set<Botao>());
  const apertar = (k: Botao) => {
    entrada.current[k] = true;
    apertou.current.add(k);
  };
  const [pausado, setPausado] = useState(false);
  // pausou (Esc, o botão de pausa ou o menu de fora) ou saiu da luta: os sons param na hora
  useEffect(() => {
    if (pausado || pausaExterna) pararTodosOsSons();
  }, [pausado, pausaExterna]);
  useEffect(() => () => pararTodosOsSons(), []);
  const [modo, setModo] = useState<'ondas' | 'chefe' | 'historia' | null>(inicial ? 'historia' : null);
  const [ajuda, setAjuda] = useState(false);
  const pausaAcerto = useRef({ ate: 0, visto: 0 });
  const vistos = useRef(0);
  const camRef = useRef(0);
  const vistaRef = useRef(VISTA_PERTO);
  // quando cada inimigo apareceu e quando caiu (para a ENTRADA e a QUEDA de cada família)
  const apareceu = useRef(new Map<string, number>());
  const caiuEm = useRef(new Map<string, number>());
  /** Desde quando cada inimigo está no estado de agora (para a animação de soltar o golpe). */
  const estadoDesde = useRef(new Map<string, { estado: string; desde: number; x: number; z: number; mexeu: number }>());
  const [toque, setToque] = useState(false);
  const [emPe, setEmPe] = useState(false);
  // SAIR no meio da luta pergunta antes (o dedo escorrega fácil no celular). A luta fica parada enquanto isso.
  const [sairPedido, setSairPedido] = useState<(() => void) | null>(null);
  const pedirSair = (sair?: () => void) => {
    if (!sair) return;
    if (estado.fim) return sair();
    setPausado(true);
    setSairPedido(() => sair);
  };
  // A forma da arena na tela (altura ÷ largura): 9/16 no computador; no toque ela enche a tela.
  const arenaRef = useRef<HTMLDivElement>(null);
  const [proporcao, setProporcao] = useState(9 / 16);
  useEffect(() => {
    const el = arenaRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const medir = () => {
      if (el.clientWidth > 0 && el.clientHeight > 0) setProporcao(Math.min(0.8, el.clientHeight / el.clientWidth));
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const direcional = useRef<HTMLDivElement>(null);
  // a arena inclinada (as Ondas): W/S e as setas viram fundo/frente (o espaço continua pulando)
  const profundoRef = useRef(false);
  profundoRef.current = !!estadoVivo.profundo;
  const tela = useRef({ r: false, l: false, u: false, d: false });
  const isoCam = useRef<{ x: number; y: number } | null>(null);
  const aplicarTela = () => {
    const t0 = tela.current;
    telaParaChao(entrada.current, (t0.r ? 1 : 0) - (t0.l ? 1 : 0), (t0.u ? 1 : 0) - (t0.d ? 1 : 0));
  };
  const [polegarY, setPolegarY] = useState(0);
  const [polegar, setPolegar] = useState(0);
  // Os desenhos de cada inimigo (os mesmos da história).
  const sprites = useMemo(
    () => ({
      incinerador: novaLuta(INIMIGOS.incinerador!),
      rato: novaLuta(INIMIGOS['rato-engrenagem']!),
      pretoriano: novaLuta(INIMIGOS['pretoriano-escudeiro']!),
      besteiro: novaLuta(INIMIGOS['pretoriano-besteiro']!),
      leao: novaLuta(INIMIGOS['leao-mecanico']!),
    }),
    [],
  );

  // Toque (iPad e celular) ou teclado? E o celular está em pé?
  useEffect(() => {
    const medir = () => {
      setToque(window.matchMedia('(pointer: coarse)').matches);
      setEmPe(window.innerHeight > window.innerWidth);
    };
    medir();
    window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, []);

  // O relógio: 60 quadros por segundo.
  useEffect(() => {
    // parada também com o celular em pé (o aviso de virar cobre a tela)
    if (pausado || ajuda || !modo || pausaExterna || (toque && emPe)) return;
    let id = 0;
    let antes = performance.now();
    const quadro = (agora: number) => {
      let dt = Math.max(0, Math.min(0.05, (agora - antes) / 1000));
      antes = agora;
      // PAUSA NO ACERTO (o "peso" do golpe): o tempo para um instante quando o golpe pega
      if (agora < pausaAcerto.current.ate) dt = 0;
      const e: Entrada = intervaloRef.current ? { ...SEM_ENTRADA } : { ...entrada.current };
      entrada.current.troca = null;
      const anda = !cinemaRef.current && !apresentaRef.current;
      // o aperto guardado vale neste quadro (só gasta quando o motor anda de verdade)
      if (!intervaloRef.current) for (const k of apertou.current) e[k] = true;
      if ((anda && dt > 0) || intervaloRef.current) apertou.current.clear();
      if (anda)
        setEstado((s) => {
          if (dt === 0) return s;
          // A DIFICULDADE DAS LUTAS: a luta pega a escolhida nas Configurações no primeiro passo (e fica com ela até o fim)
          const novo = passoAcao(s.dificuldade ? s : { ...s, dificuldade: dificuldadeLuta() }, e, dt);
          for (const ev of novo.eventos) {
            if ((ev.tipo !== 'acerto' && ev.tipo !== 'dano') || ev.id <= pausaAcerto.current.visto) continue;
            pausaAcerto.current.visto = ev.id;
            if (!prefereMenosMovimento()) pausaAcerto.current.ate = Math.max(pausaAcerto.current.ate, performance.now() + pausaDoAcerto(ev.tipo, ev.valor ?? 0));
          }
          if (novo !== s) {
            const g = gravacao.current;
            if (g.length && novo.t < g[g.length - 1]!.t) g.length = 0; // luta nova (tentar de novo)
            g.push(novo);
            while (g.length > 2 && novo.t - g[0]!.t > 4) g.shift();
          }
          return novo;
        });
      // na entrada, a luta espera, mas a tela continua desenhando (a camera vai ate o chefao)
      else if (apresentaRef.current) setEstado((s) => ({ ...s }));
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [pausado, ajuda, modo, pausaExterna, toque, emPe]);

  // A entrada: na primeira vez que cada grupo de inimigos aparece (no "tentar de novo" não repete).
  // AS ONDAS (11/12/2026, o Lucas: "você não fez uma animação para cada bicho?"): a onda nova entra uns 2 segundos
  // DEPOIS do número da onda mudar (o respiro), então a entrada olha também quem é o primeiro da onda de agora
  // (a onda nova troca a lista inteira; quem entra no meio da luta vai para o fim dela, então o primeiro não muda)
  const primeiroDaOnda = estadoVivo.semFim ? (estadoVivo.inimigos.find((i) => i.tipo !== 'boneco')?.id ?? null) : null;
  useEffect(() => {
    if (!modo || (estadoVivo.naoPerde && !estadoVivo.semFim)) return;
    const a0 = apresentacaoDe(estadoVivo.inimigos);
    if (!a0 || apresentados.current.has(a0.chave)) return;
    let a = a0;
    // NO COLISEU: todos saem pelos portões (o chefão por último) e a entrada dura até o último chegar
    if (estadoVivo.profundo) {
      const lutadores = estadoVivo.inimigos.filter((i) => i.tipo !== 'boneco' && !i.copia).map((i) => i.id);
      const ids = a0.chefao ? [...lutadores.filter((id) => id !== a0.ids[0]), a0.ids[0]!] : lutadores;
      const ag = agendaDaSaida(estadoVivo.inimigos, ids, estadoVivo.largura ?? 20, estadoVivo.profundo);
      a = { ...a0, ids, dura: quantoDuraASaida(ag) };
    }
    apresentados.current.add(a.chave);
    const n = Date.now();
    setApresenta({ ...a, n });
    const ids = [...(a.chefao ? ([['trombeta', 0]] as const) : []), ...SONS_ENTRADA[a.estilo]].map(([som, ms]) => window.setTimeout(() => tocar(som), ms));
    sonsEntrada.current = ids;
    window.setTimeout(() => {
      if (apresentaAgora.current?.n !== n) return;
      darRespiro(apresentaAgora.current);
      setApresenta(null);
    }, a.dura * 1000);
    return () => ids.forEach((id) => window.clearTimeout(id));
    // só no começo e a cada onda nova: quem entra no meio da luta (escudeiros, pedaços da sucata) não ganha entrada
  }, [modo, estadoVivo.onda, primeiroDaOnda]);
  useEffect(() => {
    if (!apresenta) return;
    window.addEventListener('keydown', pularEntrada);
    return () => window.removeEventListener('keydown', pularEntrada);
  }, [apresenta]);

  // AS FALAS DE LUTA (29/11/2026): cada gladiador fala do jeito dele quando entra, defende perfeito, usa o cenário,
  // solta o especial ou apanha forte. Uma de cada vez, sem encher a tela. (Rascunho: o Lucas reescreve.)
  const [fala, setFala] = useState<{ texto: string; ate: number; n: number } | null>(null);
  const ultimaFala = useRef(-9);
  const vistaFala = useRef(0);
  useEffect(() => {
    for (const ev of estadoVivo.eventos) {
      if (ev.id <= vistaFala.current) continue;
      vistaFala.current = Math.max(vistaFala.current, ev.id);
      const tipo = ev.tipo === 'troca' ? 'entrar' : ev.tipo === 'perfeito' ? 'perfeito' : ev.tipo === 'especial' ? 'especial' : ev.tipo === 'empurrou' || ev.tipo === 'fisgou' || ev.tipo === 'acendeu' || (ev.tipo === 'armado' && ev.texto) ? 'cenario' : ev.tipo === 'dano' && (ev.valor ?? 0) >= 15 ? 'dano' : null;
      if (!tipo || (tipo !== 'especial' && estadoVivo.t - ultimaFala.current < 4)) continue;
      const lista = FALAS_DE_LUTA[estadoVivo.heroi.quem][tipo];
      ultimaFala.current = estadoVivo.t;
      setFala({ texto: lista[(ev.id * 7) % lista.length]!, ate: estadoVivo.t + 1.8, n: ev.id });
    }
  }, [estadoVivo.eventos]);

  // A PLATEIA DO COLISEU (as Ondas, 07/12/2026, o Lucas: "a plateia realmente aqueles gritos, aplausos, onda"):
  // grita no lance bonito, faz "ohhh" quando você apanha forte, aplaude e faz a OLA quando a onda acaba, e
  // fica murmurando o tempo todo. As palavras que saem da arquibancada são rascunho (o Lucas reescreve).
  // 10/12 (o Lucas: "plateia com gritos, aplausos e ola [...] sem jogar coisas"): a cabeça da plateia está em
  // plateia.ts (os eventos viram reações e sons); aqui só toca os sons e solta as palavras.
  const plateia = useRef({ cabeca: novaPlateia(), gritos: [] as { texto: string; x: number; y: number; t0: number; cor: string }[] });
  useEffect(() => {
    if (!estadoVivo.profundo || !modo) return;
    const pl = plateia.current;
    const r = passoPlateia(pl.cabeca, { t: estadoVivo.t, eventos: estadoVivo.eventos, proximaOndaEm: estadoVivo.proximaOndaEm, combo: estadoVivo.combo, chefao: apresenta?.chefao ? apresenta.chave : null });
    r.sons.forEach((som) => tocar(som));
    for (const tipo of r.gritos) {
      const lista = GRITOS[tipo];
      const n = tipo === 'oh' || tipo === 'ola' ? 2 : 3;
      for (let k = 0; k < n; k++)
        // (20/12/2026, rodada 3) só no vão entre as barras de cima, nunca por cima delas
        pl.gritos.push({ texto: lista[Math.floor(Math.random() * lista.length)]!, x: 40 + Math.random() * 20, y: 14 + Math.random() * 5, t0: performance.now() + k * 180, cor: ['#ffe08a', '#ff8a6a', '#9fe8ff', '#f4f0e0'][k % 4]! });
    }
    pl.gritos = pl.gritos.slice(-8);
  }, [estadoVivo.t, apresenta]);

  // Os sons.
  useEffect(() => {
    for (const ev of estadoVivo.eventos) {
      if (ev.id <= vistos.current) continue;
      const som = ev.tipo === 'acerto' && (ev.valor ?? 0) >= 14 ? 'golpeForte' : ev.tipo === 'pesado' ? SOM_PESADO[ev.valor === 2 ? 2 : 1] : SONS[ev.tipo];
      if (som) tocar(som);
      if (ev.tipo === 'perfeito') perfeitas.current += 1;
      if (ev.tipo === 'especial') {
        const id = ev.id;
        setCinema({ tipo: (ev.texto ?? 'especial') as EventoLuta['tipo'], id });
        window.setTimeout(() => setCinema((c) => (c?.id === id ? null : c)), 1600);
      }
      {
        const ch = chavesDoEvento(ev);
        somar(ev.tipo);
        if (ch.includes('meta:adereco')) somar('meta:adereco');
        if (ch.some((c) => CHAVES_HABILIDADE.has(c))) somar('habilidade');
      }
      if (objetivo) {
        const chaves = chavesDoEvento(ev);
        if (objetivo.zeraCom?.some((z) => chaves.includes(z))) {
          ultimaConta.current = -99;
          diferentes.current.clear();
          setFeitos(0);
          setAvisoMeta({ texto: objetivo.chegarX !== undefined ? 'TOCOU EM VOCÊ! DO COMEÇO' : 'DE NOVO!', t: ev.t });
          if (objetivo.chegarX !== undefined) setEstado((e) => ({ ...e, heroi: { ...e.heroi, x: 1.2, vx: 0 } }));
        } else {
          const achou = chaves.find((c) => objetivo.eventos.includes(c));
          if (achou) {
            const zera = objetivo.janela !== undefined && ev.t - ultimaConta.current > objetivo.janela;
            ultimaConta.current = ev.t;
            if (objetivo.distintos) {
              diferentes.current.add(achou);
              setFeitos(diferentes.current.size);
            } else setFeitos((n) => (zera ? 1 : n + 1));
          }
        }
      }
      vistos.current = Math.max(vistos.current, ev.id);
    }
  }, [estadoVivo.eventos]);

  // a meta pelo lugar: chegar do outro lado (atravessar) ou não passar da corda
  useEffect(() => {
    if (!objetivo || feitos >= objetivo.quantos) return;
    const hx = estadoVivo.heroi.x;
    if (objetivo.chegarX !== undefined && hx >= objetivo.chegarX) setFeitos(objetivo.quantos);
    if (objetivo.corda !== undefined && hx > objetivo.corda) {
      setFeitos(0);
      setAvisoMeta({ texto: 'NÃO PASSE DA CORDA!', t: estadoVivo.t });
      setEstado((e) => ({ ...e, heroi: { ...e.heroi, x: objetivo.corda! - 0.8, vx: 0 } }));
    }
  }, [estadoVivo.heroi.x]);
  useEffect(() => {
    if (estadoVivo.combo >= 12) contagem.current.combo12 = 1;
  }, [estadoVivo.combo]);
  const recomecarTreino = () => {
    vistos.current = 0;
    ultimaConta.current = -99;
    diferentes.current.clear();
    setFeitos(0);
    perfeitas.current = 0;
    setAvisoMeta(null);
    if (inicial) setEstado(inicial());
  };
  const tempoAcabou = !!objetivo?.tempo && estado.t > objetivo.tempo && feitos < objetivo.quantos && !estado.fim;
  /**
   * A LUTA QUE NÃO SE PERDE (20/12/2026, o Roberto e o Paulo: "a minha barra de vida ficou vazia e a luta continuou,
   * e eu não soube se tinha perdido"). Nos treinos da história (naoPerde) a vida para em 1: agora isso aparece. A barra
   * muda (DE PÉ!, pulsando), uma frase curta explica, e a vida volta pela metade um instante depois. Na segunda vez
   * (ou passados 2 minutos e meio) o treino conta como feito, para a luta nunca ficar sem fim.
   */
  const [dePe, setDePe] = useState<{ vezes: number; t: number } | null>(null);
  const treinoAberto = !!objetivo && !!estadoVivo.naoPerde && feitos < objetivo.quantos && !estadoVivo.fim;
  const noMinimo = treinoAberto && estadoVivo.heroi.vida <= 1;
  useEffect(() => {
    if (!noMinimo || !objetivo) return;
    const vezes = (dePe?.vezes ?? 0) + 1;
    setDePe({ vezes, t: estadoVivo.t });
    const id = window.setTimeout(() => {
      setEstado((e) => ({ ...e, heroi: { ...e.heroi, vida: Math.max(e.heroi.vida, Math.round(e.heroi.vidaMax * 0.5)) } }));
      if (vezes >= 2) setFeitos(objetivo.quantos);
    }, 2200);
    return () => window.clearTimeout(id);
  }, [noMinimo]);
  useEffect(() => {
    if (treinoAberto && objetivo && !objetivo.tempo && estadoVivo.t > TREINO_SEM_FIM) setFeitos(objetivo.quantos);
  }, [treinoAberto && estadoVivo.t > TREINO_SEM_FIM]);
  const mostraDePe = !!dePe && estado.t - dePe.t < 3.2 && !estado.fim;

  /** O quadro da FOTO: logo depois do último golpe que tirou vida do chefão. */
  const quadroDaFoto = () => {
    const g = gravacao.current;
    const vidaChefe = (s: EstadoAcao) => s.inimigos.filter((i) => i.tipo === 'leao' || i.tipo === 'fornalha' || i.tipo === 'arquivista' || (i.tipo === 'feito' && !i.copia) || !!i.gen?.chefe).reduce((n, i) => n + i.vida, 0);
    for (let k = g.length - 1; k > 0; k--) if (vidaChefe(g[k]!) < vidaChefe(g[k - 1]!)) return Math.min(g.length - 1, k + 4);
    return Math.max(0, g.length - 9);
  };
  // O REPLAY: passa os quadros guardados em câmera lenta (0,35x); no fim, para na FOTO (no golpe final).
  useEffect(() => {
    if (!replay || replay.foto) return;
    const g = gravacao.current;
    if (g.length < 2) return;
    let id = 0;
    const quadro = (agora: number) => {
      const passou = ((agora - replay.comeco) / 1000) * 0.35;
      const alvo = g[0]!.t + passou;
      let k = 0;
      while (k < g.length - 1 && g[k]!.t < alvo) k++;
      if (k >= g.length - 1) {
        // acabou: volta para a tela da vitória (a foto só se o jogador quiser, tocando em FOTO)
        setReplay(null);
        return;
      }
      setQuadroReplay(k);
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [replay]);

  // O teclado.
  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      const tecla = ev.key.toLowerCase();
      if (TROCAS[tecla]) {
        entrada.current.troca = TROCAS[tecla];
        return;
      }
      if (profundoRef.current && TELA_TECLA[tecla]) {
        ev.preventDefault();
        desbloquear();
        tela.current[TELA_TECLA[tecla]] = true;
        aplicarTela();
        return;
      }
      const k = TECLAS[tecla];
      if (!k) {
        // na história, o Esc é da pausa da história (uma pausa só)
        if (ev.key === 'Escape' && !pausaDoQuadro) setPausado((p) => !p);
        return;
      }
      ev.preventDefault();
      desbloquear();
      if (!ev.repeat) apertar(k);
      else entrada.current[k] = true;
    };
    const cima = (ev: KeyboardEvent) => {
      const f = TELA_TECLA[ev.key.toLowerCase()];
      if (profundoRef.current && f) {
        tela.current[f] = false;
        aplicarTela();
        return;
      }
      const k = TECLAS[ev.key.toLowerCase()];
      if (k) entrada.current[k] = false;
    };
    window.addEventListener('keydown', baixo);
    window.addEventListener('keyup', cima);
    return () => {
      window.removeEventListener('keydown', baixo);
      window.removeEventListener('keyup', cima);
    };
  }, []);

  const h = estado.heroi;
  const t = estado.t;
  // no FÁCIL, o recorde das Ondas não conta (dificuldade.ts: contaRecorde)
  const recordeVale = contaRecorde(estado.dificuldade ?? dificuldadeLuta());
  // a muralha: quanto tempo desde que ela nasceu (os livros caem um por um) e se algo bateu nela agora (os livros tremem)
  const evMuralha = [...estado.eventos].reverse().find((e) => e.tipo === 'especial' && e.texto === 'muralha');
  const kMuralha = evMuralha ? t - evMuralha.t : 9;
  const bateuMuralha = t < estado.heroi.muralhaAte ? [...estado.eventos].reverse().find((e) => e.tipo === 'reflexo' && t - e.t < 0.25) : undefined;
  const tremeMuralha = bateuMuralha ? 1 - (t - bateuMuralha.t) / 0.25 : 0;
  // os quadros do golpe (por enquanto só o Cassius): preparo, golpe e o fim do movimento
  const gq = h.golpe ? golpeDe(h, h.golpe.momento) : null;
  // o golpe girando (esquiva + golpe), a investida correndo e o tiro: a arma fica esticada no ataque;
  // a queda do alto (pulo + golpe para baixo): a arma apontando para baixo até cair
  const quadroGolpe: QuadroGolpe | undefined = anguloDoBraco(h, gq, t);
  // LEVANTAR A DEFESA EM QUADROS: lembra quando ele soltou o botão (para abaixar em 2 quadros)
  const defesaAntes = useRef({ def: false, soltou: -9 });
  if (defesaAntes.current.def && !h.defendendo) defesaAntes.current.soltou = t;
  defesaAntes.current.def = h.defendendo;
  const poseEscudo = poseDefesa(t, h.defesaDesde, h.defendendo, defesaAntes.current.soltou);
  const batida = h.defendendo ? batidaNaDefesa(estado.eventos, t) : null;
  const aulaAgora = useAulasDaLuta(aulas, estadoVivo, !!apresenta || !!replay || !!cinema, onAula ?? marcarAula);
  // a arena desta luta: a largura e a altura do chão em cada ponto (os degraus)
  const L = estado.largura ?? 20;
  const cx = (x: number) => chaoEm(estado, x);
  const gd = GLADIADORES_ACAO[h.quem];
  const lutadores = estado.inimigos.filter((i) => i.tipo !== 'boneco');
  const vidaInimigos = lutadores.reduce((n, i) => n + Math.max(0, i.vida), 0);
  const vidaMaxInimigos = Math.max(1, lutadores.reduce((n, i) => n + i.vidaMax, 0));
  // O DANO RECENTE NA BARRA DO INIMIGO (20/12/2026, jogadores de teste: "não sinto se machuca"): o pedaço que
  // acabou de sair fica branco um instante e desce devagar
  const fantasmaInimigo = useFantasma(Math.max(0, vidaInimigos / vidaMaxInimigos));
  const chefe = estado.inimigos.find((i) => i.tipo === 'leao');
  const forno = estado.inimigos.find((i) => i.tipo === 'fornalha');
  const arq = estado.inimigos.find((i) => i.tipo === 'arquivista' && !i.copia);
  // o chefão feito à mão (chefesAcao.ts)
  const feito = estado.inimigos.find((i) => i.tipo === 'feito' && !i.copia);
  const defFeito = feito ? CHEFES_ACAO[feito.chefe ?? ''] : undefined;
  const copiasVivas = estado.inimigos.filter((i) => i.copia && i.estado !== 'morto').length;
  const apagao = !!arq && arq.estado !== 'morto' && (arq.apagaoAte ?? 0) > t;
  const faseChefe = (chefe ?? forno ?? arq ?? feito)?.fase ?? 0;
  const [qualChefe, setQualChefe] = useState<QualChefe>('leao');
  const NOME_INIMIGO: Record<string, string> = { incinerador: 'INCINERADOR', rato: 'RATOS DE ENGRENAGEM', pretoriano: 'PRETORIANO E BESTEIRO', besteiro: 'PRETORIANO E BESTEIRO' };

  // A câmera segue o gladiador, devagarinho; a tela treme no impacto.
  // A CÂMERA (28/11/2026, o Lucas: "não consigo ver o adversário"): enquadra você e o inimigo mais perto.
  // Se ele está longe, a câmera abre (até 16 de largura); perto, fecha de novo e os personagens crescem.
  const vivos = estado.inimigos.filter((i) => i.estado !== 'morto' && i.tipo !== 'boneco');
  const maisPerto = [...vivos].sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0];
  const chegando = apresenta?.chefao ? estado.inimigos.find((i) => i.id === apresenta.ids[0]) : undefined;
  // na diagonal: a câmera abre quando o inimigo mais perto (ou o chefão) está longe na tela
  const longeIso = (() => {
    if (!estado.profundo) return 0;
    const alvo = vivos.find((i) => i.gen?.chefe || i.tipo === 'feito' || i.tipo === 'leao' || i.tipo === 'fornalha' || i.tipo === 'arquivista') ?? [...vivos].sort((a, b) => Math.hypot(a.x - h.x, (a.z ?? 0) - (h.z ?? 0)) - Math.hypot(b.x - h.x, (b.z ?? 0) - (h.z ?? 0)))[0];
    if (!alvo) return 0;
    return Math.hypot(sxIso(alvo.x, alvo.z ?? 0) - sxIso(h.x, h.z ?? 0), (syIso(alvo.x, alvo.z ?? 0) - syIso(h.x, h.z ?? 0)) * 1.8);
  })();
  const alvoVista = estado.profundo ? (apresenta ? 32 : Math.min(40, Math.max(VISTA_ISO, longeIso * 1.2 + 8))) : Math.min(L, chegando ? 10 : maisPerto ? Math.max(VISTA_PERTO, Math.min(VISTA_LONGE, Math.abs(maisPerto.x - h.x) + 6)) : VISTA_PERTO);
  // no replay e na foto, a câmera vai direto (sem andar devagar): a foto parada precisa enquadrar a cena
  vistaRef.current += (alvoVista - vistaRef.current) * (replay ? 1 : 0.06);
  const vista = vistaRef.current;
  // a altura que cabe na tela: no celular deitado a arena enche a tela toda (mais larga que 16:9)
  const VISTA_ALT = vista * proporcao;
  const centro = maisPerto ? h.x * 0.6 + maisPerto.x * 0.4 : h.x + h.dir * 0.8;
  // NO TOQUE (20/12/2026, os jogadores: "o chefão fica atrás do botão ESPECIAL"): os botões ocupam o canto da
  // direita, então a câmera enquadra a luta nos 74% da esquerda (e pode passar um pouco do muro da direita)
  const util = toque ? UTIL_TOQUE : 1;
  const sobraDir = toque ? vista * (1 - util) * 0.7 : 0;
  let alvoCam = Math.max(-MARGEM, Math.min(L - vista + MARGEM + sobraDir, centro - (vista * util) / 2));
  if (chegando) alvoCam = chegando.x - vista * 0.6 * util;
  else {
    alvoCam = Math.min(alvoCam, h.x - 1.2);
    alvoCam = Math.max(alvoCam, h.x + 1.2 - vista * util);
  }
  alvoCam = Math.max(-MARGEM, Math.min(L - vista + MARGEM + sobraDir, alvoCam));
  camRef.current += (alvoCam - camRef.current) * (replay ? 1 : 0.12);
  const cam = camRef.current;
  const larg = (u: number) => `${(u / vista) * 100}%`;
  const impacto = [...estado.eventos].reverse().find((ev) => ev.tipo === 'impacto' || ev.tipo === 'dano');
  // a plateia: pula quando acontece algo bonito (defesa perfeita, cenário, grade, especial) e joga flores
  const showEv = [...estado.eventos].reverse().find((ev) => ['perfeito', 'grade', 'empurrou', 'fisgou', 'acendeu', 'especial', 'plateia', 'quebrou'].includes(ev.tipo));
  const festa = showEv ? Math.max(0, 1 - (t - showEv.t) / 1) : 0;
  const florEv = [...estado.eventos].reverse().find((ev) => ev.tipo === 'plateia');
  const rugindo = estado.inimigos.some((i) => i.tipo === 'leao' && i.ataque === 'rugido' && (i.estado === 'aviso' || i.estado === 'ataca'));
  const ultAcerto = [...estado.eventos].reverse().find((ev) => ev.tipo === 'acerto');
  // o acerto também sacode a tela (mais forte no golpe forte), puxando para o lado do golpe
  // (20/12/2026) proporcional ao dano: golpe fraco quase nada, golpe forte sacode de verdade
  const tremAcerto = ultAcerto && t - ultAcerto.t < 0.22 ? (1 - (t - ultAcerto.t) / 0.22) * Math.max(0.3, Math.min(1.15, (ultAcerto.valor ?? 0) / 13)) : 0;
  const tremor = Math.max(rugindo ? 0.5 : impacto && t - impacto.t < 0.3 ? (1 - (t - impacto.t) / 0.3) * (impacto.tipo === 'impacto' ? 1.2 : 0.6) : 0, tremAcerto);
  const ladoAcerto = ultAcerto ? Math.sign(ultAcerto.x - estado.heroi.x) || 1 : 0;
  // (20/12/2026) "Menos movimento" nas Configurações: a tela não treme
  const treme = tremor && !prefereMenosMovimento() ? `translate(${Math.sin(t * 90) * tremor + (tremAcerto ? ladoAcerto * tremAcerto * 0.6 : 0)}%, ${Math.cos(t * 70) * tremor}%)` : undefined;
  // A ARENA NA DIAGONAL (as Ondas, 06/12/2026, o Lucas: "Minecraft Dungeons na diagonal"): o chão é um losango
  // de blocos visto de cima e de lado; quem está mais no fundo fica mais alto na tela e atrás. A câmera segue o gladiador.
  const P = estado.profundo ?? 0;
  const ISO = P > 0;
  // a saída pelo portão (no Coliseu): quem sai quando e de onde, e quanto tempo já passou
  const agenda = useMemo(() => (ISO && apresenta ? agendaDaSaida(estado.inimigos, apresenta.ids, L, P) : null), [apresenta?.n]);
  const eSaida = apresenta ? (Date.now() - apresenta.n) / 1000 : 0;
  if (ISO) {
    // enquadra você e um pouco o inimigo mais perto (no chão)
    const chefao = vivos.find((i) => i.gen?.chefe || i.tipo === 'feito' || i.tipo === 'leao' || i.tipo === 'fornalha' || i.tipo === 'arquivista');
    const perto = chefao ?? [...vivos].sort((a, b) => Math.hypot(a.x - h.x, (a.z ?? 0) - (h.z ?? 0)) - Math.hypot(b.x - h.x, (b.z ?? 0) - (h.z ?? 0)))[0];
    const peso = chefao ? 0.4 : 0.25;
    let fx = perto ? h.x * (1 - peso) + perto.x * peso : h.x;
    let fz = perto ? (h.z ?? 0) * (1 - peso) + (perto.z ?? 0) * peso : h.z ?? 0;
    // na saída pelo portão a câmera olha para quem está saindo (o chefão, quando é a vez dele)
    if (agenda?.size) {
      const vez = [...agenda.entries()].filter(([, a]) => eSaida >= a.comeca - 0.3);
      const lista = vez.length ? vez : [...agenda.entries()];
      const ultimo = lista[lista.length - 1]!;
      const chefaoSaindo = INIMIGOS[defIdDe(estado.inimigos.find((i) => i.id === ultimo[0]) ?? estado.inimigos[0]!)]?.chefao && eSaida >= ultimo[1].comeca - 0.3;
      const alvos = (chefaoSaindo ? [ultimo] : lista).map(([id, a]) => {
        const i = estado.inimigos.find((q) => q.id === id);
        return { x: ((i?.x ?? a.de.x) + a.de.x) / 2, z: ((i?.z ?? a.de.z) + a.de.z) / 2 };
      });
      fx = alvos.reduce((t0, a) => t0 + a.x, 0) / alvos.length;
      fz = alvos.reduce((t0, a) => t0 + a.z, 0) / alvos.length;
    }
    // no toque, a luta fica um pouco para a esquerda (longe dos botões da direita)
    const alvo = { x: sxIso(fx, fz) - (vista * (toque ? UTIL_TOQUE : 1)) / 2, y: syIso(fx, fz) };
    const c = (isoCam.current ??= alvo);
    c.x += (alvo.x - c.x) * (replay ? 1 : 0.12);
    c.y += (alvo.y - c.y) * (replay ? 1 : 0.12);
  }
  const ic = isoCam.current ?? { x: 0, y: 0 };
  // o último ponto pedido em x (o "bottom" de cada coisa vem logo depois do "left" dela)
  const ultimo = { x: h.x, z: h.z ?? 0 };
  const zPerto = (x: number) => {
    let z = h.z ?? 0;
    let d = Math.abs(h.x - x) - 0.6;
    for (const i of estado.inimigos) if (i.estado !== 'morto' && Math.abs(i.x - x) < d) {
      d = Math.abs(i.x - x);
      z = i.z ?? 0;
    }
    return z;
  };
  const emXz = (x: number, z?: number) => {
    if (!ISO) return `${((x - cam) / vista) * 100}%`;
    ultimo.x = x;
    ultimo.z = z ?? zPerto(x);
    return `${((sxIso(x, ultimo.z) - ic.x) / vista) * 100}%`;
  };
  const emX = (x: number) => emXz(x);
  const emYz = (y: number, z?: number) => (ISO ? `${BASE_ISO + ((syIso(ultimo.x, z ?? ultimo.z) - ic.y + y + alturaDoChao(L, P, ultimo.x, z ?? ultimo.z)) / VISTA_ALT) * 100}%` : `${CHAO + (y / VISTA_ALT) * 100}%`);
  const emY = (y: number) => emYz(y);
  /** Uma marca redonda no chão: na diagonal vira a elipse do chão (larga e baixa), no lugar certo da fundura. */
  const marca = (x: number, z: number | undefined, diam: number): CSSProperties => ({
    left: emXz(x, z),
    bottom: emYz(cx(x), z),
    width: larg(ISO ? diam * 1.02 : diam),
    translate: '-50% 50%',
    ...(ISO ? { height: 'auto', aspectRatio: '1.8 / 1' } : {}),
  });
  const esc = (_z?: number) => 1;
  // na diagonal, quem está mais na frente (x + z menor) fica por cima
  const zi = (z?: number, x = 0) => (ISO ? Math.max(0, Math.min(38, Math.round(L + P - (x + (z ?? 0))))) : 0);
  // o chão na tela: (x, z) vira um ponto do quadro, de 0 a 100 (para o desenho do losango)

  const expressao: Expressao =
    estado.fim === 'vitoria' ? 'feliz' : estado.fim === 'derrota' ? 'triste' : t < h.feridoAte ? 'dor' : h.golpe && h.golpe.momento !== 'seq1' && h.golpe.momento !== 'seq2' ? 'bravo' : h.vida < h.vidaMax * 0.25 ? 'medo' : h.cansado ? 'dor' : h.defendendo ? 'determinado' : 'normal';
  // as cartas do intervalo que ele já tem nesta ida (e quantas de cada)
  const cartas = nivelDasCartas(estado.vantagens);
  // O EQUIPAMENTO de quem luta agora: a peça vestida, os emblemas (da árvore da luta) e o último emblema que agiu
  const pecaAgora = vestidas?.[h.quem];
  const emblemasAgora = (estado.arvore?.[h.quem]?.poderes ?? []).filter((x) => x.startsWith('emblema.')).map((x) => x.slice(8));
  const emblemaAgiu = [...estado.eventos].reverse().find((ev) => ev.tipo === 'emblema' && ev.texto && t - ev.t < 1.4) ?? null;
  // sem fôlego (ou quase): ele bufa
  const ofegante = !!h.cansado || h.folego < folegoMaxDe(h) * 0.25;
  const p = pose(h, t);
  const g = h.golpe ? golpeDe(h, h.golpe.momento) : null;
  // A POSE PARADA VIVA (20/12/2026): a pluma (ou os cabos, ou a coroa) balança no quadro 1 da respiração, voa para
  // trás no ar e acompanha o passo; os olhos piscam de vez em quando
  const passoQ = Math.floor((t * 13) / Math.PI) % 2;
  const vivoHeroi =
    ((!h.golpe && (!h.noChao || (Math.abs(h.vx) > 0.5 ? passoQ : !h.defendendo && t >= h.feridoAte && respiraQuadro(t)))) ? VIVO_BALANCA : 0) |
    (piscando(t) && expressao !== 'dor' && expressao !== 'triste' && expressao !== 'medo' ? VIVO_PISCA : 0);
  const ativo = !!(h.golpe && g && h.golpe.t >= g.antes && h.golpe.t <= g.antes + g.ativo + 0.04);
  const ultimoGolpe = [...estado.eventos].reverse().find((ev) => ev.tipo === 'golpe');
  // na diagonal: o lado da tela para onde o gladiador olha (vem de para onde ele está virado no chão)
  const hfx = h.fx ?? h.dir;
  const hfz = h.fz ?? 0;
  const hd: 1 | -1 = ISO ? ((Math.sign(hfx - hfz) || h.dir) as 1 | -1) : h.dir;

  const solta = (k: Botao) => () => {
    entrada.current[k] = false;
  };
  // OS BOTÕES COM DESENHO (02/12/2026, o Lucas: "só botões escritos e com cor diferente"): cada um tem um
  // desenho em pixel e um FORMATO próprio, para reconhecer sem ler. Golpe: redondo e grande, com a arma.
  // Defesa: formato de escudo. Esquiva: losango. Pular: seta para cima. Especial: octógono (brilha cheio).
  const FORMAS = {
    circulo: 'M50 3 A47 47 0 1 1 49.9 3 Z',
    escudo: 'M50 4 L92 15 L89 56 Q82 84 50 97 Q18 84 11 56 L8 15 Z',
    losango: 'M50 3 L97 50 L50 97 L3 50 Z',
    seta: 'M50 3 L97 42 L85 97 L15 97 L3 42 Z',
    octogono: 'M30 3 L70 3 L97 30 L97 70 L70 97 L30 97 L3 70 L3 30 Z',
  } as const;
  const ARMA: Record<string, string> = { cassius: 'gladio', octavius: 'tridente', helios: 'lanca' };
  // A HORA CERTA: um golpe chegando perto do gladiador; o botão de defender (o de rolar, no Octavius) pisca laranja
  // A ÁRVORE DE BRONZE (06/12/2026): o gladiador de agora tem este nível?
  const temP = (id: string) => !!estado.arvore?.[h.quem]?.poderes.includes(id);
  // (o Escudo Firme do Cassius dá mais tempo: o aviso começa antes)
  // (o golpe terrível não: esse não dá para defender)
  const horaCerta = estado.inimigos.some((i) => i.estado === 'aviso' && i.pesado?.tipo !== 'terrivel' && i.estadoAte - t < (h.quem === 'cassius' && temP('cassius.escudo.1') ? 0.42 : 0.28) && Math.abs(i.x - h.x) < 3.5);
  // O GOLPE CARREGADO (21/12/2026): segurando GOLPE depois do golpe rápido, carrega (0 a 1)
  const carga = cargaDoHeroi(estado);
  const carregado = carga !== null;
  const botao = (k: Botao, nome: string, cor: string, tam: number, pos: CSSProperties, icone: string, forma: keyof typeof FORMAS, extra = ''): ReactNode => (
    <button
      key={k}
      type="button"
      aria-label={nome}
      className={`absolute flex select-none flex-col items-center justify-center font-pixel text-white active:scale-95 ${extra}`}
      style={{ ...pos, width: `calc(var(--u, 1vmin) * ${tam})`, height: `calc(var(--u, 1vmin) * ${tam})`, touchAction: 'none' }}
      onPointerDown={(ev) => {
        ev.preventDefault();
        desbloquear();
        apertar(k);
      }}
      onPointerUp={solta(k)}
      onPointerLeave={solta(k)}
      onPointerCancel={solta(k)}
    >
      <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        <path d={FORMAS[forma]} fill={`${cor}55`} stroke={cor} strokeWidth="6" strokeLinejoin="round" />
      </svg>
      <span className="pointer-events-none relative block w-[44%]">
        <Icone nome={icone} className="w-full" />
      </span>
      <span className="pointer-events-none relative mt-[3%] leading-none" style={{ fontSize: `calc(var(--u, 1vmin) * ${Math.max(2.2, tam / 8)})`, textShadow: '1px 1px 0 #000' }}>
        {nome}
      </span>
    </button>
  );

  // O direcional: arrastar o dedo para os lados.
  const moverDirecional = (clientX: number, clientY?: number) => {
    const el = direcional.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const v = Math.max(-1, Math.min(1, (clientX - (r.left + r.width / 2)) / (r.width / 2)));
    setPolegar(v);
    // na arena na diagonal, o direcional anda para os quatro lados da tela
    if (profundoRef.current && clientY !== undefined) {
      const w = Math.max(-1, Math.min(1, (clientY - (r.top + r.height / 2)) / (r.height / 2)));
      setPolegarY(w);
      telaParaChao(entrada.current, Math.abs(v) > 0.3 ? Math.sign(v) : 0, Math.abs(w) > 0.3 ? -Math.sign(w) : 0);
      return;
    }
    entrada.current.esq = v < -0.25;
    entrada.current.dir = v > 0.25;
  };
  const soltarDirecional = () => {
    setPolegar(0);
    setPolegarY(0);
    entrada.current.esq = false;
    entrada.current.dir = false;
    entrada.current.cima = false;
    entrada.current.baixo = false;
  };


  /** O desenho do inimigo da história (o mesmo da luta antiga), na fase em que ele está. */
  const spriteDaHistoria = (i: Inimigo): EstadoLuta => {
    const id = defIdDe(i);
    let e = spritesGen.current.get(id);
    if (!e) {
      e = novaLuta(INIMIGOS[id] ?? INIMIGOS.incinerador!);
      spritesGen.current.set(id, e);
    }
    return (i.fase ?? 0) ? { ...e, inimigo: { ...e.inimigo, fase: i.fase ?? 0 } } : e;
  };
  /**
   * A ENTRADA E A QUEDA DOS INIMIGOS COMUNS (29/11/2026, o Lucas: "mais detalhe em tudo"). Cada família chega do
   * seu jeito: os pesados CAEM do alto e levantam poeira; os de fogo e de água SOBEM do chão no meio da fumaça; os
   * rápidos ENTRAM CORRENDO pela beirada; os morcegos chegam VOANDO. Na queda, a máquina pisca, solta pedaços e
   * fumaça, desaba e some (antes ela ficava deitada, cinza, até o fim da luta). Os chefões têm a entrada de cinema.
   */
  const JEITO_DE_CHEGAR: Record<string, 'cai' | 'sobe' | 'corre' | 'voa'> = { incinerador: 'sobe', lancachamas: 'sobe', incendiario: 'sobe', sacerdote: 'sobe', jacare: 'sobe', cozinheiro: 'sobe', cao: 'corre', gato: 'corre', besteiro: 'corre', rato: 'corre', morcego: 'voa' };
  const chegadaDe = (i: Inimigo) => {
    const chefeLike = i.tipo === 'leao' || i.tipo === 'fornalha' || i.tipo === 'arquivista' || (i.tipo === 'feito' && !i.copia) || !!i.gen?.chefe || i.tipo === 'boneco';
    if (!apareceu.current.has(i.id)) apareceu.current.set(i.id, t);
    if (i.estado === 'morto' && !caiuEm.current.has(i.id)) caiuEm.current.set(i.id, t);
    const jeito = JEITO_DE_CHEGAR[i.gen?.familia ?? i.tipo] ?? 'cai';
    // no Coliseu quem chega sai pelo portão (a saída de cada um); a chegada de lado é só da luta de lado
    const k = chefeLike || P > 0 ? 1 : Math.min(1, (t - apareceu.current.get(i.id)!) / 0.6);
    const m = caiuEm.current.get(i.id);
    const queda = m === undefined ? 0 : Math.min(1, (t - m) / 1.6);
    const resto = 1 - k;
    return {
      jeito,
      k,
      queda,
      dx: jeito === 'corre' ? -i.dir * resto * 5 : jeito === 'voa' ? -i.dir * resto * 3 : 0,
      dy: jeito === 'cai' ? resto * resto * 7 : jeito === 'voa' ? resto * 5 : 0,
      // subindo do chão: cresce de baixo para cima
      sobe: jeito === 'sobe' ? k : 1,
      // a queda: some devagar e afunda um pouco no chão no fim
      opacidade: queda > 0.55 ? Math.max(0, 1 - (queda - 0.55) / 0.45) : 1,
      afunda: queda > 0.55 ? (queda - 0.55) * 0.8 : 0,
    };
  };
  /** NO COLISEU, saindo pelo portão: onde ele está no caminho (no chão), a altura, o giro e o tamanho. */
  const saidaAgora = (i: Inimigo) => {
    const a = agenda?.get(i.id);
    if (!a) return null;
    const p = Math.max(0, Math.min(1, (eSaida - a.comeca) / a.dura));
    const g = Math.max(0, Math.min(1, (eSaida - a.comeca - a.dura) / DURA_GESTO));
    const z = i.z ?? 0;
    const lado = Math.sign(h.x - i.x - (h.z ?? 0) + z) || 1;
    const ps = poseDaSaida(a.saida.jeito, p);
    const gs = p >= 1 && g < 1 ? poseDoGesto(a.saida.gesto, g, lado) : {};
    const anda = ps.anda;
    // olhando para onde anda (na saída) e depois para o gladiador
    const mx = i.x - a.de.x;
    const mz = z - a.de.z;
    const olha = (p < 1 ? Math.sign(mx - mz) : lado) || 1;
    const d = Math.hypot(h.x - i.x, (h.z ?? 0) - z) || 1;
    const frente = gs.frente ?? 0;
    return {
      dx: a.de.x + mx * anda - i.x + ((h.x - i.x) / d) * frente,
      dz: a.de.z + mz * anda - z + (((h.z ?? 0) - z) / d) * frente,
      alto: ps.alto + (gs.alto ?? 0),
      giro: ps.giro + (gs.giro ?? 0),
      sx: ps.sx * (gs.sx ?? 1),
      sy: ps.sy * (gs.sy ?? 1),
      opacidade: eSaida < a.comeca ? 0 : ps.opacidade,
      escuro: ps.escuro,
      olha: olha as 1 | -1,
    };
  };
  /** O texto embaixo do "!" de quem vai atacar (o que fazer). */
  const rotuloDoAviso = (i: Inimigo): string | undefined => i.pesado ? undefined : i.golpe === 'proprio' ? golpeProprio(i)?.nome : i.tipo === 'generico' && i.golpe === 'familia' ? ((i.ultimo ?? 0) > 0 ? `${ULTIMO_RECURSO[i.gen?.familia ?? ''] ?? 'FÚRIA'}: CUIDADO, SÃO TRÊS!` : FAMILIAS[i.gen?.familia ?? '']?.texto) : i.tipo === 'feito' ? (CHEFES_ACAO[i.chefe ?? '']?.avisos[i.golpe ?? ''] ?? (i.copia ? 'CÓPIA: CUIDADO COM O TIRO' : '!')) : {fogo: 'FOGO: PULE OU DEFENDA', soco: 'SOCO: DEFENDA OU ESQUIVE', pulo: 'PULO: ESQUIVE OU BATA NO AR', lanca: 'LANÇA: DEFENDA OU ESQUIVE', virote: 'VIROTE: PULE OU DEFENDA', garra: 'GARRA: DEFENDA OU ESQUIVE', finta: 'SOCO: DEFENDA OU ESQUIVE', bote: 'BOTE: SAIA DA MARCA!', rugido: 'RUGIDO: PULE AS ONDAS!', investida: 'INVESTIDA: PULE OU ESQUIVE!', fogo3: 'FOGO DO PEITO: ACHE O BURACO!', bafo: 'BAFO: SAIA DAS MARCAS!', rolar: 'ROLANDO: PULE OU ESQUIVE!', brasas: 'BRASAS: CORRA!', onda: 'ONDA DE CALOR: PULE!', explosao: 'VAI EXPLODIR: FUJA PARA LONGE!', paginas: 'PÁGINAS: PULE AS BAIXAS, FIQUE NO CHÃO NAS ALTAS!', gavetas: 'GAVETAS: SAIA DAS MARCAS!', copias: 'VAI SE COPIAR: OLHE A SOMBRA!', apagao: 'APAGÃO: CUIDADO NO ESCURO!' }[i.ataque ?? 'soco'];
  /**
   * OS RÓTULOS QUE SE ENCOSTAM (20/12/2026, os jogadores: "um por cima do outro"): quando dois avisos ficariam um
   * em cima do outro na tela, só o de quem está mais perto do gladiador mostra o texto (o "!" continua nos dois).
   */
  const rotuloEscondido = (() => {
    const fora = new Set<string>();
    const ondeNaTela = (i: Inimigo) => (ISO ? { x: ((sxIso(i.x, i.z ?? 0) - ic.x) / vista) * 100, y: ((syIso(i.x, i.z ?? 0) + i.y) / VISTA_ALT) * 100 } : { x: ((i.x - cam) / vista) * 100, y: (i.y / VISTA_ALT) * 100 });
    const avisando = estado.inimigos
      .filter((i) => i.estado === 'aviso' && i.tipo !== 'boneco')
      .sort((a, b) => Math.hypot(a.x - h.x, (a.z ?? 0) - (h.z ?? 0)) - Math.hypot(b.x - h.x, (b.z ?? 0) - (h.z ?? 0)));
    const postos: { x: number; y: number; w: number }[] = [];
    for (const i of avisando) {
      const p = ondeNaTela(i);
      const w = (rotuloDoAviso(i)?.length ?? 1) * 0.85;
      if (postos.some((o) => Math.abs(o.x - p.x) < (o.w + w) / 2 && Math.abs(o.y - p.y) < 9)) fora.add(i.id);
      else postos.push({ ...p, w });
    }
    return fora;
  })();
  // os rótulos dos avisos de ataque ("SAIA DO LEQUE"): anotados ao desenhar cada inimigo e desenhados depois, numa
  // camada por cima de todos os bonecos (antes ficavam dentro do inimigo e o boneco da frente cortava o texto)
  const rotulosAgora: { id: string; x: number; z?: number; y: number; cor: string; texto: string }[] = [];
  const desenhoInimigo = (i: Inimigo) => {
    const formaDele = i.copia ? CHEFES_ACAO[i.chefe ?? '']?.copia?.forma : i.forma;
    const spr: EstadoLuta | undefined = i.tipo === 'boneco' || formaDele ? undefined : i.tipo === 'generico' || i.tipo === 'fornalha' || i.tipo === 'arquivista' || i.tipo === 'feito' ? spriteDaHistoria(i) : i.tipo === 'leao' ? { ...sprites.leao, inimigo: { ...sprites.leao.inimigo, fase: i.fase ?? 0 } } : sprites[i.tipo as keyof typeof sprites];
    const ch0 = chegadaDe(i);
    const sa = saidaAgora(i);
    const ch = sa ? { ...ch0, dx: ch0.dx + sa.dx, dy: ch0.dy + sa.alto, opacidade: ch0.opacidade * sa.opacidade } : ch0;
    const aviso = i.estado === 'aviso';
    // o golpe que não dá para segurar parado (vermelho) e o que dá (amarelo); no modo para daltônicos, laranja e azul
    // OS TRÊS TIPOS DE ATAQUE: o ATAQUE FORTE brilha AMARELO (só a defesa na hora certa segura) e o GOLPE TERRÍVEL
    // brilha VERMELHO (não dá para defender: pule ou esquive), o corpo inteiro, bem mais que o aviso do golpe fraco
    const pes = i.pesado && i.estado !== 'morto' ? i.pesado : undefined;
    const forte = pes ? pes.tipo === 'terrivel' : i.ataque === 'fogo' || i.ataque === 'virote' || i.ataque === 'lanca' || i.ataque === 'investida' || i.ataque === 'fogo3' || i.ataque === 'bote';
    const cor = pes ? corAviso(pes.tipo === 'terrivel' ? 'perigo' : 'cuidado', daltonico) : i.golpe === 'proprio' && !daltonico ? (golpeProprio(i)?.cor ?? '#ffd04a') : corAviso(forte ? 'perigo' : 'cuidado', daltonico);
    const pesAviso = !!pes && pes.fase === 'aviso';
    const pesK = pes ? (pes.fase === 'aviso' ? Math.max(0, Math.min(1, 1 - (pes.ate - t) / (i.pesados?.[pes.tipo].aviso ?? 1))) : 1) : 0;
    const apanhou = t - i.apanhouEm < 0.12;
    const preso = i.presoAte > 0 && t < i.presoAte && i.estado !== 'morto';
    // (20/12/2026) desde quando está neste estado e se está andando de verdade (cada um no seu ritmo, não todos juntos)
    let reg = estadoDesde.current.get(i.id);
    if (!reg || reg.estado !== i.estado || t < reg.desde) {
      reg = { estado: i.estado, desde: t, x: i.x, z: i.z ?? 0, mexeu: reg?.mexeu ?? -9 };
      estadoDesde.current.set(i.id, reg);
    }
    if (Math.abs(i.x - reg.x) + Math.abs((i.z ?? 0) - reg.z) > 0.001) reg.mexeu = t;
    reg.x = i.x;
    reg.z = i.z ?? 0;
    const noEstado = t - reg.desde;
    const fase = ((i.id.charCodeAt(i.id.length - 1) * 7 + i.id.length * 3) % 17) * 0.13;
    const andando = t - reg.mexeu < 0.1;
    const vivo = i.estado !== 'morto' && i.tipo !== 'boneco' && !preso;
    // andando: sobe e desce em passos (2 quadros); parado: respira em 2 quadros (cansado respira mais fundo)
    const anda = i.estado === 'anda' && vivo && andando ? (Math.floor((t + fase) * 7) % 2) * 0.06 : 0;
    const respira = vivo && !aviso && i.estado !== 'ataca' && !andando ? respiraQuadro(t, fase) * (i.estado === 'atordoado' ? 0.05 : 0.028) : 0;
    // preparando o golpe: encolhe para trás; na hora do golpe, avança
    const preparo = pesAviso ? pesK : aviso ? Math.max(0, Math.min(1, 1 - (i.estadoAte - t) / (i.ataque === 'fogo' ? 0.75 : 0.6))) : 0;
    // SOLTAR O GOLPE (20/12/2026): no começo do ataque, quem bate de perto dá um bote para a frente e estica; quem
    // atira dá um tranco para trás (o coice). Dura uns 0,25 s.
    const deLonge = i.ataque === 'fogo' || i.ataque === 'virote' || i.ataque === 'fogo3' || i.ataque === 'paginas' || i.ataque === 'copias' || i.ataque === 'bafo' || i.ataque === 'brasas' || i.ataque === 'onda';
    const solta = i.estado === 'ataca' && vivo ? Math.max(0, 1 - noEstado / 0.25) : 0;
    const bote = solta > 0 ? Math.sin(Math.min(1, (1 - solta) * 1.6) * Math.PI) * (deLonge ? -0.14 : 0.3) : 0;
    const avanca = (i.estado === 'ataca' && i.ataque === 'soco' ? 0.35 : bote) - (t - i.apanhouEm < 0.25 && i.estado !== 'morto' ? (1 - (t - i.apanhouEm) / 0.25) * 0.18 : 0);
    // o recuo do golpe: inclina para trás e amassa um pouco, voltando macio
    const recuo = t - i.apanhouEm < 0.3 && i.estado !== 'morto' && i.tipo !== 'boneco' ? Math.pow(1 - (t - i.apanhouEm) / 0.3, 2) : 0;
    // na diagonal: o lado da tela para onde ele olha vem do caminho dele no chão
    const ex = i.eixo?.x ?? Math.sign(h.x - i.x);
    const ez = i.eixo?.z ?? 0;
    const idir = ISO ? ((Math.sign(ex - ez) || i.dir) as 1 | -1) : i.dir;
    const balanco = i.tipo === 'boneco' && t - i.apanhouEm < 0.5 ? Math.sin((t - i.apanhouEm) * 30) * 12 * (1 - (t - i.apanhouEm) / 0.5) : 0;
    const larguraNoChao = naGradeDoHeroi(TAMANHO[i.tipo] ?? (i.tipo === 'feito' ? CHEFES_ACAO[i.chefe ?? '']?.tamanho : undefined) ?? i.gen?.tamanho ?? 2, spr ? colunasDoInimigo(spr) : null);
    if (aviso && !(i.tipo === 'feito' && !i.copia) && !rotuloEscondido.has(i.id) && !estado.fim) {
      const texto = rotuloDoAviso(i);
      if (texto) rotulosAgora.push({ id: i.id, x: i.x, z: i.z, y: i.y + cx(i.x) + larguraNoChao * 1.05 + 0.9, cor, texto });
    }
    return (
      <div key={i.id} className="absolute" style={{ opacity: ch.opacidade, left: emXz(i.x + (ISO ? avanca * ex : avanca * i.dir) + ch.dx, (i.z ?? 0) + (ISO ? avanca * ez : 0) + (sa?.dz ?? 0)), bottom: emYz(i.y + anda + cx(i.x) + ch.dy - ch.afunda, (i.z ?? 0) + (ISO ? avanca * ez : 0) + (sa?.dz ?? 0)), width: larg(larguraNoChao * esc(i.z)), translate: '-50% 0', zIndex: 10 + zi(i.z, i.x) }}>
        {/* a SOMBRA no chão (as cópias do Arquivista não têm: é assim que se acha o verdadeiro) */}
        {!i.copia && <span className={`absolute -bottom-[3%] left-1/2 h-[7%] -translate-x-1/2 rounded-[50%] ${i.tipo === 'arquivista' ? 'w-[100%] bg-black/70' : 'w-[80%] bg-black/40'}`} />}
        {/* O GOLPE TERRÍVEL: o chão em volta dele marca até onde vai pegar (pule ou saia de perto) */}
        {pes?.tipo === 'terrivel' && !ISO && (
          <span
            className="pointer-events-none absolute -bottom-[5%] left-1/2 block h-[12%] -translate-x-1/2 rounded-[50%] border-[0.5vmin]"
            style={{ width: `${(raioDoTerrivel(pes) * 2 * 100) / Math.max(0.5, larguraNoChao)}%`, borderColor: cor, background: `radial-gradient(ellipse, ${cor}55, ${cor}11 70%, transparent 72%)`, opacity: pes.fase === 'ataca' ? 1 : 0.35 + 0.5 * pesK * Math.abs(Math.sin(t * 16)), zIndex: -1 }}
          />
        )}
        {/* o brilho do ataque forte (amarelo) e do golpe terrível (vermelho): em volta do corpo inteiro, crescendo */}
        {pes && (
          <span className="pointer-events-none absolute -inset-[22%] block rounded-full" style={{ background: `radial-gradient(circle, ${cor}${pes.tipo === 'terrivel' ? 'aa' : '88'} 0%, ${cor}44 45%, transparent 70%)`, opacity: pes.fase === 'ataca' ? 1 : 0.45 + 0.55 * pesK * (Math.floor(t * (pes.tipo === 'terrivel' ? 12 : 8)) % 2 ? 1 : 0.6), zIndex: -1 }} />
        )}
        {/* onde o golpe vai pegar: a área pisca no chão */}
        {aviso && !ISO && !pes && (
          <span
            className="aviso-listrado pointer-events-none absolute -bottom-[4%] block h-[9%] rounded-[50%] border-[0.3vmin] border-transparent"
            style={{
              borderColor: daltonico ? cor : undefined,
              width: i.ataque === 'fogo' || i.ataque === 'virote' || i.ataque === 'fogo3' ? '420%' : i.ataque === 'investida' ? '600%' : i.ataque === 'lanca' ? '150%' : i.ataque === 'garra' ? '80%' : i.ataque === 'pulo' ? '220%' : i.ataque === 'bote' || i.ataque === 'rugido' ? '0%' : '110%',
              [i.dir > 0 ? 'left' : 'right']: '40%',
              background: `linear-gradient(${i.dir > 0 ? 90 : 270}deg, ${cor}cc, ${cor}22)`,
              opacity: 0.35 + 0.45 * Math.abs(Math.sin(t * 18)),
            } as CSSProperties}
          />
        )}
        <div
          className={apresenta?.ids.includes(i.id) && !sa ? `entrada-${apresenta.estilo}` : undefined}
          style={{
            opacity: i.escondido ? 0 : i.tipo === 'arquivista' && !i.copia && apagao && i.estado !== 'atordoado' ? 0.06 : undefined,
            transform: sa
              ? `scaleX(${(sa.olha > 0 ? -1 : 1) * sa.sx}) scaleY(${sa.sy}) rotate(${sa.giro}deg)`
              : `scaleX(${(i.tipo === 'boneco' ? 1 : idir > 0 ? -1 : 1) * (1 - preparo * 0.14 + recuo * 0.12 + solta * 0.14 - respira * 0.3)}) scaleY(${(1 + preparo * 0.1 - recuo * 0.16 - solta * 0.1 + respira) * ch.sobe}) rotate(${i.estado === 'morto' ? 85 : balanco + Math.round(preparo * 3) * -3 * idir + recuo * 14 + solta * 5 * idir}deg)`,
            transformOrigin: 'bottom center',
            transition: i.estado === 'morto' ? 'transform 500ms ease-in' : undefined,
            filter: pes && i.estado !== 'morto' && t - i.apanhouEm >= 0.12 ? `drop-shadow(0 0 ${0.6 + pesK * 1.2}vmin ${cor}) drop-shadow(0 0 ${0.3 + pesK * 0.6}vmin ${cor})${pes.tipo === 'terrivel' && Math.floor(t * 12) % 2 ? ' brightness(1.35)' : ''}` : sa && sa.escuro > 0.01 ? `brightness(${1 - sa.escuro * 0.95}) drop-shadow(0 0 ${sa.escuro * 1.5}vmin #8a4ad8)` : i.estado === 'morto' ? (ch.queda < 0.08 ? 'brightness(3)' : 'grayscale(1) brightness(0.5)') : t - i.apanhouEm < 0.06 ? 'brightness(0) invert(1)' : apanhou ? 'brightness(2.2)' : i.tipo === 'fornalha' && i.superAte !== undefined ? `brightness(${Math.floor(t * 12) % 2 ? 2.4 : 1.2}) drop-shadow(0 0 2vmin #ff3a1a)` : i.tipo === 'fornalha' && i.estado === 'atordoado' ? 'saturate(0.4) brightness(0.8)' : i.tipo === 'fornalha' && !aviso ? `drop-shadow(0 0 ${((i.calor ?? 0) / 100) * 2}vmin #ff6a2a)` : i.tipo === 'arquivista' && !i.copia && h.quem === 'helios' && copiasVivas > 0 ? 'drop-shadow(0 0 0.8vmin #ffe08a)' : aviso ? `drop-shadow(0 0 1.2vmin ${cor}) drop-shadow(0 0 0.6vmin ${cor})` : undefined,
            // o tremor do preparo cresce até a hora (em passos de pixel, não macio)
            translate: aviso ? `${(Math.floor(t * 30) % 2 ? 1 : -1) * (1 + preparo * 2.5)}% 0` : undefined,
          }}
        >
          {formaDele ? <DesenhoForma forma={formaDele} /> : i.tipo === 'boneco' || !spr ? <BonecoDePalha /> : <SpriteInimigo e={spr} />}
        </div>
        {i.tipo === 'pretoriano' && i.estado !== 'atordoado' && i.estado !== 'morto' && !preso && (
          <span className="pointer-events-none absolute top-[28%] block h-[46%] w-[22%] rounded-md border-[0.4vmin] border-black" style={{ [idir > 0 ? 'right' : 'left']: '-6%', background: 'linear-gradient(90deg, #8a2a2a, #c8962a 50%, #8a2a2a)', boxShadow: t - i.apanhouEm < 0.2 ? '0 0 2vmin #fff' : undefined } as CSSProperties} />
        )}
        {preso && (
          <svg viewBox="0 0 20 20" className="absolute inset-[10%] h-[80%] w-[80%] opacity-80" aria-hidden>
            {[2, 6, 10, 14, 18].map((k) => (
              <g key={k}>
                <line x1={k} y1="0" x2={k} y2="20" stroke="#d8cfb4" strokeWidth="0.6" />
                <line x1="0" y1={k} x2="20" y2={k} stroke="#d8cfb4" strokeWidth="0.6" />
              </g>
            ))}
          </svg>
        )}
        {aviso && (
          <span className="absolute -top-[22%] left-1/2 flex -translate-x-1/2 flex-col items-center font-pixel" style={{ color: cor, textShadow: '0.3vmin 0.3vmin 0 #000' }}>
            {/* no modo para daltônicos, a forma também diz: "!!" num losango = golpe forte (fuja); "!" num quadrado = dá para defender */}
            <span className={daltonico ? `flex items-center justify-center border-[0.5vmin] bg-black/70 leading-none ${forte ? 'rotate-45' : ''}` : undefined} style={daltonico ? { fontSize: `${3 + preparo * 2}vmin`, borderColor: cor, width: '1.7em', height: '1.7em' } : { fontSize: `${4 + preparo * 3}vmin` }}>
              <span className={daltonico && forte ? '-rotate-45' : undefined}>{pes ? (pes.tipo === 'terrivel' ? '!!!' : '!!') : daltonico && forte ? '!!' : '!'}</span>
            </span>
          </span>
        )}
        {/* O ÚLTIMO RECURSO: uma aura vermelha e dourada pulsando em volta dele enquanto dura */}
        {(i.ultimo ?? 0) > 0 && i.estado !== 'morto' && (
          <span className="pointer-events-none absolute -inset-[18%] block rounded-full" style={{ background: 'radial-gradient(circle, transparent 35%, #ff3a1a55 55%, #f2c14e33 70%, transparent 75%)', opacity: 0.6 + 0.4 * Math.abs(Math.sin(t * 10)), zIndex: -1 }} />
        )}
        {/* O PODER DO INIMIGO (20/12/2026): o anel no chão que fecha, os pontinhos subindo e o brilho de "vai agora"; e,
            ao soltar, o anel que abre e os quadradinhos espirrando para a frente */}
        {aviso && vivo && <PreparoInimigo k={preparo} cor={cor} t={t} />}
        {solta > 0 && <SoltaInimigo k={1 - solta} cor={cor} dir={idir} />}
        {/* PREPARANDO O GOLPE (29/11/2026, mais detalhe): faíscas da cor do ataque sendo puxadas para ele, cada vez mais perto */}
        {aviso &&
          i.tipo !== 'boneco' &&
          Array.from({ length: 7 }, (_, n) => {
            const a = n * 0.9 + t * 4;
            const r = (1 - preparo) * 55 + 8;
            return <span key={`carga-${n}`} className="pointer-events-none absolute block aspect-square w-[5%] min-w-[3px] rounded-full" style={{ left: `${50 + Math.cos(a) * r}%`, top: `${48 + Math.sin(a) * r * 0.7}%`, background: n % 2 ? '#fff' : cor, boxShadow: `0 0 1vmin ${cor}`, opacity: 0.35 + preparo * 0.65 }} />;
          })}
        {/* levou o golpe: a máquina solta fumacinha */}
        {t - i.apanhouEm < 0.5 &&
          i.estado !== 'morto' &&
          i.tipo !== 'boneco' &&
          [0, 1, 2].map((n) => {
            const k = (t - i.apanhouEm) / 0.5;
            return <span key={`fumo-${n}`} className="pointer-events-none absolute block aspect-square rounded-full bg-[#9a9aa8]" style={{ left: `${30 + n * 18}%`, top: `${30 - k * 30 - n * 4}%`, width: `${(10 + k * 14) * (1 - n * 0.2)}%`, opacity: (1 - k) * 0.55, filter: 'blur(1px)' }} />;
          })}
        {/* O Helios vê o PRÓXIMO ataque antes */}
        {h.quem === 'helios' && i.estado === 'anda' && i.tipo !== 'boneco' && (
          <span className="absolute -top-[12%] left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/60 px-1 font-pixel text-[1.6vmin] text-[#ffe08a]">
            PRÓXIMO: {Math.abs(h.x - i.x) > 3 || i.vez % 3 === 2 ? 'FOGO' : 'SOCO'}
          </span>
        )}
        {/* tonto: estrelinhas girando em volta da cabeça (a pose de "apanhou" que todo inimigo tem) */}
        {i.estado === 'atordoado' && i.tipo !== 'boneco' && !preso &&
          [0, 1, 2].map((n) => {
            const a = t * 5 + (n * Math.PI * 2) / 3;
            return (
              <span key={`tonto-${n}`} className="pointer-events-none absolute block aspect-square w-[12%]" style={{ left: `${50 + Math.cos(a) * 34}%`, top: `${4 + Math.sin(a) * 6}%`, translate: '-50% -50%', zIndex: Math.sin(a) > 0 ? 3 : 0 }} aria-hidden>
                <svg viewBox="0 0 5 5" shapeRendering="crispEdges" className="block w-full"><rect x="2" y="0" width="1" height="5" fill="#ffe08a" /><rect x="0" y="2" width="5" height="1" fill="#ffe08a" /><rect x="2" y="2" width="1" height="1" fill="#fff" /></svg>
              </span>
            );
          })}
        {i.estado === 'atordoado' && i.tipo !== 'boneco' && !preso && !estado.fim && <span className="absolute -top-[10%] left-1/2 -translate-x-1/2 whitespace-nowrap font-pixel text-[1.8vmin] text-[#ffe08a]">{i.tipo === 'leao' || i.tipo === 'fornalha' || i.tipo === 'arquivista' || i.tipo === 'feito' || i.gen?.chefe ? 'CANSADO! BATA AGORA!' : 'TONTO'}</span>}
      </div>
    );
  };

  const nomesEvento: Partial<Record<string, string>> = { grade: 'A GRADE CAIU NELE!', empurrou: 'EMPURROU!', fisgou: 'FISGOU!', acendeu: 'ACENDEU!', bateu: 'BATEU NA COLUNA! AGORA!', escuro: 'NO ESCURO NÃO ENTRA!', roubou: 'ROUBOU SEU ÂNIMO!', perfeito: 'PERFEITO!', bloqueio: 'BLOQUEOU', esquivou: 'ESQUIVOU!', reflexo: 'VOLTOU!', preso: 'PRESO NA REDE!', cura: 'CUROU!', clarao: 'CLARÃO!', queda: 'DESPENCOU!', explosao: 'BUM!', defendeu: 'DEFENDEU! QUEBRE A GUARDA', quebrou: 'GARRA QUEBRADA!', superaquecida: 'SUPERAQUECEU!', esfriou: 'ESFRIOU! BATA AGORA!', falsa: 'ERA FALSA!', achou: 'ACHOU O VERDADEIRO! BATA!', apagao: 'APAGÃO!', cansado: 'CANSOU! AGORA!', puxou: 'PUXOU!', cego: 'CEGO!', errou: 'ERROU!', especial: gd.especial.nome + '!', contra: 'CONTRA!', ponto: 'PONTO FRACO!', laco: 'LAÇO!', escorregou: 'ESCORREGOU!', gancho: 'GANCHO!', quicou: 'QUICOU!', costas: 'PELAS COSTAS!', desabou: 'OS LIVROS DESABARAM!', carregou: 'CARREGADO!', semfolego: 'SEM FÔLEGO!', guarda: 'GUARDA QUEBRADA!' };

  /**
   * A FILA DE AVISOS (20/12/2026, os jogadores da rodada 3: "frase demais ao mesmo tempo, uma por cima da outra"): no
   * meio, logo abaixo do objetivo, fica UM aviso grande de cada vez (filaAvisos.ts). O aviso de ataque perigoso ganha
   * do estado (fase, onda, troca, o chefe aprendeu), que ganha do elogio (o nome do golpe). Com a luta acabada, nenhum.
   */
  const evFundo = [...estado.eventos].reverse().find((ev) => ev.tipo === 'fundo');
  const evFase = [...estado.eventos].reverse().find((x) => x.tipo === 'fase');
  const evOnda = [...estado.eventos].reverse().find((x) => x.tipo === 'onda' && x.valor !== undefined);
  const evTroca = [...estado.eventos].reverse().find((ev) => ev.tipo === 'troca');
  const quemTrocou = evTroca ? GLADIADORES_ACAO[(evTroca.texto ?? h.quem) as Quem] : null;
  const avisoFeito = feito && feito.estado === 'aviso' && defFeito && !apresenta ? ((feito.golpe === 'proprio' ? golpeProprio(feito)?.nome : defFeito.avisos[feito.golpe ?? '']) ?? '') : '';
  // O GOLPE TERRÍVEL DO CHEFÃO (pesadosChefes.ts): o nome dele no meio da tela enquanto se prepara (a hora dele)
  const terrivelChefe = estado.inimigos.find((i) => i.ritmoFases && i.pesado?.tipo === 'terrivel' && i.pesado.fase === 'aviso' && i.estado !== 'morto');
  const avisoMeio: AvisoLuta | null = avisoDaVez(
    [
      !!terrivelChefe?.pesado && !!terrivelChefe.pesados && { chave: `terrivel-${terrivelChefe.id}-${terrivelChefe.pesado.ate}`, texto: `${terrivelChefe.pesados.terrivel.nome.toUpperCase()}!`, prioridade: PRIORIDADE.perigo, desde: terrivelChefe.pesado.ate - terrivelChefe.pesados.terrivel.aviso - 0.05, ate: terrivelChefe.pesado.ate + 0.25, cor: corAviso('perigo', daltonico) },
      !!estado.fundo?.atual && t < estado.fundo.atual.em && { chave: 'fundo', texto: estado.fundo.atual.texto, prioridade: PRIORIDADE.perigo, desde: evFundo?.t ?? 0, ate: estado.fundo.atual.em, cor: '#ffcf8a' },
      !!avisoFeito && !!feito && { chave: `feito-${feito.id}-${feito.golpe}`, texto: avisoFeito, prioridade: PRIORIDADE.perigo, desde: feito.estadoAte - 1, ate: feito.estadoAte, cor: defFeito?.cor ?? '#ff8a6a' },
      !!evFase && { chave: `fase-${evFase.id}`, texto: `FASE ${evFase.valor}!`, prioridade: PRIORIDADE.estado, desde: evFase.t, ate: evFase.t + 1.6, cor: '#ff5a3a' },
      !!evOnda && { chave: `onda-${evOnda.id}`, texto: `ONDA ${evOnda.valor}!`, prioridade: PRIORIDADE.estado, desde: evOnda.t, ate: evOnda.t + 1.4, cor: '#ff8a6a' },
      !!evTroca && !!quemTrocou && { chave: `troca-${evTroca.id}`, texto: `${quemTrocou.nome.toUpperCase()} ENTRA!`, prioridade: PRIORIDADE.estado, desde: evTroca.t, ate: evTroca.t + 0.9, cor: quemTrocou.cor },
      // RASCUNHO: o respiro depois da apresentação
      estado.preparoAte !== undefined && t < estado.preparoAte && !apresenta && { chave: 'preparo', texto: 'PREPARE-SE!', prioridade: PRIORIDADE.estado, desde: estado.preparoAte - RESPIRO, ate: estado.preparoAte, cor: '#9fe8ff' },
      copiasVivas > 0 && !apresenta && { chave: 'copias', texto: `${copiasVivas + 1} ARQUIVISTAS: SÓ O VERDADEIRO TEM SOMBRA${h.quem === 'helios' ? ' (O HELIOS VÊ O BRILHO)' : ''}`, prioridade: PRIORIDADE.estado, desde: 0, ate: Infinity, cor: '#c8a0ff' },
      !!emblemaAgiu?.texto && { chave: `emblema:${emblemaAgiu.texto}:${emblemaAgiu.id}`, texto: nomeDaRara(emblemaAgiu.texto), prioridade: PRIORIDADE.elogio, desde: emblemaAgiu.t, ate: emblemaAgiu.t + 1.4 },
      !!ultimoGolpe && !['seq1', 'seq2'].includes(ultimoGolpe.texto ?? '') && { chave: `golpe-${ultimoGolpe.id}`, texto: `${golpeDe(h, ultimoGolpe.texto as Momento).nome}!`, prioridade: PRIORIDADE.elogio, desde: ultimoGolpe.t, ate: ultimoGolpe.t + 0.8, cor: gd.cor },
    ],
    t,
    !!estado.fim || !!replay,
  );
  // perigo no ar (alguém vai atacar, ou o aviso do meio é de perigo): as falas de luta esperam
  const perigoAgora = (avisoMeio?.prioridade ?? 0) >= PRIORIDADE.perigo || estado.inimigos.some((i) => i.estado === 'aviso' && i.tipo !== 'boneco');
  // a faixa de cima (o objetivo, o aviso do meio, o professor, a dica das Ondas), logo abaixo das barras
  const topoFaixa = `calc(${cartas.length ? 28 : 24.5}% + ${pecaAgora || emblemasAgora.length ? 6 : 0}vmin)`;

  return (
    <main className={historia ? 'flex w-full flex-col items-center gap-2' : 'mx-auto flex min-h-[100dvh] max-w-[1400px] flex-col items-center gap-2 bg-[#0c0a10] p-0 sm:p-3'}>
      <div ref={arenaRef} className={`arena-acao relative overflow-hidden bg-black sm:rounded-lg ${replay ? 'luta-em-replay' : ''}`} style={{ width: historia ? `min(100%, calc((100dvh - var(--topo-luta, 0px) - ${toque ? '0px' : LINHA_TECLAS}) * 16 / 9))` : `min(100%, calc((100dvh - 1.5rem - ${toque ? '0px' : LINHA_TECLAS}) * 16 / 9))`, aspectRatio: '16 / 9' }}>
        <div className="absolute inset-0" style={{ transform: treme }}>
          {/* o fundo no estilo do protótipo, com o jeito de cada lugar (Coliseu, Biblioteca, porto, navio...) */}
          {/* na diagonal: o céu da noite atrás da plateia */}
          {ISO && <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% -20%, #3a2a5a 0%, #1a1028 45%, #0a0610 100%)' }} />}
          {!ISO && <FundoArena
            tema={estado.tema}
            cam={cam}
            vista={vista}
            t={t}
            chuva={/tempestade/.test(lugar ?? '')}
            fogo={/chamas/.test(lugar ?? '')}
            palco={estado.tema === 'coliseu' ? <Arquibancada cam={cam} vista={vista} t={t} animo={chefe?.plateia ?? 45} festa={festa} escura={estado.escuro} nome={gd.nome} /> : undefined}
          />}
          {/* as paredes das pontas (o limite da arena) e os degraus do chão */}
          {!ISO && <ParedesArena tema={estado.tema} largura={L} emX={emX} larg={larg} chao={CHAO} />}
          {/* A ARENA NA DIAGONAL: o chão de blocos de areia em losango, o muro do fundo e a beirada da frente */}
          {ISO && <EstadioIso L={L} P={P} cam={{ x: ic.x, y: ic.y, kx: 100 / vista, ky: 100 / VISTA_ALT }} reacao={reacaoAgora(plateia.current.cabeca, estado.t)} olas={plateia.current.cabeca.olas} escuro={estado.escuro} />}
          {/* NO CHÃO DA DIAGONAL: o aviso de cada inimigo (uma faixa para onde ele vai), o arco do golpe e a seta do gladiador */}
          {ISO && (
            <ChaoIso cam={{ x: ic.x, y: ic.y, kx: 100 / vista, ky: 100 / VISTA_ALT }}>
              {estado.inimigos
                .filter((i) => i.estado === 'aviso' && i.ataque && i.ataque !== 'bote' && i.ataque !== 'rugido' && !(i.tipo === 'generico' && i.golpe === 'familia'))
                .map((i) => {
                  const dx = h.x - i.x;
                  const dz = (h.z ?? 0) - (i.z ?? 0);
                  const d = Math.hypot(dx, dz) || 1;
                  const e = i.eixo ?? { x: dx / d, z: dz / d };
                  const comp = i.ataque === 'fogo' || i.ataque === 'virote' || i.ataque === 'fogo3' ? 8 : i.ataque === 'investida' ? 9 : i.ataque === 'lanca' ? 3.2 : i.ataque === 'garra' ? 1.8 : i.ataque === 'pulo' ? 4.4 : 2.4;
                  const w = ((TAMANHO[i.tipo] ?? (i.tipo === 'feito' ? CHEFES_ACAO[i.chefe ?? '']?.tamanho : undefined) ?? i.gen?.tamanho ?? 2) > 2.6 ? 1.6 : 1.1) / 2;
                  const nx = -e.z;
                  const nz = e.x;
                  const cor = corAviso(i.ataque === 'fogo' || i.ataque === 'virote' || i.ataque === 'lanca' || i.ataque === 'investida' || i.ataque === 'fogo3' ? 'perigo' : 'cuidado', daltonico);
                  const z0 = i.z ?? 0;
                  const pts = [
                    [i.x + e.x * 0.4 + nx * w, z0 + e.z * 0.4 + nz * w],
                    [i.x + e.x * comp + nx * w, z0 + e.z * comp + nz * w],
                    [i.x + e.x * (comp + 0.5), z0 + e.z * (comp + 0.5)],
                    [i.x + e.x * comp - nx * w, z0 + e.z * comp - nz * w],
                    [i.x + e.x * 0.4 - nx * w, z0 + e.z * 0.4 - nz * w],
                  ];
                  const preparo = Math.max(0, Math.min(1, 1 - (i.estadoAte - t) / 0.7));
                  return (
                    <g key={`aviso-${i.id}`} opacity={0.45 + 0.4 * Math.abs(Math.sin(t * 16))}>
                      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={cor} fillOpacity={0.22} stroke={cor} strokeWidth={daltonico ? 3 : 2} strokeDasharray={daltonico ? '6 4' : undefined} vectorEffect="non-scaling-stroke" />
                      {/* a faixa enche conforme o golpe chega */}
                      <polygon points={[pts[0], [i.x + e.x * (0.4 + (comp - 0.4) * preparo) + nx * w, z0 + e.z * (0.4 + (comp - 0.4) * preparo) + nz * w], [i.x + e.x * (0.4 + (comp - 0.4) * preparo) - nx * w, z0 + e.z * (0.4 + (comp - 0.4) * preparo) - nz * w], pts[4]].map((p) => p!.join(',')).join(' ')} fill={cor} fillOpacity={0.35} />
                    </g>
                  );
                })}
              {/* O GOLPE TERRÍVEL (vermelho): o círculo no chão em volta dele, do tamanho que pega (o do chefão, maior) */}
              {estado.inimigos.map((i) => {
                const p = i.pesado;
                if (!p || p.tipo !== 'terrivel' || i.estado === 'morto') return null;
                const k = p.fase === 'aviso' ? Math.max(0, Math.min(1, 1 - (p.ate - t) / (i.pesados?.terrivel.aviso ?? 1))) : 1;
                return <TerrivelNoChao key={`terrivel-${i.id}`} x={i.x} z={i.z ?? 0} r={raioDoTerrivel(p)} k={k} bate={p.fase === 'ataca'} cor={corAviso('perigo', daltonico)} t={t} chefe={!!i.ritmoFases} />;
              })}
              {/* O ATAQUE PRÓPRIO de cada um (ataquesProprios.ts): o desenho no chão enche até a hora; quando cai, pisca */}
              {estado.inimigos.flatMap((i) => (i.areas ?? []).filter((a) => t < a.em + 0.3).map((a, k) => <AreaNoChao key={`area-${i.id}-${k}`} a={a} cor={golpeProprio(i)?.cor ?? '#ffd04a'} t={t} />))}
              {/* O ALCANCE DO GOLPE (20/12/2026, os jogadores: "batia no ar"): um leque bem fraco no chão, na frente dele,
                  do tamanho que o golpe pega. Fica dourado quando tem inimigo dentro (é a hora de bater). */}
              {!h.golpe && h.vida > 0 && (() => {
                const fx = h.fx ?? h.dir;
                const fz = h.fz ?? 0;
                const a = Math.atan2(fz, fx);
                const r = golpeDe(h, 'seq1').alcance + 0.5;
                const pega = vivos.some((i) => {
                  const vx = i.x - h.x;
                  const vz = (i.z ?? 0) - (h.z ?? 0);
                  const d = Math.hypot(vx, vz);
                  const rr = r + (grandao(i) ? 0.9 : 0);
                  return d <= rr && (d < 0.6 || (vx * fx + vz * fz) / d > 0.34);
                });
                return <path data-alcance={pega ? 'pega' : 'longe'} d={fatia(h.x, h.z ?? 0, r, a - 1.22, a + 1.22, 0.55)} fill={pega ? '#ffe08a' : '#fff6d0'} fillOpacity={pega ? 0.26 : 0.12} stroke={pega ? '#ffe08a' : '#fff6d0'} strokeOpacity={pega ? 0.8 : 0.45} strokeWidth={pega ? 2 : 1.5} strokeDasharray={pega ? undefined : '4 4'} vectorEffect="non-scaling-stroke" />;
              })()}
              {/* a seta de para onde o gladiador está virado */}
              {(() => {
                const fx = h.fx ?? h.dir;
                const fz = h.fz ?? 0;
                const a = Math.atan2(fz, fx);
                return <path d={fatia(h.x, h.z ?? 0, 1.25, a - 0.32, a + 0.32, 0.85)} fill="#f2c14e" fillOpacity={0.55} stroke="#3a2a10" strokeOpacity={0.5} strokeWidth={1} vectorEffect="non-scaling-stroke" />;
              })()}
              {/* o arco do golpe: varre o chão na frente dele */}
              {h.golpe && g && (() => {
                const total = g.antes + g.ativo + g.depois;
                const k = Math.min(1, h.golpe.t / Math.max(0.05, total));
                const a = Math.atan2(h.fz ?? 0, h.fx ?? h.dir);
                const meia = h.golpe.momento === 'giro' ? Math.PI : 1.25;
                const r = g.alcance + 0.5;
                const ate = -meia + 2 * meia * Math.min(1, k * 1.8);
                return <path d={fatia(h.x, h.z ?? 0, r, a - meia, a + Math.max(-meia + 0.05, ate), 0.5)} fill="#fff6d0" fillOpacity={0.4 * (1 - k)} stroke="#fff" strokeOpacity={0.7 * (1 - k)} strokeWidth={2} vectorEffect="non-scaling-stroke" />;
              })()}
            </ChaoIso>
          )}
          {estado.degraus?.length ? <DegrausArena degraus={estado.degraus} emX={emX} larg={larg} altura={(u) => `${(u / VISTA_ALT) * 100}%`} /> : null}
          {/* os PORTÕES DAS JAULAS (a grade da luta do Leão), dentro da parede */}
          {estado.aderecos
            .filter((a) => a.def.desenho === 'grade')
            .map((a) => {
              const falta = a.prontoEm - t;
              const total = 9 * 1.5;
              // acabou de cair: fica no chão 3 segundos; depois sobe devagar até ficar pronta de novo
              const aberta = falta <= 0 ? 1 : falta > total - 3 ? 0 : 1 - falta / (total - 3);
              return <PortaoJaula key={a.id} x={a.x} lado={a.x < L / 2 ? 'esq' : 'dir'} aberta={aberta} pronta={falta <= 0} avisar={!!chefe && chefe.estado !== 'morto' && Math.abs(chefe.x - a.x) < 7} olhos={!!chefe && !chefe.filhotes} t={t} emX={ISO ? (x) => emXz(x, a.z ?? P) : emX} larg={larg} noMuro={ISO ? { bottom: (emXz(a.x, a.z ?? P), emYz(0, a.z ?? P)), height: `${(2.1 / VISTA_ALT) * 100}%` } : undefined} />;
            })}
          {florEv && !ISO && <FloresDaPlateia t={t} desde={florEv.t} alvo={emX(h.x)} />}

          {/* a FORNALHA: as marcas do bafo, os pilares de fogo, o anel da explosão e o vapor quando esfria */}
          {forno && forno.ataque === 'bafo' && forno.estado === 'aviso' &&
            (forno.alvos ?? []).map((x, k) => (
              <span key={`bafo-${k}`} className="pointer-events-none absolute block h-[6%] rounded-[50%] border-[0.5vmin] border-[#ff6a1a]" style={{ ...marca(x, forno.alvosZ?.[k], 1.8), background: '#ff6a1a44', opacity: 0.5 + 0.5 * Math.abs(Math.sin(t * 18)), zIndex: 9 }} />
            ))}
          {estado.eventos
            .filter((ev) => ev.tipo === 'pilar' && t - ev.t < 0.55)
            .map((ev) => (
              <span key={ev.id} className="pointer-events-none absolute block rounded-t-full" style={{ left: emXz(ev.x, ev.z), bottom: emY(cx(ev.x)), width: larg(1.2), height: `${60 * Math.min(1, (t - ev.t) * 8)}%`, translate: '-50% 0', background: 'linear-gradient(#fff6c0, #ffb04a 30%, #ff5a1acc 70%, #c0283c00)', boxShadow: '0 0 3vmin #ff6a1a', opacity: 1 - (t - ev.t) / 0.55, zIndex: 31 }} />
            ))}
          {forno && forno.superAte !== undefined && (
            <span className="pointer-events-none absolute block h-[8%] rounded-[50%] border-[0.6vmin] border-[#ff3a1a]" style={{ left: emX(forno.x), bottom: emY(cx(forno.x)), width: larg(8), translate: '-50% 50%', background: '#ff3a1a33', opacity: 0.5 + 0.5 * Math.abs(Math.sin(t * 22)), zIndex: 9 }} />
          )}
          {estado.eventos
            .filter((ev) => ev.tipo === 'esfriou' && t - ev.t < 1.4)
            .flatMap((ev) => [0, 1, 2, 3, 4].map((n) => ({ ev, n })))
            .map(({ ev, n }) => {
              const k = (t - ev.t) / 1.4;
              return <span key={`${ev.id}-${n}`} className="pointer-events-none absolute block aspect-square rounded-full bg-white/70 blur-[2px]" style={{ left: emXz(ev.x + (n - 2) * 0.5, ev.z), bottom: emY(1.4 + k * 2.5 + n * 0.15), width: larg(0.6 + k * 0.6), opacity: 1 - k, zIndex: 31 }} />;
            })}
          {/* o ARQUIVISTA: as marcas das gavetas, as gavetas despencando e a nuvem de tinta quando ele some ou se copia */}
          {arq && arq.ataque === 'gavetas' && arq.estado === 'aviso' &&
            (arq.alvos ?? []).map((x, k) => (
              <span key={`gav-${k}`} className="pointer-events-none absolute block h-[6%] rounded-[50%] border-[0.5vmin] border-[#a86ad8]" style={{ ...marca(x, arq.alvosZ?.[k], 1.8), background: '#a86ad844', opacity: 0.5 + 0.5 * Math.abs(Math.sin(t * 18)), zIndex: 9 }} />
            ))}
          {estado.eventos
            .filter((ev) => ev.tipo === 'gaveta' && t - ev.t < 0.6)
            .map((ev) => {
              const k = Math.min(1, (t - ev.t) / 0.15);
              return (
                <span key={ev.id} className="pointer-events-none absolute block rounded-sm border-[0.4vmin] border-black" style={{ left: emXz(ev.x, ev.z), bottom: emY((1 - k) * 6), width: larg(1.3), height: '9%', translate: '-50% 0', background: 'linear-gradient(#c8962a, #8a5a1a)', boxShadow: 'inset 0 -1vmin 0 #5a3a10', opacity: t - ev.t > 0.4 ? 1 - (t - ev.t - 0.4) / 0.2 : 1, zIndex: 31 }}>
                  <span className="absolute left-1/2 top-[35%] block h-[18%] w-[30%] -translate-x-1/2 rounded-sm bg-[#3a2410]" />
                </span>
              );
            })}
          {estado.eventos
            .filter((ev) => ev.tipo === 'sumiu' && t - ev.t < 0.8)
            .flatMap((ev) => [0, 1, 2, 3, 4, 5].map((n) => ({ ev, n })))
            .map(({ ev, n }) => {
              const k = (t - ev.t) / 0.8;
              const ang = n * 1.05;
              return <span key={`${ev.id}-${n}`} className="pointer-events-none absolute block aspect-square rounded-full" style={{ left: emXz(ev.x + Math.cos(ang) * k * 1.2, ev.z), bottom: emY(1.2 + Math.sin(ang) * k * 1), width: larg(0.9 * (1 - k * 0.5)), background: n % 2 ? '#1a0a2a' : '#5a2a8a', opacity: 1 - k, zIndex: 31 }} />;
            })}
          {/* no apagão, só a sombra dele aparece (uma mancha de tinta que anda no chão) */}
          {apagao && arq && (
            <span className="pointer-events-none absolute block h-[5%] rounded-[50%]" style={{ left: emX(arq.x), bottom: emY(cx(arq.x)), width: larg(2.4), translate: '-50% 50%', background: 'radial-gradient(ellipse, #000 40%, #a86ad8aa 70%, transparent)', boxShadow: '0 0 2vmin #a86ad8', zIndex: 35 }} />
          )}
          {/* os NÚMEROS da ordem do ataque próprio (a profecia da Sibila: cai na ordem) */}
          {estado.inimigos.flatMap((i) =>
            (i.areas ?? [])
              .filter((a) => a.n !== undefined && t < a.em)
              .map((a) => (
                <span key={`num-${i.id}-${a.n}`} className="pointer-events-none absolute block font-pixel text-[3vmin]" style={{ left: emXz(a.x, a.z), bottom: emYz(cx(a.x) + 0.4, a.z), translate: '-50% 50%', color: '#fff6e0', textShadow: '0.3vmin 0.3vmin 0 #000', zIndex: 30 }}>
                  {a.n}
                </span>
              )),
          )}
          {/* as marcas do golpe da família (rastro de fogo, salto do gato, lanterna...) */}
          {estado.inimigos
            .filter((i) => i.tipo === 'generico' && i.alvos && (i.estado === 'aviso' || i.estado === 'ataca'))
            .flatMap((i) => (i.alvos ?? []).map((x, k) => ({ i, x, k })))
            .map(({ i, x, k }) => {
              const cor = FAMILIAS[i.gen?.familia ?? '']?.cor ?? '#ffd04a';
              return <span key={`fam-${i.id}-${k}`} className="pointer-events-none absolute block h-[5%] rounded-[50%] border-[0.4vmin]" style={{ ...marca(x, i.alvosZ?.[k], 1.6), borderColor: cor, background: `${cor}44`, opacity: 0.5 + 0.5 * Math.abs(Math.sin(t * 18)), zIndex: 9 }} />;
            })}
          {/* lento (rede ou agarrão): a rede em volta do gladiador */}
          {t < (h.lentoAte ?? 0) && (
            <span className="pointer-events-none absolute block" style={{ left: emX(h.x), bottom: emY(h.y + cx(h.x)), width: larg(1.4), height: '30%', translate: '-50% 0', backgroundImage: 'repeating-linear-gradient(45deg, #d8cfb466 0 2px, transparent 2px 9px), repeating-linear-gradient(-45deg, #d8cfb466 0 2px, transparent 2px 9px)', zIndex: 21 }} />
          )}
          {/* as peças no chão: engrenagens douradas girando */}
          {(estado.pecas ?? []).map((p) => (
            <span key={`peca-${p.id}`} className="pointer-events-none absolute block" style={{ left: emX(p.x), bottom: emY(p.y + cx(p.x)), width: larg(0.58), translate: '-50% 50%', rotate: `${(t * 400 + p.id * 37) % 360}deg`, zIndex: 22, filter: `drop-shadow(0 0 ${0.8 + 0.6 * Math.abs(Math.sin(t * 6 + p.id))}vmin #f2c14e) brightness(${1.1 + 0.25 * Math.abs(Math.sin(t * 6 + p.id))})` }}>
              <Icone nome="engrenagem" className="w-full" />
            </span>
          ))}
          {/* os chefões feitos à mão: as marcas do chão (na cor dele), os pilares, as coisas que despencam e o raio que varre */}
          {feito && (feito.estado === 'aviso' || feito.estado === 'ataca') &&
            (feito.alvos ?? []).map((x, k) => (
              <span key={`marca-${k}`} className="pointer-events-none absolute block h-[6%] rounded-[50%] border-[0.5vmin]" style={{ ...marca(x, feito.alvosZ?.[k], 1.9), borderColor: defFeito?.cor, background: `${defFeito?.cor ?? '#fff'}44`, opacity: 0.5 + 0.5 * Math.abs(Math.sin(t * 18)), zIndex: 9 }}>
                {feito.golpe === 'profecia' && <span className="absolute bottom-[120%] left-1/2 -translate-x-1/2 font-pixel text-[3vmin]" style={{ color: defFeito?.cor, textShadow: '0.3vmin 0.3vmin 0 #000' }}>{k + 1}</span>}
              </span>
            ))}
          {estado.eventos
            .filter((ev) => ev.tipo === 'pilar' && ev.texto && t - ev.t < 0.55)
            .map((ev) => (
              <span key={ev.id} className="pointer-events-none absolute block rounded-t-full" style={{ left: emXz(ev.x, ev.z), bottom: emY(cx(ev.x)), width: larg((ev.valor ?? 0.9) * 1.3), height: `${60 * Math.min(1, (t - ev.t) * 8)}%`, translate: '-50% 0', background: FORMA_PILAR[ev.texto ?? ''] ?? FORMA_PILAR.fogo, opacity: 1 - (t - ev.t) / 0.55, zIndex: 31 }} />
            ))}
          {estado.eventos
            .filter((ev) => ev.tipo === 'cai' && t - ev.t < 0.6)
            .map((ev) => {
              const k = Math.min(1, (t - ev.t) / 0.15);
              return (
                <span key={ev.id} className="pointer-events-none absolute block" style={{ left: emXz(ev.x, ev.z), bottom: emY((1 - k) * 6), width: larg((ev.valor ?? 0.9) * 1.5), translate: '-50% 0', opacity: t - ev.t > 0.4 ? 1 - (t - ev.t - 0.4) / 0.2 : 1, zIndex: 31 }}>
                  <DesenhoForma forma={ev.texto ?? 'pedra'} />
                </span>
              );
            })}
          {estado.inimigos
            .filter((i) => i.varre)
            .map((i) => (
              <span key={`varre-${i.id}`} className="pointer-events-none absolute block rounded-full" style={{ left: emX(i.varre!.x), bottom: emY(i.varre!.alto ? 1 : 0), width: larg(0.9), height: i.varre!.alto ? '22%' : '14%', translate: '-50% 0', background: FORMA_PILAR[i.varre!.forma] ?? FORMA_PILAR.olho, boxShadow: `0 0 3vmin ${defFeito?.cor ?? '#ff3a3a'}`, zIndex: 31 }} />
            ))}
          {/* no escuro, os OLHOS dos chefões brilham (dá para saber onde estão); piscam forte no aviso */}
          {(estado.escuro || apagao) &&
            estado.inimigos
              .filter((i) => i.tipo === 'feito' && !i.escondido && i.estado !== 'morto' && i.chefe !== 'eclipse')
              .map((i) => {
                const tam = CHEFES_ACAO[i.chefe ?? '']?.tamanho ?? 2;
                const forte = i.estado === 'aviso' && Math.floor(t * 10) % 2 === 0;
                return [-1, 1].map((lado) => (
                  <span key={`olho-${i.id}-${lado}`} className="pointer-events-none absolute block aspect-square rounded-full" style={{ left: emX(i.x + lado * tam * 0.09 + i.dir * tam * 0.06), bottom: emY(i.y + tam * 0.78 + cx(i.x)), width: larg(tam * 0.06), translate: '-50% 0', background: forte ? '#ffffff' : '#ff4a6a', boxShadow: `0 0 ${forte ? 2.4 : 1.2}vmin #ff2a4a`, zIndex: 35 }} />
                ));
              })}
          {/* o ECLIPSE brilha no escuro (siga o brilho) */}
          {feito?.chefe === 'eclipse' && !feito.escondido && feito.estado !== 'morto' && (
            <span className="pointer-events-none absolute block aspect-square rounded-full" style={{ left: emX(feito.x), bottom: emY(0.6), width: larg(4), translate: '-50% 25%', background: 'radial-gradient(circle, #c8a0ff66, #8a5ad833 45%, transparent 70%)', zIndex: 35 }} />
          )}
          {/* escondido (mergulhado): só a sombra dele, embaixo da água, seguindo você */}
          {estado.inimigos
            .filter((i) => i.escondido && i.alvoX !== undefined && i.estado !== 'morto')
            .map((i) => (
              <span key={`sombra-${i.id}`} className="pointer-events-none absolute block h-[6%] rounded-[50%]" style={{ left: emXz(i.alvoX!, i.alvoZ), bottom: emY(cx(i.alvoX!)), width: larg(3), translate: '-50% 50%', background: 'radial-gradient(ellipse, #000a 40%, #1a3a6a88 70%, transparent)', opacity: i.alvos ? 0.6 + 0.4 * Math.abs(Math.sin(t * 20)) : 0.9, zIndex: 9 }} />
            ))}
          {/* o ritmo do tambor: a tela pulsa em cada batida (forte na terceira) */}
          {estado.eventos
            .filter((ev) => ev.tipo === 'batida' && t - ev.t < 0.25)
            .map((ev) => (
              <div key={ev.id} className="pointer-events-none absolute inset-0 z-[8]" style={{ boxShadow: `inset 0 0 ${ev.valor === 3 ? 10 : 5}vmin #e8d8b0${ev.valor === 3 ? '88' : '44'}` }} />
            ))}
          {/* a marca do bote: onde o Leão vai cair */}
          {chefe && chefe.ataque === 'bote' && (chefe.estado === 'aviso' || chefe.noAr) && chefe.alvoX !== undefined && (
            <span className="pointer-events-none absolute block h-[6%] rounded-[50%] border-[0.5vmin] border-[#ff3a3a]" style={{ left: emXz(chefe.alvoX, chefe.alvoZ), bottom: emY(cx(chefe.alvoX)), width: ISO ? larg(3.6) : '34%', translate: '-50% 50%', background: '#ff3a3a33', opacity: 0.5 + 0.5 * Math.abs(Math.sin(t * 16)), zIndex: 9 }} />
          )}
          {/* fase 2: o chão racha; fase 3: luz vermelha na arena */}
          {modo === 'chefe' && faseChefe >= 1 && (
            <svg viewBox="0 0 100 20" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-[19%]" aria-hidden>
              <path d="M5 2 L12 9 L9 14 L16 20 M40 1 L37 8 L44 13 L41 20 M70 3 L76 10 L72 16 M90 2 L86 9 L93 15" stroke="#2a1a10" strokeWidth="0.8" fill="none" />
            </svg>
          )}
          {modo === 'chefe' && faseChefe >= 2 && <div className="pointer-events-none absolute inset-0 z-[8]" style={{ background: `radial-gradient(circle at 50% 120%, #ff2a2a${Math.round(40 + 20 * Math.sin(t * 3)).toString(16)}, transparent 70%)` }} />}
          {/* as coisas do cenário: brilham quando dá para usar (bata nelas com um golpe) */}
          {estado.aderecos.map((a) => {
            if (a.def.desenho === 'grade') return null; // o portão da jaula é desenhado na parede (PortaoJaula)
            const pronto = t >= a.prontoEm;
            const armado = a.armadoAte !== undefined;
            const parado = a.def.efeito === 'coluna' || a.def.efeito === 'mastro' || a.def.efeito === 'chamine';
            const perto = pronto && (P && a.z !== undefined ? Math.hypot(a.x - h.x, a.z - (h.z ?? 0)) : Math.abs(a.x - h.x)) < 2.4 && !parado;
            const largura = a.def.efeito === 'coluna' || a.def.efeito === 'mastro' ? 1.1 : a.def.efeito === 'chamine' ? 1.2 : 0.9;
            return (
              <div key={a.id} className="absolute" style={{ left: emXz(a.x, P ? (a.z ?? P - 0.6) : undefined), bottom: emY(cx(a.x)), width: larg(largura), translate: '-50% 0', zIndex: P ? 10 + zi(a.z ?? P - 0.6, a.x) : 9, opacity: pronto || armado ? 1 : 0.35, filter: armado ? `drop-shadow(0 0 1.4vmin #ff3a3a) brightness(${Math.floor(t * 14) % 2 ? 2 : 1})` : perto ? 'drop-shadow(0 0 1.2vmin #f2c14e)' : pronto && !parado && temP('octavius.planos.1') ? `drop-shadow(0 0 ${0.6 + 0.5 * Math.abs(Math.sin(t * 4))}vmin #7ad0ff)` : undefined }}>
                {a.luzAte !== undefined && a.luzAte > t && <span className="pointer-events-none absolute bottom-0 left-1/2 block aspect-square -translate-x-1/2 translate-y-1/3 rounded-full" style={{ width: `${(3.5 * 2 * 100) / largura}%`, background: 'radial-gradient(circle, #fff6c088, #ffe08a33 50%, transparent 70%)' }} />}
                <div style={{ transformOrigin: a.rolando ? '50% 60%' : 'bottom center', rotate: a.rolando ? `${(a.x - (a.origem ?? a.x)) * 110}deg` : armado && a.def.efeito === 'cai' && a.armadoAte !== undefined ? `${Math.sign((a.centro ?? a.x) - a.x || 1) * Math.min(1, Math.max(0, 1 - (a.armadoAte - t) / 0.9)) * 28}deg` : undefined }}>
                  <DesenhoAdereco desenho={a.def.desenho} />
                </div>
                {a.rolando && <span className="pointer-events-none absolute -bottom-[4%] block h-[14%] w-[60%] rounded-full bg-[#c8a878]/50 blur-[2px]" style={{ [a.rolando.vx > 0 ? 'right' : 'left']: '70%' }} />}
                {perto && (
                  <span className="absolute -top-[30%] left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/70 px-[0.6vmin] font-pixel text-[1.4vmin] text-[#f2c14e]">
                    {a.def.nome}: BATA!{a.def.efeito === 'agua' ? ' PERTO DELA' : ''}{a.def.efeito === 'tambor' ? ' (QUEBRA O RITMO)' : ''}{a.def.efeito === 'comporta' ? ' (DEVOLVE O JATO)' : ''}{a.def.efeito === 'explode' || a.def.efeito === 'cai' ? ' E SAIA DE PERTO' : ''}
                  </span>
                )}
              </div>
            );
          })}
          {/* armado: a marca no chão mostra até onde vai pegar (saia dela!) */}
          {estado.aderecos
            .filter((a) => a.armadoAte !== undefined)
            .map((a) => (
              <span key={`marca-${a.id}`} className="pointer-events-none absolute block h-[6%] rounded-[50%] border-[0.5vmin] border-[#ff3a3a]" style={{ left: emX(a.centro ?? a.x), bottom: emY(cx(a.centro ?? a.x)), width: larg((a.def.efeito === 'explode' ? 2.2 : 1.7) * 2), translate: '-50% 50%', background: '#ff3a3a33', opacity: 0.5 + 0.5 * Math.abs(Math.sin(t * 20)), zIndex: 8 }} />
            ))}
          {/* o que a coisa do cenário fez */}
          {estado.eventos
            .filter((ev) => (ev.tipo === 'explosao' || ev.tipo === 'queda' || ev.tipo === 'clarao') && t - ev.t < 0.7)
            .map((ev) => {
              const k = (t - ev.t) / 0.7;
              if (ev.tipo === 'clarao') return <div key={ev.id} className="flash-tela pointer-events-none absolute inset-0 z-[33]" style={{ background: `radial-gradient(circle at ${((ev.x - cam) / vista) * 100}% 60%, #fff8 0, #fff4 ${20 + k * 30}%, transparent ${40 + k * 40}%)`, opacity: 1 - k }} />;
              if (ev.tipo === 'queda') return <span key={ev.id} className="pointer-events-none absolute block rounded-sm border-[0.4vmin] border-black bg-[#8a6a4a]" style={{ left: emXz(ev.x, ev.z), bottom: `${CHAO + Math.max(0, 1 - k * 3) * 70}%`, width: larg(1.2), height: '9%', translate: '-50% 0', zIndex: 32 }} />;
              if (ev.texto === 'PLANO B')
                return (
                  <span key={ev.id} className="pointer-events-none absolute block" style={{ left: emXz(ev.x, ev.z), bottom: emYz(cx(ev.x), ev.z), width: larg(4), height: '30%', translate: '-50% 0', zIndex: 32 }}>
                    <TabuasVoando k={k} />
                  </span>
                );
              return <span key={ev.id} className="pointer-events-none absolute block rounded-full" style={{ left: emXz(ev.x, ev.z), bottom: emY(0.6), width: larg(4.4 * (0.4 + k)), aspectRatio: '1', translate: '-50% 50%', background: 'radial-gradient(circle, #fff6c0, #ff8a3a 40%, #c0283c88 65%, transparent 70%)', opacity: 1 - k, zIndex: 32 }} />;
            })}
          {/* O FUNDO QUE MEXE NA LUTA: as marcas de onde vai cair e o corredor que atravessa a arena */}
          {(() => {
            const ev = estado.fundo?.atual;
            if (!ev) return null;
            const avisando = t < ev.em;
            if (ev.tipo === 'chuva')
              return (ev.alvos ?? []).map((x, k) => (
                <span key={`fundo-${k}`} className="pointer-events-none absolute block h-[6%] rounded-[50%] border-[0.5vmin] border-dashed border-[#ff8a3a]" style={{ ...marca(x, ev.alvosZ?.[k], 2.2), background: '#ff5a2a33', opacity: 0.45 + 0.55 * Math.abs(Math.sin(t * 12)), zIndex: 8 }} />
              ));
            const c = ev.corredor;
            if (!c) return null;
            if (avisando) {
              const daEsquerda = c.vx > 0;
              return (
                <span className="fundo-seta pointer-events-none absolute z-30 flex w-[9vmin]" style={{ [daEsquerda ? 'left' : 'right']: '2%', bottom: emY(0.6), opacity: 0.5 + 0.5 * Math.abs(Math.sin(t * 10)), filter: 'drop-shadow(0 0 0.8vmin #ff5a2a)' }}>
                  <Icone nome={daEsquerda ? 'dir' : 'esq'} className="w-1/2" />
                  <Icone nome={daEsquerda ? 'dir' : 'esq'} className="w-1/2" />
                </span>
              );
            }
            const vira = c.vx < 0 ? 'scaleX(-1)' : undefined;
            return (
              <div className="pointer-events-none absolute" style={{ left: emX(c.x), bottom: emY(cx(c.x)), width: larg(ev.forma === 'onda' ? 2.6 : 1.9), translate: '-50% 0', zIndex: 19 }}>
                {ev.forma === 'leao' && <div style={{ transform: vira }}><SpriteInimigo e={sprites.leao} /></div>}
                {ev.forma === 'onda' && <span className="block aspect-[2/1] w-full rounded-t-[80%_100%]" style={{ background: 'linear-gradient(#e8f6ff, #4aa0e0 30%, #1a5a9a)', transform: vira, clipPath: 'polygon(0 100%, 0 40%, 30% 10%, 60% 0, 80% 20%, 70% 35%, 100% 30%, 100% 100%)' }} />}
                {ev.forma === 'carroca' && <div style={{ transform: vira }}><Icone nome="carroca" className="w-full" /></div>}
                {[1, 2, 3].map((k) => <span key={k} className="absolute bottom-0 block aspect-square rounded-full bg-[#c8a878]/50" style={{ width: `${30 - k * 5}%`, [c.vx > 0 ? 'right' : 'left']: `${90 + k * 15}%`, opacity: 0.6 - k * 0.15 }} />)}
              </div>
            );
          })()}
          {/* o chão em brasa (o fogo do Leão): pisca antes de pegar fogo */}
          {(estado.chamas ?? []).map((c, k) => (
            <span key={`brasa-${k}-${c.desde}`} className="pointer-events-none absolute block" style={{ left: emXz(c.x, c.z), bottom: emY(cx(c.x)), width: larg(1.6), height: t < c.desde ? '3%' : '9%', translate: '-50% 30%', zIndex: 8, borderRadius: '50% 50% 20% 20%', background: t < c.desde ? '#ff5a2a55' : `radial-gradient(ellipse at 50% 100%, #fff6c0, #ffb04a 35%, #ff5a1a 60%, transparent 75%)`, opacity: t < c.desde ? 0.5 + 0.5 * Math.abs(Math.sin(t * 14)) : 0.75 + 0.25 * Math.sin(t * 20 + k), transform: t < c.desde ? undefined : `scaleY(${1 + 0.15 * Math.sin(t * 17 + k)})`, transformOrigin: 'bottom' }} />
          ))}
          {estado.inimigos.filter((i) => !(i.copia && i.estado === 'morto')).map(desenhoInimigo)}
          {rotulosAgora.map((r) => (
            <span key={`rotulo-${r.id}`} className="pointer-events-none absolute z-[49] whitespace-nowrap rounded bg-black/75 px-[0.6vmin] font-pixel text-[1.6vmin]" style={{ left: `clamp(8%, ${emXz(r.x, r.z)}, 92%)`, bottom: `min(66%, ${emYz(r.y, r.z)})`, translate: '-50% 0', color: r.cor, textShadow: '0.3vmin 0.3vmin 0 #000' }}>
              <span className="texto-acess">{r.texto}</span>
            </span>
          ))}
          {/* a SAÍDA PELO PORTÃO: o efeito de cada um no portão (quando sai) e no lugar (quando chega) */}
          {agenda &&
            [...agenda.entries()].flatMap(([id, a]) => {
              const i = estado.inimigos.find((q) => q.id === id);
              if (!i) return [];
              return [
                { x: a.de.x, z: a.de.z, t0: a.comeca, k: 0 },
                { x: i.x, z: i.z ?? 0, t0: a.comeca + a.dura, k: 1 },
              ].map((b) => {
                const vida = (eSaida - b.t0) / 1.1;
                if (vida <= 0 || vida >= 1) return null;
                return <EfeitoSaida key={`sai-${id}-${b.k}`} efeito={a.saida.efeito} vida={vida} semente={id.length * 7 + b.k * 3} left={((sxIso(b.x, b.z) - ic.x) / vista) * 100} bottom={BASE_ISO + ((syIso(b.x, b.z) - ic.y + alturaDoChao(L, P, b.x, b.z)) / VISTA_ALT) * 100} kx={100 / vista} ky={100 / VISTA_ALT} />;
              });
            })}
          {/* na frente de todo mundo: as silhuetas que dão profundidade */}
          {!ISO && <FrenteArena tema={estado.tema} cam={cam} vista={vista} t={t} />}

          {/* rastro da investida e da esquiva */}
          {(t < h.esquivaAte || (g?.avanco && ativo)) &&
            [1, 2, 3].map((k) => (
              <div key={k} className="pointer-events-none absolute" style={{ left: emXz(h.x - (ISO ? hfx : h.dir) * k * 0.35, (h.z ?? 0) - (ISO ? hfz * k * 0.35 : 0)), bottom: emY(h.y + cx(h.x)), width: larg(1.8), translate: '-50% 0', opacity: 0.28 / k, zIndex: 18, filter: `drop-shadow(0 0 0.6vmin ${gd.cor})` }}>
                <GladiadorVestido quem={h.quem} espelhar={hd < 0} expressao={expressao} peca={vestidas?.[h.quem]} />
              </div>
            ))}
          {/* o gladiador */}
          <div className="absolute" style={{ left: emXz(h.x + p.dx * (ISO ? hfx : h.dir), (h.z ?? 0) + (ISO ? p.dx * hfz : 0)), bottom: emY(h.y + cx(h.x) + p.dy), width: larg(1.8 * esc(h.z)), translate: '-50% 0', zIndex: P ? 11 + zi(h.z, h.x) : 20 }}>
            <span className="absolute -bottom-[2%] left-1/2 h-[6%] -translate-x-1/2 rounded-[50%] bg-black/45" style={{ width: `${Math.max(30, 70 - h.y * 12)}%` }} />
            <div
              style={{
                transform: `perspective(400px) rotateY(${p.giroY}deg) rotate(${p.rot * hd}deg) scale(${p.sx}, ${p.sy})`,
                transformOrigin: 'bottom center',
                // O "FANTASMA" (o Igor viu o Cassius meio transparente sumindo contra o Leão): depois de apanhar, o
                // piscar era opacidade 0,6, e junto com o clarão branco do dano ele virava um vulto. Agora o piscar
                // é de brilho (pixel cheio, sempre opaco); só a esquiva de sombra e o esconderijo deixam transparente.
                opacity: t < (h.escondidoAte ?? 0) ? 0.22 : t < h.esquivaAte && gd.esquiva.tipo === 'sombra' ? 0.25 : 1,
                filter: t < h.muralhaAte ? `drop-shadow(0 0 1.5vmin ${gd.cor})` : t < h.feridoAte ? (Math.floor(t * 28) % 2 ? 'brightness(1.9) saturate(0.4)' : 'sepia(1) saturate(4) hue-rotate(-30deg)') : t < h.invulAte && Math.floor(t * 12) % 2 ? 'brightness(1.45)' : undefined,
              }}
            >
              <GladiadorVestido quem={h.quem} espelhar={hd < 0} expressao={expressao} peca={vestidas?.[h.quem]} quadro={quadroGolpe} vivo={vivoHeroi} />
            </div>
            {/* SEM FÔLEGO: as baforadas saindo da boca (cansado, mais e maiores) */}
            {ofegante &&
              [0, 1, 2].slice(0, h.cansado ? 3 : 2).map((n) => (
                <span key={`sopro-${n}`} className="folego-sopro pointer-events-none absolute block aspect-square rounded-full bg-white/85" style={{ width: h.cansado ? '24%' : '16%', left: `${50 + hd * 30}%`, top: '16%', translate: '-50% -50%', animationDelay: `${n * 0.27}s`, '--dx': `${hd * 1.6}vmin`, boxShadow: '0 0 0 0.25vmin #0004' } as CSSProperties} />
              ))}
            {h.cansado && (
              <span className="pointer-events-none absolute -top-[14%] left-1/2 -translate-x-1/2 whitespace-nowrap font-pixel text-[1.9vmin] text-[#ff7a5a]" style={{ textShadow: '0.25vmin 0.25vmin 0 #000', opacity: 0.6 + 0.4 * Math.abs(Math.sin(t * 6)) }}>
                SEM FÔLEGO
              </span>
            )}
            {h.quem === 'octavius' && t < h.devolverAte && (
              <span className="pointer-events-none absolute -top-[6%] left-1/2 -translate-x-1/2 whitespace-nowrap font-pixel text-[2.4vmin] text-[#ffb04a]" style={{ textShadow: '0.3vmin 0.3vmin 0 #000' }}>
                CONTRA-ATAQUE!
              </span>
            )}
            {h.quem === 'octavius' && t < h.devolverAte && (
              <span className="pointer-events-none absolute -inset-[10%] block rounded-full" style={{ boxShadow: '0 0 3vmin #ffb04a inset', opacity: 0.6 + 0.4 * Math.abs(Math.sin(t * 14)) }} />
            )}
            {/* O GOLPE CARREGADO: ele brilha (mais forte quanto mais carga) e a barrinha em cima dele enche; cheia, pisca */}
            {carregado && (
              <span className="pointer-events-none absolute -inset-[12%] block rounded-full" aria-hidden style={{ boxShadow: `0 0 ${1.5 + carga * 3}vmin ${carga >= 1 ? '#fff2a0' : gd.cor} inset, 0 0 ${carga * 2.5}vmin ${gd.cor}`, opacity: 0.5 + 0.4 * Math.abs(Math.sin(t * (carga >= 1 ? 20 : 10))) }} />
            )}
            {carregado && <BarraDeCarga carga={carga} cor={gd.cor} piscando={carga >= 1 && Math.floor(t * 10) % 2 === 0} />}
            {/* defesa: escudo ou espelho */}
            {poseEscudo && gd.defesa.tipo === 'escudo' && (
              <span
                className="absolute top-[8%] block w-[58%]"
                style={{
                  [hd > 0 ? 'right' : 'left']: '-26%',
                  zIndex: 2,
                  // levantar o escudo em quadros: vem de baixo, girando, até ficar firme na frente;
                  // quando um golpe bate, ele recua 1 quadro para trás
                  transform: `translate(${batida ? -9 * hd : 0}%, ${(1 - poseEscudo.k) * 38 + (batida ? 3 : 0)}%) rotate(${(1 - poseEscudo.k) * 32 * (hd > 0 ? 1 : -1) + (batida ? -6 * hd : 0)}deg) scale(${0.7 + 0.3 * poseEscudo.k})`,
                  transformOrigin: '50% 90%',
                } as CSSProperties}
                aria-hidden
              >
                <EscudoCassius cor={gd.cor} brilho={poseEscudo.fase === 'subindo' || batida === 'bloqueio'} reflexo={poseEscudo.reflexo} forte={batida === 'perfeito' || t - (h.perfeitaEm ?? -9) < 0.2} />
              </span>
            )}
            {/* a REDE do Octavius enrolada no braço, subindo girando */}
            {h.defendendo && gd.defesa.tipo === 'rede' && (
              <span
                className="absolute top-[30%] block w-[38%]"
                style={{
                  [hd > 0 ? 'right' : 'left']: '-12%',
                  zIndex: 2,
                  transform: (() => {
                    const k = ease3(Math.min(1, (t - h.defesaDesde) / 0.13));
                    return `translateY(${(1 - k) * 40}%) rotate(${(1 - k) * 40 * hd}deg) scale(${0.7 + 0.3 * k})`;
                  })(),
                  transformOrigin: '50% 90%',
                } as CSSProperties}
                aria-hidden
              >
                <RedeOctavius cor={gd.cor} brilho={t - h.defesaDesde < 0.18} />
              </span>
            )}
            {/* o ESPELHO do Helios: é o que ele já leva no braço; defendendo, ele acende (e estoura de luz no bloqueio perfeito) */}
            {poseEscudo && gd.defesa.tipo === 'espelho' && (
              <span
                className="pointer-events-none absolute top-[50%] block aspect-square w-[30%] rounded-full"
                style={{
                  [hd > 0 ? 'left' : 'right']: '-4%',
                  zIndex: 2,
                  background: t - h.defesaDesde < 0.18 ? 'radial-gradient(circle, #ffffff 0 30%, #fff6c0cc 45%, transparent 70%)' : 'radial-gradient(circle, #e8fbffaa 0 28%, #9fe8ff55 45%, transparent 70%)',
                  // acende em quadros, como o escudo (e apaga em 2 quadros ao soltar); o golpe batendo dá um tranco
                  opacity: poseEscudo.k * (0.85 + 0.15 * Math.sin(t * 18)),
                  scale: `${batida === 'perfeito' || t - (h.perfeitaEm ?? -9) < 0.2 ? 1.9 : t - h.defesaDesde < 0.18 && h.defendendo ? 1.5 : 0.6 + 0.4 * poseEscudo.k}`,
                  translate: `${batida ? -10 * hd : 0}% -50%`,
                }}
                aria-hidden
              />
            )}
            {/* o rastro do golpe */}
            {ativo && g && h.golpe && !g.tiro && !g.queda && (
              <RastroGolpe quem={h.quem} momento={h.golpe.momento} k={Math.max(0, Math.min(1, (h.golpe.t - g.antes) / (g.ativo + 0.04)))} cor={gd.cor} alcance={g.alcance} ambos={g.ambos} avanco={!!g.avanco} dir={hd} t={t} />
            )}
          </div>

          {/* a MURALHA DE LIVROS: uma parede de livros na frente do Cassius enquanto dura */}
          {(() => {
            const ev = [...estado.eventos].reverse().find((e) => e.tipo === 'desabou' && t - e.t < 0.8);
            if (!ev) return null;
            return (
              <div className="pointer-events-none absolute z-[22]" style={{ left: emXz(ev.x - h.dir * 2.2, ev.z), bottom: emY(cx(ev.x)), width: larg(4.4), height: '40%', translate: '-50% 0' }}>
                <LivrosDesabando k={(t - ev.t) / 0.8} dir={h.dir} forte={(ev.valor ?? 0) > 2} />
              </div>
            );
          })()}
          {/* NA DIAGONAL (as Ondas, 11/12/2026): a muralha é uma RODA de pilhas de livros em volta do Cassius */}
          {t < h.muralhaAte &&
            ISO &&
            Array.from({ length: 12 }, (_, k) => {
              const cxz = temP('cassius.final.1') ? { x: h.x, z: h.z ?? 0 } : { x: h.muralhaX ?? h.x, z: h.muralhaZ ?? h.z ?? 0 };
              const a = (k / 12) * Math.PI * 2;
              const x = cxz.x + Math.cos(a) * RAIO_MURALHA;
              const z = cxz.z + Math.sin(a) * RAIO_MURALHA;
              const sobe = Math.min(1, (t - (h.muralhaAte - 4.5)) * 4);
              return (
                <div key={`muralha-${k}`} className="pointer-events-none absolute" style={{ left: emXz(x, z), bottom: emYz(cx(x), z), width: larg(0.7), height: '17%', translate: '-50% 0', zIndex: 10 + zi(z, x) }}>
                  <PilhaLivros n={4} k={kMuralha} semente={k} treme={tremeMuralha} some={Math.min(1, (h.muralhaAte - t) * 2) * Math.max(0.2, sobe)} />
                </div>
              );
            })}
          {t < h.muralhaAte &&
            !ISO &&
            (temP('cassius.final.3') ? [1, -1] : [1]).map((lado) => {
              // sem a Muralha que Anda, ela fica onde nasceu
              const mx = (temP('cassius.final.1') ? h.x : h.muralhaX ?? h.x) + h.dir * lado * 1.1;
              return (
                <div key={`muralha-${lado}`} className="pointer-events-none absolute z-[21] flex" style={{ left: emX(mx), bottom: emY(cx(mx)), width: larg(0.95), height: '50%', translate: '-50% 0', filter: 'drop-shadow(0.6vmin 0.6vmin 0 #0006)' }}>
                  {[0, 1].map((c) => (
                    <PilhaLivros key={c} n={9} k={kMuralha} semente={c * 5 + (lado > 0 ? 0 : 2)} treme={tremeMuralha} some={Math.min(1, (h.muralhaAte - t) * 2)} />
                  ))}
                </div>
              );
            })}
          {/* OS DESENHOS DA ÁRVORE DE BRONZE: laços, chão molhado, luzes acesas, sombra falsa, mira do barril, ponto fraco e o que o inimigo aprendeu */}
          {(estado.lacos ?? []).map((l, k) => (
            <span key={`laco-${k}`} className="pointer-events-none absolute block rounded-[50%] border-[0.6vmin] border-[#c8a060]" style={{ left: emX(l.x), bottom: emY(cx(l.x)), width: larg(1), height: '3.4%', translate: '-50% 40%', zIndex: 8, boxShadow: '0 0 0 0.3vmin #5a3a1a' }} />
          ))}
          {t < (estado.molhadoAte ?? 0) && ISO && <span className="pointer-events-none absolute block rounded-[50%]" style={{ ...marca(h.x, h.z, 7), zIndex: 8, background: 'radial-gradient(ellipse, #5ab0ff66, #5ab0ff22 60%, transparent 72%)', opacity: Math.min(1, (estado.molhadoAte! - t) / 1.5) }} />}
          {t < (estado.molhadoAte ?? 0) && !ISO && <div className="pointer-events-none absolute inset-x-0 z-[8]" style={{ bottom: `${CHAO - 3}%`, height: '7%', background: 'linear-gradient(#5ab0ff00, #5ab0ff66)', opacity: Math.min(1, (estado.molhadoAte! - t) / 1.5) }} />}
          {(estado.luzes ?? [])
            .filter((l) => l.ate > t)
            .map((l, k) => (
              <span key={`luz-${k}`} className="pointer-events-none absolute block aspect-square rounded-full" style={{ left: emX(l.x), bottom: emY(cx(l.x) + 1), width: larg(6.4), translate: '-50% 50%', zIndex: 7, background: 'radial-gradient(circle, #fff6c055, #ffe08a22 50%, transparent 70%)' }} />
            ))}
          {estado.sombraFalsa && estado.sombraFalsa.ate > t && (
            <div className="pointer-events-none absolute" style={{ left: emX(estado.sombraFalsa.x), bottom: emY(cx(estado.sombraFalsa.x)), width: larg(1.8), translate: '-50% 0', zIndex: 17, opacity: 0.55, filter: 'brightness(0) drop-shadow(0 0 0.8vmin #6a4aa0)' }}>
              <GladiadorVestido quem={h.quem} espelhar={hd < 0} />
            </div>
          )}
          {t < (h.miraAte ?? 0) && h.miraX !== undefined && (
            <>
              <span className="pointer-events-none absolute block aspect-square rounded-full border-[0.6vmin] border-[#ff5a3a]" style={{ ...marca(h.miraX, h.miraZ, 1.6), zIndex: 30, opacity: 0.6 + 0.4 * Math.abs(Math.sin(t * 12)) }} />
              <span className="pointer-events-none absolute -translate-x-1/2 whitespace-nowrap rounded bg-black/70 px-[0.8vmin] font-pixel text-[1.8vmin] text-[#ffb04a]" style={{ left: emXz(h.miraX, h.miraZ), bottom: emY(cx(h.miraX) + 3.2), zIndex: 40 }}>
                MIRE COM AS SETAS · GOLPE SOLTA
              </span>
            </>
          )}
          {h.quem === 'octavius' && temP('octavius.rede.1') && t >= h.redePronta && !h.golpe && (
            <span className="pointer-events-none absolute block border-t-[0.5vmin] border-dotted border-[#4ad46a]" style={{ left: emX(Math.min(h.x, h.x + h.dir * 10)), bottom: emY(cx(h.x) + 1.1), width: larg(10), zIndex: 16, opacity: 0.45 }} />
          )}
          {temP('cassius.livros.3') &&
            estado.inimigos
              .filter((i) => i.estado === 'atordoado' && i.tipo !== 'boneco')
              .map((i) => (
                <span key={`ponto-${i.id}`} className="pointer-events-none absolute block aspect-square rotate-45 bg-[#fff2a0]" style={{ left: emX(i.x), bottom: emY(cx(i.x) + 1.4), width: larg(0.35), translate: '-50% 0', zIndex: 26, boxShadow: '0 0 1.6vmin #ffd04a', scale: `${1 + 0.3 * Math.sin(t * 10)}` }} />
              ))}
          {/* ANOTAR (Cassius estratégia 1): quando ele está quase lendo o seu jeito (viu o mesmo golpe 2 vezes há pouco),
              um olho aparece em cima do inimigo mais perto. Sem texto: é só trocar de golpe (ou esperar ele esquecer). */}
          {temP('cassius.livros.1') &&
            Object.keys(estado.memoria.vistos).some((r) => vezesVisto(estado, r) >= MEMORIA.repete - 1) &&
            estado.inimigos
              .filter((i) => i.estado !== 'morto' && i.tipo !== 'boneco' && !i.copia)
              .sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))
              .slice(0, 1)
              .map((i) => (
                <span key={`anota-${i.id}`} className="pointer-events-none absolute block w-[3.4vmin] -translate-x-1/2" style={{ left: emX(i.x), bottom: emY(cx(i.x) + 3.6), zIndex: 39, opacity: 0.7 + 0.3 * Math.abs(Math.sin(t * 8)) }} aria-hidden>
                  <Icone nome="olho" className="w-full" />
                </span>
              ))}
          {/* tiros e coisas que voam */}
          {estado.projeteis.map((q) => {
            // para onde o tiro aponta na tela (na diagonal, o caminho no chão vira uma linha inclinada)
            const vz = q.vz ?? 0;
            const giro = ISO ? `${Math.atan2(-((q.vx + vz) * B_ISO + (q.gravidade ? q.vy : 0)), (q.vx - vz) * A_ISO) * (180 / Math.PI)}deg` : q.gravidade ? `${Math.atan2(-q.vy, q.vx) * (180 / Math.PI)}deg` : q.vx < 0 ? '180deg' : undefined;
            // O RASTRO (20/12/2026, "os poderes quase não se mexem"): quadradinhos ficando para trás do tiro, em passos
            const corRastro = q.tipo === 'pagina' ? '#c8a0ff' : q.tipo === 'raio' ? '#ffe08a' : q.tipo === 'rede' ? '#d8cfb4' : q.tipo === 'tiro' ? (q.acertou.includes('segue') ? '#c8a0ff' : '#ffd04a') : q.de === 'heroi' ? '#9fe8ff' : '#ff8a3a';
            const rastro =
              q.tipo === 'onda' || q.tipo === 'barril' || q.tipo === 'arpao'
                ? null
                : [1, 2, 3].map((n) => {
                    const atras = n * 0.045;
                    const zq = (q.z ?? h.z ?? 0) - (q.vz ?? 0) * atras;
                    return <span key={`r-${q.id}-${n}`} className="pointer-events-none absolute block aspect-square" style={{ left: emXz(q.x - q.vx * atras, zq), bottom: emYz(q.y - (q.gravidade ? q.vy * atras : 0), zq), width: `${1.5 - n * 0.35}vmin`, translate: '-50% 50%', background: n === 1 ? '#fff6c0' : corRastro, opacity: 0.75 - n * 0.2, zIndex: P ? 12 + zi(zq, q.x) : 29 }} />;
                  });
            const estilo: CSSProperties = { left: emXz(q.x, q.z ?? h.z), bottom: emYz(q.y, q.z ?? h.z), translate: '-50% 50%', zIndex: P ? 12 + zi(q.z ?? h.z, q.x) : 30 };
            const desenho = (() => {
              if (q.tipo === 'raio') return <span key={q.id} className="absolute block h-[1.6vmin] w-[9%] rounded-full" style={{ ...estilo, rotate: ISO ? giro : undefined, background: 'linear-gradient(90deg, transparent, #fff8c0, #ffe08a, transparent)', boxShadow: '0 0 2vmin #ffe08a' }} />;
              if (q.tipo === 'rede') return <span key={q.id} className="absolute block aspect-square w-[5%] rounded-sm border-2 border-[#d8cfb4]" style={{ ...estilo, backgroundImage: 'repeating-linear-gradient(45deg, #d8cfb455 0 2px, transparent 2px 6px), repeating-linear-gradient(-45deg, #d8cfb455 0 2px, transparent 2px 6px)', rotate: `${t * 400}deg` }} />;
              if (q.tipo === 'tiro')
                return (
                  <span
                    key={q.id}
                    className={`absolute block ${q.acertou.includes('segue') ? 'w-[4.5%]' : 'w-[3%]'}`}
                    style={{
                      ...estilo,
                      rotate: giro,
                      // os orbes que seguem (Eclipse): brilham em roxo para dar para ver no escuro
                      filter: q.acertou.includes('segue') ? `drop-shadow(0 0 1.4vmin #c8a0ff) brightness(${1.4 + 0.4 * Math.sin(t * 12)})` : undefined,
                    }}
                  >
                    <DesenhoForma forma={q.forma ?? 'bola'} />
                  </span>
                );
              if (q.tipo === 'pagina') return <span key={q.id} className="absolute block aspect-[4/3] w-[2.8%] rounded-[0.3vmin] border-[0.3vmin] border-[#5a4a3a]" style={{ ...estilo, background: 'repeating-linear-gradient(#f4ecd8 0 22%, #b8a888 22% 30%)', rotate: `${Math.sin(t * 20 + q.id) * 25}deg`, boxShadow: '0 0 1vmin #a86ad8' }} />;
              if (q.tipo === 'brasa') return <span key={q.id} className="absolute block aspect-square w-[2.6%] rounded-full" style={{ ...estilo, background: 'radial-gradient(circle, #fff6c0, #ff8a3a 50%, #c0283c)', boxShadow: '0 0 1.6vmin #ff6a1a' }} />;
              if (q.tipo === 'onda')
                return (
                  <span key={q.id} className="absolute block" style={{ left: emXz(q.x, q.z), bottom: emY(cx(q.x)), width: larg(1.1), height: '16%', translate: '-50% 0', zIndex: P ? 12 + zi(q.z ?? h.z, q.x) : 30 }}>
                    {/* o rastro de poeira atrás */}
                    <span className="absolute bottom-0 block h-[30%] w-[160%] rounded-full" style={{ [q.vx > 0 ? 'right' : 'left']: '40%', background: `linear-gradient(${q.vx > 0 ? 270 : 90}deg, #e8d8b0aa, transparent)` } as CSSProperties} />
                    {/* a onda: um arco alto e brilhante */}
                    <span className="absolute inset-0 block rounded-t-[50%] border-x-[0.6vmin] border-t-[0.8vmin] border-[#fff2a0]" style={{ background: 'linear-gradient(#ffe08a00, #ffb04a99 60%, #ff6a2acc)', boxShadow: '0 0 2.4vmin #ff8a3a, inset 0 0 1.4vmin #fff2a0', scale: `1 ${0.85 + 0.15 * Math.abs(Math.sin(t * 20))}`, transformOrigin: 'bottom' }} />
                    <span className="absolute -top-[30%] left-1/2 -translate-x-1/2 font-pixel text-[2vmin] text-[#fff2a0]" style={{ textShadow: '0.3vmin 0.3vmin 0 #000' }}>
                      PULE!
                    </span>
                  </span>
                );
              if (q.tipo === 'virote') return <span key={q.id} className="absolute block h-[0.7vmin] w-[5%] rounded-full" style={{ ...estilo, rotate: ISO ? giro : q.vx < 0 ? '180deg' : undefined, background: 'linear-gradient(90deg, #c8962a, #e8e0d0)', boxShadow: '0 0 1vmin #ff5a3a' }} />;
              if (q.tipo === 'arpao') return <span key={q.id} className="absolute block h-[0.8vmin] w-[6%]" style={{ ...estilo, rotate: ISO ? giro : q.vx < 0 ? '180deg' : undefined, background: 'linear-gradient(90deg, #6a4220, #b9c2dc)' }} />;
              if (q.tipo === 'barril')
                return (
                  <span key={q.id}>
                    {q.de === 'heroi' && q.y > 0.3 && (
                      <span className="pointer-events-none absolute block" style={{ ...marca(q.x, q.z, 1.8), height: ISO ? 'auto' : '4%', zIndex: 9 }}>
                        <AlvoBarril t={t} perto={Math.max(0, 1 - q.y / 7)} />
                      </span>
                    )}
                    <span className="absolute block aspect-[6/7] w-[6%]" style={{ ...estilo, filter: 'drop-shadow(0.5vmin 0.5vmin 0 #0006)' }}>
                      <BarrilPixel girando={(q.y * 40) % 360} />
                    </span>
                  </span>
                );
              return <span key={q.id} className="absolute block aspect-square w-[3.4%] rounded-full" style={{ ...estilo, background: q.de === 'heroi' ? 'radial-gradient(circle, #fff, #9fe8ff 50%, #2a8ac0)' : 'radial-gradient(circle, #fff6c0, #ff8a3a 45%, #c0283c)', boxShadow: '0 0 1.5vmin #ff8a3a' }} />;
            })();
            return (
              <Fragment key={q.id}>
                {rastro}
                {desenho}
              </Fragment>
            );
          })}

          {/* A CHEGADA E A QUEDA DOS INIMIGOS COMUNS: poeira de quem cai do alto, fumaça de quem sobe do chão, riscos de
              quem chega correndo; e, na queda, pedaços de engrenagem e uma coluna de fumaça */}
          {estado.inimigos.map((i) => {
            const a = apareceu.current.get(i.id);
            const m = caiuEm.current.get(i.id);
            const chefeLike = i.tipo === 'leao' || i.tipo === 'fornalha' || i.tipo === 'arquivista' || (i.tipo === 'feito' && !i.copia) || !!i.gen?.chefe || i.tipo === 'boneco';
            if (chefeLike || a === undefined) return null;
            const jeito = JEITO_DE_CHEGAR[i.gen?.familia ?? i.tipo] ?? 'cai';
            const base = cx(i.x);
            const partes: ReactNode[] = [];
            const ida = t - a;
            if (ida < 0) return null; // no replay, antes de ele chegar
            if (jeito === 'cai' && ida >= 0.55 && ida < 1)
              for (const lado of [-1, 1])
                for (let n = 0; n < 3; n++) {
                  const k = (ida - 0.55) / 0.45;
                  partes.push(<span key={`p-${i.id}-${lado}-${n}`} className="pointer-events-none absolute block aspect-square rounded-full bg-[#d8c8a0]" style={{ left: emX(i.x + lado * (0.4 + k * (0.9 + n * 0.5))), bottom: emY(base + Math.sin(k * Math.PI) * (0.3 + n * 0.15)), width: larg(0.5 - n * 0.1), opacity: (1 - k) * 0.8, zIndex: 11 }} />);
                }
            if (jeito === 'sobe' && ida < 0.9)
              for (let n = 0; n < 5; n++) {
                const k = ida / 0.9;
                partes.push(<span key={`f-${i.id}-${n}`} className="pointer-events-none absolute block aspect-square rounded-full" style={{ left: emX(i.x + (n - 2) * 0.35), bottom: emY(base + k * (0.6 + n * 0.25)), width: larg(0.7 + k * 0.5), background: i.gen?.familia === 'jacare' ? '#4a9ad8aa' : '#3a3044cc', opacity: 1 - k, filter: 'blur(1px)', zIndex: 11 }} />);
              }
            if (jeito === 'corre' && ida < 0.6)
              for (let n = 0; n < 3; n++)
                partes.push(<span key={`r-${i.id}-${n}`} className="pointer-events-none absolute block h-[0.5vmin] rounded-full bg-white/70" style={{ left: emX(i.x + i.dir * (0.6 + n * 0.3) * -1 - i.dir * (1 - ida / 0.6) * 5), bottom: emY(base + 0.4 + n * 0.35), width: larg(1.2), translate: '-50% 0', opacity: 1 - ida / 0.6, zIndex: 11 }} />);
            if (m !== undefined && t >= m && t - m < 1.4) {
              const morte = t - m;
              partes.push(<FaiscasAcerto key={`m-${i.id}`} x={emX(i.x)} y={emY(base + 0.9)} idade={morte} dano={20} lado={-i.dir} cor="#b9c2dc" />);
              for (let n = 0; n < 4; n++) {
                const k = Math.min(1, morte / 1.4);
                partes.push(<span key={`mf-${i.id}-${n}`} className="pointer-events-none absolute block aspect-square rounded-full bg-[#5a5a66]" style={{ left: emX(i.x + Math.sin(n * 2.1 + k * 3) * 0.3), bottom: emY(base + 0.6 + k * (1.6 + n * 0.4)), width: larg(0.5 + k * 0.6), opacity: (1 - k) * 0.6, filter: 'blur(1.5px)', zIndex: 12 }} />);
              }
            }
            return partes.length ? <span key={`ch-${i.id}`}>{partes}</span> : null;
          })}
          {/* O ACERTO: clarão, faíscas para o lado do golpe, pedacinhos de engrenagem e o risco do corte */}
          {estado.eventos
            .filter((ev) => ev.tipo === 'acerto' && t - ev.t < 0.45)
            .map((ev) => {
              const lado = Math.sign(ev.x - h.x) || h.dir;
              return <FaiscasAcerto key={`fa-${ev.id}`} x={emXz(ev.x - lado * 0.35, ev.z)} y={emY(cx(ev.x) + 1.1)} idade={t - ev.t} dano={ev.valor ?? 0} lado={lado} cor={gd.cor} />;
            })}
          {/* A DEFESA: o golpe bateu no escudo (ou no espelho): faíscas em pixel para frente */}
          {estado.eventos
            .filter((ev) => (ev.tipo === 'bloqueio' || ev.tipo === 'perfeito') && t - ev.t < 0.35 && Math.abs(ev.x - h.x) < 1.2)
            .map((ev) => <FaiscaDefesa key={`fd-${ev.id}`} x={emXz(h.x + h.dir * 1.0, ev.z)} y={emY(cx(h.x) + 1.2)} idade={t - ev.t} lado={h.dir} perfeita={ev.tipo === 'perfeito'} cor={gd.defesa.tipo === 'espelho' ? '#9fe8ff' : '#f2c14e'} />)}
          {/* a DEFESA PERFEITA: o anel dourado */}
          {estado.eventos
            .filter((ev) => ev.tipo === 'perfeito' && t - ev.t < 0.5)
            .map((ev) => <BrilhoPerfeito key={`bp-${ev.id}`} x={emXz(ev.x + h.dir * 0.5, ev.z)} y={emY(cx(ev.x) + 1.1)} idade={t - ev.t} />)}
          {/* golpe forte que acertou: a tela pisca de branco por um instante */}
          {estado.eventos.some((ev) => ev.tipo === 'acerto' && (ev.valor ?? 0) >= 14 && t - ev.t < 0.07) && <div className="flash-tela pointer-events-none absolute inset-0 z-[37] bg-white/25" />}
          {/* o impacto no chão */}
          {estado.eventos
            .filter((ev) => (ev.tipo === 'impacto' || (ev.tipo === 'pousou' && ev.valor)) && t - ev.t < 0.5)
            .map((ev) => {
              const k = (t - ev.t) / 0.5;
              // (na diagonal: a elipse do chão, do tamanho do mundo; antes era um risco fino)
              const diam = (ev.tipo === 'impacto' ? (ev.valor ?? 1.5) * 2 : 1.2) * (0.4 + k);
              return <span key={ev.id} className="pointer-events-none absolute rounded-[50%] border-[0.6vmin]" style={ISO ? { ...marca(ev.x, ev.z, diam), borderColor: '#fff8e0', opacity: 1 - k, zIndex: 25 } : { left: emXz(ev.x, ev.z), bottom: emY(cx(ev.x)), width: `${diam * 10}%`, height: '5%', translate: '-50% 50%', borderColor: '#fff8e0', opacity: 1 - k, zIndex: 25 }} />;
            })}
          {estado.aderecos
            .filter((a) => (a.luzAte ?? 0) > t)
            .map((a) => (
              <span key={`luz-${a.id}`} className="pointer-events-none absolute block aspect-square rounded-full" style={{ left: emX(a.x), bottom: emY(cx(a.x)), width: larg(7), translate: '-50% 50%', background: 'radial-gradient(circle, #fff6c055, #ffe08a22 50%, transparent 70%)', zIndex: 35 }} />
            ))}
          {(estado.escuro || apagao) && (
            <div className="pointer-events-none absolute inset-0 z-[34]" style={{ background: `radial-gradient(circle at ${((h.x - cam) / vista) * 100}% 70%, transparent 0, transparent ${h.quem === 'helios' ? 34 : 20}%, rgba(4,2,10,0.9) ${h.quem === 'helios' ? 52 : 36}%)` }} />
          )}
          {/* levou dano: as bordas da tela ficam vermelhas por um instante */}
          {estado.eventos.some((ev) => ev.tipo === 'dano' && t - ev.t < 0.35) && <div className="pointer-events-none absolute inset-0 z-[36]" style={{ boxShadow: 'inset 0 0 8vmin 2vmin #ff2a2acc' }} />}
          {/* caindo com tudo (golpe no ar): linhas de velocidade em cima dele */}
          {h.golpe && g?.queda && !h.golpe.caiu && (
            <div className="pointer-events-none absolute z-[19]" style={{ left: emX(h.x), bottom: emY(h.y + cx(h.x) + 1.6), width: '10%', height: '30%', translate: '-50% 0' }}>
              {[0.2, 0.5, 0.8].map((x) => (
                <span key={x} className="absolute bottom-0 block w-[6%] rounded-full" style={{ left: `${x * 100}%`, height: `${60 + Math.sin(t * 50 + x * 9) * 30}%`, background: `linear-gradient(transparent, ${gd.cor})` }} />
              ))}
            </div>
          )}
          {/* poeira dos dois lados quando bate no chão */}
          {estado.eventos
            .filter((ev) => ev.tipo === 'impacto' && t - ev.t < 0.45)
            .flatMap((ev) => [-1, 1].flatMap((lado) => [0, 1, 2].map((n) => ({ ev, lado, n }))))
            .map(({ ev, lado, n }) => {
              const k = (t - ev.t) / 0.45;
              return <span key={`${ev.id}-${lado}-${n}`} className="pointer-events-none absolute block aspect-square rounded-full bg-[#e8d8b0]" style={{ left: emXz(ev.x + lado * k * (1 + n * 0.6), ev.z), bottom: emY(0.15 + Math.sin(k * Math.PI) * (0.4 + n * 0.2)), width: `${2.4 - n * 0.5}%`, opacity: 1 - k, zIndex: 26 }} />;
            })}
          {/* o eclipse escurece tudo por um instante */}
          {t < (h.eclipseAte ?? 0) && <NoiteEclipse desde={t - (h.eclipseAte! - 4)} resta={h.eclipseAte! - t} t={t} />}

          {/* o treino: a linha de chegada (listrada) e a corda que não pode passar (com os dois postes) */}
          {objetivo?.chegarX !== undefined && (
            <div className="pointer-events-none absolute w-[0.8%]" style={{ left: emX(objetivo.chegarX), bottom: emY(0), height: '38%', zIndex: 18, background: 'repeating-linear-gradient(#f2c14e 0 8%, #1a1206 8% 16%)' }} />
          )}
          {objetivo?.corda !== undefined && (
            <>
              <div className="pointer-events-none absolute w-[0.7%] bg-[#6a4426]" style={{ left: emX(objetivo.corda), bottom: emY(0), height: '16%', zIndex: 18 }} />
              <div className="pointer-events-none absolute w-[0.7%] bg-[#6a4426]" style={{ left: emX(objetivo.corda), bottom: emY(0), height: '16%', zIndex: 18, translate: '-0.3vmin -1vmin' }} />
              <div className="pointer-events-none absolute h-[0.7%] w-[3%] bg-[#d8b070]" style={{ left: emX(objetivo.corda - 0.6), bottom: emY(1.3), zIndex: 18 }} />
              <span className="pointer-events-none absolute font-pixel text-[1.6vmin] text-[#f2c14e]" style={{ left: emX(objetivo.corda), bottom: emY(1.7), translate: '-50% 0', zIndex: 18, textShadow: '0.2vmin 0.2vmin 0 #000' }}>CORDA</span>
            </>
          )}
          {/* números e avisos */}
          {(() => {
            // OS TEXTOS QUE SOBEM (20/12/2026, os jogadores: "viram um borrão"): o mesmo texto não repete enquanto o
            // anterior ainda está subindo, no máximo 3 palavras juntas (as mais novas), e cada uma numa altura.
            const textoDe = (ev: (typeof estado.eventos)[number]) => {
              const texto0 = ev.tipo === 'acerto' || ev.tipo === 'dano' ? `-${ev.valor}` : ev.tipo === 'cura' && ev.valor ? `+${ev.valor}` : (ev.tipo === 'bateu' || ev.tipo === 'quebrou' || ev.tipo === 'plateia' || ev.tipo === 'grade' || ev.tipo === 'ultimo' || ev.tipo === 'contra' || ev.tipo === 'laco' || ev.tipo === 'reflexo' || ev.tipo === 'puxou' || ev.tipo === 'onda' || ev.tipo === 'semfolego' || ev.tipo === 'semanimo' || ev.tipo === 'espera' || (ev.tipo === 'clarao' && ev.texto && ev.texto !== ev.texto.toLowerCase())) && ev.texto ? ev.texto : nomesEvento[ev.tipo];
              // no Coliseu das Ondas a plateia só torce: não joga flores (10/12, o Lucas: "sem jogar coisas")
              return ISO && texto0 ? texto0.replace(' FLORES!', '') : texto0;
            };
            // (20/12/2026, rodada 3) no máximo 2 de cada vez; o CANSOU! não sobe (o CANSADO! BATA AGORA! já fica em
            // cima dele), o nome do especial também não (o cinema mostra); com aviso de perigo no meio, nenhuma
            if (estado.fim) return null;
            const palavras = new Map<number, number>();
            const sobem = estado.eventos.filter((ev) => ev.tipo !== 'acerto' && ev.tipo !== 'dano' && !(ev.tipo === 'cura' && ev.valor) && ev.tipo !== 'cansado' && ev.tipo !== 'especial');
            for (const id of palavrasDaVez(sobem.map((ev) => ({ id: ev.id, t: ev.t, texto: textoDe(ev) })), t, avisoMeio)) palavras.set(id, 0);
            // a altura de cada uma: a mais velha fica no lugar dela, a mais nova procura um lugar livre
            const ocupadas: number[] = [];
            for (const id of [...palavras.keys()].sort((a, b) => a - b)) {
              let k = id % 3;
              while (ocupadas.includes(k) && ocupadas.length < 3) k = (k + 1) % 3;
              ocupadas.push(k);
              palavras.set(id, k);
            }
            return estado.eventos.map((ev) => {
            const palavra = ev.tipo !== 'acerto' && ev.tipo !== 'dano' && !(ev.tipo === 'cura' && ev.valor);
            if (palavra && !palavras.has(ev.id)) return null;
            const degrau = palavra ? (palavras.get(ev.id) ?? 0) * 0.75 : 0;
            const texto = textoDe(ev);
            if (!texto) return null;
            const cor = ev.tipo === 'errou' && ev.texto === 'heroi' ? '#c8c0b0' : ev.tipo === 'semfolego' || ev.tipo === 'guarda' || ev.tipo === 'espera' ? '#ff9a3a' : ev.tipo === 'semanimo' ? '#c8a040' : ev.tipo === 'cura' ? '#6ae88a' : ev.tipo === 'dano' ? '#ff5a5a' : ev.tipo === 'acerto' ? ((ev.valor ?? 0) >= 14 ? '#ffe08a' : '#fff') : '#f2c14e';
            const idade = t - ev.t;
            // os números de dano pulam (grande, encolhe, assenta) e têm contorno dos quatro lados (dá para ler em cima de tudo)
            const numero = ev.tipo === 'acerto' || ev.tipo === 'dano';
            return (
              <span key={ev.id} className="pointer-events-none absolute z-40 whitespace-nowrap font-pixel" style={{ left: emXz(ev.x, ev.z), bottom: emY(ev.y + degrau + idade * 1.3), translate: '-50% 0', color: cor, fontSize: ev.tipo === 'acerto' && (ev.valor ?? 0) >= 14 ? '4.6vmin' : ev.tipo === 'acerto' || ev.tipo === 'dano' ? '3.4vmin' : ev.tipo === 'errou' && ev.texto === 'heroi' ? '1.9vmin' : '2.4vmin', textShadow: CONTORNO_NUMERO, opacity: Math.max(0, 1 - idade / 1.2), scale: `${numero ? (idade < 0.06 ? 1.6 : idade < 0.13 ? 0.9 : 1) : idade < 0.08 ? 1.4 : 1}` }}>
                {texto}
              </span>
            );
          });
          })()}
          {/* o COMBO */}
          {estado.combo >= 3 && t < estado.comboAte && !estado.fim && (
            <span className="pointer-events-none absolute right-[4%] top-[22%] z-40 font-pixel text-[3vmin] text-[#f2c14e]" style={{ textShadow: '0.3vmin 0.3vmin 0 #000', scale: `${1 + Math.min(0.5, estado.combo * 0.04)}` }}>
              COMBO x{estado.combo}
            </span>
          )}
          {/* a fase nova do chefão */}
          {(() => {
            const ev = [...estado.eventos].reverse().find((x) => x.tipo === 'fase');
            if (!ev || t - ev.t > 1.6) return null;
            return (
              // o nome da fase vai para a fila de avisos; aqui fica só o clarão vermelho
              <div className="pointer-events-none absolute inset-0 z-40" style={{ background: `rgba(255,40,40,${Math.max(0, 0.35 - (t - ev.t) * 0.4)})` }} />
            );
          })()}
        </div>

        {/* quem está fora da tela: uma seta na beirada, com a distância */}
        {!ISO && vivos
          .filter((i) => i.x < cam - 0.3 || i.x > cam + vista + 0.3)
          .map((i) => {
            const esquerda = i.x < cam;
            const dist = Math.round(Math.abs(i.x - h.x));
            return (
              <div key={`seta-${i.id}`} className="pointer-events-none absolute top-[58%] z-50 flex items-center gap-[0.6vmin] rounded bg-black/60 px-[1vmin] py-[0.6vmin] font-pixel text-[1.8vmin] text-[#ff8a6a]" style={{ [esquerda ? 'left' : 'right']: '1%', opacity: 0.65 + 0.35 * Math.abs(Math.sin(t * 6)) } as CSSProperties}>
                {esquerda && <span className="text-[3vmin]">◀</span>}
                <span>{dist}m</span>
                {!esquerda && <span className="text-[3vmin]">▶</span>}
              </div>
            );
          })}
        {/* NO COLISEU: os gritos da plateia (as palavras sobem da arquibancada e somem) */}
        {ISO && !estado.fim && !avisoMeio &&
          plateia.current.gritos.map((g, k) => {
            const v = (performance.now() - g.t0) / 1300;
            if (v < 0 || v > 1) return null;
            return (
              <span key={`grito-${g.t0}-${k}`} className="pointer-events-none absolute z-40 -translate-x-1/2 whitespace-nowrap font-pixel text-[2.6vmin]" style={{ left: `${g.x}%`, top: `${g.y - v * 6}%`, color: g.cor, opacity: v < 0.15 ? v / 0.15 : 1 - Math.max(0, v - 0.6) / 0.4, scale: `${0.7 + Math.min(1, v * 5) * 0.4}`, rotate: `${(k % 2 ? 1 : -1) * 6}deg`, textShadow: '0.3vmin 0.3vmin 0 #000, -0.2vmin -0.2vmin 0 #000' }}>
                {g.texto}
              </span>
            );
          })}
        {/* NO COLISEU: quem está fora da tela (ou escondido embaixo das barras, dos retratos e dos botões) ganha uma
            seta na beirada da parte livre da tela, apontando para onde ele está (20/12/2026, o Thiago e o Paulo: "o
            inimigo nasceu atrás do retrato", "só um 15m cortado na beirada") */}
        {ISO && !estado.fim &&
          vivos.map((i) => {
            const px = ((sxIso(i.x, i.z ?? 0) - ic.x) / vista) * 100;
            const py = 100 - (BASE_ISO + ((syIso(i.x, i.z ?? 0) - ic.y + 1) / VISTA_ALT) * 100);
            const livre = areaLivreDaTela(toque, cartas.length > 0, !!(pecaAgora || emblemasAgora.length));
            const s0 = setaNaBeirada(px, py, livre);
            if (!s0) return null;
            const chefe = !!(i.gen?.chefe || i.tipo === 'feito' || i.tipo === 'leao' || i.tipo === 'fornalha' || i.tipo === 'arquivista');
            return (
              <div key={`seta-${i.id}`} className="pointer-events-none absolute z-50 flex flex-col items-center" style={{ left: `${s0.x}%`, top: `${s0.y}%`, translate: '-50% -50%', opacity: 0.7 + 0.3 * Math.abs(Math.sin(t * 6)) }}>
                <span className="block border-y-[1.2vmin] border-l-[2vmin] border-y-transparent" style={{ borderLeftColor: chefe ? '#ff3a3a' : '#ff8a6a', rotate: `${Math.atan2((py - s0.y0) * proporcao, px - s0.x0)}rad`, filter: 'drop-shadow(0 0 0.4vmin #000)' }} />
                <span className="font-pixel text-[1.5vmin] text-[#ffcf8a]" style={{ textShadow: '0.2vmin 0.2vmin 0 #000' }}>{Math.round(Math.hypot(i.x - h.x, (i.z ?? 0) - (h.z ?? 0)))}m</span>
              </div>
            );
          })}
        {/* o mapinha da arena, desenhado: as paredes, os degraus, os portões, você e eles (no Coliseu, a oval vista de cima) */}
        {ISO && <MapaColiseu L={L} P={P} heroi={{ x: h.x, z: h.z ?? 0, cor: gd.cor }} inimigos={vivos.map((i) => ({ id: i.id, x: i.x, z: i.z ?? 0, chefe: !!(i.gen?.chefe || i.tipo === 'feito' || i.tipo === 'leao' || i.tipo === 'fornalha' || i.tipo === 'arquivista') }))} nome={estado.nomeArena} />}
        {!ISO && <MapaArena
          largura={L}
          degraus={estado.degraus ?? []}
          cam={cam}
          vista={vista}
          nome={estado.nomeArena}
          heroi={{ x: h.x, cor: gd.cor }}
          inimigos={estado.inimigos.filter((i) => i.estado !== 'morto').map((i) => ({ id: i.id, x: i.x, chefe: i.tipo === 'leao' || i.tipo === 'fornalha' || i.tipo === 'arquivista' || (i.tipo === 'feito' && !i.copia) || !!i.gen?.chefe, boneco: i.tipo === 'boneco' }))}
          coisas={estado.aderecos.map((a) => ({ id: a.id, x: a.x, pronta: t >= a.prontoEm, grade: a.def.desenho === 'grade' }))}
        />}
        {/* HUD limpo, em cima */}
        <div className="hud-acao-topo pointer-events-none absolute inset-x-[2%] top-[3%] z-50 flex items-start justify-between gap-[2%]">
          {/* AS BARRAS (12/12/2026, o Lucas: "destacar mais o fôlego e o especial"): vida, fôlego e especial grandes,
              cada uma com o seu ícone; embaixo, as cartas do intervalo que ele já tem (x2 quando somou) */}
          <div className="flex w-[35%] shrink-0 items-center gap-[3%] rounded-lg border border-white/10 bg-black/60 p-[0.9vmin]">
            <div className="w-[19%] shrink-0 self-start overflow-hidden rounded-full border-[0.4vmin]" style={{ borderColor: gd.cor, background: '#2a2238' }}>
              <div className="translate-y-[8%] scale-[1.6]">
                <Retrato quem={h.quem} expressao={expressao} />
              </div>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-[0.55vmin]">
              <div className="flex items-center justify-between font-pixel text-[1.8vmin] leading-none text-[#f4e2b4]">
                <span>{gd.nome.toUpperCase()}</span>
              </div>
              {/* RASCUNHO: o rótulo DE PÉ! (a luta que não se perde) */}
              <BarraPixel tipo="vida" valor={h.vida} max={h.vidaMax} alto="3vmin" rotulo={mostraDePe ? 'DE PÉ!' : undefined} className={mostraDePe ? 'barra-de-pe' : ''} />
              <BarraPixel tipo="folego" valor={h.folego} max={folegoMaxDe(h)} alto="3vmin" cansado={!!h.cansado} pedacos={Math.round(folegoMaxDe(h) / 10)} />
              <BarraPixel tipo="especial" valor={h.animo} max={ANIMO_MAX} alto="2.6vmin" pedacos={4} className={estado.eventos.some((ev) => ev.tipo === 'semanimo' && t - ev.t < 0.5) ? 'barra-no-fim' : ''} />
              {/* O EQUIPAMENTO (16/12/2026): a peça vestida e os 2 emblemas, brilhando; o que acabou de agir pisca */}
              {(pecaAgora || emblemasAgora.length > 0) && (
                <div className="mt-[0.2vmin] flex items-center gap-[0.8vmin]" aria-label="Equipamento">
                  {pecaAgora && <PecaIcone rara={pecaAgora} className="w-[4vmin]" />}
                  {emblemasAgora.map((e) => (
                    <EmblemaIcone key={e} rara={e} className="w-[4vmin]" agiu={emblemaAgiu?.texto === e} />
                  ))}
                  {emblemasAgora.length > 0 && <span className="font-pixel text-[1.3vmin] leading-none text-white/60">EMBLEMAS</span>}
                </div>
              )}
              {cartas.length > 0 && (
                <div className="mt-[0.1vmin] flex flex-wrap items-center gap-x-[1.2vmin] gap-y-[0.4vmin]" aria-label="Cartas do intervalo">
                  {cartas.map(({ v, n }) => (
                    <span key={v.id} className="flex items-center gap-[0.3vmin]" title={v.nome}>
                      <span className="block w-[2.8vmin] rounded-[0.3vmin] border-[0.3vmin] bg-[#1e1810] p-[0.25vmin]" style={{ borderColor: v.cor, boxShadow: n > 1 ? `0 0 0.8vmin ${v.cor}` : undefined }}>
                        <Icone nome={v.icone} className="w-full" />
                      </span>
                      {n > 1 && (
                        <span className="font-pixel text-[1.5vmin] leading-none" style={{ color: v.cor, textShadow: '1px 1px 0 #000' }}>
                          x{n}
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="pointer-events-auto flex gap-[1vmin]">
            {/* AS ONDAS DO COLISEU: a onda de agora e o recorde, junto dos botões */}
            {estado.semFim && !estado.fim && (
              <span className="pointer-events-none flex flex-col items-center justify-center whitespace-nowrap rounded-lg bg-black/70 px-[1.4vmin] py-[0.4vmin] leading-tight">
                <span className="font-pixel text-[2vmin] text-[#ff8a6a]">{dica && estado.onda === 0 ? 'TREINO' : `ONDA ${estado.onda + 1}`}</span>
                <span className={`font-pixel text-[1.3vmin] ${recordeVale && recorde !== undefined && estado.onda > recorde ? 'text-[#f2c14e]' : 'text-white/70'}`}>
                  {/* RASCUNHO: o Lucas reescreve */}
                  {!recordeVale ? 'SEM RECORDE NO FÁCIL' : recorde !== undefined && estado.onda > recorde ? 'RECORDE NOVO!' : `RECORDE ${recorde ?? 0}`}
                </span>
              </span>
            )}
            {/* A DIFICULDADE, pequena no canto (21/12/2026) */}
            <span className="dificuldade-luta pointer-events-none flex items-center rounded-lg bg-black/55 px-[1vmin] font-pixel text-[max(7px,1.2vmin)]" style={{ color: COR_DIFICULDADE[estado.dificuldade ?? dificuldadeLuta()] }} title="Dificuldade (muda nas Configurações)">
              {NOMES_DIFICULDADE_LUTA[estado.dificuldade ?? dificuldadeLuta()]}
            </span>
            <button type="button" className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg px-[1.6vmin] font-pixel text-[max(10px,1.8vmin)] bg-black/55 text-[#f4e2b4]" onClick={() => setAjuda((a) => !a)} aria-pressed={ajuda}>
              GOLPES
            </button>
            {!pausaDoQuadro && (
              <button type="button" className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg px-[1.6vmin] font-pixel text-[max(10px,1.8vmin)] bg-black/55 text-[#f4e2b4]" onClick={() => setPausado(true)} aria-label="Pausa">
                II
              </button>
            )}
            {/* fora da história: SAIR sempre à vista (o Lucas: "não consegui sair do protótipo") */}
            {(onSair || estado.semFim) && !estado.fim && (
              <button type="button" className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg px-[1.6vmin] font-pixel text-[max(10px,1.8vmin)] bg-[#c0283c]/80 text-white" onClick={() => pedirSair(estado.semFim ? () => setEstado((e) => ({ ...e, fim: 'derrota' })) : onSair)} aria-label="Sair">
                SAIR
              </button>
            )}
            {!historia && (
              <button type="button" className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg px-[1.6vmin] font-pixel text-[max(10px,1.8vmin)] bg-[#c0283c]/80 text-white" onClick={() => pedirSair(() => setModo(null))} aria-label="Sair desta luta">
                SAIR
              </button>
            )}
          </div>
          {/* O QUADRO DO INIMIGO (29/11/2026, o Lucas: "reformular esse negócio aqui em cima"): o nome grande numa
              linha, a barra de vida com as fases em pedaços (I, II, III) e os estados em etiquetas embaixo. */}
          <div className="flex w-[32%] flex-col gap-[0.6vmin] rounded-lg border border-white/10 bg-black/60 px-[1.2vmin] py-[0.9vmin]">
            <span className="truncate text-right font-pixel text-[2.1vmin] leading-[1.6] text-[#ff8a6a]" style={{ textShadow: '0.2vmin 0.2vmin 0 #000' }}>
              {feito ? (INIMIGOS[feito.chefe ?? '']?.nome ?? '').toUpperCase() : arq ? 'O ARQUIVISTA' : forno ? 'A FORNALHA' : modo === 'chefe' || chefe ? 'LEÃO MECÂNICO' : historia ? (lutadores.find((i) => i.estado !== 'morto') ?? lutadores[0])?.gen?.nome.toUpperCase() : NOME_INIMIGO[lutadores[0]?.tipo ?? 'incinerador']}
            </span>
            {(() => {
              const ehChefe = modo === 'chefe' || !!chefe || !!forno || !!arq || !!feito;
              const gen = historia ? lutadores[0]?.gen : undefined;
              const total = ehChefe ? 3 : gen?.trocas.length ? gen.fases.length : 0;
              const agora = ehChefe ? faseChefe : (lutadores[0]?.fase ?? 0);
              const cortes = ehChefe ? [1 / 3, 2 / 3] : (gen?.trocas ?? []);
              const fr = Math.max(0, vidaInimigos / vidaMaxInimigos);
              const cor = modo === 'chefe' || ehChefe ? '#ff3a2a' : '#ff5a3a';
              return (
                <>
                  {/* a barra em pedaços: cada pedaço é uma fase (o pedaço de agora pisca de leve) */}
                  <div className="relative h-[1.8vmin] overflow-hidden border-[0.25vmin] border-black bg-[#140e18]">
                    <div className="absolute inset-y-0 left-0" style={{ width: `${Math.max(fr, fantasmaInimigo) * 100}%`, background: '#fff0e0', opacity: 0.9 }} />
                    <div className="absolute inset-y-0 left-0 transition-[width] duration-150" style={{ width: `${fr * 100}%`, background: degraus(cor) }} />
                    {cortes.map((m) => (
                      <span key={m} className="absolute inset-y-0 block w-[0.35vmin] bg-black" style={{ left: `${m * 100}%` }} />
                    ))}
                  </div>
                  <div className="flex items-center justify-between gap-[0.8vmin]">
                    {total > 1 ? (
                      <span className="flex items-center gap-[0.5vmin]">
                        <span className="font-pixel text-[1.2vmin] text-white/50">FASE</span>
                        {Array.from({ length: total }, (_, k) => (
                          <span key={k} className="rounded-sm border-[0.2vmin] px-[0.6vmin] font-pixel text-[1.25vmin] leading-tight" style={{ borderColor: k <= agora ? cor : '#ffffff33', background: k === agora ? cor : k < agora ? `${cor}44` : 'transparent', color: k === agora ? '#fff' : k < agora ? '#ffffffaa' : '#ffffff55' }}>
                            {['I', 'II', 'III', 'IV', 'V'][k]}
                          </span>
                        ))}
                      </span>
                    ) : (
                      <span className="font-pixel text-[1.3vmin] text-white/60">{historia ? (lutadores.length + (estado.reforcos?.length ?? 0) > 1 ? quantosFaltam(lutadores.filter((i) => i.estado !== 'morto').length + (estado.reforcos?.length ?? 0)) : '') : `ONDA ${estado.onda + 1}/${ONDAS.length}`}</span>
                    )}
                    {/* as etiquetas do que está acontecendo com ele */}
                    <span className="flex flex-wrap items-center justify-end gap-[0.5vmin]">
                      {ehChefe && <span className="font-pixel text-[1.3vmin] leading-tight text-white/80">{Math.ceil(fr * 100)}%</span>}
                      {chefe?.garraQuebrada && <span className="rounded-sm bg-[#3a8a2a] px-[0.6vmin] font-pixel text-[1.2vmin] text-white">GARRA QUEBRADA</span>}
                      {[chefe, forno, arq, feito].some((c) => c && c.estado === 'atordoado') && <span className="rounded-sm bg-[#c8962a] px-[0.6vmin] font-pixel text-[1.2vmin] text-black">CANSADO</span>}
                    </span>
                  </div>
                </>
              );
            })()}
            {/* a PLATEIA do Leão: enche com show (defesa perfeita, esquiva, cenário, grade); cheia, joga flores */}
            {chefe && chefe.estado !== 'morto' && (
              <div className="mt-[0.3vmin] flex items-center gap-[0.8vmin] border-t border-white/10 pt-[0.6vmin]">
                <span className="font-pixel text-[1.25vmin] text-[#ffb0c8]">PLATEIA</span>
                <div className="flex flex-1 gap-[0.3vmin]">
                  {Array.from({ length: 10 }, (_, k) => {
                    const cheio = (chefe.plateia ?? 40) >= (k + 1) * 10;
                    return <span key={k} className="block h-[1.3vmin] flex-1 rounded-[0.3vmin]" style={{ background: cheio ? (k >= 8 ? '#ff6a9a' : '#c0283c') : '#ffffff1a', boxShadow: cheio && k >= 8 ? '0 0 0.8vmin #ff6a9a' : undefined }} />;
                  })}
                </div>
              </div>
            )}
            {feito && defFeito?.medidor && (
              <div className="flex items-center gap-[0.8vmin]">
                <span className="font-pixel text-[1.4vmin]" style={{ color: defFeito.medidor.cor }}>{defFeito.medidor.nome}</span>
                <div className="h-[1.2vmin] flex-1 rounded-sm border border-black bg-black/60">
                  <div className="h-full rounded-sm" style={{ width: `${Math.min(100, ((feito.medidor ?? 0) / defFeito.medidor.max) * 100)}%`, background: defFeito.medidor.cor }} />
                </div>
              </div>
            )}
            {forno && (
              <div className="flex items-center gap-[0.8vmin]">
                <span className="font-pixel text-[1.4vmin] text-[#ffb04a]">CALOR</span>
                <div className="h-[1.2vmin] flex-1 border border-black bg-[#140e18]">
                  <div className="h-full" style={{ width: `${forno.calor ?? 0}%`, background: forno.superAte !== undefined ? (Math.floor(t * 12) % 2 ? '#fff' : '#ff3a1a') : degraus((forno.calor ?? 0) > 66 ? '#c0283c' : (forno.calor ?? 0) > 33 ? '#ff6a1a' : '#ffd04a') }} />
                </div>
              </div>
            )}
          </div>
        </div>
        {/* troca de gladiador: os retratos */}
        <div className="hud-acao-equipe controle-toque absolute left-[2%] z-50 flex flex-col gap-[1.4vmin] opacity-[0.65] transition-opacity active:opacity-100" style={{ top: `calc(${cartas.length ? 26 : 23}% + ${pecaAgora || emblemasAgora.length ? 6.5 : 0}vmin)` }}>
          {ORDEM.filter((q) => q !== h.quem && estado.equipe.includes(q)).map((q) => {
            const falta = Math.max(0, h.trocaPronta - t);
            const cor = GLADIADORES_ACAO[q].cor;
            return (
              <button
                key={q}
                type="button"
                aria-label={`Trocar para ${GLADIADORES_ACAO[q].nome}`}
                className={`relative flex flex-col items-center ${falta ? '' : 'revezar'}`}
                style={{ touchAction: 'none', opacity: falta ? 0.55 : 1 }}
                onPointerDown={(ev) => {
                  ev.preventDefault();
                  entrada.current.troca = q;
                }}
              >
                <span className="relative block w-[8.5vmin] min-w-[40px] overflow-hidden rounded-full border-[0.5vmin] bg-[#2a2238]" style={{ borderColor: cor, boxShadow: falta ? undefined : `0 0 1.6vmin ${cor}` }}>
                  <span className="block translate-y-[8%] scale-[1.6]">
                    <Retrato quem={q} />
                  </span>
                  {falta > 0 && <span className="absolute inset-x-0 bottom-0 bg-black/75" style={{ height: `${(falta / TROCA_RECARGA) * 100}%` }} />}
                </span>
                <span className="absolute -right-[18%] -top-[6%] flex h-[3.6vmin] w-[3.6vmin] items-center justify-center rounded-full border-2 border-black font-pixel text-[1.8vmin] text-black" style={{ background: cor }}>
                  {ORDEM.indexOf(q) + 1}
                </span>
                <span className="mt-[0.4vmin] rounded bg-black/70 px-[0.8vmin] font-pixel text-[1.4vmin]" style={{ color: falta ? '#bbb' : cor }}>
                  {falta ? `${Math.ceil(falta)}s` : GLADIADORES_ACAO[q].nome.toUpperCase()}
                </span>
              </button>
            );
          })}
        </div>
        {/* a entrada de quem trocou: clarão na cor dele e o nome grande */}
        {(() => {
          const tr = [...estado.eventos].reverse().find((ev) => ev.tipo === 'troca');
          if (!tr || t - tr.t > 0.9) return null;
          const k = (t - tr.t) / 0.9;
          const quem = GLADIADORES_ACAO[(tr.texto ?? h.quem) as Quem];
          return (
            <>
              <div className="pointer-events-none absolute inset-0 z-[45]" style={{ background: `radial-gradient(circle at ${((h.x - cam) / vista) * 100}% 70%, ${quem.cor}aa, transparent 55%)`, opacity: 1 - k }} />
            </>
          );
        })()}

        {/* a fala de luta, num balão em cima do gladiador */}
        {fala && estado.t < fala.ate && !apresenta && !estado.fim && !perigoAgora && (
          <div key={fala.n} className="fala-luta pointer-events-none absolute z-40 -translate-x-1/2 whitespace-nowrap rounded border-2 border-black bg-[#f4f0e0] px-[1vmin] py-[0.4vmin] font-pixel text-[1.7vmin] text-[#140c22]" style={{ left: emX(h.x), bottom: emY(h.y + cx(h.x) + 2.7) }}>
            {fala.texto}
          </div>
        )}
        {/* quantas peças você já pegou nesta luta */}
        {(estado.pegas ?? 0) > 0 && !estado.fim && (
          <div key={`pegas-${estado.pegas}`} className="contador-pula pointer-events-none absolute right-[2%] top-[14%] z-50 flex items-center gap-[1vmin] rounded border-2 border-[#c8962a] bg-black/70 px-[1.4vmin] py-[0.6vmin] font-pixel text-[3vmin] text-[#f2c14e]">
            <span className="block w-[3.6vmin]" style={{ rotate: `${(t * 120) % 360}deg` }}><Icone nome="engrenagem" className="w-full" /></span>
            {estado.pegas}
          </div>
        )}
        {/* a passagem do chão de lado para o chão com fundura (antes da apresentação dos inimigos) */}
        {ISO && !prefereMenosMovimento() && <TransicaoFundura />}
        {apresenta && <EntradaCinema key={apresenta.n} a={apresenta} onPular={pularEntrada} />}
        {/* O INTERVALO das Ondas (de 5 em 5): um instante de calma, depois as três cartas */}
        {estado.intervalo && !estado.fim && !replay && estado.t - estado.intervalo.desde > 1.2 && (
          <IntervaloOndas key={estado.intervalo.onda} onda={estado.intervalo.onda} vida={h.vida} vidaMax={h.vidaMax} vantagens={estado.vantagens} onEscolher={(id) => setEstado((e) => escolherVantagem(e, id))} />
        )}
        {cinema && (
          <div className="pointer-events-none absolute inset-0 z-[58]">
            <CinemaEspecial key={cinema.id} tipo={cinema.tipo} heroi={h.quem} cor={gd.cor} />
          </div>
        )}
        {/* A FAIXA DE CIMA (20/12/2026, a rodada 3: "a dica da Lívia fica por cima do CITAÇÃO"): o objetivo, o aviso do
            meio (um só, da fila), o professor e a dica das Ondas, um embaixo do outro, logo abaixo das barras: nada
            fica por cima de nada. Com a luta acabada, some tudo (só fica o CAIU ou o VENCEU). */}
        {!estado.fim && !replay && (
          <div className="faixa-avisos pointer-events-none absolute inset-x-0 z-[56] flex flex-col items-center gap-[0.8vmin] px-[2%] text-center" style={{ top: topoFaixa }}>
            {objetivo && (
              <div className="flex flex-col items-center gap-[0.8vmin]">
                <span className="rounded bg-black/75 px-[1.4vmin] py-[0.8vmin] font-pixel text-[max(11px,2vmin)] text-[#9fe8ff]">
                  {objetivo.vencer || objetivo.chegarX !== undefined ? objetivo.rotulo : `${objetivo.rotulo}: ${Math.min(feitos, objetivo.quantos)}/${objetivo.quantos}`}
                </span>
                {objetivo.tempo && !tempoAcabou && feitos < objetivo.quantos && (
                  <span className="flex items-center gap-[0.8vmin] rounded bg-black/75 px-[1.2vmin] py-[0.5vmin] font-pixel text-[1.8vmin]" style={{ color: objetivo.tempo - estado.t < 8 ? '#ff7a5a' : '#f2c14e' }}>
                    <span className="block w-[2.4vmin]"><Icone nome="relogio" className="w-full" /></span>
                    {Math.max(0, Math.ceil(objetivo.tempo - estado.t))}
                  </span>
                )}
                {avisoMeta && estado.t - avisoMeta.t < 1.6 && (
                  <span className="rounded bg-black/80 px-[1.2vmin] py-[0.5vmin] font-pixel text-[max(11px,2vmin)] text-[#ff7a5a]">{avisoMeta.texto}</span>
                )}
              </div>
            )}
            {avisoMeio && <AvisoDoMeio a={avisoMeio} t={t} />}
            {/* O PROFESSOR: a aula de agora (fala e espera o jogador fazer) */}
            {aulaAgora && <BalaoProfessor {...aulaAgora} naFaixa />}
            {/* as Ondas: a dica da onda de treino (com professor falando, a dica espera) */}
            {dica && !aulaAgora && dica(estado) && (
              <span className="max-w-[80%] rounded bg-black/75 px-[1.6vmin] py-[0.8vmin] font-pixel text-[max(11px,2vmin)] leading-snug text-[#9fe8ff]">{dica(estado)}</span>
            )}
          </div>
        )}
        {/* RASCUNHO: a frase da luta que não se perde (o Lucas reescreve) */}
        {mostraDePe && (
          <div className="pointer-events-none absolute inset-x-0 top-[44%] z-[55] flex justify-center px-[3%]" role="status">
            <span className="max-w-[80%] rounded border-[0.4vmin] border-[#f2c14e] bg-black/85 px-[1.8vmin] py-[1vmin] text-center font-pixel text-[max(11px,2.1vmin)] leading-snug text-[#f2c14e]">{FRASE_DE_PE}</span>
          </div>
        )}
        {tempoAcabou && (
          <div className="absolute inset-0 z-[61] flex flex-col items-center justify-center gap-[2vmin] bg-black/70">
            <p className="font-pixel text-[5vmin] text-[#ff7a5a]">O TEMPO ACABOU</p>
            <button type="button" className="pixel-box px-4 py-2 font-pixel text-[10px] text-[#f4e2b4]" onClick={recomecarTreino}>
              TENTAR DE NOVO
            </button>
          </div>
        )}
        {objetivo && feitos >= objetivo.quantos && !estado.fim && (
          <div className="absolute inset-0 z-[61] flex flex-col items-center justify-center gap-[2vmin] bg-black/70">
            <p className="font-pixel text-[5vmin] text-[#9fe85a]">TREINO FEITO!</p>
            <button type="button" className="pixel-box px-4 py-2 font-pixel text-[10px] text-[#f4e2b4]" onClick={() => { registrar({ treino: onSair ? 1 : 0 }); onFim?.({ segundos: estado.t, vidaPct: h.vida / h.vidaMax, perfeitas: perfeitas.current, pecas: pecasDoFim(estado) }); }}>
              CONTINUAR ▶
            </button>
          </div>
        )}

        {/* O ESPECIAL PRONTO no teclado (20/12/2026, os jogadores: "só vi ESPECIAL PRONTO quando já tinha morrido"):
            uma plaquinha piscando embaixo, no meio, com a tecla */}
        {!toque && h.animo >= ANIMO_MAX && !estado.fim && !apresenta && !cinema && (
          <div className="especial-pronto-teclado pointer-events-none absolute bottom-[4%] left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded border-[0.4vmin] border-black bg-[#f2c14e] px-[1.4vmin] py-[0.6vmin] font-pixel text-[2.2vmin] text-black" style={{ boxShadow: `0 0 ${1 + Math.abs(Math.sin(t * 5)) * 1.6}vmin #f2c14e` }}>
            ESPECIAL PRONTO! APERTE U
          </div>
        )}
        {/* o MENU dentro da tela (só na história) */}
        {historia && <HudNoQuadro luta />}

        {/* os controles por cima da tela (só no toque) */}
        {toque && (
          <>
            <div
              ref={direcional}
              className="toque-esq controle-toque absolute bottom-[5%] left-[3%] z-[55] h-[30vmin] w-[30vmin] rounded-full border-[0.5vmin] border-white/60 bg-black/45 shadow-[0_0_0_0.4vmin_rgba(0,0,0,0.45)]"
              style={{ touchAction: 'none' }}
              onPointerDown={(ev) => {
                ev.preventDefault();
                ev.currentTarget.setPointerCapture?.(ev.pointerId);
                desbloquear();
                moverDirecional(ev.clientX, ev.clientY);
              }}
              onPointerMove={(ev) => {
                if (ev.buttons) moverDirecional(ev.clientX, ev.clientY);
              }}
              onPointerUp={soltarDirecional}
              onPointerCancel={soltarDirecional}
            >
              <span className="absolute left-1/2 top-1/2 h-[45%] w-[45%] rounded-full border-[0.4vmin] border-white/80 bg-white/45" style={{ translate: `calc(-50% + ${polegar * 60}%) calc(-50% + ${polegarY * 60}%)` }} />
              <span className="absolute left-[6%] top-1/2 -translate-y-1/2 font-pixel text-[3vmin] text-white/70">◀</span>
              <span className="absolute right-[6%] top-1/2 -translate-y-1/2 font-pixel text-[3vmin] text-white/70">▶</span>
              {/* O JOYSTICK DAS OITO DIREÇÕES (20/12/2026, o Roberto: "a roda só mostra ← →, mas a arena é vista de cima"):
                  na arena das Ondas ele anda para cima e para baixo também, e na diagonal (os tracinhos) */}
              {estado.profundo ? (
                <>
                  <span className="absolute left-1/2 top-[5%] -translate-x-1/2 font-pixel text-[3vmin] leading-none text-white/70">▲</span>
                  <span className="absolute bottom-[5%] left-1/2 -translate-x-1/2 font-pixel text-[3vmin] leading-none text-white/70">▼</span>
                  {[45, 135, 225, 315].map((a) => (
                    <span key={a} className="pointer-events-none absolute left-1/2 top-1/2 block h-[2.4vmin] w-[0.9vmin] rounded-[0.2vmin] bg-white/50" style={{ transform: `translate(-50%, -50%) rotate(${a}deg) translateY(-12vmin)` }} />
                  ))}
                </>
              ) : null}
            </div>
            {/* OS BOTÕES EM ARCO (20/12/2026, teste de toque: "pequenos e amontoados"): o GOLPE grande no canto, onde o
                polegar descansa; DEFESA, ESQUIVA e PULAR em volta dele, com folga entre eles; o ESPECIAL mais longe (é raro).
                A unidade --u é o vmin, mas com limite: no celular deitado dá uns 64 px por botão, no iPad não fica gigante. */}
            <div className="toque-dir controle-toque pointer-events-none absolute bottom-[4%] right-[3%] z-50" style={{ '--u': 'clamp(4px, 1vmin, 5px)', width: 'calc(var(--u) * 50)', height: 'calc(var(--u) * 56)' } as CSSProperties}>
              {botao('golpe', 'GOLPE', gd.cor, 20, { right: 'calc(var(--u) * 2)', bottom: 'calc(var(--u) * 2)' }, ARMA[h.quem] ?? 'gladio', 'circulo', 'pointer-events-auto')}
              {botao('defesa', gd.defesa.nome, '#5ab0ff', 15, { right: 'calc(var(--u) * 28.5)', bottom: 'calc(var(--u) * 4.5)' }, gd.defesa.tipo, 'escudo', `pointer-events-auto ${horaCerta && h.quem !== 'octavius' ? 'hora-certa' : ''}`)}
              {botao('esquiva', 'ESQUIVA', '#4ad4a8', 15, { right: 'calc(var(--u) * 21.5)', bottom: 'calc(var(--u) * 21.5)' }, 'esquiva', 'losango', `pointer-events-auto ${h.cansado ? 'botao-cansado' : horaCerta && h.quem === 'octavius' ? 'hora-certa' : ''}`)}
              {botao('pular', 'PULAR', '#f4e2b4', 15, { right: 'calc(var(--u) * 4.5)', bottom: 'calc(var(--u) * 28.5)' }, 'pular', 'seta', `pointer-events-auto ${h.cansado ? 'botao-cansado' : ''}`)}
              {botao('especial', 'ESPECIAL', h.animo >= ANIMO_MAX ? '#f2c14e' : '#6a645a', 14, { right: 'calc(var(--u) * 25.5)', bottom: 'calc(var(--u) * 40.5)' }, 'especial', 'octogono', `pointer-events-auto ${h.animo >= ANIMO_MAX ? 'especial-cheio' : 'opacity-70'}`)}
              {/* o especial pronto: a plaquinha em cima do botão */}
              {h.animo >= ANIMO_MAX && (
                <span className="pointer-events-none absolute whitespace-nowrap rounded-sm border-[0.3vmin] border-black bg-[#f2c14e] px-[0.6vmin] font-pixel leading-[1.6] text-black" style={{ fontSize: 'calc(var(--u) * 2.2)', right: 'calc(var(--u) * 32.5)', bottom: 'calc(var(--u) * 55)', translate: '50% 0' }}>
                  PRONTO!
                </span>
              )}
              {h.cansado && (
                <span className="pointer-events-none absolute whitespace-nowrap rounded-sm border-[0.3vmin] border-black bg-[#e0402c] px-[0.6vmin] font-pixel leading-[1.6] text-white" style={{ fontSize: 'calc(var(--u) * 2.2)', right: 'calc(var(--u) * 12)', bottom: 'calc(var(--u) * 44)', translate: '50% 0' }}>
                  CANSADO
                </span>
              )}
            </div>
          </>
        )}

        {/* celular em pé */}
        {toque && emPe && modo && (
          <div className="absolute inset-0 z-[70] flex flex-col items-center justify-center gap-2 bg-black/90 p-4 text-center">
            <span className="font-pixel text-sm text-[#f2c14e]">VIRE O CELULAR</span>
            <span className="text-xs text-white/70">Deitado, a arena e os botões cabem melhor.</span>
          </div>
        )}

        {/* o começo: escolher a luta */}
        {!modo && (
          <div className="absolute inset-0 z-[66] flex flex-col items-center gap-[1.4vmin] overflow-y-auto overscroll-contain bg-[#0c0a10] p-[3%] pt-[max(3%,env(safe-area-inset-top))] pb-[max(3%,env(safe-area-inset-bottom))] text-center">
            <Link to="/configuracoes" state={{ de: '/coliseu', aba: 'testes' }} className="flex min-h-[44px] shrink-0 items-center self-start rounded bg-[#c0283c] px-[max(10px,2vmin)] font-pixel text-[max(11px,2vmin)] text-white shadow-[2px_2px_0_#000]">
              ◀ VOLTAR
            </Link>
            <p className="font-pixel text-[max(14px,4vmin)] text-[#f2c14e]">ESCOLHA A LUTA</p>
            {/* 20/12/2026 (jogadores de teste: "21 botões e o Censor 3 vezes"): separado por tipo, e as variações com nome próprio */}
            {(() => {
              const lutarChefe = (id: QualChefe) => { desbloquear(); tocar('trombeta'); vistos.current = 0; setQualChefe(id); setEstado(novaLutaAcao(h.quem, 'chefe', id)); setModo('chefe'); };
              const titulo = (texto: string) => <p className="mt-[1vmin] w-full max-w-[90%] border-b border-white/15 pb-[0.6vmin] text-left font-pixel text-[max(11px,2vmin)] text-white/60">{texto}</p>;
              const chefes: { id: QualChefe; nome: string; cor: string }[] = [
                { id: 'leao', nome: 'LEÃO MECÂNICO', cor: '#ff8a6a' },
                { id: 'fornalha', nome: 'A FORNALHA', cor: '#ffb04a' },
                { id: 'arquivista', nome: 'O ARQUIVISTA', cor: '#c8a0ff' },
                ...Object.keys(CHEFES_ACAO).map((id) => ({ id: id as QualChefe, nome: NOME_NO_MENU[id] ?? (INIMIGOS[id]?.nome ?? id).toUpperCase(), cor: CHEFES_ACAO[id]!.cor })),
              ];
              return (
                <>
                  {titulo('TREINO')}
                  <div className="flex flex-wrap justify-center gap-[2vmin]">
                    <button type="button" className="pixel-box min-h-[48px] px-[3vmin] py-[1.6vmin] font-pixel text-[max(11px,2.2vmin)] text-[#f4e2b4]" onClick={() => { desbloquear(); vistos.current = 0; setEstado(novaLutaAcao(h.quem, 'ondas')); setModo('ondas'); }}>
                      TREINO: 3 ONDAS
                    </button>
                  </div>
                  {titulo('ONDAS')}
                  <div className="flex flex-wrap justify-center gap-[2vmin]">
                    {/* 11/12/2026 (o Lucas: "bota também de protótipo a onda"): as Ondas de verdade, as do gongo da arena */}
                    <Link to="/ondas" onClick={() => desbloquear()} className="pixel-box flex min-h-[48px] items-center gap-[1.2vmin] px-[3vmin] py-[1.6vmin] font-pixel text-[max(11px,2.2vmin)] text-[#f2c14e]">
                      <span className="block w-[3.4vmin] shrink-0">
                        <Icone nome="estadio" className="w-full" />
                      </span>
                      AS ONDAS DO COLISEU
                    </Link>
                  </div>
                  {titulo(`CHEFES (${chefes.length})`)}
                  <div className="grid w-full max-w-[90%] grid-cols-2 gap-[1.4vmin] sm:grid-cols-3">
                    {chefes.map((c) => (
                      <button key={c.id} type="button" className="pixel-box min-h-[48px] px-[max(12px,1.4vmin)] py-[1.2vmin] font-pixel text-[max(11px,1.8vmin)] leading-snug" style={{ color: c.cor }} onClick={() => lutarChefe(c.id)}>
                        {c.nome}
                      </button>
                    ))}
                  </div>
                </>
              );
            })()}
            <p className="max-w-[90%] text-[max(12px,1.8vmin)] text-white/60">O Arquivista se copia: só o verdadeiro tem sombra (a luz do cenário desfaz as cópias). A Fornalha esquenta sem parar: quando o CALOR enche, ela explode (fuja!) e depois cansa. Os barris de água esfriam ela na hora. O Leão tem 3 fases. Depois do bote e da investida, ele cansa: é a hora de bater. Bata na garra de frente para quebrar.</p>
          </div>
        )}
        {/* pausa e fim */}
        {/* O REPLAY E A FOTO DA VITÓRIA */}
        {replay &&
          (() => {
            const ch = estadoVivo.inimigos.find((i) => i.tipo === 'leao' || i.tipo === 'fornalha' || i.tipo === 'arquivista' || (i.tipo === 'feito' && !i.copia) || !!i.gen?.chefe);
            const nomeChefe = !ch ? '' : ch.tipo === 'feito' ? (INIMIGOS[ch.chefe ?? '']?.nome ?? '') : ch.tipo === 'leao' ? 'Leão Mecânico' : ch.tipo === 'fornalha' ? 'a Fornalha' : ch.tipo === 'arquivista' ? 'o Arquivista' : (ch.gen?.nome ?? '');
            const seg = Math.round(estadoVivo.t);
            const tempo = `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}`;
            const hoje = new Date().toLocaleDateString('pt-BR');
            return (
              <div className="pointer-events-none absolute inset-0 z-[62]">
                {/* as faixas de cinema (cobrem o HUD) */}
                <div className="pointer-events-auto absolute inset-x-0 top-0 flex h-[13%] items-center justify-between gap-[2vmin] bg-black px-[2.4vmin]">
                  {replay.foto ? (
                    <span className="font-pixel text-[2.2vmin] text-[#f2c14e]">FOTO DA VITÓRIA</span>
                  ) : (
                    <span className="flex items-center gap-[1vmin] font-pixel text-[2.2vmin] text-white">
                      <span className="block h-[1.6vmin] w-[1.6vmin] rounded-full bg-[#ff3a3a]" style={{ opacity: Math.floor(performance.now() / 400) % 2 ? 1 : 0.3 }} />
                      REPLAY · CÂMERA LENTA
                    </span>
                  )}
                  <span className="flex gap-[1.2vmin]">
                    <button type="button" className="rounded bg-white/10 px-[1.6vmin] py-[0.8vmin] font-pixel text-[1.8vmin] text-[#f4e2b4]" onClick={() => { desbloquear(); tocar('clique'); setQuadroReplay(0); setReplay({ comeco: performance.now(), foto: false }); }}>
                      VER DE NOVO
                    </button>
                    {!replay.foto && (
                      <button type="button" className="rounded bg-white/10 px-[1.6vmin] py-[0.8vmin] font-pixel text-[1.8vmin] text-[#f4e2b4]" onClick={() => { setQuadroReplay(quadroDaFoto()); setReplay((r) => (r ? { ...r, foto: true } : r)); }}>
                        FOTO
                      </button>
                    )}
                    <button type="button" className="rounded bg-[#c0283c] px-[1.6vmin] py-[0.8vmin] font-pixel text-[1.8vmin] text-white" onClick={() => { tocar('clique'); setReplay(null); }}>
                      VOLTAR
                    </button>
                  </span>
                </div>
                <div className="absolute inset-x-0 bottom-0 flex h-[13%] flex-col items-center justify-center bg-black px-[2vmin] text-center">
                  {replay.foto ? (
                    <>
                      <span className="font-pixel text-[2.6vmin] text-[#f2c14e]">{gd.nome.toUpperCase()} VENCEU {nomeChefe.toUpperCase()}</span>
                      <span className="font-pixel text-[1.6vmin] text-white/60">{tempo} DE LUTA · {hoje}</span>
                    </>
                  ) : (
                    <span className="font-pixel text-[1.8vmin] text-white/60">O GOLPE FINAL</span>
                  )}
                </div>
                {/* a moldura da foto */}
                {replay.foto && <div className="absolute inset-x-[1.2vmin] bottom-[13%] top-[13%] border-[0.8vmin] border-double border-[#f2c14e]" style={{ boxShadow: 'inset 0 0 4vmin #0008' }} />}
              </div>
            );
          })()}
        {(estado.fim || pausado) && !replay && (
          <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center gap-[2vmin] bg-black/70">
            <p className="font-pixel text-[5vmin] text-[#f2c14e]">{estado.semFim && estado.fim === 'derrota' ? 'FIM DAS ONDAS' : estado.fim === 'vitoria' ? 'VENCEU!' : estado.fim === 'derrota' ? 'CAIU...' : 'PAUSA'}</p>
            {/* AS ONDAS DO COLISEU: quantas venceu, o recorde e as peças que pegou */}
            {estado.semFim && estado.fim === 'derrota' && (
              <div className="conta-pecas flex flex-col items-center gap-[1vmin]">
                <span className="font-pixel text-[3.4vmin] text-[#ff8a6a]">ONDAS VENCIDAS: {estado.onda}</span>
                <span className={`font-pixel text-[2.2vmin] ${recordeVale && recorde !== undefined && estado.onda > recorde ? 'text-[#f2c14e]' : 'text-white/70'}`}>
                  {/* RASCUNHO: o Lucas reescreve */}
                  {!recordeVale ? `NO FÁCIL O RECORDE NÃO CONTA (RECORDE: ${recorde ?? 0})` : recorde !== undefined && estado.onda > recorde ? `RECORDE NOVO! (ANTES: ${recorde})` : `RECORDE: ${recorde ?? 0}`}
                </span>
                <span className="flex items-center gap-[1vmin] font-pixel text-[2vmin] text-[#f2c14e]">
                  <span className="block w-[3vmin]"><Icone nome="engrenagem" className="w-full" /></span>
                  PEGOU {estado.pegas ?? 0}
                </span>
              </div>
            )}
            {/* FICOU DIFÍCIL? (21/12/2026): 3 derrotas seguidas na mesma luta, oferece o FÁCIL uma vez só */}
            {ofertaFacil && estado.fim === 'derrota' && (
              <div className="oferta-facil flex w-[min(92vw,64vmin)] flex-col items-center gap-[1.2vmin] rounded border-2 border-[#9fe85a] bg-black/80 px-[2vmin] py-[1.4vmin] text-center" role="dialog" aria-label="Jogar no fácil?">
                {/* RASCUNHO: o Lucas reescreve */}
                <span className="font-pixel text-[2.4vmin] text-[#9fe85a]">FICOU DIFÍCIL? QUER JOGAR NO FÁCIL?</span>
                <span className="text-[1.8vmin] text-white/80">Inimigos mais fracos e avisos mais longos. Dá para mudar de volta nas Configurações.</span>
                <span className="flex gap-[2vmin]">
                  <button type="button" className="pixel-box px-3 py-2 font-pixel text-[9px] text-[#9fe85a]" onClick={() => { tocar('clique'); escolherDificuldadeLuta('facil'); ofereceuFacil(ofertaFacil); setOfertaFacil(null); }}>
                    SIM, FÁCIL
                  </button>
                  <button type="button" className="pixel-box px-3 py-2 font-pixel text-[9px] text-[#f4e2b4]" onClick={() => { tocar('clique'); ofereceuFacil(ofertaFacil); setOfertaFacil(null); }}>
                    NÃO, OBRIGADO
                  </button>
                </span>
              </div>
            )}
            {/* a conta do fim: as peças que você pegou (e metade das que ficaram no chão) e a peça rara */}
            {estado.fim === 'vitoria' && gravacao.current.length > 30 && estado.inimigos.some((i) => i.tipo === 'leao' || i.tipo === 'fornalha' || i.tipo === 'arquivista' || (i.tipo === 'feito' && !i.copia) || !!i.gen?.chefe) && (
              <button type="button" className="rounded border-2 border-[#f2c14e] bg-black/60 px-[2vmin] py-[1vmin] font-pixel text-[2vmin] text-[#f2c14e]" onClick={() => { desbloquear(); tocar('clique'); setQuadroReplay(0); setReplay({ comeco: performance.now(), foto: false }); }}>
                VER O GOLPE FINAL
              </button>
            )}
            {estado.fim === 'vitoria' && (
              <div className="conta-pecas flex flex-col items-center gap-[1vmin]">
                <span className="flex items-center gap-[1vmin] font-pixel text-[3vmin] text-[#f2c14e]">
                  <span className="block w-[3.6vmin]"><Icone nome="engrenagem" className="w-full" /></span>
                  PEÇAS +{pecasDoFim(estado)}
                </span>
                <span className="font-pixel text-[1.7vmin] text-white/60">
                  PEGOU {estado.pegas ?? 0}{(estado.pecas?.length ?? 0) > 0 ? ` · O BRUTUS RECOLHE METADE DAS ${estado.pecas!.length} QUE FICARAM` : ''}
                </span>
                {premio && premioRara && (
                  <div className="peca-rara flex w-[min(92vw,62vmin)] flex-col gap-[0.6vmin] text-left">
                    <span className="text-center font-pixel text-[2.4vmin] text-[#f2c14e]" style={{ textShadow: '0.25vmin 0.25vmin 0 #000' }}>PEÇA RARA NOVA!</span>
                    <CartaoDaRara rara={premioRara} />
                  </div>
                )}
                {premio && !premioRara && (
                  <span className="peca-rara flex items-center gap-[1vmin] rounded border-2 border-[#a86ad8] bg-[#1a1028] px-[1.6vmin] py-[0.8vmin] font-pixel text-[2.4vmin] text-[#c8a0ff]">
                    <span className="block w-[3.4vmin]"><Icone nome="lampejo" className="w-full" /></span>
                    PEÇA RARA: {premio}
                  </span>
                )}
              </div>
            )}
            <button
              type="button"
              className="pixel-box px-4 py-2 font-pixel text-[10px] text-[#f4e2b4]"
              onClick={() => {
                if (estado.semFim && estado.fim === 'derrota') {
                  registrar({});
                  onFim?.({ segundos: estado.t, vidaPct: 0, perfeitas: perfeitas.current, pecas: estado.pegas ?? 0, ondas: estado.onda, dificuldade: estado.dificuldade });
                  return;
                }
                if (historia && estado.fim === 'vitoria') {
                  registrar({ vitoria: 1, 'vitoria-inteira': h.vida / h.vidaMax > 0.8 ? 1 : 0, treino: objetivo?.vencer && onSair ? 1 : 0 });
                  onFim?.({ segundos: estado.t, vidaPct: h.vida / h.vidaMax, perfeitas: perfeitas.current, pecas: pecasDoFim(estado), dificuldade: estado.dificuldade });
                  return;
                }
                if (estado.fim) {
                  if (estado.fim === 'derrota') onCaiu?.();
                  registrar({});
                  vistos.current = 0;
                  setFeitos(0);
                  perfeitas.current = 0;
                  setEstado(inicial ? inicial() : novaLutaAcao(h.quem, modo === 'chefe' ? 'chefe' : 'ondas', qualChefe));
                }
                setPausado(false);
              }}
            >
              {(historia && estado.fim === 'vitoria') || (estado.semFim && estado.fim === 'derrota') ? 'CONTINUAR ▶' : estado.fim ? '↻ TENTAR DE NOVO' : '▶ CONTINUAR'}
            </button>
            {!historia && (
              <>
                <button type="button" className="font-pixel text-[9px] text-[#f4e2b4] underline" onClick={() => { setPausado(false); setModo(null); }}>
                  TROCAR DE LUTA
                </button>
                <Link to="/configuracoes" state={{ de: '/coliseu', aba: 'testes' }} className="font-pixel text-[9px] text-white/70 underline">
                  VOLTAR
                </Link>
              </>
            )}
          </div>
        )}
        {sairPedido && (
          <div className="absolute inset-0 z-[68] flex flex-col items-center justify-center gap-[3vmin] bg-black/85 p-4 text-center" role="dialog" aria-label="Sair da luta?">
            <p className="font-pixel text-[max(14px,4vmin)] text-[#f2c14e]">SAIR DA LUTA?</p>
            <div className="flex gap-4">
              <button type="button" className="pixel-box min-h-[48px] min-w-[96px] px-4 font-pixel text-[max(11px,2.2vmin)] text-[#f4e2b4]" onClick={() => { setSairPedido(null); setPausado(false); }}>
                CONTINUAR
              </button>
              <button type="button" className="min-h-[48px] min-w-[96px] rounded bg-[#c0283c] px-4 font-pixel text-[max(11px,2.2vmin)] text-white shadow-[2px_2px_0_#000]" onClick={() => { const sair = sairPedido; setSairPedido(null); setPausado(false); sair(); }}>
                SAIR
              </button>
            </div>
          </div>
        )}
        {/* a lista de golpes do gladiador */}
        {ajuda && <ListaGolpes gd={gd} onVoltar={() => setAjuda(false)} />}
      </div>

      {!toque && (
        <p className="px-3 text-center text-[11px] leading-snug text-white/60">
          {estado.profundo ? 'WASD ou setas andam pela arena · espaço pula' : 'A/D anda · W pula'} · J golpe (segure para o forte) · K defesa · L esquiva · U especial · 1, 2, 3 troca de gladiador · Esc pausa. Combinações: correndo + J, no ar + J, L + J. Toque em GOLPES para ver todos.
        </p>
      )}
    </main>
  );
}

/**
 * A BARRINHA DO GOLPE CARREGADO (21/12/2026): em cima do gladiador, em pixel, enche enquanto ele segura GOLPE.
 * Cheia, fica dourada e pisca (soltar agora = o golpe mais forte).
 */
export function BarraDeCarga({ carga, cor, piscando }: { carga: number; cor: string; piscando?: boolean }) {
  const cheia = carga >= 1;
  const pedacos = 6;
  const acesos = Math.max(1, Math.ceil(carga * pedacos - 0.001));
  return (
    <span className="pointer-events-none absolute -top-[9%] left-1/2 flex h-[5%] min-h-[6px] w-[78%] -translate-x-1/2 gap-[6%] border-[0.4vmin] border-black bg-[#2a1a10] p-[0.3vmin]" style={{ boxShadow: '0.3vmin 0.3vmin 0 #000' }} aria-hidden data-carga={Math.round(carga * 100)}>
      {Array.from({ length: pedacos }, (_, k) => (
        <span key={k} className="block h-full flex-1" style={{ background: k < acesos ? (cheia ? (piscando ? '#ffffff' : '#ffd04a') : cor) : '#0000' }} />
      ))}
    </span>
  );
}
