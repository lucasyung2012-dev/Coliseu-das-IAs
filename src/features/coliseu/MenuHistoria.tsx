/**
 * Pedaços do menu do modo História, tirados do ColiseuHistoria.tsx (20/12/2026) para o arquivo principal
 * ficar menor. Nada mudou no jogo: os cartazes das Partes, os cartões dos saves e a lista de todos os minigames.
 */
import { PERSONAGENS, type IaId } from '@/game/personagens';
import { atributosDoSave, NOME_DO_CAMINHO, type SaveHistoria } from '@/game/historia/saves';
import { heroiDaCena, parte1 } from '@/game/historia/historiaUnica';
import { CAPITULOS, type Cena, type Falante, type Lugar } from '@/game/historia/roteiro';
import { capitulosDoSave, saveCompleto } from '@/game/historia/roteiro4';
import { GladiadorPixel } from '@/ui/pixel/Personagens';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { CenarioHistoria } from './Cenarios';

/** Quem é o gladiador de cada IA nos saves antigos (um por IA). */
export const HEROI: Record<IaId, Falante> = { claude: 'cassius', chatgpt: 'octavius', gemini: 'helios' };

/** O cenário de uma cena (para a tela de abertura do capítulo). */
export function lugarDaCena(c: Cena | undefined): Lugar {
  if (!c) return 'rua-noite';
  return c.tipo === 'cutscene' ? (c.quadros[0]?.lugar ?? 'rua-noite') : c.lugar;
}

/** Qual história deste gladiador é (pela ordem em que foi criada): "História nº 2 do Octavius". */
export function numeroDoSave(s: SaveHistoria, todos: SaveHistoria[]): number {
  return todos.filter((x) => x.gladiador === s.gladiador && !!x.secreto === !!s.secreto && x.criadoEm <= s.criadoEm).length;
}

/**
 * AS PARTES DA HISTÓRIA (22/11/2026): cada Parte é um "filme", com o seu cartaz e a sua cor.
 * A Parte 1 está aberta; a Parte 2 fica escura, com cadeado, até alguém terminar a Parte 1;
 * a Parte 3 fica escondida. Uma Parte 4 no futuro é só mais um cartaz aqui.
 */
const PARTES: { n: number; nome: string; cor: string; lugar: Lugar }[] = [
  { n: 1, nome: 'A LEI DA RESPOSTA ÚNICA', cor: '#ff5a5a', lugar: 'titulo' },
  { n: 2, nome: '???', cor: '#5ab0ff', lugar: 'rua-noite' },
  { n: 3, nome: '???', cor: '#c8a0ff', lugar: 'coliseu-noite' },
];
export const COR_DA_PARTE = (n: number) => PARTES.find((x) => x.n === n)?.cor ?? '#f2c14e';

export function PrateleiraPartes({ saves }: { saves: SaveHistoria[] }) {
  const terminouParte1 = saves.some((s) => s.unica && saveCompleto(s));
  return (
    <ul className="grid grid-cols-3 gap-2" aria-label="As partes da história">
      {PARTES.map((pt) => {
        const aberta = pt.n === 1;
        const destravada = pt.n === 1 || (pt.n === 2 && terminouParte1);
        return (
          <li key={pt.n} className="pixel-box relative aspect-[3/4] overflow-hidden bg-black" style={{ boxShadow: `0 0 0 2px ${destravada ? pt.cor : '#2a2630'}` }}>
            <div className={`absolute inset-0 ${destravada ? '' : 'brightness-[0.25] grayscale'}`} aria-hidden>
              <CenarioHistoria lugar={pt.lugar} />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgba(0,0,0,0.9)_100%)]" aria-hidden />
            {!destravada && (
              <div className="absolute inset-0 flex items-center justify-center" aria-hidden>
                {/* o cadeado em pixel */}
                <svg viewBox="0 0 10 12" className="w-[28%]" shapeRendering="crispEdges">
                  <rect x="2" y="0" width="6" height="1" fill="#8a8276" />
                  <rect x="1" y="1" width="1" height="4" fill="#8a8276" />
                  <rect x="8" y="1" width="1" height="4" fill="#8a8276" />
                  <rect x="0" y="5" width="10" height="7" fill="#c8b890" />
                  <rect x="4" y="7" width="2" height="3" fill="#2a2630" />
                </svg>
              </div>
            )}
            <div className="absolute inset-x-1 bottom-1 flex flex-col items-center text-center sm:inset-x-2 sm:bottom-2">
              <span className="font-pixel text-[7px] sm:text-[10px]" style={{ color: destravada ? pt.cor : '#8a8276' }}>
                PARTE {pt.n}
              </span>
              <span className="font-pixel text-[6px] leading-tight text-white sm:text-[9px]">{destravada ? pt.nome : '???'}</span>
              <span className="mt-0.5 text-[8px] text-white/60 sm:text-[10px]">
                {aberta ? (terminouParte1 ? 'terminada' : 'em construção') : destravada ? 'em breve' : pt.n === 2 ? 'termine a Parte 1' : 'em segredo'}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Um save na lista: a cena onde ele parou (com o gladiador), o capítulo, a barra de
 * progresso, o número da história, o dia e a hora em que salvou e os atributos.
 * Feito para dar para diferenciar dois saves do mesmo gladiador.
 */
export function CartaoSave({
  s,
  numero,
  apagando,
  onContinuar,
  onPedirApagar,
  onApagar,
  onNaoApagar,
}: {
  s: SaveHistoria;
  numero: number;
  apagando: boolean;
  onContinuar: () => void;
  onPedirApagar: () => void;
  onApagar: () => void;
  onNaoApagar: () => void;
}) {
  const pers = PERSONAGENS[s.gladiador];
  const cor = s.secreto ? '#f2c14e' : `rgb(${pers.cor})`;
  const caps = capitulosDoSave(s);
  const completo = saveCompleto(s);
  const cap = caps[s.capitulo - 1];
  const lugar: Lugar = completo ? (s.secreto ? 'coliseu-livre' : 'biblioteca-salao') : lugarDaCena(cap?.cenas[s.cena]);
  if (s.secreto || s.unica) return <CartaoSecreto s={s} cor={s.unica ? '#7ad0ff' : cor} lugar={lugar} completo={completo} apagando={apagando} onContinuar={onContinuar} onPedirApagar={onPedirApagar} onApagar={onApagar} onNaoApagar={onNaoApagar} />;
  const quando = new Date(s.atualizadoEm);
  const at = atributosDoSave(s);
  return (
    <li className="pixel-box flex flex-col overflow-hidden" style={{ boxShadow: `0 0 0 3px ${cor}` }}>
      {/* Onde a história parou */}
      <div className="relative aspect-[16/7] w-full overflow-hidden">
        <CenarioHistoria lugar={lugar} />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.75)_0%,transparent_55%)]" aria-hidden />
        <div className="absolute bottom-[8%] right-[8%] w-[16%]" aria-hidden>
          <div className="respirar">
            <GladiadorPixel ia={s.gladiador} espelhar />
          </div>
        </div>
        <div className="absolute left-2 top-2 flex flex-col gap-1 sm:left-3 sm:top-3">
          <span className="w-fit border-2 border-black px-1.5 py-0.5 font-pixel text-[8px] text-black sm:text-[9px]" style={{ background: cor }}>
            {pers.gladiador.toUpperCase()} · {s.teste ? 'TESTE' : `HISTÓRIA Nº ${numero}`}
          </span>
          <span className="font-pixel text-[8px] text-[#f2c14e] [text-shadow:1px_1px_0_#000] sm:text-[9px]">"{NOME_DO_CAMINHO[s.gladiador].toUpperCase()}"</span>
        </div>
        <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3">
          <span className="block font-pixel text-[11px] text-white [text-shadow:2px_2px_0_#000] sm:text-sm">
            {completo ? 'CAMINHO COMPLETO' : `CAPÍTULO ${s.capitulo}`}
          </span>
          {!completo && <span className="block text-xs text-white/85 [text-shadow:1px_1px_0_#000] sm:text-sm">{cap ? cap.titulo : 'em breve'}</span>}
        </div>
      </div>
      {/* Progresso: um quadradinho por capítulo (o 7 é o final) */}
      <div className="flex flex-col gap-2 p-3">
        <div className="flex items-center gap-1" aria-label={`Progresso: capítulo ${Math.min(s.capitulo, 7)} de 7`}>
          {Array.from({ length: 7 }, (_, k) => (
            <span
              key={k}
              className="h-2.5 flex-1 border border-black"
              style={{ background: k + 1 < s.capitulo ? cor : k + 1 === s.capitulo ? '#f2c14e' : '#2a2630' }}
              title={k === 6 ? 'Final' : `Capítulo ${k + 1}`}
            />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
          <span>
            {quando.toLocaleDateString('pt-BR')} às {quando.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
          </span>
          {s.capitulo >= 3 && (
            <span>
              VIDA {at.vida} · FORÇA {at.forca} · DEFESA {at.defesa} · PEÇAS {s.pecas ?? 0}
            </span>
          )}
        </div>
        {apagando ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-accent-2">Apagar a História nº {numero} do {pers.gladiador}? Não dá para desfazer.</span>
            <button type="button" onClick={onApagar} className="pixel-box px-2 py-1 font-pixel text-[8px] text-accent-2">
              APAGAR
            </button>
            <button type="button" onClick={onNaoApagar} className="pixel-box px-2 py-1 font-pixel text-[8px]">
              NÃO
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button type="button" onClick={onContinuar} className="pixel-box pixel-hover flex-1 py-2.5 font-pixel text-[10px] text-accent sm:text-xs" style={{ boxShadow: `0 0 0 2px ${cor}` }}>
              ▶ CONTINUAR
            </button>
            <button type="button" onClick={onPedirApagar} aria-label="Apagar save" className="px-3 py-2 text-base text-muted hover:text-accent-2">
              APAGAR
            </button>
          </div>
        )}
      </div>
    </li>
  );
}

/** O cartão do save secreto: dourado, com os três gladiadores e a barra de cenas. */
function CartaoSecreto({
  s,
  cor,
  lugar,
  completo,
  apagando,
  onContinuar,
  onPedirApagar,
  onApagar,
  onNaoApagar,
}: {
  s: SaveHistoria;
  cor: string;
  lugar: Lugar;
  completo: boolean;
  apagando: boolean;
  onContinuar: () => void;
  onPedirApagar: () => void;
  onApagar: () => void;
  onNaoApagar: () => void;
}) {
  const quando = new Date(s.atualizadoEm);
  // Na história única, a barra conta as cenas de todos os atos.
  const atos = capitulosDoSave(s);
  const total = s.unica ? atos.reduce((n, a) => n + a.cenas.length, 0) : (atos[0]?.cenas.length ?? 1);
  const feitas = completo ? total : s.unica ? atos.slice(0, s.capitulo - 1).reduce((n, a) => n + a.cenas.length, 0) + s.cena : s.cena;
  const atoAtual = s.unica ? atos[s.capitulo - 1] : undefined;
  return (
    <li className="pixel-box cartao-secreto flex flex-col overflow-hidden sm:col-span-2" style={{ boxShadow: `0 0 0 3px ${cor}` }}>
      <div className="relative aspect-[16/6] w-full overflow-hidden">
        <CenarioHistoria lugar={lugar} />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.8)_0%,transparent_60%)]" aria-hidden />
        <div className="absolute bottom-[8%] right-[4%] flex w-[36%] items-end gap-[4%]" aria-hidden>
          {(['claude', 'chatgpt', 'gemini'] as IaId[]).map((ia) => (
            <div key={ia} className="respirar flex-1">
              <GladiadorPixel ia={ia} espelhar />
            </div>
          ))}
        </div>
        <div className="absolute left-2 top-2 flex flex-col gap-1 sm:left-3 sm:top-3">
          <span className="w-fit border-2 border-black px-1.5 py-0.5 font-pixel text-[8px] text-black sm:text-[9px]" style={{ background: cor }}>{s.teste ? 'TESTE · ' : ''}{s.unica ? 'PARTE 1' : 'CAPÍTULO SECRETO'}</span>
          <span className="font-pixel text-[8px] text-[#7ad0ff] [text-shadow:1px_1px_0_#000] sm:text-[9px]">{s.unica ? '"A LEI DA RESPOSTA ÚNICA" · EM CONSTRUÇÃO' : '"OS TRÊS"'}</span>
        </div>
        <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3">
          <span className="block font-pixel text-[11px] text-white [text-shadow:2px_2px_0_#000] sm:text-sm">{s.unica ? (completo ? 'FIM DA PARTE 1' : (atoAtual?.titulo.toUpperCase() ?? '')) : completo ? 'SEGREDO COMPLETO' : (LUGAR_SECRETO[lugar] ?? 'O HIPOGEU')}</span>
          <span className="block text-xs text-white/85 [text-shadow:1px_1px_0_#000] sm:text-sm">Cassius, Octavius e Helios juntos</span>
        </div>
      </div>
      <div className="flex flex-col gap-2 p-3">
        <div className="h-2.5 w-full border border-black bg-[#2a2630]" aria-label={`Progresso: cena ${feitas} de ${total}`}>
          <div className="h-full bg-[#f2c14e]" style={{ width: `${Math.round((feitas / total) * 100)}%` }} />
        </div>
        <span className="text-[11px] text-muted">
          {quando.toLocaleDateString('pt-BR')} às {quando.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
        </span>
        {apagando ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-accent-2">{s.unica ? 'Apagar a história única? Não dá para desfazer.' : 'Apagar o capítulo secreto? A chave continua com você: dá para abrir de novo pela grade.'}</span>
            <button type="button" onClick={onApagar} className="pixel-box px-2 py-1 font-pixel text-[8px] text-accent-2">
              APAGAR
            </button>
            <button type="button" onClick={onNaoApagar} className="pixel-box px-2 py-1 font-pixel text-[8px]">
              NÃO
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button type="button" onClick={onContinuar} className="pixel-box pixel-hover flex-1 py-2.5 font-pixel text-[10px] text-[#f2c14e] sm:text-xs" style={{ boxShadow: `0 0 0 2px ${cor}` }}>
              ▶ CONTINUAR
            </button>
            <button type="button" onClick={onPedirApagar} aria-label="Apagar save" className="px-3 py-2 text-base text-muted hover:text-accent-2">
              APAGAR
            </button>
          </div>
        )}
      </div>
    </li>
  );
}

/** O nome do lugar onde o capítulo secreto parou (no cartão do save). */
const LUGAR_SECRETO: Partial<Record<Lugar, string>> = {
  'coliseu-noite': 'O COLISEU À NOITE',
  'ludus-patio-noite': 'O LUDUS DE MADRUGADA',
  'coliseu-arena': 'A GRADE DA ARENA',
  hipogeu: 'O HIPOGEU',
  'nucleo-camara': 'A CÂMARA DO NÚCLEO',
  'coliseu-livre': 'O COLISEU LIVRE',
};

/**
 * TESTE DOS MINIGAMES (03/12/2026, pedido do Lucas): todos os minigames da história numa lista,
 * como os botões de protótipo. Abre direto, com as falas de verdade da cena, e não grava nada em save.
 */
const NOME_MINIGAME: Record<string, string> = {
  'esconder-livros': 'A Corrente de Livros', 'segurar-carroca': 'A Carroça Desgovernada', 'ler-marcas': 'O Labirinto das Penas', 'escolher-plano': 'A Mesa do Estrategista',
  furtivo: 'As Sombras', ritmo: 'A Manivela', proteger: 'O Escudo da Tribuna', armadilhas: 'A Dança dos Espetos', forja: 'Martelo a Dois', memoria: 'A Memória dos Golpes', corrida: 'A Corrida do Pátio', torre: 'A Torre de Caixotes',
  trio: 'A Muralha de Palha', remar: 'O Tambor do Feitor', tempestade: 'A Tempestade', perseguicao: 'A Fuga pela Baixada', canhoes: 'A Bordada', estrelas: 'A Rota de Óstia', barcos: 'A Naumaquia',
  telescopio: 'A Luneta', saltos: 'Os Saltos do Helios', espelhos: 'O Feixe de Sol', 'mapa-ceu': 'O Mapa do Céu', 'trio-meio': 'O Meio da Muralha', 'trio-escuro': 'Bonecos no Escuro', 'varal': 'O Varal do Vento', 'pedras-aqueduto': 'As Pedras do Aqueduto', 'farol': 'A Luz do Farol', 'chamines': 'As Sombras das Chaminés', 'roda-sol': 'A Roda de Sol', 'espelhos-povo': 'Os Espelhos do Povo', 'comporta': 'A Comporta do TUM', enigmas: 'As Portas da Sibila', revezamento: 'O Túnel das Três Trancas',
};
const REFEITOS = ['ler-marcas', 'furtivo', 'barcos', 'escolher-plano', 'telescopio', 'segurar-carroca', 'tempestade', 'ritmo', 'trio', 'perseguicao', 'espelhos', 'enigmas', 'estrelas', 'canhoes', 'remar', 'saltos', 'forja', 'esconder-livros', 'armadilhas', 'revezamento', 'proteger', 'memoria', 'corrida', 'torre', 'mapa-ceu', 'trio-meio', 'trio-escuro', 'varal', 'pedras-aqueduto', 'farol', 'chamines', 'roda-sol', 'espelhos-povo', 'comporta'];

type CenaDesafio = Extract<Cena, { tipo: 'desafio' }>;
export const MINIGAMES_TESTE: { cena: CenaDesafio; heroi: Falante; todos: boolean; onde: string }[] = (() => {
  const out: { cena: CenaDesafio; heroi: Falante; todos: boolean; onde: string }[] = [];
  const visto = new Set<string>();
  const juntar = (caps: { titulo?: string; cenas: Cena[] }[], heroiDe: (c: Cena) => Falante, todos: boolean, quem: string) =>
    caps.forEach((cap, k) =>
      cap.cenas.forEach((c) => {
        if (c.tipo !== 'desafio') return;
        const chave = `${c.desafio}|${c.nivel ?? ''}|${c.lugar}`;
        if (visto.has(chave)) return;
        visto.add(chave);
        out.push({ cena: c, heroi: heroiDe(c), todos, onde: `${quem} · CAP ${k + 1}` });
      }),
    );
  juntar(parte1(), (c) => heroiDaCena(c), true, 'HISTÓRIA');
  (Object.keys(CAPITULOS) as IaId[]).forEach((ia) => juntar(CAPITULOS[ia], () => HEROI[ia], false, HEROI[ia].toUpperCase()));
  const ordem = (c: CenaDesafio) => (REFEITOS.includes(c.desafio) ? 0 : 1);
  return out.sort((a, b) => ordem(a.cena) - ordem(b.cena) || a.cena.desafio.localeCompare(b.cena.desafio));
})();

export function ListaMinigames({ onEscolher }: { onEscolher: (n: number) => void }) {
  return (
    <section aria-label="Minigames" className="flex flex-col gap-3">
      <h1 className="font-pixel text-sm text-[#ffb0e0] sm:text-base">TODOS OS MINIGAMES (SEM SAVE)</h1>
      <p className="text-xs text-muted">Toque num para jogar. Nada aqui mexe nos saves. Os marcados NOVO já foram refeitos.</p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {MINIGAMES_TESTE.map((m, n) => (
          <li key={n}>
            <button
              type="button"
              onClick={() => {
                desbloquear();
                tocar('start');
                onEscolher(n);
              }}
              className="pixel-box pixel-hover flex w-full items-center justify-between gap-2 px-3 py-2 text-left"
            >
              <span className="flex flex-col">
                <span className="font-pixel text-[10px] text-[#f2c14e] sm:text-[11px]">
                  {NOME_MINIGAME[m.cena.desafio] ?? m.cena.desafio}
                  {m.cena.nivel ? ` · NÍVEL ${m.cena.nivel}` : ''}
                </span>
                <span className="text-[10px] text-muted">
                  {m.onde} · {m.cena.lugar}
                </span>
              </span>
              {REFEITOS.includes(m.cena.desafio) && <span className="shrink-0 rounded bg-[#ffb0e0] px-1.5 py-0.5 font-pixel text-[8px] text-black">NOVO</span>}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
