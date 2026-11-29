import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ANIMO_MAX, ARENA, GOLPES, novaLutaAcao, passoAcao, SEM_ENTRADA, type Entrada, type EstadoAcao } from '@/game/acao/motor';
import { INIMIGOS } from '@/game/historia/inimigos';
import { novaLuta } from '@/game/historia/luta';
import type { Expressao } from '@/ui/pixel/expressoes';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../coliseu/Cenarios';
import { Palco } from '../coliseu/Cenas';
import { SpriteInimigo } from '../coliseu/Luta';

/**
 * O PROTÓTIPO DA LUTA DE AÇÃO (28/11/2026, pedido do Lucas; docs/LUTA-ACAO.md). Só o Cassius, na arena de
 * treino do Ludus, contra o boneco e um Incinerador. Serve para o Lucas testar o jeito de lutar antes de
 * levar para a história inteira.
 */
const TECLAS: Record<string, keyof Entrada> = {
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

const NOME_GOLPE: Record<string, string> = { corte1: 'CORTE', corte2: 'CORTE', estocada: 'ESTOCADA!', escudada: 'PANCADA DE ESCUDO!', devolver: 'DEVOLVER!' };
const NOME_TIPO: Record<string, string> = { gladio: 'GLÁDIO', escudada: 'PANCADA DE ESCUDO', devolver: 'DEVOLVER' };

const emX = (x: number) => `${(x / ARENA.largura) * 100}%`;
const emY = (y: number) => `${14 + (y / ARENA.altura) * 100}%`;

export default function LutaAcao() {
  const [estado, setEstado] = useState<EstadoAcao>(() => novaLutaAcao());
  const estadoRef = useRef(estado);
  estadoRef.current = estado;
  const entrada = useRef<Entrada>({ ...SEM_ENTRADA });
  const [pausado, setPausado] = useState(false);
  const vistos = useRef(0);

  // O relógio: 60 quadros por segundo, com o tempo de verdade entre um quadro e outro.
  useEffect(() => {
    if (pausado) return;
    let id = 0;
    let antes = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - antes) / 1000);
      antes = agora;
      setEstado((s) => passoAcao(s, { ...entrada.current }, dt));
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [pausado]);

  // Os sons de cada acontecimento.
  useEffect(() => {
    for (const ev of estado.eventos) {
      if (ev.id <= vistos.current) continue;
      if (ev.tipo === 'acerto') tocar('espadas');
      else if (ev.tipo === 'dano') tocar('dano');
      else if (ev.tipo === 'bloqueio') tocar('escudoMetal');
      else if (ev.tipo === 'perfeito') tocar('reflexo');
      else if (ev.tipo === 'esquivou') tocar('esquiva');
      else if (ev.tipo === 'muralha') tocar('especial');
      else if (ev.tipo === 'aprendeu') tocar('fase');
      else if (ev.tipo === 'caiu') tocar('vitoria');
      vistos.current = Math.max(vistos.current, ev.id);
    }
  }, [estado.eventos]);

  // O teclado.
  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      const k = TECLAS[ev.key.toLowerCase()];
      if (!k) {
        if (ev.key === 'Escape') setPausado((p) => !p);
        return;
      }
      ev.preventDefault();
      desbloquear();
      entrada.current[k] = true;
    };
    const cima = (ev: KeyboardEvent) => {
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
  const incinerador = estado.inimigos.find((i) => i.tipo === 'incinerador')!;
  const spriteInc = useMemo(() => novaLuta(INIMIGOS.incinerador!), []);
  const spriteBoneco = useMemo(() => novaLuta(INIMIGOS['boneco-de-treino']!), []);
  const golpe = h.golpe ? GOLPES[h.golpe.tipo] : null;
  const ativo = !!(h.golpe && golpe && h.golpe.t >= golpe.antes && h.golpe.t <= golpe.antes + golpe.ativo);
  const expressao: Expressao =
    estado.fim === 'vitoria' ? 'feliz' : estado.fim === 'derrota' ? 'triste' : t < h.feridoAte ? 'dor' : h.golpe?.tipo === 'escudada' || t < h.muralhaAte ? 'bravo' : h.vida < 30 ? 'medo' : h.defendendo ? 'determinado' : 'normal';
  const aprendeu = [...estado.eventos].reverse().find((ev) => ev.tipo === 'aprendeu' || ev.tipo === 'esqueceu');

  const botao = (k: keyof Entrada, nome: string, cor = '#f4e2b4') => (
    <button
      type="button"
      className="pixel-box select-none py-3 font-pixel text-[9px] sm:text-[10px]"
      style={{ color: cor, touchAction: 'none' }}
      onPointerDown={(ev) => {
        ev.preventDefault();
        desbloquear();
        entrada.current[k] = true;
      }}
      onPointerUp={() => (entrada.current[k] = false)}
      onPointerLeave={() => (entrada.current[k] = false)}
      onPointerCancel={() => (entrada.current[k] = false)}
    >
      {nome}
    </button>
  );

  const barra = (valor: number, max: number, cor: string, rotulo: string) => (
    <div className="flex items-center gap-1">
      <span className="w-14 font-pixel text-[6px] text-white/70 sm:text-[8px]">{rotulo}</span>
      <div className="h-2 flex-1 border border-black bg-black/60">
        <div className="h-full transition-[width] duration-100" style={{ width: `${Math.max(0, (valor / max) * 100)}%`, background: cor }} />
      </div>
    </div>
  );

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-2 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="font-pixel text-[10px] text-[#f2c14e] sm:text-xs">PROTÓTIPO · LUTA DE AÇÃO</p>
        <Link to="/coliseu" className="pixel-box px-3 py-1.5 font-pixel text-[9px] text-[#f4e2b4]">
          ◀ VOLTAR
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          {barra(h.vida, h.vidaMax, '#4ad46a', 'CASSIUS')}
          {barra(h.folego, 100, '#5ab0ff', 'FÔLEGO')}
          {barra(h.animo, ANIMO_MAX, h.animo >= ANIMO_MAX ? '#f2c14e' : '#c8962a', h.animo >= ANIMO_MAX ? 'ÂNIMO! (U)' : 'ÂNIMO')}
        </div>
        <div className="flex flex-col gap-1">
          {barra(incinerador.vida, incinerador.vidaMax, '#ff5a3a', 'INCINERADOR')}
          <p className="font-pixel text-[6px] text-white/70 sm:text-[8px]">
            PÁGINAS: <span className="text-[#f0dcae]">{'■'.repeat(h.paginas)}{'□'.repeat(3 - h.paginas)}</span>
          </p>
          <p className="font-pixel text-[6px] text-white/70 sm:text-[8px]">
            MEMÓRIA DO CENSOR: <span className="text-[#ff8a6a]">{estado.memoria.aprendidos.length ? estado.memoria.aprendidos.map((x) => NOME_TIPO[x]).join(', ') : 'nada aprendido'}</span>
          </p>
        </div>
      </div>

      <Palco lugar="ludus-patio" className="aspect-[16/9]">
        {/* o boneco e o Incinerador */}
        {estado.inimigos.map((i) => {
          const aviso = i.estado === 'aviso';
          const cor = i.ataque === 'fogo' ? '#ff3a3a' : '#ffd04a';
          const estilo: CSSProperties = {
            left: emX(i.x),
            bottom: emY(i.y),
            width: i.tipo === 'boneco' ? '9%' : '13%',
            translate: '-50% 0',
            filter: i.estado === 'morto' ? 'grayscale(1) brightness(0.5)' : aviso ? `drop-shadow(0 0 8px ${cor}) drop-shadow(0 0 4px ${cor})` : i.estado === 'atordoado' ? 'brightness(1.6)' : undefined,
            rotate: i.estado === 'morto' ? '80deg' : undefined,
            transition: 'rotate 400ms',
          };
          return (
            <div key={i.id} className={`absolute z-10 ${aviso ? 'tremer' : ''}`} style={estilo}>
              <div style={{ transform: i.dir > 0 ? 'scaleX(-1)' : undefined }}>
                <SpriteInimigo e={i.tipo === 'boneco' ? spriteBoneco : spriteInc} />
              </div>
              {aviso && <span className="absolute -top-[18%] left-1/2 -translate-x-1/2 font-pixel text-base sm:text-2xl" style={{ color: cor, textShadow: '2px 2px 0 #000' }}>!</span>}
              {i.estado === 'atordoado' && <span className="absolute -top-[14%] left-1/2 -translate-x-1/2 font-pixel text-[8px] text-[#ffe08a] sm:text-xs">TONTO</span>}
            </div>
          );
        })}

        {/* o Cassius */}
        <div
          className="absolute z-20"
          style={{
            left: emX(h.x),
            bottom: emY(h.y),
            width: '10%',
            translate: '-50% 0',
            opacity: t < h.esquivaAte ? 0.45 : t < h.invulAte && Math.floor(t * 20) % 2 ? 0.6 : 1,
            filter: t < h.muralhaAte ? 'drop-shadow(0 0 10px #e0782c)' : t < h.feridoAte ? 'brightness(2.2) saturate(0)' : undefined,
          }}
        >
          <div className={h.golpe ? '' : h.noChao && Math.abs(h.vx) > 0.5 ? 'andar' : 'respirar'}>
            <Retrato quem="cassius" espelhar={h.dir < 0} expressao={expressao} />
          </div>
          {h.defendendo && (
            <span className="absolute top-[22%] block h-[55%] w-[16%] rounded-sm border-2 border-black bg-[#e0782c]" style={{ [h.dir > 0 ? 'right' : 'left']: '-12%' } as CSSProperties} aria-hidden />
          )}
          {ativo && golpe && (
            <span
              className="absolute top-[18%] block h-[50%] rounded-full"
              style={{
                [h.dir > 0 ? 'left' : 'right']: '70%',
                width: `${(golpe.alcance / 1.6) * 100}%`,
                background: h.golpe?.tipo === 'escudada' ? 'radial-gradient(ellipse at left, #ffb060cc, transparent 70%)' : `linear-gradient(${h.dir > 0 ? 90 : 270}deg, #ffffffcc, #9fe8ff55 60%, transparent)`,
              } as CSSProperties}
              aria-hidden
            />
          )}
        </div>

        {/* os tiros de fogo */}
        {estado.projeteis.map((p, k) => (
          <span
            key={k}
            className="absolute z-30 block aspect-square w-[3%] rounded-full"
            style={{ left: emX(p.x), bottom: emY(p.y), translate: '-50% 0', background: p.de === 'heroi' ? 'radial-gradient(circle, #fff, #9fe8ff 50%, #2a8ac0)' : 'radial-gradient(circle, #fff6c0, #ff8a3a 45%, #c0283c)', boxShadow: '0 0 10px #ff8a3a' }}
          />
        ))}

        {/* os números e os avisos */}
        {estado.eventos.map((ev) => {
          const texto =
            ev.tipo === 'acerto'
              ? `-${ev.valor}`
              : ev.tipo === 'dano'
                ? `-${ev.valor}`
                : ev.tipo === 'perfeito'
                  ? 'PERFEITO! +PÁGINA'
                  : ev.tipo === 'bloqueio'
                    ? ev.valor
                      ? `BLOQUEOU (-${ev.valor})`
                      : 'BLOQUEOU!'
                    : ev.tipo === 'esquivou'
                      ? 'ESQUIVOU!'
                      : ev.tipo === 'citacao'
                        ? 'CITAÇÃO!'
                        : ev.tipo === 'previsto'
                          ? 'ELE JÁ ESPERAVA!'
                          : ev.tipo === 'muralha'
                            ? 'MURALHA DE LIVROS!'
                            : ev.tipo === 'reflexo'
                              ? 'VOLTOU!'
                              : ev.tipo === 'golpe' && (ev.texto === 'estocada' || ev.texto === 'escudada' || ev.texto === 'devolver')
                                ? NOME_GOLPE[ev.texto]
                                : null;
          if (!texto) return null;
          const cor = ev.tipo === 'dano' ? '#ff5a5a' : ev.tipo === 'acerto' ? '#fff' : ev.tipo === 'previsto' ? '#ff8a6a' : '#f2c14e';
          return (
            <span
              key={ev.id}
              className="pointer-events-none absolute z-40 whitespace-nowrap font-pixel text-[9px] sm:text-sm"
              style={{ left: emX(ev.x), bottom: emY(ev.y + (t - ev.t) * 1.2), translate: '-50% 0', color: cor, textShadow: '2px 2px 0 #000', opacity: Math.max(0, 1 - (t - ev.t) / 1.1) }}
            >
              {texto}
            </span>
          );
        })}

        {/* a Resposta Única: aprendeu / esqueceu */}
        {aprendeu && t - aprendeu.t < 2 && (
          <div className="pointer-events-none absolute inset-x-0 top-[8%] z-50 text-center">
            <span className="border-2 border-black bg-black/80 px-2 py-1 font-pixel text-[9px] sm:text-sm" style={{ color: aprendeu.tipo === 'aprendeu' ? '#ff5a3a' : '#4ad46a' }}>
              {aprendeu.tipo === 'aprendeu' ? `O CENSOR APRENDEU: ${NOME_TIPO[aprendeu.texto ?? ''] ?? ''}! VARIE OS GOLPES!` : 'ELE ESQUECEU! TRÊS RESPOSTAS DIFERENTES CONFUNDEM A MÁQUINA.'}
            </span>
          </div>
        )}

        {/* fim */}
        {(estado.fim || pausado) && (
          <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center gap-3 bg-black/70">
            <p className="font-pixel text-lg text-[#f2c14e] sm:text-3xl">{estado.fim === 'vitoria' ? 'VENCEU!' : estado.fim === 'derrota' ? 'CAIU...' : 'PAUSA'}</p>
            <button
              type="button"
              className="pixel-box px-4 py-2 font-pixel text-[10px] text-[#f4e2b4]"
              onClick={() => {
                if (estado.fim) {
                  vistos.current = 0;
                  setEstado(novaLutaAcao());
                }
                setPausado(false);
              }}
            >
              {estado.fim ? '↻ DE NOVO' : '▶ CONTINUAR'}
            </button>
          </div>
        )}
      </Palco>

      {/* os botões do celular */}
      <div className="controle-toque grid grid-cols-[1fr_1.4fr] gap-3">
        <div className="grid grid-cols-3 gap-2">
          {botao('esq', '◀')}
          {botao('pular', '▲ PULAR')}
          {botao('dir', '▶')}
        </div>
        <div className="grid grid-cols-4 gap-2">
          {botao('golpe', 'GOLPE (J)', '#ffd2a0')}
          {botao('defesa', 'ESCUDO (K)', '#9fe8ff')}
          {botao('esquiva', 'ESQUIVA (L)', '#a0ffe0')}
          {botao('especial', 'ESPECIAL (U)', h.animo >= ANIMO_MAX ? '#f2c14e' : '#8a8276')}
        </div>
      </div>
      <div className="pixel-box p-2 text-xs leading-relaxed text-white/80">
        <b className="font-pixel text-[9px] text-[#f2c14e]">COMO LUTAR: </b>
        A/D anda, W pula. J toca rápido: CORTE, CORTE, ESTOCADA. Segure J e solte: PANCADA DE ESCUDO (empurra longe). K segura o ESCUDO; levantado bem na hora do golpe = PERFEITO (guarda uma PÁGINA). Depois de bloquear, J vira DEVOLVER. Com página guardada, o GLÁDIO vira CITAÇÃO. L esquiva (fica invencível por um instante). Pule por cima do fogo! U com o Ânimo cheio: MURALHA DE LIVROS. Cuidado: repetir o mesmo golpe 3 vezes faz o Censor APRENDER. Esc pausa.
      </div>
    </main>
  );
}
