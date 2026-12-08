/**
 * Onde o ponteiro do mostrador do elevador estava quando o gladiador partiu (08/12/2026). O painel guarda o
 * andar de onde partiu; no andar novo, o elevador em 3D começa com o ponteiro lá e anda até o andar de
 * chegada, e só então as portas abrem (moveis3d/elevador.ts). Fica fora do 3D para o painel não carregar o
 * three.js.
 */
export const ponteiroGuardado = new Map<string, number>();
/** Guarda o andar de onde o elevador partiu. */
export const guardarPonteiro = (id: string, k: number) => ponteiroGuardado.set(id, k);
