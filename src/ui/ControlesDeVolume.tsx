import { mudarVolume, mudarVolumeDoTipo, tocar, useSomLigado, useVolume, useVolumeDoTipo, type TipoDeSom } from './som';

/**
 * OS CONTROLES DE VOLUME (20/12/2026): o volume geral e um para cada tipo de som (música, efeitos e
 * vozes). Os mesmos controles nas Configurações e no menu de pausa da História.
 */
const TIPOS: { tipo: TipoDeSom; nome: string }[] = [
  { tipo: 'musica', nome: 'Música' },
  { tipo: 'efeitos', nome: 'Efeitos' },
  { tipo: 'vozes', nome: 'Vozes' },
];

export function ControlesDeVolume({ jeito = 'config' }: { jeito?: 'config' | 'pausa' }) {
  const ligado = useSomLigado();
  const geral = useVolume();
  const rotulo = jeito === 'pausa' ? 'flex items-center gap-2 font-pixel text-[9px] text-[#f4e2b4]' : 'flex items-center gap-3 text-sm';
  const barra = jeito === 'pausa' ? 'min-w-0 flex-1 accent-[#f2c14e]' : 'min-w-0 flex-1 accent-[rgb(var(--accent))]';
  const numero = 'w-9 shrink-0 text-right font-pixel text-[9px] tabular-nums';
  const nomeW = jeito === 'pausa' ? 'w-[4.6rem] shrink-0' : 'w-20 shrink-0';
  return (
    <div className="flex flex-col gap-2">
      <Linha id={`volume-geral-${jeito}`} nome={jeito === 'pausa' ? 'VOLUME' : 'Geral'} valor={geral} ligado={ligado} mudar={mudarVolume} rotulo={rotulo} barra={barra} numero={numero} nomeW={nomeW} />
      {TIPOS.map((t) => (
        <LinhaTipo key={t.tipo} tipo={t.tipo} nome={jeito === 'pausa' ? t.nome.toUpperCase() : t.nome} jeito={jeito} ligado={ligado} rotulo={rotulo} barra={barra} numero={numero} nomeW={nomeW} />
      ))}
    </div>
  );
}

function LinhaTipo(p: { tipo: TipoDeSom; nome: string; jeito: string; ligado: boolean; rotulo: string; barra: string; numero: string; nomeW: string }) {
  const valor = useVolumeDoTipo(p.tipo);
  return <Linha id={`volume-${p.tipo}-${p.jeito}`} nome={p.nome} valor={valor} ligado={p.ligado} mudar={(v) => mudarVolumeDoTipo(p.tipo, v)} rotulo={p.rotulo} barra={p.barra} numero={p.numero} nomeW={p.nomeW} />;
}

function Linha(p: { id: string; nome: string; valor: number; ligado: boolean; mudar: (v: number) => void; rotulo: string; barra: string; numero: string; nomeW: string }) {
  return (
    <label htmlFor={p.id} className={p.rotulo}>
      <span className={p.nomeW}>{p.nome}</span>
      <input
        id={p.id}
        type="range"
        min={0}
        max={100}
        value={Math.round(p.valor * 100)}
        disabled={!p.ligado}
        onChange={(ev) => p.mudar(Number(ev.target.value) / 100)}
        onPointerUp={() => tocar('clique')}
        className={p.barra}
      />
      <span className={p.numero}>{Math.round(p.valor * 100)}</span>
    </label>
  );
}
