/**
 * A SAÍDA PELO PORTÃO (as Ondas do Coliseu, 07/12/2026, o Lucas: "uma animação para todos os inimigos saindo.
 * Faz uma animação para cada um").
 * Quando a onda entra, cada inimigo sai do portão do seu jeito, e cada um tem uma combinação só dele:
 * - o JEITO de sair (marchando, correndo, rastejando, voando, saltando, da sombra, subindo pelo alçapão...);
 * - o GESTO quando chega (ergue a arma, ruge, faz a saudação, bate no peito, gargalha...);
 * - o EFEITO em volta (brasas, faíscas, água, poeira, estrelas apagando, moedas, pedrinhas...).
 * Nenhum dos 96 tem a mesma combinação (o teste confere).
 */
export type JeitoDeSair = 'marcha' | 'corre' | 'rasteja' | 'voa' | 'salta' | 'sombra' | 'pesado' | 'flutua' | 'alcapao' | 'estatua' | 'gira' | 'desliza' | 'cambaleia';
export type GestoDeChegada = 'ergue' | 'ruge' | 'sauda' | 'gira' | 'peito' | 'pula' | 'aponta' | 'gargalha' | 'escudo' | 'estica' | 'treme' | 'pose' | 'cheira' | 'mostra';
export type EfeitoDeSaida = 'poeira' | 'faisca' | 'vapor' | 'estrela' | 'agua' | 'brasa' | 'fumaca' | 'pedra' | 'luz' | 'moeda' | 'folha' | 'terra' | 'som' | 'papel' | 'raio';

export interface Saida {
  jeito: JeitoDeSair;
  gesto: GestoDeChegada;
  efeito: EfeitoDeSaida;
}

const S = (jeito: JeitoDeSair, gesto: GestoDeChegada, efeito: EfeitoDeSaida): Saida => ({ jeito, gesto, efeito });

export const SAIDAS: Record<string, Saida> = {
  // os comuns
  incinerador: S('marcha', 'peito', 'brasa'),
  apagador: S('sombra', 'aponta', 'estrela'),
  'marinheiro-ferro': S('marcha', 'sauda', 'agua'),
  'incinerador-veloz': S('corre', 'pula', 'brasa'),
  'morcego-mecanico': S('voa', 'gira', 'faisca'),
  'caranguejo-ferro': S('rasteja', 'mostra', 'agua'),
  'incinerador-lanca-chamas': S('marcha', 'ergue', 'brasa'),
  'marinheiro-arpao': S('marcha', 'aponta', 'agua'),
  'pretoriano-noturno': S('marcha', 'escudo', 'fumaca'),
  'vigia-noturno': S('sombra', 'cheira', 'luz'),
  'guarda-chicote': S('marcha', 'estica', 'som'),
  'apagador-grande': S('pesado', 'aponta', 'estrela'),
  'pretoriano-batedor': S('corre', 'escudo', 'poeira'),
  'incinerador-duplo': S('pesado', 'peito', 'brasa'),
  'morcego-gigante': S('voa', 'ruge', 'poeira'),
  'marinheiro-canhao': S('pesado', 'ergue', 'fumaca'),
  'rato-engrenagem': S('rasteja', 'cheira', 'faisca'),
  'morcego-enxame': S('voa', 'treme', 'fumaca'),
  'pretoriano-besteiro': S('marcha', 'aponta', 'poeira'),
  'cozinheiro-bordo': S('cambaleia', 'gargalha', 'vapor'),
  'cacador-aprendiz': S('corre', 'aponta', 'folha'),
  'marujo-ferro': S('cambaleia', 'sauda', 'agua'),
  'pretoriano-lanceiro': S('marcha', 'estica', 'poeira'),
  'valentao-celas': S('cambaleia', 'gargalha', 'moeda'),
  'gato-telhado': S('salta', 'pose', 'poeira'),
  'feirante-automato': S('desliza', 'mostra', 'moeda'),
  'carcereiro-noturno': S('pesado', 'gargalha', 'som'),
  'guarda-aqueduto': S('marcha', 'escudo', 'agua'),
  'limpador-esgoto': S('alcapao', 'cheira', 'agua'),
  'vigia-telhado': S('salta', 'aponta', 'luz'),
  'apagador-espiao': S('sombra', 'pose', 'estrela'),
  'morcego-aqueduto': S('voa', 'cheira', 'agua'),
  'patrulha-catacumba': S('marcha', 'ergue', 'luz'),
  'guarda-feira': S('marcha', 'mostra', 'folha'),
  'capitao-incinerador': S('marcha', 'mostra', 'brasa'),
  'contramestre-ferro': S('marcha', 'ruge', 'vapor'),
  'pretoriano-escudeiro': S('marcha', 'escudo', 'pedra'),
  'jacare-esgoto': S('alcapao', 'ruge', 'agua'),
  'guarda-comporta': S('pesado', 'escudo', 'agua'),
  'sentinela-cais': S('marcha', 'pose', 'agua'),
  'apagador-aqueduto': S('sombra', 'gira', 'estrela'),
  'pretoriano-incendiario': S('corre', 'ergue', 'brasa'),
  'guarda-cofre': S('pesado', 'mostra', 'moeda'),
  'estatua-viva': S('estatua', 'pose', 'pedra'),
  'sacerdote-bronze': S('flutua', 'sauda', 'luz'),
  'sacerdote-incenso': S('flutua', 'gira', 'fumaca'),
  'gato-ferro': S('salta', 'ruge', 'faisca'),
  'pretoriano-noturno-elite': S('sombra', 'escudo', 'fumaca'),
  'pretoriano-veterano': S('marcha', 'sauda', 'pedra'),
  'rato-rei': S('rasteja', 'mostra', 'moeda'),
  'pretoriano-eclipse': S('sombra', 'ergue', 'fumaca'),
  mergulhador: S('alcapao', 'pula', 'agua'),
  'retiario-mecanico': S('gira', 'aponta', 'poeira'),
  capataz: S('pesado', 'aponta', 'som'),
  'pretoriano-lanceiro-elite': S('corre', 'estica', 'faisca'),
  'estatua-arqueira': S('estatua', 'aponta', 'pedra'),
  'apagador-colosso': S('pesado', 'ruge', 'estrela'),
  'tritao-mecanico': S('alcapao', 'ergue', 'agua'),
  'gladiador-sombra': S('sombra', 'sauda', 'fumaca'),
  'caes-de-ferro': S('corre', 'cheira', 'faisca'),
  'mergulhador-elite': S('alcapao', 'gira', 'agua'),
  'morcego-eclipse': S('voa', 'ruge', 'fumaca'),
  'coveiro-mecanico': S('alcapao', 'cheira', 'terra'),
  'patrulha-sargento': S('marcha', 'aponta', 'som'),
  'feirante-chefe': S('desliza', 'aponta', 'moeda'),
  'jacare-rei': S('alcapao', 'mostra', 'agua'),
  'touro-bronze': S('corre', 'ruge', 'poeira'),
  'imediato-ferro': S('marcha', 'peito', 'agua'),
  'vigia-chefe': S('salta', 'mostra', 'luz'),
  'sombra-octavius': S('sombra', 'gira', 'agua'),
  'gladiador-de-sucata': S('cambaleia', 'peito', 'faisca'),
  dimaquero: S('gira', 'pose', 'faisca'),
  'sombra-cassius': S('sombra', 'escudo', 'papel'),
  'sacerdote-supremo': S('flutua', 'mostra', 'luz'),
  'centuriao-de-aco': S('pesado', 'sauda', 'faisca'),
  'mirmilao-bronze': S('pesado', 'escudo', 'pedra'),
  'sombra-helios': S('sombra', 'estica', 'luz'),
  'campeao-naval': S('salta', 'sauda', 'agua'),
  'campeao-sombrio': S('sombra', 'peito', 'fumaca'),
  'guardiao-nucleo': S('pesado', 'treme', 'raio'),
  // os chefões
  eclipse: S('sombra', 'ergue', 'estrela'),
  'cacador-sombras': S('salta', 'aponta', 'fumaca'),
  'almirante-ferrugem': S('pesado', 'gargalha', 'agua'),
  'pretor-de-aco': S('marcha', 'mostra', 'faisca'),
  'feitor-tambor': S('pesado', 'peito', 'som'),
  arquivista: S('flutua', 'aponta', 'papel'),
  fornalha: S('pesado', 'ruge', 'brasa'),
  cobrador: S('desliza', 'gargalha', 'moeda'),
  'guardiao-aqueduto': S('estatua', 'ergue', 'agua'),
  'sibila-corrompida': S('flutua', 'estica', 'fumaca'),
  'almirante-aco': S('pesado', 'aponta', 'agua'),
  'gigante-sombras': S('pesado', 'ruge', 'fumaca'),
  leviata: S('alcapao', 'ruge', 'vapor'),
  'leao-mecanico': S('salta', 'ruge', 'poeira'),
  'censor-tita': S('pesado', 'mostra', 'raio'),
  nucleo: S('flutua', 'treme', 'raio'),
};

export const saidaDe = (id: string): Saida => SAIDAS[id] ?? S('marcha', 'ergue', 'poeira');

/** Quanto dura a saída (o jeito de sair) e o gesto depois. */
export const DURA_SAIDA: Record<JeitoDeSair, number> = {
  marcha: 1.3,
  corre: 0.8,
  rasteja: 1.2,
  voa: 1.3,
  salta: 1.1,
  sombra: 1.3,
  pesado: 1.7,
  flutua: 1.5,
  alcapao: 1.3,
  estatua: 1.5,
  gira: 1.1,
  desliza: 1.2,
  cambaleia: 1.4,
};
export const DURA_GESTO = 0.8;

const liso = (p: number) => p * p * (3 - 2 * p);
const sai = (p: number) => 1 - Math.pow(1 - p, 3);

/** Como o corpo fica num momento da saída: o quanto já andou (0 a 1), a altura, o giro e o tamanho. */
export interface Pose {
  /** De 0 (lá dentro do portão) a 1 (no lugar dele). */
  anda: number;
  alto: number;
  giro: number;
  sx: number;
  sy: number;
  /** Para a frente (no chão) além do lugar, no gesto. */
  frente: number;
  opacidade: number;
  /** Ainda escuro (sai da sombra). */
  escuro: number;
}

/** A pose do jeito de sair (p de 0 a 1). */
export function poseDaSaida(j: JeitoDeSair, p: number): Pose {
  const base: Pose = { anda: liso(p), alto: 0, giro: 0, sx: 1, sy: 1, frente: 0, opacidade: Math.min(1, p / 0.12), escuro: 0 };
  switch (j) {
    case 'marcha': {
      // um passo de cada vez, no compasso
      const passos = 6;
      const q = p * passos;
      return { ...base, anda: (Math.floor(q) + liso(q % 1)) / passos, alto: 0.12 * Math.abs(Math.sin(q * Math.PI)) };
    }
    case 'corre':
      return { ...base, anda: sai(p), giro: 10 * (1 - p), alto: 0.08 * Math.abs(Math.sin(p * 18)) };
    case 'rasteja':
      return { ...base, sy: 0.8 + 0.2 * p, sx: 1.1 - 0.1 * p, giro: 6 * Math.sin(p * 20) * (1 - p) };
    case 'voa':
      return { ...base, alto: 3.2 * Math.sin(Math.PI * Math.min(1, p * 1.05)) * (1 - p * 0.3), giro: 12 * Math.sin(p * 14) };
    case 'salta':
      return p < 0.45 ? { ...base, anda: (p / 0.45) * 0.35, sy: 1 - 0.15 * (p / 0.45) } : { ...base, anda: 0.35 + 0.65 * ((p - 0.45) / 0.55), alto: 2.4 * Math.sin((Math.PI * (p - 0.45)) / 0.55), giro: -20 * Math.sin((Math.PI * (p - 0.45)) / 0.55) };
    case 'sombra':
      return { ...base, opacidade: Math.min(1, p / 0.35), escuro: p < 0.75 ? 1 : 1 - (p - 0.75) / 0.25 };
    case 'pesado':
      return { ...base, anda: liso(p), alto: 0.05 * Math.abs(Math.sin(p * Math.PI * 4)), giro: 3 * Math.sin(p * Math.PI * 4) };
    case 'flutua':
      return { ...base, alto: 1.1 * Math.sin(Math.PI * p) + 0.15 * Math.sin(p * 12) * (1 - p) };
    case 'alcapao':
      // sobe do alçapão do chão e pula para o lugar
      return p < 0.5 ? { ...base, anda: 0, alto: -1.6 * (1 - p / 0.5), sy: 0.4 + 0.6 * (p / 0.5), opacidade: 1 } : { ...base, anda: liso((p - 0.5) / 0.5), alto: 1.4 * Math.sin((Math.PI * (p - 0.5)) / 0.5) };
    case 'estatua':
      return { ...base, anda: liso(p), giro: (Math.floor(p * 10) % 2 ? 1.5 : -1.5) * (1 - p) };
    case 'gira':
      return { ...base, anda: sai(p), sx: Math.cos(p * Math.PI * 6) };
    case 'desliza':
      return { ...base, anda: liso(p), giro: 2 * Math.sin(p * 8) };
    case 'cambaleia':
      return { ...base, anda: liso(Math.min(1, p * 1.1)) - 0.06 * Math.sin(p * Math.PI * 3) * (1 - p), giro: 12 * Math.sin(p * 11) * (1 - p * 0.6) };
  }
}

/** A pose do gesto ao chegar (g de 0 a 1); `lado` é para onde ele olha na tela. */
export function poseDoGesto(gesto: GestoDeChegada, g: number, lado: number): Partial<Pose> {
  const s = Math.sin(Math.PI * g);
  switch (gesto) {
    case 'ergue':
      return { alto: 0.4 * s, sy: 1 + 0.1 * s };
    case 'ruge':
      return { frente: 0.08 * Math.sin(g * 60) * (1 - g), sx: 1 + 0.15 * s, sy: 1 + 0.15 * s };
    case 'sauda':
      return { giro: -18 * s * lado };
    case 'gira':
      return { sx: Math.cos(g * Math.PI * 2) };
    case 'peito': {
      const b = Math.abs(Math.sin(g * Math.PI * 3));
      return { sy: 1 - 0.1 * b, sx: 1 + 0.08 * b };
    }
    case 'pula':
      return { alto: 0.5 * Math.abs(Math.sin(g * Math.PI * 2)) };
    case 'aponta':
      return { giro: 12 * s * lado, frente: 0.3 * s };
    case 'gargalha':
      return { alto: 0.06 * Math.abs(Math.sin(g * 25)), giro: 4 * Math.sin(g * 25) };
    case 'escudo':
      return { sy: 1 - 0.15 * s, sx: 1 + 0.1 * s };
    case 'estica':
      return { sy: 1 + 0.2 * s, sx: 1 - 0.08 * s };
    case 'treme':
      return { giro: 6 * Math.sin(g * 50) * (1 - g), frente: 0.04 * Math.sin(g * 70) };
    case 'pose':
      return { giro: -10 * lado * Math.min(1, g * 4) * (g > 0.75 ? 1 - (g - 0.75) / 0.25 : 1) };
    case 'cheira':
      return { giro: 10 * Math.sin(g * Math.PI * 4) * (1 - g), sy: 1 - 0.1 * s };
    case 'mostra':
      return { sy: 1 + 0.12 * s, alto: 0.15 * s };
  }
}
