import { useEffect, useRef, useState } from 'react';
import { dica } from '@/ui/toque';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { efeitoDaCarta, nivelDasCartas, opcoesDoIntervalo, romano, type Vantagem } from '@/game/historia/ondasColiseu';
import { Retrato } from '../coliseu/Cenarios';

/**
 * O INTERVALO DAS ONDAS (11/12/2026, o Lucas: "uma pausa de 5 em 5 ondas, para não ficar lutando sem parar").
 * A arena para: o Albino anuncia, a plateia festeja, a vida volta, e o jogador escolhe 1 de 3 vantagens (cartas
 * em pixel). Toque numa carta para escolher e depois em VAMOS! (no teclado: setas ou A/D escolhem, J, Enter ou
 * espaço confirmam). Os textos são rascunho (o Lucas reescreve).
 */
const FALAS_ALBINO = [
  'INTERVALO! A arena respira. A plateia aplaude de pé!',
  'INTERVALO! Água, fôlego e um presente da plateia.',
  'INTERVALO! Ninguém chegou tão longe sem descansar.',
];

export function IntervaloOndas({ onda, vida, vidaMax, vantagens = [], onEscolher }: { onda: number; vida: number; vidaMax: number; vantagens?: string[]; onEscolher: (id: string) => void }) {
  const opcoes = opcoesDoIntervalo(onda, vantagens);
  const tem = (id: string) => vantagens.filter((v) => v === id).length;
  const minhas = nivelDasCartas(vantagens);
  const [marcada, setMarcada] = useState<number | null>(null);
  const feito = useRef(false);
  const confirmar = (k: number | null) => {
    if (k === null || feito.current) return;
    feito.current = true;
    desbloquear();
    tocar('trombeta');
    onEscolher(opcoes[k]!.id);
  };
  useEffect(() => {
    tocar('palmas');
  }, []);
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') setMarcada((m) => (m === null ? 0 : (m + opcoes.length - 1) % opcoes.length));
      else if (k === 'arrowright' || k === 'd') setMarcada((m) => (m === null ? 0 : (m + 1) % opcoes.length));
      else if (k === 'enter' || k === ' ' || k === 'j') confirmar(marcada);
      else return;
      ev.preventDefault();
      ev.stopPropagation();
    };
    window.addEventListener('keydown', tecla, true);
    return () => window.removeEventListener('keydown', tecla, true);
  });
  const fala = FALAS_ALBINO[Math.floor(onda / 5) % FALAS_ALBINO.length]!;
  return (
    <div className="controle-toque intervalo-entra absolute inset-0 z-[96] flex flex-col items-center justify-between bg-[#0c0a10]/75 px-[3vmin] py-[2.4vmin]" style={{ touchAction: 'none' }}>
      {/* o Albino anuncia */}
      <div className="flex w-full max-w-[92vmin] items-center gap-[1.6vmin] rounded-lg border-[0.5vmin] border-[#f2c14e] bg-black/85 px-[1.6vmin] py-[1vmin]">
        <span className="block w-[7vmin] shrink-0">
          <Retrato quem="arauto" />
        </span>
        <div className="min-w-0">
          <p className="font-pixel text-[1.7vmin] text-[#f2c14e]">ALBINO</p>
          <p className="font-pixel text-[2.3vmin] leading-snug text-[#f4e2b4]">{fala}</p>
          <p className="mt-[0.4vmin] font-pixel text-[1.7vmin] text-white/70">
            {onda} ONDAS VENCIDAS · VIDA {Math.round(vida)} DE {vidaMax} · ESCOLHA UMA VANTAGEM PARA O RESTO DESTA IDA
          </p>
        </div>
      </div>
      {/* as três cartas */}
      <div className="flex w-full max-w-[110vmin] items-stretch justify-center gap-[2.4vmin]">
        {opcoes.map((v, k) => (
          <Carta key={v.id} v={v} nivel={tem(v.id)} marcada={marcada === k} n={k} onToque={() => {
            desbloquear();
            tocar('clique');
            setMarcada(k);
          }} />
        ))}
      </div>
      {/* AS CARTAS QUE ELE JÁ TEM (12/12/2026): cada uma com o nível (BRAÇO FORTE II) e o total */}
      {minhas.length > 0 && (
        <div className="flex max-w-[120vmin] flex-wrap items-center justify-center gap-x-[2vmin] gap-y-[0.6vmin] rounded-lg bg-black/70 px-[1.6vmin] py-[0.7vmin]">
          <span className="font-pixel text-[1.6vmin] text-white/60">SUAS CARTAS:</span>
          {minhas.map(({ v, n }) => (
            <span key={v.id} className="flex items-center gap-[0.6vmin] font-pixel text-[1.7vmin]" style={{ color: v.cor }}>
              <span className="block w-[2.6vmin] rounded-[0.3vmin] border-[0.3vmin] bg-[#1e1810] p-[0.2vmin]" style={{ borderColor: v.cor }}>
                <Icone nome={v.icone} className="w-full" />
              </span>
              {v.nome} {romano(n)}
            </span>
          ))}
        </div>
      )}
      <button
        type="button"
        disabled={marcada === null}
        className="rounded-lg border-[0.5vmin] px-[4vmin] py-[1.2vmin] font-pixel text-[2.8vmin] transition-transform active:scale-95 disabled:opacity-40"
        style={{ borderColor: '#f2c14e', background: marcada === null ? '#2a2418' : '#c0283c', color: '#fff6c0', textShadow: '0.3vmin 0.3vmin 0 #000' }}
        onPointerDown={(ev) => {
          ev.preventDefault();
          confirmar(marcada);
        }}
      >
        {marcada === null ? dica('TOQUE NUMA CARTA') : 'VAMOS! PRÓXIMA ONDA'}
      </button>
    </div>
  );
}

function Carta({ v, nivel, marcada, n, onToque }: { v: Vantagem; nivel: number; marcada: boolean; n: number; onToque: () => void }) {
  return (
    <button
      type="button"
      aria-label={v.nome}
      aria-pressed={marcada}
      className="intervalo-carta relative flex w-[28%] max-w-[34vmin] flex-col items-center gap-[1vmin] rounded-md px-[1.4vmin] pb-[1.6vmin] pt-[2vmin] text-center"
      style={{
        animationDelay: `${0.12 * n}s`,
        background: marcada ? '#3a2a14' : '#1e1810',
        border: `0.6vmin solid ${marcada ? '#fff6c0' : v.cor}`,
        boxShadow: marcada ? `0 0 0 0.5vmin ${v.cor}, 0 0 3vmin ${v.cor}` : 'inset 0 0 0 0.4vmin #000a, 0.6vmin 0.6vmin 0 #000',
        transform: marcada ? 'translateY(-1.4vmin) scale(1.04)' : undefined,
        transition: 'transform 0.15s, box-shadow 0.15s',
      }}
      onPointerDown={(ev) => {
        ev.preventDefault();
        onToque();
      }}
    >
      {/* os cantos de bronze da carta */}
      {['left-[0.6vmin] top-[0.6vmin]', 'right-[0.6vmin] top-[0.6vmin]', 'bottom-[0.6vmin] left-[0.6vmin]', 'bottom-[0.6vmin] right-[0.6vmin]'].map((c) => (
        <span key={c} className={`absolute block h-[1.2vmin] w-[1.2vmin] ${c}`} style={{ background: v.cor }} />
      ))}
      <span className="flex h-[12vmin] w-[12vmin] items-center justify-center rounded-full border-[0.5vmin] border-black/70" style={{ background: `${v.cor}33` }}>
        <span className="block w-[8vmin]">
          <Icone nome={v.icone} className="w-full" />
        </span>
      </span>
      {/* já tem: a carta sobe de nível (II, III...) e soma com as outras */}
      {nivel > 0 && (
        <span className="absolute -top-[2.2vmin] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm border-[0.3vmin] border-black px-[0.8vmin] font-pixel text-[1.6vmin] leading-[1.6] text-black" style={{ background: v.cor }}>
          VOCÊ TEM {romano(nivel)}
        </span>
      )}
      <span className="font-pixel text-[2.5vmin] leading-tight" style={{ color: v.cor, textShadow: '0.3vmin 0.3vmin 0 #000' }}>
        {v.nome} {romano(nivel + 1)}
      </span>
      <span className="font-pixel text-[2vmin] leading-snug text-[#f4e2b4]">{v.texto}</span>
      <span className="rounded-sm bg-black/60 px-[0.8vmin] py-[0.3vmin] font-pixel text-[1.6vmin] leading-snug" style={{ color: v.cor }}>
        {nivel > 0 ? 'FICA: ' : ''}{efeitoDaCarta(v.id, nivel + 1).toUpperCase()}
      </span>
    </button>
  );
}
