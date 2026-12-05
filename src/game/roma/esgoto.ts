import type { CoisaRoma, Passagem, PessoaRoma } from './romaNova';

export function montarEsgoto(_baixo: Uint8Array, _rua: Uint8Array): { passagens: Passagem[]; coisas: CoisaRoma[]; pessoas: PessoaRoma[]; tira: string[] } {
  return { passagens: [], coisas: [], pessoas: [], tira: [] };
}
