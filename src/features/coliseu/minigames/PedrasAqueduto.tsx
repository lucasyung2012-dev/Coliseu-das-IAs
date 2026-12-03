import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Fala, Falante, Lugar } from "@/game/historia/roteiro";
import {
  AFUNDA,
  AMANHECER,
  BEIRA,
  LARG_ONDA,
  LINHAS,
  N,
  PATAMAR,
  QUEDA,
  VAO,
  VIDAS,
  alagaEm,
  alturaOnda,
  frente,
  nevoaEm,
  novoJogo,
  passo,
  tipoEm,
  type Dir,
  type Jogo,
  type Tipo,
} from "@/game/historia/minigames/pedras";
import Icone from "@/ui/pixel/Icones";
import { desbloquear } from "@/ui/som";
import { tocar } from "@/ui/somHistoria";
import { LUMEN, PALETA_LUMEN } from "@/ui/pixel/historia5";
import { gradeGladiador } from "@/ui/pixel/sprites";
import { Falas, Palco } from "../Cenas";
import { usePausado } from "../Pausa";
import { DerrotaTreino, SpriteG, VitoriaTreino, paletaDe } from "./PixelTreino";

/**
 * AS PEDRAS DO AQUEDUTO (novo em 03/12/2026). O canal em cima dos arcos, visto de cima: três
 * fileiras de pedras, as ondas descendo da direita, o arco quebrado com a cachoeira no meio e o céu
 * clareando lá em cima. Toque do lado para onde o Helios pula (ou use as setas).
 * Lógica em game/historia/minigames/pedras.ts.
 *
 * Um <svg> só, em pixels de arte: altura 180, a largura acompanha a tela. Cada pedra é um quadrado
 * de 32 (no celular deitado, mais de um dedo de largura).
 */
const VH = 180;
const CEL = 32;
const Y_AGUA = 48; // onde começa a água (embaixo da mureta de cima)
const Y_FUNDO = Y_AGUA + LINHAS * CEL; // a mureta de baixo
const PALETA_HELIOS = paletaDe("gemini");
const HELIOS = gradeGladiador("gemini");
const xc = (c: number) => c * CEL + CEL / 2; // o meio da coluna
const yl = (l: number) => Y_AGUA + l * CEL + CEL / 2;

/** A proporção da caixa do jogo (a largura do <svg> acompanha a tela). Ref de callback: a caixa só aparece no jogo. */
function useTamanho() {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const [ar, setAr] = useState(1.8);
  useEffect(() => {
    if (!el) return;
    const medir = () =>
      el.clientHeight > 0 && setAr(el.clientWidth / el.clientHeight);
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  return [setEl, ar] as const;
}

/** Mistura duas cores (#rrggbb) em degraus (pixel: sem gradiente liso). */
function misturar(a: string, b: string, f: number) {
  const k = Math.round(Math.max(0, Math.min(1, f)) * 6) / 6;
  const p = (s: string, i: number) =>
    parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  const c = [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * k));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/** Uma pedra vista de cima (em pixel). `afunda` 0..1: o quanto já desceu. `molhada`: a onda por cima. */
function PedraPx({
  tipo,
  x,
  y,
  afunda = 0,
  molhada,
}: {
  tipo: Tipo;
  x: number;
  y: number;
  afunda?: number;
  molhada: boolean;
}) {
  const r: ReactNode[] = [];
  const R = (
    k: string,
    rx: number,
    ry: number,
    w: number,
    h: number,
    cor: string,
  ) =>
    r.push(
      <rect key={k} x={x + rx} y={y + ry} width={w} height={h} fill={cor} />,
    );
  if (tipo === "alta") {
    // pedra alta: grande, com a face de lado aparecendo embaixo (fica fora d'água)
    R("s", -12, -6, 24, 18, "#1a2a3a");
    R("f", -12, 2, 24, 8, "#5a5a62");
    R("f2", -11, 9, 22, 2, "#3a3a42");
    R("t", -12, -10, 24, 13, "#a8a49a");
    R("t2", -10, -12, 20, 2, "#a8a49a");
    R("l", -10, -10, 20, 2, "#d8d4c8");
    R("l2", -12, -8, 2, 9, "#c8c4b8");
    R("p1", 3, -6, 4, 2, "#8a867c");
    R("p2", -6, -3, 3, 1, "#8a867c");
  } else if (tipo === "limo") {
    // média, verde e brilhando de molhada (escorrega)
    R("s", -10, -5, 20, 13, "#16303a");
    R("f", -10, 1, 20, 5, "#2a5a2a");
    R("t", -10, -8, 20, 10, "#4a8a3a");
    R("t2", -8, -9, 16, 1, "#4a8a3a");
    R("m1", -7, -6, 5, 2, "#7ac85a");
    R("m2", 2, -4, 6, 2, "#7ac85a");
    R("b1", -4, -8, 2, 1, "#d8ffd0");
    R("b2", 5, -7, 1, 1, "#d8ffd0");
    R("d", -2, -2, 4, 2, "#2a6a2a");
  } else if (tipo === "afunda") {
    // a pedra rachada: marrom, com rachaduras; afundando, desce e borbulha
    const d = Math.round(afunda * 6);
    R("s", -10, -4 + d, 20, 10 - d, "#16303a");
    R("t", -10, -7 + d, 20, 9, afunda > 0.6 ? "#6a5040" : "#8a6a4a");
    R("l", -9, -7 + d, 18, 1, "#b08a5a");
    R("r1", -3, -6 + d, 1, 3, "#3a2414");
    R("r2", -2, -3 + d, 1, 2, "#3a2414");
    R("r3", 3, -6 + d, 1, 2, "#3a2414");
    R("r4", 4, -4 + d, 2, 1, "#3a2414");
    if (afunda > 0.05)
      [-8, 7, -1].forEach((bx, i) => {
        const by = ((Math.floor(afunda * 20) + i * 3) % 5) - 9;
        R(`b${i}`, bx, by + 6, 2, 2, "#cfefff");
      });
  } else if (tipo === "baixa") {
    // baixa: quase no nível da água, com a marola em volta
    R("m", -12, -4, 24, 9, "#2a6a8a");
    R("t", -10, -5, 20, 8, "#6a6a70");
    R("l", -9, -5, 18, 1, "#8a8a92");
    R("p", 2, -2, 4, 2, "#56565c");
  }
  return (
    <g>
      {r}
      {molhada && (
        <rect
          x={x - 13}
          y={y - 12}
          width={26}
          height={22}
          fill="#7ac8f0"
          opacity={0.75}
        />
      )}
    </g>
  );
}

/** O Helios (pequeno, visto de cima à moda dos mapas), com a Lumen voando junto. */
function HeliosPx({
  x,
  y,
  t,
  voando,
}: {
  x: number;
  y: number;
  t: number;
  voando: boolean;
}) {
  return (
    <g>
      <rect
        x={x - 8}
        y={y + 2}
        width={16}
        height={4}
        fill="#000"
        opacity={0.3}
      />
      <SpriteG
        grade={HELIOS}
        paleta={PALETA_HELIOS}
        x={x - 12.6}
        y={y - 27}
        escala={0.55}
      />
      <SpriteG
        grade={LUMEN}
        paleta={PALETA_LUMEN}
        x={x + 6}
        y={y - 34 + (voando ? 0 : Math.floor(t * 4) % 2)}
        escala={0.55}
      />
    </g>
  );
}

export function PedrasAqueduto({
  lugar,
  antes,
  depois,
  onFim,
}: {
  lugar: Lugar;
  heroi?: Falante;
  antes?: Fala[];
  depois: Fala[];
  onFim: () => void;
}) {
  const [etapa, setEtapa] = useState<
    "antes" | "jogo" | "perdeu" | "venceu" | "fim"
  >(antes?.length ? "antes" : "jogo");
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  const pedido = useRef<{ d: Dir; t: number } | null>(null);
  const causa = useRef<Causa>("levado");
  const camRef = useRef<number | null>(null);
  const pausado = usePausado();
  const [caixa, ar] = useTamanho();
  const toque =
    typeof window !== "undefined" &&
    window.matchMedia?.("(pointer: coarse)").matches;

  const pedir = (d: Dir) => {
    desbloquear();
    pedido.current = { d, t: performance.now() };
  };

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      if (
        (ev.target as HTMLElement | null)?.closest?.("button, input, textarea")
      )
        return;
      if (ev.repeat) return;
      const k = ev.key.toLowerCase();
      const d: Dir | null =
        k === "arrowright" || k === "d"
          ? "dir"
          : k === "arrowleft" || k === "a"
            ? "esq"
            : k === "arrowup" || k === "w"
              ? "cima"
              : k === "arrowdown" || k === "s"
                ? "baixo"
                : null;
      if (!d) return;
      ev.preventDefault();
      pedir(d);
    };
    window.addEventListener("keydown", baixo);
    return () => window.removeEventListener("keydown", baixo);
  }, []);

  useEffect(() => {
    if (etapa !== "jogo" || pausado) return;
    let id = 0;
    let t0 = performance.now();
    let perdeuEm = 0;
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      if (perdeuEm) {
        const extra = (agora - perdeuEm) / 1000;
        setJogo({ ...jogoRef.current, t: jogoRef.current.t + extra });
        if (extra > 0.9) {
          setEtapa("perdeu");
          return;
        }
        id = requestAnimationFrame(quadro);
        return;
      }
      const velho = jogoRef.current;
      // o toque guardado vale por um instante (dá para tocar ainda no ar)
      const p =
        pedido.current && agora - pedido.current.t < 260
          ? pedido.current.d
          : null;
      const livre = !velho.pulo && !velho.caindo;
      const novo = passo(velho, livre ? p : null, dt);
      if (livre && p) pedido.current = null;
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if (av.tipo === "pulo") tocar("esquiva");
        if (av.tipo === "limo") tocar("finta");
        if (av.tipo === "ronco") tocar("pesada");
        if (av.tipo === "onda") tocar("onda");
        if (av.tipo === "chegou-arco") tocar("selecionar");
        if (
          av.tipo === "levado" ||
          av.tipo === "afundou" ||
          av.tipo === "escorregou" ||
          av.tipo === "caiu-vao"
        ) {
          tocar("dano");
          causa.current =
            av.tipo === "levado" && novo.caindo?.grande
              ? "levado-grande"
              : av.tipo;
        }
        if (av.tipo === "amanheceu") causa.current = "amanheceu";
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === "ganhou") {
        tocar("fanfarra");
        setEtapa("venceu");
        return;
      }
      if (novo.fim === "perdeu") {
        tocar("derrota");
        perdeuEm = agora;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  const j = jogo;
  const W = Math.round(VH * ar);
  // onde o Helios está (no ar, faz o arco do pulo)
  let hx = xc(j.pos.c);
  let hy = yl(j.pos.l);
  let alto = 0;
  if (j.pulo) {
    const f = Math.min(1, (j.t - j.pulo.t0) / j.pulo.dur);
    hx = xc(j.pulo.de.c) + (xc(j.pulo.para.c) - xc(j.pulo.de.c)) * f;
    hy = yl(j.pulo.de.l) + (yl(j.pulo.para.l) - yl(j.pulo.de.l)) * f;
    alto = Math.sin(f * Math.PI) * (j.pulo.dur > 0.4 ? 16 : 7);
  }
  let quedaF = 0;
  if (j.caindo) {
    quedaF = Math.min(1, (j.t - j.caindo.t) / QUEDA);
    hx = xc(j.caindo.onde.c);
    hy = yl(j.caindo.onde.l);
    if (j.caindo.por === "levado") hx -= quedaF * CEL * 2.2;
  }
  const alvo = Math.max(-CEL * 2.6, hx - W * 0.26);
  if (camRef.current === null || etapa !== "jogo") camRef.current = alvo;
  camRef.current += (alvo - camRef.current) * 0.15;
  const camX = Math.round(camRef.current);
  const c0 = Math.floor(camX / CEL) - 1;
  const c1 = Math.ceil((camX + W) / CEL) + 1;
  const dia = Math.min(1, j.t / AMANHECER);
  const nev = nevoaEm(j, j.t);
  const fimJogo = etapa === "venceu";
  const agua = misturar("#1a3a6a", "#2a6a8a", dia);
  const aguaClara = misturar("#2a5a8a", "#5aa8c8", dia);

  // o céu lá em cima: noite azul que vira laranja; o sol sobe atrás dos montes; o Templo ao longe
  const ceu = [
    misturar("#0a1030", "#4a6aa8", dia),
    misturar("#141a40", "#e88a4a", dia),
    misturar("#1a2048", "#ffc86a", dia),
  ];
  const solY = 40 - dia * 26;

  const colunas: ReactNode[] = [];
  for (let c = c0; c <= c1; c++) {
    const x0 = c * CEL;
    if (c >= 0 && c < N && VAO.includes(c)) {
      // o vão: a cachoeira caindo no escuro
      colunas.push(
        <g key={`v${c}`}>
          <rect x={x0} y={Y_AGUA - 14} width={CEL} height={VH} fill="#05070e" />
          {Array.from({ length: 6 }, (_, i) => (
            <rect
              key={i}
              x={x0 + 2 + i * 5}
              y={Y_AGUA - 14 + ((j.t * 120 + i * 37) % 30) - 10}
              width={2}
              height={14}
              fill={i % 2 ? "#8ac8f0" : "#cfefff"}
              opacity={0.7}
            />
          ))}
          {Array.from({ length: 6 }, (_, i) => (
            <rect
              key={`b${i}`}
              x={x0 + 4 + i * 5}
              y={Y_AGUA + 40 + ((j.t * 140 + i * 53) % 60)}
              width={1}
              height={10}
              fill="#8ac8f0"
              opacity={0.5}
            />
          ))}
        </g>,
      );
      continue;
    }
    const margem = c < 0 || c >= N;
    const arco = c === BEIRA || c === PATAMAR;
    // as muretas do canal (blocos de pedra) em cima e embaixo
    colunas.push(
      <g key={`m${c}`}>
        <rect x={x0} y={Y_AGUA - 14} width={CEL} height={14} fill="#8a7a62" />
        <rect x={x0} y={Y_AGUA - 14} width={CEL} height={2} fill="#b8a888" />
        <rect
          x={x0 + (c % 2 ? 0 : 16)}
          y={Y_AGUA - 12}
          width={1}
          height={12}
          fill="#5a4c3a"
        />
        <rect x={x0} y={Y_AGUA - 2} width={CEL} height={2} fill="#4a3e30" />
        <rect x={x0} y={Y_FUNDO} width={CEL} height={12} fill="#7a6a54" />
        <rect x={x0} y={Y_FUNDO} width={CEL} height={2} fill="#5a4c3a" />
        <rect
          x={x0 + (c % 2 ? 16 : 0)}
          y={Y_FUNDO + 2}
          width={1}
          height={10}
          fill="#5a4c3a"
        />
        {/* o arco embaixo do canal (o aqueduto de pé) */}
        <rect x={x0} y={Y_FUNDO + 12} width={CEL} height={VH} fill="#5a4a3a" />
        <rect x={x0} y={Y_FUNDO + 12} width={CEL} height={1} fill="#3a2e22" />
        <rect
          x={x0 + (c % 2 ? 10 : 24)}
          y={Y_FUNDO + 13}
          width={1}
          height={8}
          fill="#3a2e22"
        />
        {c % 3 === 1 && (
          <g>
            {/* o vão do arco: lá embaixo, a cidade ainda dormindo */}
            <rect
              x={x0 + 4}
              y={Y_FUNDO + 20}
              width={CEL - 8}
              height={VH}
              fill={ceu[0]}
            />
            <rect
              x={x0 + 7}
              y={Y_FUNDO + 17}
              width={CEL - 14}
              height={3}
              fill={ceu[0]}
            />
            <rect
              x={x0 + 4}
              y={Y_FUNDO + 30}
              width={CEL - 8}
              height={VH}
              fill={misturar("#0c0a18", "#3a2a3a", dia)}
            />
            <rect
              x={x0 + 8 + (c % 4)}
              y={Y_FUNDO + 32}
              width={2}
              height={2}
              fill="#ffb84a"
              opacity={1 - dia * 0.8}
            />
            <rect
              x={x0 + 18 - (c % 3)}
              y={Y_FUNDO + 36}
              width={2}
              height={2}
              fill="#ffb84a"
              opacity={1 - dia * 0.8}
            />
          </g>
        )}
      </g>,
    );
    if (margem || arco) {
      // a margem e o alto do arco: chão de pedra firme
      colunas.push(
        <g key={`p${c}`}>
          <rect
            x={x0}
            y={Y_AGUA}
            width={CEL}
            height={LINHAS * CEL}
            fill={arco ? "#9a8a6a" : "#7a6a52"}
          />
          {Array.from({ length: 6 }, (_, i) => (
            <rect
              key={i}
              x={x0 + ((i * 11 + c * 7) % 28)}
              y={Y_AGUA + 4 + i * 16}
              width={4 + (i % 2) * 3}
              height={1}
              fill="#5a4c3a"
            />
          ))}
          <rect
            x={x0}
            y={Y_AGUA}
            width={1}
            height={LINHAS * CEL}
            fill="#5a4c3a"
          />
          {c === BEIRA && (
            <rect
              x={x0 + CEL - 3}
              y={Y_AGUA}
              width={3}
              height={LINHAS * CEL}
              fill="#3a2e22"
            />
          )}
          {c === PATAMAR && (
            <rect
              x={x0}
              y={Y_AGUA}
              width={3}
              height={LINHAS * CEL}
              fill="#3a2e22"
            />
          )}
        </g>,
      );
      continue;
    }
    // a água correndo para a esquerda
    colunas.push(
      <g key={`a${c}`}>
        <rect x={x0} y={Y_AGUA} width={CEL} height={LINHAS * CEL} fill={agua} />
        {Array.from({ length: 6 }, (_, i) => {
          const fx = (((c * 13 + i * 19 - j.t * 34) % CEL) + CEL) % CEL;
          return (
            <rect
              key={i}
              x={x0 + fx}
              y={Y_AGUA + 6 + i * 16}
              width={6}
              height={1}
              fill={aguaClara}
            />
          );
        })}
      </g>,
    );
  }
  // as pedras
  const pedras: ReactNode[] = [];
  for (let c = Math.max(0, c0); c <= Math.min(N - 1, c1); c++)
    for (let l = 0; l < LINHAS; l++) {
      const t = tipoEm(j, c, l);
      if (!t || t === "margem" || t === "arco") continue;
      const emCima = !j.pulo && !j.caindo && j.pos.c === c && j.pos.l === l;
      const afundou =
        j.caindo?.por === "afundou" &&
        j.caindo.onde.c === c &&
        j.caindo.onde.l === l;
      const af =
        t === "afunda"
          ? afundou
            ? 1
            : emCima
              ? Math.min(1, j.pisou / AFUNDA)
              : 0
          : 0;
      pedras.push(
        <PedraPx
          key={`${c}-${l}`}
          tipo={t}
          x={xc(c)}
          y={yl(l)}
          afunda={af}
          molhada={!!alagaEm(j, c, l, j.t)}
        />,
      );
    }
  // a espuma das ondas (as grandes, depois do arco, são mais altas e mais escuras na frente)
  const espuma: ReactNode[] = [];
  j.ondas.forEach((o, i) => {
    const xf = frente(o, j.t);
    if (xf > c1 + 2 || xf + LARG_ONDA < c0 - 1) return;
    for (let c = Math.floor(xf); c <= Math.ceil(xf + LARG_ONDA); c++) {
      if (
        c < c0 ||
        c > c1 ||
        VAO.includes(c) ||
        c === BEIRA ||
        c === PATAMAR ||
        c < 0 ||
        c >= N
      )
        continue;
      const a0 = Math.max(xf, c) * CEL;
      const a1 = Math.min(xf + LARG_ONDA, c + 1) * CEL;
      if (a1 <= a0) continue;
      const grande = alturaOnda(o, c) === 2;
      espuma.push(
        <g key={`${i}-${c}`}>
          <rect
            x={a0}
            y={Y_AGUA}
            width={a1 - a0}
            height={LINHAS * CEL}
            fill={grande ? "#4a9ad0" : "#5aaad8"}
            opacity={grande ? 0.55 : 0.4}
          />
          {Array.from({ length: 12 }, (_, k) => {
            const yy = Y_AGUA + 2 + k * 8;
            const xx = xf * CEL + ((k * 5) % 4) - (grande ? 2 : 0);
            return xx >= a0 - 4 && xx <= a1 ? (
              <rect
                key={k}
                x={xx}
                y={yy}
                width={grande ? 6 : 4}
                height={grande ? 4 : 3}
                fill="#f0faff"
              />
            ) : null;
          })}
          {grande &&
            Array.from({ length: 12 }, (_, k) => {
              const xx = xf * CEL + 6 + ((k * 7) % 6);
              return xx >= a0 && xx <= a1 ? (
                <rect
                  key={`g${k}`}
                  x={xx}
                  y={Y_AGUA + 4 + k * 8}
                  width={3}
                  height={2}
                  fill="#cfefff"
                />
              ) : null;
            })}
        </g>,
      );
    }
  });
  // a névoa da cachoeira: ronca (fumacinha) e sobe (nuvem branca em cima do vão)
  const xv = VAO[0]! * CEL;
  const nevoa =
    nev.fase === "calma" ? null : (
      <g>
        {Array.from({ length: nev.fase === "ronco" ? 5 : 22 }, (_, i) => {
          const s =
            nev.fase === "ronco"
              ? 3 + nev.p * 3
              : 8 + Math.sin(nev.p * Math.PI) * 6;
          const px = xv - 8 + ((i * 23) % (CEL * 2 + 16));
          const py =
            Y_AGUA +
            LINHAS * CEL -
            ((i * 17 + (nev.fase === "ronco" ? nev.p * 30 : 50 + nev.p * 40)) %
              (LINHAS * CEL + 20));
          return (
            <rect
              key={i}
              x={Math.round(px)}
              y={Math.round(py)}
              width={Math.round(s)}
              height={Math.round(s)}
              fill="#eef6ff"
              opacity={nev.fase === "ronco" ? 0.55 : 0.85}
            />
          );
        })}
      </g>
    );

  // tocar na tela: o lado para onde o Helios pula (pelo maior deslocamento até o dedo)
  const tocarTela = (ev: React.PointerEvent<HTMLDivElement>) => {
    if (etapa !== "jogo") return;
    ev.preventDefault();
    const r = ev.currentTarget.getBoundingClientRect();
    const s = r.height / VH;
    const wx = camX + (ev.clientX - r.left) / s;
    const wy = (ev.clientY - r.top) / s;
    const dx = wx - hx;
    const dy = wy - hy;
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
    pedir(
      Math.abs(dx) >= Math.abs(dy)
        ? dx > 0
          ? "dir"
          : "esq"
        : dy > 0
          ? "baixo"
          : "cima",
    );
  };

  const morreu = etapa === "perdeu";
  const quedaVisivel =
    j.caindo && (j.caindo.por === "levado" ? quedaF < 0.8 : quedaF < 0.5);

  return (
    <div className="flex flex-col gap-2">
      {etapa !== "antes" && etapa !== "fim" && (
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
            AS PEDRAS
            {/* o sol subindo: quanto falta para amanhecer */}
            <span
              className="inline-flex items-center gap-1"
              aria-label="O sol está nascendo"
            >
              <Icone nome="sol" className="inline-block w-3.5" />
              <span className="relative inline-block h-1.5 w-12 bg-[#1a2048]">
                <span
                  className="absolute inset-y-0 left-0 bg-[#ffb84a]"
                  style={{ width: `${dia * 100}%` }}
                />
              </span>
            </span>
          </p>
          <span
            className="inline-flex items-center gap-0.5"
            aria-label={`Vidas: ${j.vidas} de ${VIDAS}`}
          >
            {Array.from({ length: VIDAS }, (_, k) => (
              <span
                key={k}
                className={k < j.vidas ? "" : "opacity-25 grayscale"}
              >
                <Icone
                  nome="coracao"
                  className="inline-block w-3.5 align-middle"
                />
              </span>
            ))}
          </span>
        </div>
      )}
      <Palco
        lugar={lugar}
        className={j.caindo && j.t - j.caindo.t < 0.3 ? "tremer" : ""}
      >
        {etapa === "antes" && antes && (
          <Falas falas={antes} onFim={() => setEtapa("jogo")} />
        )}
        {(etapa === "jogo" || morreu || fimJogo) && (
          <div
            ref={caixa}
            className="absolute inset-0 z-[5] touch-none overflow-hidden bg-black"
            style={{ containerType: "size" }}
            onPointerDown={tocarTela}
          >
            <svg
              viewBox={`${camX} 0 ${W} ${VH}`}
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 h-full w-full"
              shapeRendering="crispEdges"
              aria-hidden
            >
              {/* o céu em faixas, o sol e os montes com o Templo lá longe (andam devagar) */}
              <rect x={camX} y={0} width={W} height={12} fill={ceu[0]} />
              <rect x={camX} y={12} width={W} height={10} fill={ceu[1]} />
              <rect x={camX} y={22} width={W} height={14} fill={ceu[2]} />
              {dia < 0.7 &&
                Array.from({ length: 14 }, (_, i) => (
                  <rect
                    key={i}
                    x={camX + ((i * 71) % W)}
                    y={2 + ((i * 13) % 16)}
                    width={1}
                    height={1}
                    fill="#ffffff"
                    opacity={1 - dia * 1.4}
                  />
                ))}
              <g>
                <rect
                  x={camX + W * 0.78 - 7}
                  y={solY}
                  width={14}
                  height={14}
                  fill="#ffd86a"
                />
                <rect
                  x={camX + W * 0.78 - 9}
                  y={solY + 3}
                  width={18}
                  height={8}
                  fill="#ffd86a"
                />
                <rect
                  x={camX + W * 0.78 - 4}
                  y={solY + 2}
                  width={5}
                  height={3}
                  fill="#fff4c0"
                />
              </g>
              {Array.from({ length: Math.ceil(W / 40) + 2 }, (_, i) => {
                const px = camX - ((camX * 0.3) % 40) + i * 40 - 40;
                return (
                  <rect
                    key={i}
                    x={px}
                    y={26 + ((i * 7 + Math.floor((camX * 0.3) / 40)) % 3) * 2}
                    width={40}
                    height={20}
                    fill={misturar("#141830", "#5a4a5a", dia)}
                  />
                );
              })}
              {/* o Templo de Apolo, cada vez mais perto */}
              <g
                transform={`translate(${camX + W * 0.55 - (camX + CEL * 3) * 0.06} 18)`}
              >
                <rect
                  x={0}
                  y={6}
                  width={30}
                  height={2}
                  fill={misturar("#2a2a48", "#8a7a8a", dia)}
                />
                <rect
                  x={4}
                  y={2}
                  width={22}
                  height={4}
                  fill={misturar("#2a2a48", "#8a7a8a", dia)}
                />
                {[2, 8, 14, 20, 26].map((cx) => (
                  <rect
                    key={cx}
                    x={cx}
                    y={8}
                    width={2}
                    height={10}
                    fill={misturar("#2a2a48", "#9a8a9a", dia)}
                  />
                ))}
                <rect
                  x={0}
                  y={18}
                  width={30}
                  height={2}
                  fill={misturar("#2a2a48", "#8a7a8a", dia)}
                />
              </g>
              {colunas}
              {pedras}
              {espuma}
              {nevoa}
              {/* o Helios (no pulo, mais alto e com a sombra embaixo) */}
              {!morreu && (!j.caindo || quedaVisivel) && (
                <g
                  opacity={j.caindo ? 1 - quedaF : 1}
                  transform={
                    j.caindo && j.caindo.por !== "levado"
                      ? `translate(0 ${quedaF * 18})`
                      : undefined
                  }
                >
                  {alto > 0 && (
                    <rect
                      x={hx - 7}
                      y={hy + 3}
                      width={14}
                      height={3}
                      fill="#000"
                      opacity={0.3}
                    />
                  )}
                  <HeliosPx x={hx} y={hy - alto} t={j.t} voando={alto > 0} />
                </g>
              )}
              {/* o respingo de quem caiu */}
              {j.caindo && quedaF < 0.7 && (
                <g>
                  {Array.from({ length: 8 }, (_, i) => {
                    const ang = (i / 8) * Math.PI * 2;
                    return (
                      <rect
                        key={i}
                        x={Math.round(hx + Math.cos(ang) * quedaF * 22)}
                        y={Math.round(
                          hy + Math.sin(ang) * quedaF * 12 - quedaF * 6,
                        )}
                        width={3}
                        height={3}
                        fill="#cfefff"
                      />
                    );
                  })}
                </g>
              )}
              {/* no comecinho, a setinha: para lá */}
              {etapa === "jogo" &&
                j.pos.c === -1 &&
                !j.caindo &&
                !j.pulo &&
                j.t < 6 && (
                  <g className="piscar">
                    <rect
                      x={hx + 12}
                      y={hy - 2}
                      width={8}
                      height={3}
                      fill="#f2c14e"
                    />
                    <rect
                      x={hx + 20}
                      y={hy - 5}
                      width={2}
                      height={9}
                      fill="#f2c14e"
                    />
                    <rect
                      x={hx + 22}
                      y={hy - 3}
                      width={2}
                      height={5}
                      fill="#f2c14e"
                    />
                  </g>
                )}
            </svg>
            {fimJogo && (
              <VitoriaTreino
                titulo="DO OUTRO LADO!"
                onFim={() => setEtapa("fim")}
              />
            )}
            {morreu && (
              <DerrotaTreino
                titulo={TITULO[causa.current]}
                linha={LINHA[causa.current]}
                desenho={<DicaPedras causa={causa.current} />}
                onDeNovo={() => {
                  const nj = novoJogo();
                  jogoRef.current = nj;
                  camRef.current = null;
                  pedido.current = null;
                  setJogo(nj);
                  setEtapa("jogo");
                }}
              />
            )}
          </div>
        )}
        {etapa === "fim" && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {!toque && etapa === "jogo" && (
        <p className="text-center text-[10px] text-muted">
          Setas (ou clique do lado): pular de pedra em pedra
        </p>
      )}
    </div>
  );
}

/** Por que perdeu: a onda pequena (cobre a pedra baixa), a grande (cobre até o limo), a pedra, o limo, o vão ou o sol. */
type Causa =
  | "levado"
  | "levado-grande"
  | "afundou"
  | "escorregou"
  | "caiu-vao"
  | "amanheceu";
const TITULO: Record<Causa, string> = {
  levado: "A ONDA LEVOU",
  "levado-grande": "A ONDA GRANDE LEVOU",
  afundou: "A PEDRA AFUNDOU",
  escorregou: "ESCORREGOU NO LIMO",
  "caiu-vao": "CAIU NA CACHOEIRA",
  amanheceu: "O SOL NASCEU",
};
const LINHA: Record<Causa, string> = {
  levado: "A ONDA COBRE A PEDRA BAIXA. ESPERE NA ALTA.",
  "levado-grande": "A ONDA GRANDE COBRE ATÉ O LIMO. SÓ A ALTA FICA SECA.",
  afundou: "PEDRA RACHADA: NÃO PARE NELA.",
  escorregou: "O LIMO ESCORREGA MAIS UMA PEDRA.",
  "caiu-vao": "PULE O VÃO DEPOIS DA NÉVOA.",
  amanheceu: "NÃO ESPERE DEMAIS: O CÉU ESTÁ OLHANDO.",
};

/** O desenho da dica na derrota. */
function DicaPedras({ causa }: { causa: Causa }) {
  return (
    <svg
      viewBox="0 0 96 40"
      className="h-[30cqh] w-auto"
      shapeRendering="crispEdges"
      aria-hidden
    >
      <rect x={0} y={4} width={96} height={34} fill="#1a3a6a" />
      {(causa === "levado" || causa === "levado-grande") && (
        <g>
          <PedraPx
            tipo={causa === "levado" ? "baixa" : "limo"}
            x={22}
            y={22}
            molhada
          />
          <PedraPx tipo="alta" x={56} y={22} molhada={false} />
          <rect x={72} y={4} width={4} height={34} fill="#f0faff" />
          <rect
            x={76}
            y={4}
            width={20}
            height={34}
            fill="#5aaad8"
            opacity={0.5}
          />
          <g transform="translate(56 18)">
            <SpriteG
              grade={HELIOS}
              paleta={PALETA_HELIOS}
              x={-8}
              y={-19}
              escala={0.36}
            />
          </g>
        </g>
      )}
      {causa === "afundou" && (
        <g>
          <PedraPx tipo="afunda" x={30} y={22} afunda={0.8} molhada={false} />
          <PedraPx tipo="alta" x={66} y={22} molhada={false} />
        </g>
      )}
      {causa === "escorregou" && (
        <g>
          <PedraPx tipo="baixa" x={16} y={22} molhada={false} />
          <PedraPx tipo="limo" x={48} y={22} molhada={false} />
          <rect x={64} y={14} width={14} height={2} fill="#ff5a4a" />
          <rect x={76} y={11} width={2} height={8} fill="#ff5a4a" />
          <rect x={78} y={13} width={2} height={4} fill="#ff5a4a" />
        </g>
      )}
      {causa === "caiu-vao" && (
        <g>
          <rect x={0} y={4} width={30} height={34} fill="#9a8a6a" />
          <rect x={66} y={4} width={30} height={34} fill="#9a8a6a" />
          <rect x={30} y={4} width={36} height={34} fill="#05070e" />
          {[34, 42, 50, 58].map((x) => (
            <rect
              key={x}
              x={x}
              y={8 + (x % 3) * 6}
              width={2}
              height={12}
              fill="#8ac8f0"
            />
          ))}
          {[36, 46, 54].map((x, i) => (
            <rect
              key={x}
              x={x}
              y={10 + i * 7}
              width={8}
              height={8}
              fill="#eef6ff"
              opacity={0.85}
            />
          ))}
        </g>
      )}
      {causa === "amanheceu" && (
        <g>
          <rect x={0} y={4} width={96} height={14} fill="#e88a4a" />
          <rect x={40} y={8} width={16} height={12} fill="#ffd86a" />
          <rect x={0} y={18} width={96} height={20} fill="#1a3a6a" />
        </g>
      )}
    </svg>
  );
}
