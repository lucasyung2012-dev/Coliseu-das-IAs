import { useEffect, useRef, useState } from "react";
import type { Fala, Falante, Lugar } from "@/game/historia/roteiro";
import {
  ARMADILHA,
  ARMA_DE_NOVO,
  automatico,
  CLARAO_ALCANCE,
  CLARAO_RECARGA,
  ENTRADAS,
  ESCUDO,
  FAIXAS,
  MURO,
  novoJogo,
  passo,
  SEGURAR_DURA,
  EMPURRA_DURA,
  type Boneco,
  type Entrada,
  type Heroi,
  type Jogo,
} from "@/game/historia/minigames/trio";
import Icone, { type NomeIcone } from "@/ui/pixel/Icones";
import { desbloquear } from "@/ui/som";
import { tocar } from "@/ui/somHistoria";
import { Falas, Palco } from "../Cenas";
import { Retrato } from "../Cenarios";
import { usePausado } from "../Pausa";

/**
 * A MURALHA DE PALHA (refeito em 03/12/2026; era o "trio"): três faixas de bonecos de treino.
 * Cassius segura com o escudo, Octavius dispara a armadilha no X, Helios acende o clarão no
 * escuro. Na história única você joga os três. Lógica em game/historia/minigames/trio.ts.
 */

const TOPO = [0, 34, 68]; // onde começa cada faixa (% da altura)
const ALTURA = 32;
const COR: Record<Heroi, string> = {
  cassius: "#f08c50",
  octavius: "#4ef0dc",
  helios: "#5ab0ff",
};
const ICONE: Record<Heroi, NomeIcone> = {
  cassius: "escudo",
  octavius: "corda",
  helios: "sol",
};
const ACAO: Record<Heroi, string> = {
  cassius: "ESCUDO",
  octavius: "ARMADILHA",
  helios: "CLARÃO",
};
const TECLAS: Record<Heroi, string[]> = {
  cassius: ["a", "1", "q"],
  octavius: ["s", "2", "w"],
  helios: ["d", "3", "e"],
};

/** Um boneco de palha (poste, saco de palha, cabeça com X nos olhos). */
function DesenhoBoneco({ apertado = 0 }: { apertado?: number }) {
  return (
    <svg
      viewBox="0 0 20 32"
      preserveAspectRatio="xMidYMax meet"
      className="h-full w-full overflow-visible"
      shapeRendering="crispEdges"
      aria-hidden
    >
      <rect x="9" y="22" width="2" height="10" fill="#5a3418" />
      <rect x="2" y="12" width="16" height="2" fill="#6a4420" />
      <rect
        x={4 + apertado * 1.5}
        y="10"
        width={12 - apertado * 3}
        height="14"
        fill="#5a3418"
      />
      <rect
        x={5 + apertado * 1.5}
        y="11"
        width={10 - apertado * 3}
        height="12"
        fill="#d8b860"
      />
      {[14, 17, 20].map((y) => (
        <rect
          key={y}
          x={6 + apertado * 1.5}
          y={y}
          width={8 - apertado * 3}
          height="1"
          fill="#a88a40"
        />
      ))}
      <rect x="6" y="2" width="8" height="8" fill="#5a3418" />
      <rect x="7" y="3" width="6" height="6" fill="#e0c878" />
      <rect x="8" y="5" width="1" height="1" fill="#3a2010" />
      <rect x="11" y="5" width="1" height="1" fill="#3a2010" />
      <rect x="8" y="7" width="4" height="1" fill="#3a2010" />
      <rect x="7" y="0" width="1" height="2" fill="#d8b860" />
      <rect x="10" y="0" width="1" height="2" fill="#d8b860" />
      <rect x="12" y="0" width="1" height="2" fill="#d8b860" />
    </svg>
  );
}

/** O X da armadilha, desenhado em pixels (pronto: verde-água; enroscado: vermelho). */
function XPixel({ cor }: { cor: string }) {
  return (
    <svg
      viewBox="0 0 7 7"
      className="h-full w-full"
      shapeRendering="crispEdges"
      aria-hidden
    >
      {[0, 1, 2, 3, 4, 5, 6].map((k) => (
        <g key={k} fill={cor}>
          <rect x={k} y={k} width="1" height="1" />
          <rect x={6 - k} y={k} width="1" height="1" />
        </g>
      ))}
    </svg>
  );
}

/** Os olhinhos no escuro. */
function Olhos({ forte }: { forte: boolean }) {
  return (
    <span className="flex gap-1" style={{ opacity: forte ? 0.95 : 0.3 }}>
      <i className="block h-1.5 w-1.5 bg-[#ffe08a]" />
      <i className="block h-1.5 w-1.5 bg-[#ffe08a]" />
    </span>
  );
}

/** Os pinguinhos de suor (o Cassius cansou). */
function Suor() {
  return (
    <span
      className="pointer-events-none absolute -top-[6%] right-[8%] flex gap-1"
      aria-hidden
    >
      <i className="block h-2 w-1 bg-[#8ad8ff]" />
      <i className="mt-1.5 block h-2 w-1 bg-[#8ad8ff]" />
    </span>
  );
}

function Faixa({
  j,
  k,
  minha,
  escudo,
  parado,
}: {
  j: Jogo;
  k: number;
  minha: boolean;
  escudo: boolean;
  parado: boolean;
}) {
  const quem = FAIXAS[k]!;
  const bs = j.bonecos.filter((b) => b.faixa === k);
  const clarao =
    quem === "helios" ? Math.max(0, 1 - (j.t - j.claraoT) / 0.6) : 0;
  const armou =
    quem === "octavius" ? Math.max(0, 1 - (j.t - j.armadilhaT) / 0.35) : 0;
  const enroscada =
    quem === "octavius" && j.armadilhaPronta - j.t > ARMA_DE_NOVO;
  const pronta = quem === "octavius" && j.t >= j.armadilhaPronta;
  const ofuscado = quem === "helios" && j.claraoPronto - j.t > CLARAO_RECARGA;
  const derrubados = j.avisos.filter(
    (a) => a.tipo === "derrubou" && a.faixa === k && j.t - a.t < 0.7,
  );
  const passou = j.avisos.find(
    (a) => a.tipo === "passou" && a.faixa === k && j.t - a.t < 0.6,
  );
  const mostra = (b: Boneco) => quem !== "helios" || clarao > 0.2 || b.x < 22;
  const segurando = quem === "cassius" && escudo && !j.cansado;
  return (
    <div
      className={`absolute inset-x-[1%] overflow-hidden rounded border-2 ${minha ? "" : "opacity-75"} ${passou ? "tremer-forte" : ""}`}
      style={{
        top: `${TOPO[k]}%`,
        height: `${ALTURA}%`,
        borderColor: COR[quem],
      }}
    >
      {/* o chão */}
      <div
        className="absolute inset-0"
        style={{
          background: quem === "helios" ? "#0a0c14" : "#5a4a30",
          backgroundImage:
            "linear-gradient(90deg, #00000022 2px, transparent 2px)",
          backgroundSize: "36px 100%",
        }}
      />
      {/* o muro de cada faixa */}
      <div className="absolute inset-y-[8%] left-[1%] flex w-[2.5%] flex-col gap-[6%]">
        {Array.from({ length: MURO }, (_, m) => (
          <div
            key={m}
            className={`flex-1 rounded-sm border border-[#2a1408] ${m < j.muros[k]! ? "bg-[#8a5a2a]" : "bg-black/40"}`}
          />
        ))}
      </div>
      {/* a armadilha do Octavius: o alçapão no chão, com o X */}
      {quem === "octavius" && (
        <div
          className="absolute inset-y-[6%]"
          style={{
            left: `${ARMADILHA[0]}%`,
            width: `${ARMADILHA[1] - ARMADILHA[0]}%`,
          }}
        >
          {/* armada: a moldura pisca em volta do alçapão */}
          {pronta && (
            <div className="absolute -inset-x-[3px] -bottom-[3px] top-[calc(52%-3px)] animate-pulse border-[3px] border-[#4ef0dc]" />
          )}
          <div
            className="absolute inset-x-0 bottom-[2%] h-[46%] border-[3px]"
            style={{
              borderColor: enroscada
                ? "#ff5a4a"
                : pronta
                  ? "#4ef0dc"
                  : "#4ef0dc55",
              background: enroscada
                ? "#ff5a4a2a"
                : pronta
                  ? "#4ef0dc33"
                  : "#00000044",
            }}
          >
            <div className="absolute inset-x-[10%] top-1/2 h-[3px] -translate-y-1/2 bg-black/30" />
          </div>
          <div
            className="absolute bottom-[8%] left-1/2 h-[34%] -translate-x-1/2"
            style={{
              aspectRatio: "1",
              opacity: enroscada || pronta ? 1 : 0.45,
            }}
          >
            <XPixel cor={enroscada ? "#ff5a4a" : "#4ef0dc"} />
          </div>
          {/* a corda enroscada (errou: demora para armar) */}
          {enroscada && (
            <div className="absolute bottom-[50%] left-[20%] right-[20%] flex h-[8%] gap-[6%]">
              {[0, 1, 2, 3].map((n) => (
                <i
                  key={n}
                  className="block flex-1 bg-[#c8a060]"
                  style={{ translate: `0 ${n % 2 ? 60 : -60}%` }}
                />
              ))}
            </div>
          )}
          {armou > 0 && (
            <div
              className="absolute inset-x-0 bottom-[2%] bg-[#8a5a2a]"
              style={{
                height: `${armou * 85}%`,
                boxShadow: "inset 0 0 0 2px #3a2010",
              }}
            />
          )}
        </div>
      )}
      {/* o alcance do clarão do Helios */}
      {quem === "helios" && (
        <div
          className="pointer-events-none absolute inset-y-0 left-0"
          style={{
            width: `${CLARAO_ALCANCE}%`,
            background: `linear-gradient(90deg, rgba(255,240,170,${0.06 + clarao * 0.7}), rgba(255,240,170,${0.03 + clarao * 0.35}) 80%, transparent)`,
          }}
        />
      )}
      {/* o herói (o Cassius fica com o escudo encostado onde os bonecos param) */}
      <div
        className="absolute bottom-[3%] h-[94%] transition-transform duration-100"
        style={{
          ...(quem === "cassius"
            ? { right: `${100 - ESCUDO + 3}%` }
            : { left: "5%" }),
          aspectRatio: "0.7",
          maxWidth: "11%",
          translate: segurando
            ? "14% 0"
            : quem === "cassius" && j.cansado
              ? "-8% 6%"
              : "0 0",
          rotate: quem === "cassius" && j.cansado ? "-6deg" : "0deg",
          filter: ofuscado
            ? "brightness(0.55)"
            : segurando
              ? "brightness(1.15)"
              : undefined,
        }}
      >
        <div className={`flex h-full items-end ${segurando ? "tremer-t" : ""}`}>
          {/* o Cassius vira para os bonecos: o escudo fica na frente */}
          <Retrato quem={quem} espelhar={quem === "cassius"} />
        </div>
        {quem === "cassius" && j.cansado && <Suor />}
        {/* o fôlego do escudo */}
        {quem === "cassius" && (
          <div className="absolute -top-[2%] left-[10%] right-[10%] flex h-[6%] gap-[4%] bg-black/60 p-[2%]">
            {[0, 1, 2, 3, 4].map((n) => (
              <i
                key={n}
                className="block flex-1"
                style={{
                  background:
                    j.folego > n / 5 + 0.05
                      ? j.cansado
                        ? "#ff5a4a"
                        : "#4ad46a"
                      : "#ffffff22",
                }}
              />
            ))}
          </div>
        )}
      </div>
      {/* os bonecos */}
      {bs.map((b) => (
        <div
          key={b.id}
          className="absolute bottom-[3%] h-[82%] -translate-x-1/2"
          style={{
            left: `${b.x}%`,
            aspectRatio: "0.62",
            maxWidth: "8%",
            opacity: mostra(b) ? 1 : 0,
          }}
        >
          <DesenhoBoneco
            apertado={quem === "cassius" ? b.contato / SEGURAR_DURA : 0}
          />
          {quem === "cassius" && b.x <= ESCUDO + 0.1 && (
            <div className="absolute -top-[8%] left-0 right-0 h-[7%] min-h-1.5 overflow-hidden bg-black/60">
              <div
                className="h-full bg-[#4ad46a]"
                style={{ width: `${(b.contato / SEGURAR_DURA) * 100}%` }}
              />
              <div
                className="absolute inset-y-0 right-0 bg-[#ff5a4a]"
                style={{ width: `${(b.empurrao / EMPURRA_DURA) * 100}%` }}
              />
            </div>
          )}
        </div>
      ))}
      {/* os olhinhos no escuro (a dica do Helios) */}
      {quem === "helios" &&
        bs
          .filter((b) => !mostra(b))
          .map((b) => (
            <span
              key={`o${b.id}`}
              className="absolute top-[30%] -translate-x-1/2"
              style={{ left: `${b.x}%` }}
            >
              <Olhos forte={Math.floor(j.t * 3 + b.id) % 3 !== 0} />
            </span>
          ))}
      {!parado &&
        derrubados.map((a) => (
          <span
            key={`${a.t}${a.x}`}
            className="pointer-events-none absolute top-[6%] -translate-x-1/2 font-pixel text-[9px]"
            style={{
              left: `${a.x}%`,
              color: COR[quem],
              translate: `-50% ${-(j.t - a.t) * 80}%`,
            }}
          >
            PLOFT!
          </span>
        ))}
    </div>
  );
}

/** O instante da vitória: a muralha de pé (três blocos por faixa) e um letreiro grande. */
function Vitoria({ muros }: { muros: number[] }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/55">
      <div className="flex items-end gap-3">
        {FAIXAS.map((h, k) => (
          <div
            key={h}
            className="surgir flex flex-col-reverse gap-1"
            style={{ animationDelay: `${k * 120}ms` }}
          >
            {Array.from({ length: MURO }, (_, m) => (
              <i
                key={m}
                className="block h-4 w-10 border-2 border-[#2a1408] sm:h-6 sm:w-14"
                style={{ background: m < muros[k]! ? COR[h] : "#ffffff22" }}
              />
            ))}
          </div>
        ))}
      </div>
      <p
        className="surgir rounded bg-black/80 px-4 py-2 font-pixel text-lg text-[#ffe08a] sm:text-2xl"
        style={{ textShadow: "3px 3px 0 #000" }}
      >
        MURALHA DE PÉ!
      </p>
    </div>
  );
}

/** A dica do fim, desenhada: uma faixinha de cada herói mostrando o jeito certo. */
function Dica({ quem, caiu }: { quem: Heroi; caiu: boolean }) {
  return (
    <div
      className="flex items-center gap-2 rounded border-2 px-2 py-1"
      style={{
        borderColor: caiu ? "#ff5a4a" : COR[quem],
        background: quem === "helios" ? "#0a0c14" : "#3a2e1e",
      }}
    >
      <div className="h-10 w-8 shrink-0">
        <div className="flex h-full items-end">
          <Retrato quem={quem} />
        </div>
      </div>
      <div className="relative h-10 w-28">
        {quem === "cassius" && (
          <>
            <div className="absolute bottom-0 left-1 h-9 w-6">
              <DesenhoBoneco apertado={0.7} />
            </div>
            <div className="absolute bottom-3 left-9 right-1 h-2 bg-black/60">
              <div className="h-full w-[80%] bg-[#4ad46a]" />
            </div>
            <span className="absolute left-9 top-0 font-pixel text-[7px] text-[#f08c50]">
              SEGURE
            </span>
          </>
        )}
        {quem === "octavius" && (
          <>
            <div className="absolute bottom-0 left-6 h-3 w-12 border-2 border-[#4ef0dc] bg-[#4ef0dc22]" />
            <div className="absolute bottom-0.5 left-[2.45rem] h-2 w-2">
              <XPixel cor="#4ef0dc" />
            </div>
            <div className="absolute bottom-1 left-8 h-9 w-6">
              <DesenhoBoneco />
            </div>
            <span className="absolute right-0 top-0 flex items-center gap-1 font-pixel text-[7px] text-[#4ef0dc]">
              NO
              <span className="block h-2 w-2">
                <XPixel cor="#4ef0dc" />
              </span>
            </span>
          </>
        )}
        {quem === "helios" && (
          <>
            <div
              className="absolute inset-y-0 left-0 w-16"
              style={{
                background:
                  "linear-gradient(90deg, rgba(255,240,170,0.55), transparent)",
              }}
            />
            <div className="absolute bottom-0 left-5 h-9 w-6">
              <DesenhoBoneco />
            </div>
            <span className="absolute right-3 top-4">
              <Olhos forte />
            </span>
            <span className="absolute left-14 top-0 font-pixel text-[7px] text-[#5ab0ff]">
              PERTO
            </span>
          </>
        )}
      </div>
    </div>
  );
}

export function MuralhaPalha({
  lugar,
  heroi,
  todos,
  antes,
  depois,
  onFim,
}: {
  lugar: Lugar;
  heroi: Falante;
  todos: boolean;
  antes?: Fala[];
  depois: Fala[];
  onFim: () => void;
}) {
  const meu: Heroi = (FAIXAS as string[]).includes(heroi)
    ? (heroi as Heroi)
    : "cassius";
  const controla = (k: number) => todos || FAIXAS[k] === meu;
  const [etapa, setEtapa] = useState<
    "antes" | "jogo" | "ganhou" | "perdeu" | "fim"
  >(antes?.length ? "antes" : "jogo");
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const ent = useRef<Entrada>({
    escudo: false,
    armadilha: false,
    clarao: false,
  });
  const [escudo, setEscudo] = useState(false);
  const pausado = usePausado();
  const [toque, setToque] = useState(false);
  useEffect(
    () =>
      setToque(
        typeof window !== "undefined" &&
          !!window.matchMedia?.("(pointer: coarse)").matches,
      ),
    [],
  );

  const acionar = (quem: Heroi, baixo: boolean) => {
    if (!controla(FAIXAS.indexOf(quem))) return;
    if (quem === "cassius") {
      ent.current.escudo = baixo;
      setEscudo(baixo);
    } else if (baixo)
      ent.current[quem === "octavius" ? "armadilha" : "clarao"] = true;
  };

  useEffect(() => {
    const achar = (k: string) =>
      FAIXAS.find((h) => TECLAS[h].includes(k.toLowerCase()));
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if (
        (ev.target as HTMLElement | null)?.closest?.("button, input, textarea")
      )
        return;
      const h = achar(ev.key);
      if (!h || ev.repeat) return;
      ev.preventDefault();
      desbloquear();
      acionar(h, true);
    };
    const cima = (ev: KeyboardEvent) => {
      const h = achar(ev.key);
      if (h) acionar(h, false);
    };
    window.addEventListener("keydown", baixo);
    window.addEventListener("keyup", cima);
    return () => {
      window.removeEventListener("keydown", baixo);
      window.removeEventListener("keyup", cima);
    };
  });

  useEffect(() => {
    if (etapa !== "jogo" || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const e: Entrada = { ...ent.current };
      FAIXAS.forEach((_, k) => {
        if (!controla(k)) Object.assign(e, automatico(velho, k));
      });
      const novo = passo(velho, e, dt);
      ent.current.armadilha = false;
      ent.current.clarao = false;
      for (const av of novo.avisos) {
        if (
          velho.avisos.some(
            (v) => v.t === av.t && v.tipo === av.tipo && v.faixa === av.faixa,
          )
        )
          continue;
        if (av.tipo === "derrubou")
          tocar(av.faixa === 0 ? "escudoMetal" : "martelo");
        if (av.tipo === "passou") tocar("dano");
        if (av.tipo === "errou") tocar("falha");
        if (av.tipo === "clarao") tocar("esquiva");
        if (av.tipo === "cansou") tocar("cansado");
      }
      setJogo(novo);
      if (novo.fim === "ganhou") {
        tocar("fanfarra");
        setEtapa("ganhou");
        return;
      }
      if (novo.fim === "perdeu") {
        tocar("derrota");
        setEtapa("perdeu");
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  // a vitória: um instante de festa antes das falas
  useEffect(() => {
    if (etapa !== "ganhou") return;
    const id = window.setTimeout(() => setEtapa("fim"), 1500);
    return () => window.clearTimeout(id);
  }, [etapa]);

  const recarga = (quem: Heroi) =>
    quem === "octavius"
      ? Math.max(0, (jogo.armadilhaPronta - jogo.t) / ARMA_DE_NOVO)
      : quem === "helios"
        ? Math.max(0, (jogo.claraoPronto - jogo.t) / CLARAO_RECARGA)
        : 0;

  return (
    <div className="flex flex-col gap-2">
      {etapa !== "fim" && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
            {!toque && "A MURALHA DE PALHA - "}
            {jogo.derrubados}/{ENTRADAS.length}
          </p>
          <span className="inline-flex shrink-0 items-center gap-2">
            {FAIXAS.map((h, k) => (
              <span
                key={h}
                className="inline-flex items-center gap-0.5"
                aria-label={`Muro do ${h}: ${jogo.muros[k]}`}
              >
                {Array.from({ length: MURO }, (_, m) => (
                  <i
                    key={m}
                    className="block h-2.5 w-1.5"
                    style={{
                      background: m < jogo.muros[k]! ? COR[h] : "#ffffff22",
                    }}
                  />
                ))}
              </span>
            ))}
          </span>
        </div>
      )}
      <Palco lugar={lugar}>
        {etapa === "antes" && antes && (
          <Falas falas={antes} onFim={() => setEtapa("jogo")} />
        )}
        {(etapa === "jogo" || etapa === "perdeu" || etapa === "ganhou") && (
          <div className="absolute inset-0 z-[5] bg-[#1a120c]/85">
            <div
              className="absolute inset-x-0"
              style={{
                top: toque ? "max(2.5rem, 6.5%)" : "2.7rem",
                bottom: toque ? "4.4rem" : "2%",
              }}
            >
              {FAIXAS.map((h, k) => (
                <Faixa
                  key={h}
                  j={jogo}
                  k={k}
                  minha={controla(k)}
                  escudo={escudo}
                  parado={etapa !== "jogo"}
                />
              ))}
            </div>
            {!todos && !toque && (
              <p className="pointer-events-none absolute bottom-[1%] left-1/2 -translate-x-1/2 font-pixel text-[7px] text-[#f4e2b4]/70">
                AS OUTRAS FAIXAS SÃO DOS COMPANHEIROS
              </p>
            )}
            {etapa === "ganhou" && <Vitoria muros={jogo.muros} />}
            {etapa === "perdeu" && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-[#0c0a10] p-3 text-center">
                <p className="font-pixel text-sm text-[#ff7a6a] sm:text-base">
                  UMA FAIXA CAIU!
                </p>
                {/* só a faixa que caiu, com o jeito certo desenhado */}
                <div className="flex flex-col gap-1.5 sm:scale-125">
                  {FAIXAS.filter((_, k) => jogo.muros[k]! <= 0).map((h) => (
                    <Dica key={h} quem={h} caiu />
                  ))}
                </div>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    setJogo(novoJogo());
                    acionar("cassius", false);
                    setEtapa("jogo");
                  }}
                  className="pixel-box pixel-hover px-5 py-3 font-pixel text-[11px] text-accent"
                >
                  TENTAR DE NOVO
                </button>
              </div>
            )}
          </div>
        )}
        {etapa === "fim" && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {etapa === "jogo" && (
        <div className="flex items-stretch justify-center gap-2">
          {FAIXAS.map((h, k) =>
            controla(k) ? (
              <button
                key={h}
                type="button"
                aria-label={
                  h === "cassius"
                    ? "Escudo do Cassius (segure)"
                    : h === "octavius"
                      ? "Armadilha do Octavius"
                      : "Clarão do Helios"
                }
                className={`controle-toque relative flex min-w-[5.5rem] flex-1 select-none flex-col items-center justify-center gap-0.5 overflow-hidden rounded-lg border-2 px-2 font-pixel text-[9px] sm:max-w-[16rem] sm:text-[13px] ${h === "cassius" && escudo ? "scale-95 bg-[#f08c50]/45" : "bg-black/55"}`}
                style={{
                  touchAction: "none",
                  minHeight: toque ? "3.5rem" : "3.2rem",
                  borderColor: COR[h],
                  color: COR[h],
                }}
                onPointerDown={(ev) => {
                  ev.preventDefault();
                  ev.currentTarget.setPointerCapture?.(ev.pointerId);
                  desbloquear();
                  acionar(h, true);
                }}
                onPointerUp={() => acionar(h, false)}
                onPointerCancel={() => acionar(h, false)}
                onLostPointerCapture={() => acionar(h, false)}
                onContextMenu={(ev) => ev.preventDefault()}
              >
                <span
                  className="absolute inset-x-0 bottom-0"
                  style={{
                    height: `${Math.min(1, recarga(h)) * 100}%`,
                    background:
                      recarga(h) > 1 || (h === "cassius" && jogo.cansado)
                        ? "#ff5a4a44"
                        : "#ffffff26",
                  }}
                />
                {h === "cassius" && jogo.cansado && (
                  <span className="absolute inset-0 bg-[#ff5a4a33]" />
                )}
                <Icone nome={ICONE[h]} className="w-5 sm:w-7" />
                {ACAO[h]}
                {!toque && (
                  <span className="text-[7px] opacity-70">
                    {TECLAS[h][0]!.toUpperCase()}
                  </span>
                )}
              </button>
            ) : null,
          )}
        </div>
      )}
      {!toque && etapa === "jogo" && (
        <p className="text-center text-[10px] text-muted">
          {todos
            ? "Teclado: A segura o escudo (Cassius) - S dispara a armadilha (Octavius) - D acende o clarão (Helios)"
            : "Teclado: A, S ou D (a sua faixa)"}
        </p>
      )}
    </div>
  );
}
