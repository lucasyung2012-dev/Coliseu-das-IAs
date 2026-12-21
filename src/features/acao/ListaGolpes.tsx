import { useEffect, useRef } from 'react';
import Icone from '@/ui/pixel/Icones';
import { COMO_FAZER, ordemDaSequencia, type DefGladiador, type Momento } from '@/game/acao/golpes';
import { CARREGADO } from '@/game/acao/motor';

/**
 * A aba GOLPES da luta (19/12/2026: o Lucas achou "muito básica"). Cada golpe vira um cartão
 * com desenho, os botões para fazer (como fichas) e barras de dano, alcance e fôlego.
 * O texto continua todo lá, só mais visual.
 */

type Ficha = string;
/** RASCUNHO: como fazer o golpe carregado (o mesmo jeito nos três). */
const TEXTO_CARREGADO = 'Segure GOLPE: a barrinha enche. Solte perto dele. Parado enquanto segura, e se apanhar perde a carga.';
const FICHAS: Record<'seq1' | 'forte' | 'devolver' | 'correndo' | 'ar' | 'giro', Ficha[]> = {
  seq1: ['GOLPE', 'GOLPE', 'GOLPE'],
  forte: ['SEGURAR GOLPE', 'SOLTAR'],
  devolver: ['DEFESA', 'GOLPE'],
  correndo: ['CORRER', 'GOLPE'],
  ar: ['PULAR', 'GOLPE'],
  giro: ['ESQUIVA', 'GOLPE'],
};
const ICONE_FICHA: Record<string, string> = {
  GOLPE: 'gladio', 'SEGURAR GOLPE': 'gladio', SOLTAR: 'explosao', DEFESA: 'escudo', CORRER: 'dir', PULAR: 'pular', ESQUIVA: 'esquiva',
  ESPECIAL: 'especial',
};
const ICONE_ARMA: Record<string, string> = { escudo: 'gladio', rede: 'tridente', espelho: 'lanca' };
const ICONE_DEFESA: Record<string, string> = { escudo: 'escudo', rede: 'rede', espelho: 'espelho' };
const ICONE_ESQUIVA: Record<string, string> = { pulo: 'esquiva', rolar: 'rolar', sombra: 'lampejo' };
const ICONE_ESPECIAL: Record<string, string> = { muralha: 'muralha', planob: 'barril', eclipse: 'eclipse' };
const ICONE_MOMENTO: Partial<Record<Momento, string>> = { forte: 'explosao', devolver: 'aparar', correndo: 'raio', ar: 'baixo', giro: 'esquiva' };

function Fichas({ lista, cor }: { lista: Ficha[]; cor: string }) {
  return (
    <span className="flex flex-wrap items-center gap-1">
      {lista.map((f, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <span className="font-pixel text-[8px] text-white/50">+</span>}
          <span className="flex items-center gap-1 rounded-sm border-b-2 px-1.5 py-0.5 font-pixel text-[7px] text-white" style={{ background: `${cor}33`, borderColor: cor }}>
            <span className="block w-3"><Icone nome={ICONE_FICHA[f] ?? 'gladio'} className="w-full" /></span>
            {f}
          </span>
        </span>
      ))}
    </span>
  );
}

/** Barrinha em gomos (de 0 a 5). */
function Barra({ rotulo, valor, cor }: { rotulo: string; valor: number; cor: string }) {
  const n = Math.max(1, Math.min(5, Math.round(valor)));
  return (
    <span className="flex items-center gap-1">
      <span className="w-12 font-pixel text-[6px] text-white/60">{rotulo}</span>
      <span className="flex gap-[2px]">
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className="h-2 w-3" style={{ background: i < n ? cor : '#ffffff1a', boxShadow: i < n ? `inset 0 -2px 0 #0004` : undefined }} />
        ))}
      </span>
    </span>
  );
}

function Cartao({ icone, nome, cor, fichas, texto, dano, alcance, folego, destaque }: {
  icone: string; nome: string; cor: string; fichas: Ficha[]; texto: string;
  dano?: number; alcance?: number; folego?: number; destaque?: boolean;
}) {
  return (
    <li className="flex gap-2 rounded border-2 bg-black/40 p-2" style={{ borderColor: destaque ? '#f2c14e' : `${cor}66` }}>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded" style={{ background: `${cor}2a`, boxShadow: `inset 0 0 0 2px ${cor}` }}>
        <span className="block w-8"><Icone nome={icone} className="w-full" /></span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <b className="font-pixel text-[9px] leading-tight" style={{ color: destaque ? '#f2c14e' : cor }}>{nome}</b>
        <Fichas lista={fichas} cor={cor} />
        <span className="text-[11px] leading-snug text-white/70">{texto}</span>
        {dano != null && (
          <span className="flex flex-wrap gap-x-3 gap-y-0.5">
            <Barra rotulo="DANO" valor={dano / 3.2} cor="#e0483c" />
            {alcance != null && <Barra rotulo="ALCANCE" valor={alcance / 0.42} cor="#f2c14e" />}
            {folego != null && <Barra rotulo="FÔLEGO" valor={folego / 4} cor="#7ad0ff" />}
          </span>
        )}
      </span>
    </li>
  );
}

export default function ListaGolpes({ gd, onVoltar }: { gd: DefGladiador; onVoltar: () => void }) {
  const g = gd.golpes;
  const arma = ICONE_ARMA[gd.defesa.tipo] ?? 'gladio';
  const alcanceDe = (m: Momento) => (g[m].alcance || (g[m].queda?.raio ?? 0) || (g[m].tiro?.alcance ?? 0) / 3);
  const momentos = ['forte', 'devolver', 'correndo', 'ar', 'giro'] as const;
  // ESC FECHA A ABA (20/12/2026, o Caio: "Esc abre a PAUSA por cima e o painel continua lá"). Escuta antes de todo
  // mundo (captura) e não deixa o Esc chegar na pausa da luta nem na pausa da história.
  const voltar = useRef(onVoltar);
  voltar.current = onVoltar;
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape') return;
      ev.preventDefault();
      ev.stopImmediatePropagation();
      voltar.current();
    };
    window.addEventListener('keydown', tecla, true);
    return () => window.removeEventListener('keydown', tecla, true);
  }, []);
  return (
    <div className="lista-golpes fixed inset-0 z-[65] overflow-y-auto bg-black/95 text-[#f4e2b4]" style={{ padding: '0 max(3%, env(safe-area-inset-right)) 3% max(3%, env(safe-area-inset-left))' }}>
      {/* O VOLTAR SEMPRE À VISTA (20/12/2026, a Sofia e o Roberto: "o VOLTAR À LUTA fica lá embaixo, tem que arrastar",
          "tocar de novo em GOLPES não fecha"): a barra de cima fica presa no topo enquanto rola, com o GOLPES aceso
          (tocar nele fecha, igual ao botão da luta) e o VOLTAR À LUTA */}
      <div className="sticky top-0 z-10 -mx-[3%] mb-2 flex items-center justify-between gap-2 border-b border-white/15 bg-black/95 px-[3%] pb-2" style={{ paddingTop: 'max(10px, env(safe-area-inset-top))' }}>
        <p className="min-w-0 truncate font-pixel text-xs" style={{ color: gd.cor }}>OS GOLPES DE {gd.nome.toUpperCase()}</p>
        <span className="flex shrink-0 gap-2">
          <button type="button" aria-label="Fechar os golpes" aria-pressed className="flex min-h-[44px] items-center gap-1.5 rounded-lg border-2 border-[#f2c14e] bg-[#f2c14e22] px-3 font-pixel text-[10px] text-[#f2c14e]" onClick={onVoltar}>
            GOLPES <span className="block w-3"><Icone nome="xis" className="w-full" /></span>
          </button>
          <button type="button" className="pixel-box flex min-h-[44px] items-center gap-2 px-3 font-pixel text-[10px]" onClick={onVoltar}>
            <span className="block w-3"><Icone nome="dir" className="w-full" /></span> VOLTAR À LUTA
          </button>
        </span>
      </div>
      <div className="mx-auto flex max-w-3xl flex-col gap-2">
        {/* o jeito de lutar dele (o que muda dos outros dois) */}
        <p className="rounded border-2 bg-black/40 p-2 text-[11px] leading-snug text-white/80" style={{ borderColor: gd.cor }}>
          <b className="font-pixel text-[9px]" style={{ color: gd.cor }}>{gd.jeito.titulo}: </b>
          {gd.jeito.texto}
        </p>

        <p className="font-pixel text-[7px] text-white/50">ATAQUES</p>
        <ul className="grid gap-1.5 sm:grid-cols-2">
          <Cartao
            icone={arma} cor={gd.cor} fichas={ordemDaSequencia(gd).map(() => 'GOLPE')}
            texto={gd.comboLongo ? 'GOLPE 5 vezes: quatro golpes rápidos e o quinto cega.' : `${COMO_FAZER.seq1}: dois golpes rápidos e o terceiro mais forte.`}
            nome={ordemDaSequencia(gd).map((m) => g[m].nome).join(', ')}
            dano={g.seq1.dano + g.seq2.dano + g.seq3.dano > 0 ? g.seq3.dano : 0} alcance={g.seq3.alcance} folego={g.seq3.folego}
          />
          {momentos.map((m) => (
            <Cartao
              key={m} icone={ICONE_MOMENTO[m] ?? arma} cor={gd.cor} fichas={FICHAS[m]}
              texto={m === 'forte' ? TEXTO_CARREGADO : m === 'devolver' && gd.contraForte ? `${COMO_FAZER[m]}. Depois da defesa perfeita vira CONTRA PESADO.` : COMO_FAZER[m]}
              nome={m === 'forte' ? `GOLPE CARREGADO: ${g[m].nome}` : g[m].nome} dano={m === 'forte' ? Math.round(g.seq1.dano * CARREGADO.max) : g[m].dano} alcance={alcanceDe(m)} folego={g[m].folego}
            />
          ))}
        </ul>

        <p className="font-pixel text-[7px] text-white/50">DEFESA E ESPECIAL</p>
        <ul className="grid gap-1.5 sm:grid-cols-2">
          <Cartao
            icone={ICONE_DEFESA[gd.defesa.tipo] ?? 'escudo'} cor={gd.cor} nome={gd.defesa.nome} fichas={['DEFESA']}
            texto={gd.defesa.tipo === 'rede' ? 'DEFESA: atira a rede e prende de longe. Preso leva mais dano.' : gd.janelaPerfeita ? 'DEFESA (segurar). Na hora certa = PERFEITO (com ele é mais fácil)' : 'DEFESA (segurar). Na hora certa = PERFEITO'}
          />
          <Cartao
            icone={ICONE_ESQUIVA[gd.esquiva.tipo] ?? 'esquiva'} cor={gd.cor} nome={gd.esquiva.nome} fichas={['ESQUIVA']}
            texto={`ESQUIVA${gd.puloDuplo ? ' · e ele tem PULO DUPLO' : ''}`}
          />
          <Cartao
            icone={ICONE_ESPECIAL[gd.especial.tipo] ?? 'especial'} cor={gd.cor} nome={gd.especial.nome} fichas={['ESPECIAL']}
            texto="ESPECIAL, com o Ânimo cheio. Enche acertando, defendendo na hora, esquivando e até apanhando." destaque
          />
        </ul>

        {/* o fôlego, desenhado */}
        <div className="flex flex-col gap-1.5 rounded border-2 border-[#7ad0ff66] bg-[#0b2238aa] p-2">
          <span className="flex items-center gap-2">
            <span className="block w-6"><Icone nome="pulmao" className="w-full" /></span>
            <b className="font-pixel text-[9px] text-[#7ad0ff]">FÔLEGO, A BARRA AZUL</b>
          </span>
          <span className="flex flex-wrap items-center gap-2 font-pixel text-[7px]">
            <span className="flex items-center gap-1"><span className="flex gap-[2px]">{[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className="h-2.5 w-2.5 bg-[#7ad0ff]" />)}</span>CHEIO</span>
            <span className="text-white/40">›</span>
            <span className="flex items-center gap-1"><span className="flex gap-[2px]">{[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className="h-2.5 w-2.5" style={{ background: i < 2 ? '#7ad0ff' : '#ffffff1a' }} />)}</span>GASTANDO</span>
            <span className="text-white/40">›</span>
            <span className="flex items-center gap-1 text-[#ff8a6a]"><span className="flex gap-[2px]">{[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className="h-2.5 w-2.5 bg-[#ff8a6a33]" />)}</span>CANSADO</span>
          </span>
          <span className="text-[11px] leading-snug text-[#cfe8ff]">
            Pular, esquivar, golpe forte, golpe no ar, investida e segurar pancada na defesa gastam. Parado um instante, ele volta rápido; andando, mais devagar.
            Acabou: <b className="text-[#ff8a6a]">CANSADO</b> (lento, sem pulo, sem esquiva, sem golpe forte, e a guarda quebra) até encher um pouco. Apanhar não gasta fôlego.
          </span>
        </div>

        <p className="flex items-start gap-2 rounded bg-[#f2c14e14] p-2 text-[11px] text-[#f2c14e]">
          <span className="block w-4 shrink-0"><Icone nome="olho" className="w-full" /></span>
          {/* RASCUNHO (21/12/2026: a memória refeita; ele defende o golpe repetido e responde com o ataque forte) */}
          Repetir o mesmo golpe faz o inimigo ler você: ele defende esse golpe e responde com o ATAQUE FORTE. Varie, ou espere ele esquecer.
        </p>
        {/* OS TRÊS TIPOS DE ATAQUE DOS INIMIGOS. RASCUNHO */}
        <div className="flex flex-col gap-1 rounded border-2 border-white/15 bg-black/40 p-2 text-[11px] leading-snug">
          <b className="font-pixel text-[9px] text-white/70">OS ATAQUES DELES</b>
          <span><b className="text-white">FRACO</b> (sem brilho): o escudo segura.</span>
          <span><b className="text-[#ffd04a]">FORTE</b> (brilha amarelo): quebra o escudo. Defenda na hora certa ou esquive.</span>
          <span><b className="text-[#ff5a3a]">TERRÍVEL</b> (brilha vermelho): não dá para defender. Pule ou esquive. Depois ele cansa: bata!</span>
        </div>
        <p className="text-[10px] text-white/50">Teclado: A/D anda · W pula · J golpe · K defesa · L esquiva · U especial · 1, 2, 3 troca · Esc pausa (aqui, Esc volta à luta).</p>
        <button type="button" className="pixel-box flex items-center gap-2 self-center px-4 py-2 font-pixel text-[10px]" onClick={onVoltar}>
          <span className="block w-3"><Icone nome="dir" className="w-full" /></span> VOLTAR À LUTA
        </button>
      </div>
    </div>
  );
}
