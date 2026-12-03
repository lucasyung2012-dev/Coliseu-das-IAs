import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { DONOS, ENSINA, FASES, ORDEM, TEMPO_TRANCA, VIDAS, ZONA, folego, novoJogo, passo, tocar as tocarRetrato, type Coisa, type Erro, type Jogo, type Quem } from '@/game/historia/minigames/tunel';
import { desenhar, type Passo } from '@/ui/pixel/desenho';
import Icone from '@/ui/pixel/Icones';
import Sprite from '@/ui/pixel/Sprite';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { BRUTUS_PARADO as BRUTUS_TUNEL_PARADO, CABECA, D, PALETA_POSE, PERNAS, TRONCO, desce } from './CorridaPatio';
import { DerrotaTreino, VitoriaTreino } from './PixelTreino';

/**
 * O TÚNEL DAS TRÊS TRANCAS (refeito em 03/12/2026; era o "revezamento").
 * Você só escolhe quem vai na frente (os três retratos embaixo); quem está na frente resolve sozinho
 * a coisa dele. Cada fase acaba numa tranca: toque nos desenhos na ordem.
 * Lógica em game/historia/minigames/tunel.ts.
 */
const COR: Record<Quem, string> = { cassius: '#f08c50', octavius: '#4ef0dc', helios: '#ffd04a' };
const NOME: Record<Quem, string> = { cassius: 'Cassius', octavius: 'Octavius', helios: 'Helios' };
const OBJETO: Record<Quem, string> = { cassius: 'escudo', octavius: 'rede', helios: 'sol' };
const TECLA: Record<string, Quem> = { '1': 'cassius', j: 'cassius', '2': 'octavius', k: 'octavius', '3': 'helios', l: 'helios' };
// os botões dos retratos (embaixo, à direita) e o chão logo acima deles
const BOTAO = 'min(24cqh, 7.5rem)';
const CHAO = `calc(${BOTAO} + 3cqh + 1rem)`;

/** O escudo laranja do Cassius (o mesmo do desenho dele), em pixel. */
const ESCUDO = [
  '.KKKKKKKK.',
  'KOOOOOOOOK',
  'KOOOWWOOOK',
  'KOOOWWOOOK',
  'KOWWWWWWOK',
  'KOWWWWWWOK',
  'KOOOWWOOOK',
  'KOOOWWOOOK',
  'KoOOOOOOoK',
  '.KoOOOOoK.',
  '..KooooK..',
  '...KKKK...',
];
const PALETA_ESCUDO = { K: '#3a1a0a', O: '#f08c50', o: '#c05a2a', W: '#ffe8c0' };
/** O que cada um usa: o escudo (desenhado aqui), a rede e o sol. */
function Ferramenta({ q, className = '' }: { q: Quem; className?: string }) {
  if (q === 'cassius')
    return (
      <span className={`block ${className}`}>
        <Sprite grade={ESCUDO} paleta={PALETA_ESCUDO} className="mx-auto w-[84%]" />
      </span>
    );
  return <Icone nome={q === 'octavius' ? 'rede' : 'sol'} className={className} />;
}

/** A tocha na parede: suporte de ferro e a chama que tremula. */
function Tocha() {
  return (
    <svg viewBox="0 0 8 14" className="w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x="2" y="1" width="4" height="5" fill="#ff8a3a" className="tocha" />
      <rect x="3" y="0" width="2" height="2" fill="#ffd04a" className="tocha" />
      <rect x="3" y="3" width="2" height="3" fill="#ffe8a0" />
      <rect x="2" y="6" width="4" height="2" fill="#3a3a42" />
      <rect x="3" y="8" width="2" height="5" fill="#5a3a20" />
      <rect x="1" y="12" width="6" height="2" fill="#3a3a42" />
    </svg>
  );
}

// ---- as coisas do Brutus, em pixel ----
const PEDRA = [
  '...KKKKK....',
  '.KKgggggKK..',
  '.KgGGgggggK.',
  'KgGGgggaggaK',
  'KgGgggaaggaK',
  'KggggggggaaK',
  'KgggaggggaaK',
  'KggaaggggaaK',
  '.KgggggaaaK.',
  '..KKaaaaKK..',
  '....KKKK....',
];
const PALETA_PEDRA = { K: '#2a2a32', g: '#7a7a84', G: '#a8a8b4', a: '#55555f' };
// a pedra rolando: quatro quadros (o desenho virado), em degraus
const PEDRA_QUADROS = [PEDRA, PEDRA.map((l) => [...l].reverse().join('')), [...PEDRA].reverse().map((l) => [...l].reverse().join('')), [...PEDRA].reverse()];
const RATO = (pe: number) => [
  '..........KKK.....',
  '.........KGgGK....',
  '..........KgK.....',
  '...KK..KKKKKKKK...',
  '..KyyKKYYYYYYYYK..',
  '.KyRyyYYYYYYYYYYK.',
  'KyyyyyYYYYYYYYYYKr',
  '.KKyyyYYYYYYYYYKr.',
  '...KKKKKKKKKKKKK.r',
  pe ? '....kk.....kk.....' : '.....kk...kk......',
];
const PALETA_RATO = { K: '#4a2a0a', y: '#e8b84a', Y: '#c8962a', R: '#ff3a3a', G: '#d8d8e0', g: '#8a8a94', r: '#8a6a2a', k: '#4a2a0a' };
const BURACO = [
  '..LLLLLLLLLLLLLLLLLLLL..',
  '.LKKKKKKKKKKKKKKKKKKKKL.',
  'LKK00000000000000000KKKL',
  'LK000000000000000000000L',
  '.LK0000000000000000000L.',
  '..LLLLLLLLLLLLLLLLLLLL..',
];
const PALETA_BURACO = { L: '#b8a888', K: '#2a1a10', '0': '#000000' };
const PALETA_BURACO_CLARO = { L: '#ffe08a', K: '#5a3a1a', '0': '#2a1a0a' };

function Pedra({ x }: { x: number }) {
  return <Sprite grade={PEDRA_QUADROS[Math.floor(x / 3) % 4]!} paleta={PALETA_PEDRA} />;
}
function Rato({ x }: { x: number }) {
  return <Sprite grade={RATO(Math.floor(x / 2) % 2)} paleta={PALETA_RATO} />;
}
function Buraco({ claro }: { claro?: boolean; x?: number }) {
  return <Sprite grade={BURACO} paleta={claro ? PALETA_BURACO_CLARO : PALETA_BURACO} />;
}

// os morcegos (voam na altura da cabeça, batendo as asas) e o caixote no caminho
const MORCEGO = (asa: number) =>
  asa
    ? ['KK..........KK', 'KbK...KK...KbK', 'KbbK.KbbK.KbbK', '.KbbKbRRbKbbK.', '..KbbbbbbbbK..', '...KKbbbbKK...', '.....K..K.....']
    : ['..............', '......KK......', '.KKKKKbbKKKKK.', 'KbbbbbRRbbbbbK', 'KbKbbbbbbbbKbK', 'K.KKKbbbbKKK.K', '.....K..K.....'];
const PALETA_MORCEGO = { K: '#1a0c24', b: '#9a72c0', R: '#ff4a3a' };
const CAIXOTE = [
  'KKKKKKKKKKKKKK',
  'KwwwwwwwwwwwwK',
  'KWWWWWWWWWWWWK',
  'KwdwwwwwwwwdwK',
  'KwwdwwwwwwdwwK',
  'KWWWdWWWWdWWWK',
  'KwwwwdwwdwwwwK',
  'KwwwwwddwwwwwK',
  'KWWWWWddWWWWWK',
  'KwwwwdwwdwwwwK',
  'KwwwdwwwwdwwwK',
  'KWWdWWWWWWdWWK',
  'KwdwwwwwwwwdwK',
  'KKKKKKKKKKKKKK',
];
const PALETA_CAIXOTE = { K: '#2a1a0c', w: '#a8743a', W: '#7a4a22', d: '#5a3414' };
function Morcego({ x }: { x: number }) {
  return (
    <span className="flex gap-[6%]">
      {[0, 1].map((k) => (
        <span key={k} className="block w-1/2" style={{ marginTop: k ? '18%' : 0 }}>
          <Sprite grade={MORCEGO((Math.floor(x / 2) + k) % 2)} paleta={PALETA_MORCEGO} />
        </span>
      ))}
    </span>
  );
}
function Caixote() {
  return <Sprite grade={CAIXOTE} paleta={PALETA_CAIXOTE} />;
}

// ---- o Brutus na boca do túnel: joga a pedra, solta o rato de corda, cava o buraco ----
const PALETA_BRUTUS_TUNEL = { ...PALETA_POSE, G: '#a8a8b4', g: '#55555f', W: '#7a5030', E: '#9a9aa4', Y: '#c8962a', L: '#9a72c0', r: '#ff4a3a', N: '#a8743a', n: '#5a3414' };
const BRUTUS_PEDRA = desenhar(28, 45, [
  ['G', 18, 0, 8, 6],
  ['g', 20, 3, 5, 2],
  ['M', 21, 4, 4, D + 8],
  ['m', 21, 9, 4, 1],
  ...CABECA,
  ...TRONCO,
  ['P', 1, D + 11, 4, 12],
  ['P', 0, D + 22, 4, 3],
  ...PERNAS,
]);
const BRUTUS_RATO = desenhar(28, 45, [
  ...desce(CABECA, 7),
  ['P', 4, D + 17, 17, 4],
  ['T', 6, D + 20, 13, 9],
  ['t', 6, D + 24, 13, 1],
  ['P', 3, D + 28, 7, 4],
  ['P', 15, D + 28, 7, 4],
  ['T', 2, D + 31, 9, 2],
  ['T', 14, D + 31, 9, 2],
  ['P', 1, D + 18, 4, 10],
  ['M', 20, D + 18, 4, 9],
  ['M', 21, D + 27, 4, 3],
  ['Y', 22, D + 30, 6, 3],
  ['E', 24, D + 28, 2, 2],
]);
const BRUTUS_PA = desenhar(28, 45, [
  ...CABECA,
  ...TRONCO,
  ['P', 1, D + 11, 4, 12],
  ['P', 0, D + 22, 4, 3],
  ['W', 24, D + 2, 2, 28],
  ['M', 21, D + 11, 4, 8],
  ['M', 22, D + 18, 4, 3],
  ['E', 22, D + 29, 6, 5],
  ['g', 22, D + 33, 6, 1],
  ...PERNAS,
]);
// a gaiola erguida por cima da cabeça, a portinha aberta, os morcegos saindo para a frente
const BRUTUS_MORCEGO = desenhar(28, 45, [
  ['g', 3, 0, 15, 1],
  ['g', 3, 7, 15, 1],
  ['g', 3, 0, 1, 8],
  ['g', 7, 1, 1, 6],
  ['g', 11, 1, 1, 6],
  ['g', 15, 1, 1, 6],
  ['L', 9, 3, 2, 2],
  ['g', 18, 0, 1, 3],
  ['L', 19, 1, 1, 1],
  ['L', 20, 2, 3, 1],
  ['L', 23, 1, 1, 1],
  ['r', 21, 2, 1, 1],
  ['L', 22, 5, 1, 1],
  ['L', 23, 6, 3, 1],
  ['L', 26, 5, 1, 1],
  ['r', 24, 6, 1, 1],
  ['P', 1, 8, 4, D + 4],
  ['M', 18, 8, 4, D + 4],
  ['m', 18, 12, 4, 1],
  ...CABECA,
  ...TRONCO,
  ...PERNAS,
]);
// agachado, empurrando o caixote para dentro do túnel com os dois braços
const BRUTUS_CAIXOTE = desenhar(28, 45, [
  ...desce(CABECA, 7).map(([c, x, y, w, h]) => [c, x - 3, y, w, h] as Passo),
  ['P', 1, D + 17, 15, 4],
  ['T', 3, D + 20, 11, 9],
  ['t', 3, D + 24, 11, 1],
  ['P', 0, D + 28, 6, 4],
  ['P', 10, D + 28, 6, 4],
  ['T', 0, D + 31, 7, 2],
  ['T', 9, D + 31, 8, 2],
  ['M', 13, D + 19, 5, 3],
  ['P', 12, D + 23, 6, 3],
  ['N', 17, D + 18, 10, 15],
  ['n', 17, D + 22, 10, 1],
  ['n', 17, D + 27, 10, 1],
  ['n', 18, D + 31, 2, 1],
  ['n', 20, D + 29, 2, 1],
  ['n', 22, D + 26, 2, 1],
  ['n', 24, D + 23, 2, 1],
  ['n', 25, D + 20, 2, 1],
]);
const BRUTUS_POSE: Record<Coisa, string[]> = { pedra: BRUTUS_PEDRA, rato: BRUTUS_RATO, buraco: BRUTUS_PA, morcego: BRUTUS_MORCEGO, caixote: BRUTUS_CAIXOTE };
const BRUTUS_PARADO = BRUTUS_TUNEL_PARADO;
const DESENHO: Record<Coisa, (p: { x: number; claro?: boolean }) => JSX.Element> = { pedra: Pedra, rato: Rato, buraco: Buraco, morcego: Morcego, caixote: Caixote };
const LARG: Record<Coisa, string> = { pedra: '14cqh', rato: '18cqh', buraco: '30cqh', morcego: '26cqh', caixote: '18cqh' };
/** Os morcegos voam na altura da cabeça. */
const ALTO: Partial<Record<Coisa, string>> = { morcego: '24cqh' };
const ondeY = (c: Coisa, chao: string) => (c === 'buraco' ? `calc(${chao} - ${BAIXO_BURACO}cqh)` : ALTO[c] ? `calc(${chao} + ${ALTO[c]})` : chao);

/** A dica da derrota, conforme o que deu errado por último. */
function dicaDaDerrota(e: Erro | null): { linha: string; coisa: Coisa | null } {
  if (!e) return { linha: 'TROQUE ANTES DE A COISA CHEGAR.', coisa: null };
  if (e.tipo === 'tranca-errada') return { linha: 'NA TRANCA, A ORDEM DOS DESENHOS.', coisa: null };
  if (e.tipo === 'tranca-tempo') return { linha: 'A AREIA ACABOU: TOQUE MAIS RÁPIDO.', coisa: null };
  if (e.tipo === 'trocando') return { linha: 'TROQUE MAIS CEDO, NÃO EM CIMA DA HORA.', coisa: e.coisa };
  if (DONOS[e.coisa].length > 1 || e.armadilha) return { linha: 'TROCAR CANSA: NA FRENTE, QUEM SERVE PARA AS DUAS.', coisa: e.coisa };
  if (e.cansado) return { linha: 'TROCAR CANSA: SÓ TROQUE QUANDO PRECISAR.', coisa: e.coisa };
  return { linha: 'TROQUE ANTES DE A COISA CHEGAR.', coisa: e.coisa };
}
/** Os detalhes do chão, num pedaço de 34 cqw (repete): lajes da beira, pedrinhas, rachaduras em degrau, poça. */
const CHAO_DETALHES: { x: number; y: number; w: number; h: number; cor: string; luz?: string }[] = [
  // as lajes da beira (uma fileira de pedras chatas logo abaixo de onde eles pisam)
  ...[0, 6.5, 12, 19, 25.5, 30].map((x, k) => ({ x, y: 6, w: 7 + (k % 3) * 1.5, h: 2.6, cor: k % 2 ? '#4a3e32' : '#443828', luz: '#5e4e3e' })),
  // pedrinhas
  ...[
    [3, 40],
    [9, 62],
    [15, 30],
    [21, 75],
    [27, 48],
    [32, 82],
    [17, 58],
  ].map(([x, y], k) => ({ x: x!, y: y!, w: 1.2 + (k % 3) * 0.6, h: 0.9 + (k % 2) * 0.4, cor: '#5a4a3a', luz: '#6e5c48' })),
  // uma rachadura em degraus
  { x: 6, y: 34, w: 2.4, h: 0.6, cor: '#221a14' },
  { x: 7.3, y: 40, w: 2.4, h: 0.6, cor: '#221a14' },
  { x: 8.6, y: 46, w: 3, h: 0.6, cor: '#221a14' },
  { x: 24, y: 58, w: 3, h: 0.6, cor: '#221a14' },
  { x: 22.7, y: 64, w: 2.4, h: 0.6, cor: '#221a14' },
  // a poça (o teto pinga)
  { x: 12.5, y: 50, w: 9, h: 2.2, cor: '#1c2630', luz: '#34465a' },
  { x: 13.5, y: 50, w: 2, h: 0.5, cor: '#5a7088' },
];
const BAIXO_BURACO = (30 * 6) / 24 - 1.4; // o buraco fica afundado no chão (só a borda de cima no nível do chão)

export function TunelTrancas({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const andou = useRef(0);
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'venceu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  const pausado = usePausado();

  const escolher = (q: Quem) => {
    if (etapa !== 'jogo') return;
    desbloquear();
    const velho = jogoRef.current;
    const n = tocarRetrato(velho, q);
    for (const av of n.avisos.slice(velho.avisos.length)) {
      if (av.tipo === 'troca') tocar('clique');
      if (av.tipo === 'cansado') tocar('cansado');
      if (av.tipo === 'clique') tocar('selecionar');
      if (av.tipo === 'errou-tranca') tocar('dano');
      if (av.tipo === 'abriu') tocar('trombeta');
      if (av.tipo === 'acabou') tocar(n.fim === 'ganhou' ? 'fanfarra' : 'derrota');
    }
    jogoRef.current = n;
    if (n.fim) setEtapa(n.fim === 'ganhou' ? 'venceu' : 'perdeu');
    setJogo(n);
  };
  const escolherRef = useRef(escolher);
  escolherRef.current = escolher;

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const q = TECLA[ev.key.toLowerCase()];
      if (!q || ev.repeat) return;
      ev.preventDefault();
      escolherRef.current(q);
    };
    window.addEventListener('keydown', baixo);
    return () => window.removeEventListener('keydown', baixo);
  }, []);

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, dt);
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if (av.tipo === 'certo') tocar('escudoMetal');
        if (av.tipo === 'ai' || av.tipo === 'errou-tranca') tocar('dano');
        if (av.tipo === 'tranca') tocar('portao');
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'ganhou') {
        tocar('fanfarra');
        setEtapa('venceu');
        return;
      }
      if (novo.fim === 'perdeu') {
        tocar('derrota');
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  const j = jogo;
  const f = j.plano[j.fase]!;
  const trocando = j.t < j.trocandoAte;
  const ai = j.avisos.some((a) => (a.tipo === 'ai' || a.tipo === 'errou-tranca') && j.t - a.t < 0.45);
  const abriu = j.avisos.some((a) => a.tipo === 'abriu' && j.t - a.t < 1.4);
  const escuro = j.fase === 0 ? 0.15 : j.fase === 1 ? 0.35 : 0.45;
  const atras = ORDEM.filter((q) => q !== j.frente);
  // a dica: só nas coisas que ensinam aparece o desenho de quem resolve (nas de dois, os dois)
  const primeiraDupla = (c: Coisa) => (c === 'morcego' ? j.plano[1]! : j.plano[2]!).coisas.findIndex((x) => x.tipo === c) + (c === 'morcego' ? 100 : 200);
  const comDica = (id: number, c: Coisa) => ENSINA.has(id) || (DONOS[c].length > 1 && id === primeiraDupla(c));
  const cansado = j.t < j.podeTrocarEm;
  const reclamou = j.avisos.some((a) => a.tipo === 'cansado' && j.t - a.t < 0.35);
  const dica = dicaDaDerrota(j.erro);
  // o túnel passando (as vigas andam com o grupo; param na tranca e quando alguém espera)
  if (!j.tranca && !j.esperando) andou.current = (j.t - j.faseT) * f.vel;
  const viga = 34; // cqw entre uma viga e outra
  const desloc = andou.current % viga;
  const tr = j.tranca;
  const mostrando = tr ? j.t < tr.mostraAte : false;
  // o Brutus na boca do túnel faz a pose da próxima coisa (e segura um instante depois de jogar)
  const prox = f.coisas[j.saiu];
  const falta = prox ? prox.t - (j.t - j.faseT) : 99;
  const saindo = j.vindo.find((v) => v.x > 90);
  const poseBrutus: Coisa | null = tr ? null : saindo ? saindo.tipo : falta < 0.55 && prox ? prox.tipo : null;
  const venceu = etapa === 'venceu';

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
            TRANCA {j.fase + 1}/{FASES.length}
          </p>
          <span className="inline-flex items-center gap-0.5" aria-label={`Vidas: ${j.vidas} de ${VIDAS}`}>
            {Array.from({ length: VIDAS }, (_, k) => (
              <span key={k} className={k < j.vidas ? '' : 'opacity-25 grayscale'}>
                <Icone nome="coracao" className="inline-block w-3.5 align-middle" />
              </span>
            ))}
          </span>
        </div>
      )}
      <Palco lugar={lugar} className={ai ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || venceu) && (
          <div className="absolute inset-0 z-[5] overflow-hidden" style={{ background: '#16120f', containerType: 'size' }}>
            {/* o túnel: parede de pedra, o teto baixo, as vigas de madeira com tochas passando */}
            <div className="absolute inset-x-0 top-0" style={{ bottom: CHAO, backgroundColor: '#2a2420', backgroundImage: 'linear-gradient(#1c1612 3px, transparent 3px), linear-gradient(90deg, #1c1612 3px, transparent 3px)', backgroundSize: '9cqh 6cqh', backgroundPosition: `${-desloc * 0.5}cqw 0` }} />
            {/* o teto baixo do túnel: pedras grandes e escoras (só cabe um em pé) */}
            <div className="absolute inset-x-0 top-0 h-[24cqh] border-b-4 border-[#3a2a1a]" style={{ backgroundColor: '#1a1410', backgroundImage: 'linear-gradient(#0e0a08 4px, transparent 4px), linear-gradient(90deg, #0e0a08 4px, transparent 4px)', backgroundSize: '16cqh 8cqh', backgroundPosition: `${-desloc * 0.8}cqw 2cqh, ${-desloc * 0.8}cqw 0` }} />
            {[0, 1, 2, 3, 4, 5, 6].map((k) => (
              <span key={`g${k}`} className="absolute block bg-[#0e0a08]" style={{ left: `${((k * 17 - desloc * 0.8) % 119 + 119) % 119 - 10}cqw`, top: '24cqh', width: '2cqh', height: `${2 + (k % 3) * 2}cqh` }} />
            ))}
            {[0, 1, 2, 3, 4].map((k) => {
              const x = k * viga - desloc + 6;
              return (
                <div key={k} className="absolute top-0" style={{ left: `${x}cqw`, bottom: CHAO, width: '3cqh' }} aria-hidden>
                  <div className="absolute inset-y-0 left-0 w-full border-x-2 border-[#2a1a0c] bg-[#5a3a20]" />
                  <div className="absolute left-[-160%] top-[22cqh] h-[4cqh] w-[420%] border-y-2 border-[#2a1a0c] bg-[#6a4426]" />
                  <div className="absolute left-[120%] top-[32cqh] w-[5cqh]">
                    <Tocha />
                  </div>
                </div>
              );
            })}
            <div className="absolute inset-x-0 top-0" style={{ bottom: CHAO, background: `rgba(0,0,0,${escuro})` }} />
            {/* o Brutus na boca do túnel (no fundo, à direita): ele joga as pedras, solta os ratos de corda e cava os buracos */}
            <div className="absolute" style={{ right: '0.5%', bottom: CHAO, height: '46cqh', aspectRatio: '28 / 45', filter: `brightness(${1 - escuro * 0.6})` }} aria-hidden>
              <div className={saindo ? 'tremer' : ''}>
                <Sprite grade={poseBrutus ? BRUTUS_POSE[poseBrutus] : BRUTUS_PARADO} paleta={PALETA_BRUTUS_TUNEL} espelhar />
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-0" style={{ height: CHAO, background: '#3a3028', boxShadow: 'inset 0 4px 0 #5a4a3a', backgroundImage: 'linear-gradient(90deg, transparent 0 85%, #30261e 85%)', backgroundSize: '12cqh 100%', backgroundPosition: `${-desloc}cqw 0` }} />
            {/* o chão do túnel: lajes na beira, pedrinhas, rachaduras e poças (andam com o chão) */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden" style={{ height: CHAO }} aria-hidden>
              {[-1, 0, 1, 2, 3].map((tile) =>
                CHAO_DETALHES.map((d, k) => (
                  <span
                    key={`${tile}-${k}`}
                    className="absolute block"
                    style={{ left: `${tile * viga + d.x - desloc}cqw`, top: `${d.y}%`, width: `${d.w}cqh`, height: `${d.h}cqh`, background: d.cor, boxShadow: d.luz ? `0 -0.5cqh 0 ${d.luz}` : undefined }}
                  />
                )),
              )}
            </div>
            {/* as coisas vindo */}
            {j.vindo.map((v) => {
              const Des = DESENHO[v.tipo];
              return (
                <div key={v.id} data-coisa={v.tipo} data-x={Math.round(v.x)} className="absolute -translate-x-1/2" style={{ left: `${v.x}%`, bottom: ondeY(v.tipo, CHAO), width: LARG[v.tipo] }}>
                  {comDica(v.id, v.tipo) && (
                    <span className="absolute bottom-full left-1/2 mb-1 flex -translate-x-1/2 gap-[1cqh]">
                      {DONOS[v.tipo].map((q) => (
                        <span key={q} className={`block w-[9cqh] rounded-sm border-2 bg-black/80 p-[1.4cqh] ${j.esperando ? 'piscar-suave' : ''}`} style={{ borderColor: COR[q] }}>
                          <Ferramenta q={q} className="w-full" />
                        </span>
                      ))}
                    </span>
                  )}
                  <Des x={v.x} />
                </div>
              );
            })}
            {/* o que acabou de acontecer na frente */}
            {j.resolvidos
              .filter((r) => j.t - r.t < 0.7)
              .map((r) => (
                <div key={`r${r.id}`} className="pointer-events-none absolute -translate-x-1/2" style={{ left: `${ZONA + (r.certo ? 2 : -6)}%`, bottom: ondeY(r.tipo, CHAO), width: LARG[r.tipo], opacity: 1 - (j.t - r.t) / 0.7, translate: r.certo && r.tipo === 'morcego' && r.quem === 'helios' ? `0 ${-(j.t - r.t) * 30}cqh` : undefined }}>
                  {r.certo && (r.tipo === 'rato' || (r.tipo === 'morcego' && r.quem === 'octavius')) && <Icone nome="rede" className="absolute inset-0 z-[2] w-full" />}
                  {r.certo && r.tipo === 'caixote' && r.quem === 'cassius' && <span className="absolute inset-[10%] z-[2] block"><Ferramenta q="cassius" className="w-full" /></span>}
                  {r.certo && (r.tipo === 'buraco' || (r.tipo === 'morcego' && r.quem === 'helios')) && (
                    <span className="absolute -top-[300%] left-1/2 flex h-[300%] w-[60%] -translate-x-1/2 flex-col">
                      <span className="flex-1 bg-[#ffd04a]/10" />
                      <span className="flex-1 bg-[#ffd04a]/25" />
                      <span className="flex-1 bg-[#ffd04a]/45" />
                    </span>
                  )}
                  {r.tipo === 'pedra' ? <Pedra x={ZONA} /> : r.tipo === 'rato' ? <Rato x={ZONA} /> : r.tipo === 'morcego' ? <Morcego x={ZONA + (j.t - r.t) * 40} /> : r.tipo === 'caixote' ? <span className={`block ${r.certo && r.quem === 'cassius' ? 'opacity-50' : ''}`} style={{ translate: r.certo && r.quem === 'cassius' ? `0 ${(j.t - r.t) * 20}cqh` : undefined }}><Caixote /></span> : <Buraco claro={r.certo} />}
                </div>
              ))}
            {/* os três: um na frente, dois atrás */}
            {atras.map((q, k) => (
              <div key={q} className="absolute transition-all duration-200" style={{ left: `calc(1cqw + ${k * 10}cqh)`, bottom: CHAO, height: '30cqh', aspectRatio: '46 / 52', filter: 'brightness(0.55)' }} aria-hidden>
                <Retrato quem={q} />
              </div>
            ))}
            <div className="absolute transition-all duration-200" style={{ left: `calc(${ZONA}% - 34cqh)`, bottom: CHAO, height: '39cqh', aspectRatio: '46 / 52', opacity: trocando ? 0.4 : 1 }} aria-hidden>
              {/* a marca de quem está na frente: uma faixa da cor dele no chão */}
              <span className="absolute bottom-[-2cqh] left-[15%] block h-[1.5cqh] w-[70%]" style={{ background: COR[j.frente] }} />
              <div className={j.resolvidos.some((r) => r.certo && j.t - r.t < 0.25) ? 'pose-golpe' : ''}>
                <Retrato quem={j.frente} />
              </div>
              {/* o que ele usa, na mão da frente */}
              <span className="absolute right-[-6%] top-[38%] block w-[34%]">
                <Ferramenta q={j.frente} className="w-full" />
              </span>
            </div>
            {/* a tranca: o segredo pisca e some; os desenhos embaixo são os botões */}
            {tr && (
              <div className="absolute flex flex-col items-center justify-between gap-[1.5cqh] rounded border-4 border-[#5a4a3a] bg-[#2a2018] p-[1.5cqh]" style={{ left: '36%', right: '3%', top: '11cqh', bottom: '3cqh' }}>
                <div className="flex w-full items-center gap-2">
                  <Icone nome="cadeado" className="w-6 shrink-0 sm:w-9" />
                  <Ampulheta resta={Math.max(0, Math.min(1, (tr.ate - j.t) / TEMPO_TRANCA))} parada={mostrando} />
                  <span className="flex-1" />
                  <span className="shrink-0 font-pixel text-[9px] sm:text-[11px]" style={{ color: mostrando ? '#ffe08a' : '#9fe8a0' }}>
                    {mostrando ? 'GUARDE!' : 'DE MEMÓRIA!'}
                  </span>
                </div>
                <div className="flex min-h-0 w-full flex-1 items-center justify-center gap-[2%]">
                  {f.tranca.map((q, k) => {
                    const feito = k < tr.feitos;
                    return (
                      <span key={k} data-segredo={mostrando ? q : undefined} className="flex h-[17cqh] w-[17cqh] max-w-[17%] shrink-0 items-center justify-center rounded border-2 p-[1cqh]" style={{ borderColor: feito ? '#9fe8a0' : mostrando ? COR[q] : '#6a5a48', background: feito ? '#2a5a2a' : '#000000aa' }}>
                        {(feito || mostrando) && <Ferramenta q={q} className="w-full" />}
                        {!feito && !mostrando && <span className="block h-[18%] w-[18%] bg-[#6a5a48]" />}
                      </span>
                    );
                  })}
                </div>
                <div className="flex w-full shrink-0 justify-center gap-[3%]">
                  {ORDEM.map((q) => (
                    <button
                      key={q}
                      type="button"
                      aria-label={`Desenho do ${OBJETO[q]}`}
                      disabled={etapa !== 'jogo'}
                      onPointerDown={(ev) => {
                        ev.preventDefault();
                        escolher(q);
                      }}
                      onContextMenu={(ev) => ev.preventDefault()}
                      className="flex h-[min(15cqh,5.5rem)] min-h-12 flex-1 select-none items-center justify-center rounded-lg border-2 bg-black/70 p-[1cqh] active:scale-95"
                      style={{ borderColor: COR[q], maxWidth: '7rem', opacity: mostrando ? 0.45 : 1, touchAction: 'none' }}
                    >
                      <Ferramenta q={q} className="h-full w-auto [&>svg]:h-full [&_svg]:h-full" />
                    </button>
                  ))}
                </div>
              </div>
            )}
            {abriu && !venceu && <p className="pointer-events-none absolute inset-x-0 top-[24%] text-center font-pixel text-xs text-[#9fe8a0] [text-shadow:2px_2px_0_#000] sm:text-base">TRANCA ABERTA!</p>}
            {/* os três retratos para escolher quem vai na frente */}
            {etapa === 'jogo' && !tr && (
              <div className="absolute bottom-[3cqh] right-[3%] flex gap-2" style={{ height: BOTAO }}>
                {ORDEM.map((q, k) => (
                  <button
                    key={q}
                    type="button"
                    aria-label={`${k + 1}: ${NOME[q]} na frente`}
                    onPointerDown={(ev) => {
                      ev.preventDefault();
                      escolher(q);
                    }}
                    onContextMenu={(ev) => ev.preventDefault()}
                    className={`controle-toque relative flex aspect-square h-full min-h-12 select-none items-end justify-center overflow-hidden rounded-lg border-2 bg-black/60 ${j.esperando === q ? 'piscar-suave' : ''} ${reclamou && q !== j.frente ? 'tremer' : ''}`}
                    style={{ borderColor: q === j.frente || j.esperando === q ? COR[q] : '#ffffff33', boxShadow: q === j.frente ? `0 0 0 3px ${COR[q]}` : j.esperando === q ? `0 0 0 6px ${COR[q]}` : undefined, touchAction: 'none' }}
                  >
                    <span className="block w-[80%]" style={{ filter: cansado && q !== j.frente && j.esperando !== q ? 'brightness(0.4) grayscale(0.6)' : undefined }}>
                      <Retrato quem={q} />
                    </span>
                    {/* o fôlego voltando: a barra enche de baixo para cima (cheia = pode trocar) */}
                    {cansado && q !== j.frente && j.esperando !== q && <span className="absolute inset-x-0 bottom-0 block bg-white/25" style={{ height: `${Math.floor(folego(j) * 8) * 12.5}%` }} />}
                    <span className="absolute left-[4%] top-[4%] block w-[36%] rounded bg-black/70 p-[4%]">
                      <Ferramenta q={q} className="w-full" />
                    </span>
                  </button>
                ))}
              </div>
            )}
            {venceu && <VitoriaTreino titulo="TRÊS TRANCAS!" onFim={() => setEtapa('fim')} />}
            {etapa === 'perdeu' && (
              <DerrotaTreino
                titulo="O TÚNEL FECHOU"
                linha={dica.linha}
                desenho={
                  <div className="flex items-center gap-[4cqh]">
                    {(dica.coisa ? [dica.coisa] : (['pedra', 'rato', 'buraco'] as const)).map((c) => {
                      const Des = DESENHO[c];
                      return (
                        <div key={c} className="flex flex-col items-center gap-[1.5cqh]">
                          <div className="flex h-[22cqh] items-end" style={{ width: c === 'buraco' ? '32cqh' : c === 'rato' || c === 'morcego' ? '26cqh' : '20cqh' }}>
                            <div className="w-full">
                              <Des x={0} />
                            </div>
                          </div>
                          <div className="flex gap-[1cqh]">
                            {DONOS[c].map((q) => (
                              <div key={q} className="w-[15cqh] rounded-sm border-2 bg-black/60 p-[1.4cqh]" style={{ borderColor: COR[q] }}>
                                <Ferramenta q={q} className="w-full" />
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                }
                onDeNovo={() => {
                  const n = novoJogo(j.fase);
                  jogoRef.current = n;
                  setJogo(n);
                  setEtapa('jogo');
                }}
              />
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
    </div>
  );
}

/** A ampulheta da tranca, em pixel: a areia de cima desce para baixo. */
function Ampulheta({ resta, parada }: { resta: number; parada: boolean }) {
  const cima = Math.round(resta * 6);
  const baixo = 6 - cima;
  return (
    <svg viewBox="0 0 12 18" className="h-[12cqh] min-h-8 w-auto shrink-0" shapeRendering="crispEdges" aria-hidden>
      <rect x={0} y={0} width={12} height={2} fill="#8a5a2a" />
      <rect x={0} y={16} width={12} height={2} fill="#8a5a2a" />
      {/* o vidro, em degraus */}
      {[2, 3, 4, 5, 6, 7].map((y, k) => (
        <rect key={`a${y}`} x={1 + k * 0.8} y={y} width={10 - k * 1.6} height={1} fill="#2a3a4a" />
      ))}
      {[10, 11, 12, 13, 14, 15].map((y, k) => (
        <rect key={`b${y}`} x={5 - k * 0.8} y={y} width={2 + k * 1.6} height={1} fill="#2a3a4a" />
      ))}
      <rect x={5} y={8} width={2} height={2} fill="#2a3a4a" />
      {/* a areia de cima (some de cima para baixo) e a de baixo (sobe) */}
      {[2, 3, 4, 5, 6, 7].slice(6 - cima).map((y) => {
        const k = y - 2;
        return <rect key={`c${y}`} x={1.6 + k * 0.8} y={y} width={8.8 - k * 1.6} height={1} fill="#f2c14e" />;
      })}
      {[15, 14, 13, 12, 11, 10].slice(0, baixo).map((y) => {
        const k = y - 10;
        return <rect key={`d${y}`} x={5.6 - k * 0.8} y={y} width={0.8 + k * 1.6} height={1} fill="#f2c14e" />;
      })}
      {!parada && resta > 0 && <rect x={5.5} y={8} width={1} height={7} fill="#f2c14e" opacity={0.8} />}
    </svg>
  );
}
