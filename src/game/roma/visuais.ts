import type { Visual } from '@/ui/pixel/gente';

/**
 * O JEITO DE CADA PESSOA DA ROMA NOVA (05/12/2026, o Lucas: "não reutilizar pessoas"). Cada uma tem o
 * seu corpo, o seu cabelo, o seu rosto, a sua roupa, as suas cores e o que leva na mão. Ninguém repete.
 * Quem é personagem da história (a Lívia, o Fio, o Cobrador, a Pintora) continua com o desenho próprio.
 */
export const VISUAIS: Record<string, Visual> = {
  // ---------------- o Fórum e a Via Sacra
  galeno: { corpo: 'gordo', cabelo: 'careca', rosto: 'bigode', roupa: 'toga', carrega: 'pergaminho', pele: '#e0a878', corCabelo: '#3a2414', corRoupa: '#f0e8d8', corDetalhe: '#a42a2a', corCoisa: '#c8a060' },
  quinto: { corpo: 'magro', cabelo: 'capuz', rosto: 'rugas', roupa: 'manto', carrega: 'concha', pele: '#c88a5a', corCabelo: '#2a1a10', corRoupa: '#e8e0cc', corDetalhe: '#d8cfbc', corCoisa: '#e0b080' },
  apio: { corpo: 'velho', cabelo: 'careca', rosto: 'barba-branca', roupa: 'tunica', carrega: 'vassoura', pele: '#d8a070', corCabelo: '#d8d8d0', corRoupa: '#6a7a8a', corDetalhe: '#3a4a5a', corCoisa: '#a8844e' },
  postumo: { corpo: 'homem', cabelo: 'elmo', rosto: 'cicatriz', roupa: 'armadura', carrega: 'lanca', pele: '#a86a40', corCabelo: '#1a1410', corRoupa: '#8a2a2a', corDetalhe: '#b8b8c0', corCoisa: '#6a4a2a' },
  lucia: { corpo: 'mulher', cabelo: 'coque', rosto: 'oculos', roupa: 'vestido', carrega: 'bolsa', pele: '#f0c8a0', corCabelo: '#6a3a1a', corRoupa: '#2e5a3a', corDetalhe: '#d8b040', corCoisa: '#8a5a2a' },
  pina: { corpo: 'crianca', cabelo: 'trancas', rosto: 'sardas', roupa: 'tunica-curta', carrega: 'ovelha-de-pano', pele: '#f4d0b0', corCabelo: '#c8501a', corRoupa: '#e8b83a', corDetalhe: '#3a6ab4', corCoisa: '#6a4a3a' },
  tulio: { corpo: 'velho', cabelo: 'chapeu', rosto: 'barba', roupa: 'remendada', carrega: 'cajado', pele: '#8a5030', corCabelo: '#a8a8a0', corRoupa: '#8a6a4a', corDetalhe: '#5a7a4a', corCoisa: '#c8a060' },
  tibulo: { corpo: 'magro', cabelo: 'curto', rosto: 'liso', roupa: 'tunica-curta', carrega: 'jarro', pele: '#6a3a20', corCabelo: '#140c08', corRoupa: '#4a8aa4', corDetalhe: '#2a4a6a', corCoisa: '#b8683a' },
  marta: { corpo: 'gordo', cabelo: 'lenco', rosto: 'liso', roupa: 'avental', carrega: 'cesto', pele: '#d8a070', corCabelo: '#3a2414', corRoupa: '#7a3a5a', corDetalhe: '#f0e8d8', corCoisa: '#a87a40' },
  cneu: { corpo: 'homem', cabelo: 'chapeu', rosto: 'barba', roupa: 'tunica', carrega: 'flores', pele: '#c88a5a', corCabelo: '#5a3a1a', corRoupa: '#4a7a34', corDetalhe: '#8a6a3a', corCoisa: '#d8b878' },
  claudia: { corpo: 'mulher', cabelo: 'coroa-flores', rosto: 'liso', roupa: 'estola', carrega: 'tocha', pele: '#f0c8a0', corCabelo: '#2a1a10', corRoupa: '#f6f0e4', corDetalhe: '#c8a040', corCoisa: '#6a4a2a' },
  decio: { corpo: 'gordo', cabelo: 'elmo', rosto: 'bigode', roupa: 'armadura', carrega: 'escudo', pele: '#e0a878', corCabelo: '#5a3a1a', corRoupa: '#5a3a6a', corDetalhe: '#c8b070', corCoisa: '#8a2a2a' },
  bruno: { corpo: 'homem', cabelo: 'espetado', rosto: 'barba', roupa: 'tunica-curta', carrega: 'martelo', pele: '#a86a40', corCabelo: '#2a1a10', corRoupa: '#9a7a4a', corDetalhe: '#5a3a1e', corCoisa: '#5a3a1e' },
  selene: { corpo: 'mulher', cabelo: 'comprido', rosto: 'liso', roupa: 'vestido', carrega: 'flores', pele: '#8a5030', corCabelo: '#140c08', corRoupa: '#7a3a8a', corDetalhe: '#e8d8f0', corCoisa: '#c060c0' },
  fulvia: { corpo: 'velha', cabelo: 'coque', rosto: 'rugas', roupa: 'avental', carrega: 'jarro', pele: '#e0a878', corCabelo: '#c8c8c0', corRoupa: '#8a3a32', corDetalhe: '#e8d8b0', corCoisa: '#6a2a3a' },
  sexto: { corpo: 'magro', cabelo: 'curto', rosto: 'oculos', roupa: 'tunica', carrega: 'livro', pele: '#f0c8a0', corCabelo: '#8a6a3a', corRoupa: '#c8b890', corDetalhe: '#5a4a3a', corCoisa: '#3a5a8a' },
  flavio: { corpo: 'homem', cabelo: 'elmo', rosto: 'liso', roupa: 'armadura', carrega: 'escudo', pele: '#f0c8a0', corCabelo: '#c8a040', corRoupa: '#3a5a8a', corDetalhe: '#a89a7a', corCoisa: '#7a5a34' },
  // ---------------- a Subura
  marcelo: { corpo: 'gordo', cabelo: 'careca', rosto: 'barba', roupa: 'avental', carrega: 'panela', pele: '#c88a5a', corCabelo: '#6a2a1a', corRoupa: '#6a5a4a', corDetalhe: '#e8e0cc', corCoisa: '#5a5a62' },
  lucio: { corpo: 'magro', cabelo: 'elmo', rosto: 'cicatriz', roupa: 'armadura', carrega: 'chave', pele: '#6a3a20', corCabelo: '#140c08', corRoupa: '#4a4a40', corDetalhe: '#7a7a72', corCoisa: '#c8a040' },
  rufina: { corpo: 'mulher', cabelo: 'lenco', rosto: 'sardas', roupa: 'avental', carrega: 'balde', pele: '#f4d0b0', corCabelo: '#a85a2a', corRoupa: '#3a6a9a', corDetalhe: '#f0ece0', corCoisa: '#7a5a34' },
  tito: { corpo: 'homem', cabelo: 'cacheado', rosto: 'bigode', roupa: 'avental', carrega: 'martelo', pele: '#a86a40', corCabelo: '#1a1410', corRoupa: '#c8a070', corDetalhe: '#6a4020', corCoisa: '#8a6a40' },
  nico: { corpo: 'crianca', cabelo: 'espetado', rosto: 'sardas', roupa: 'remendada', carrega: 'graveto', pele: '#d8a070', corCabelo: '#4a2a14', corRoupa: '#8a8a5a', corDetalhe: '#a85a3a', corCoisa: '#6a4a2a' },
  opia: { corpo: 'velha', cabelo: 'capuz', rosto: 'rugas', roupa: 'manto', carrega: 'ervas', pele: '#c88a5a', corCabelo: '#d8d8d0', corRoupa: '#5a4a6a', corDetalhe: '#3a5a3a', corCoisa: '#8a6a3a' },
  prisco: { corpo: 'homem', cabelo: 'gorro', rosto: 'barba', roupa: 'avental', carrega: 'pao', pele: '#e0a878', corCabelo: '#6a3a1a', corRoupa: '#a65a3a', corDetalhe: '#e8d8b8', corCoisa: '#d8a050' },
  galba: { corpo: 'gordo', cabelo: 'rabo', rosto: 'rugas', roupa: 'toga', carrega: 'jarro', pele: '#f0c8a0', corCabelo: '#7a7a72', corRoupa: '#b8a888', corDetalhe: '#6a2a3a', corCoisa: '#8a4a28' },
  vulcacio: { corpo: 'gordo', cabelo: 'curto', rosto: 'barba', roupa: 'avental', carrega: 'martelo', pele: '#8a5030', corCabelo: '#1a1410', corRoupa: '#4a3a32', corDetalhe: '#2a2420', corCoisa: '#3a3a40' },
  lia: { corpo: 'crianca', cabelo: 'rabo', rosto: 'liso', roupa: 'vestido', carrega: 'pedra', pele: '#6a3a20', corCabelo: '#140c08', corRoupa: '#c84a3a', corDetalhe: '#f0d040', corCoisa: '#8a8272' },
  // a Dona Calpúrnia, a viúva do relojoeiro (a casa grande que era da Lívia): velha, de óculos, com uma chave na mão
  calpurnia: { corpo: 'velha', cabelo: 'coque', rosto: 'oculos', roupa: 'vestido', carrega: 'chave', pele: '#d8a070', corCabelo: '#e0dcd4', corRoupa: '#3a5a8a', corDetalhe: '#e8dcc0', corCoisa: '#c84a3a' },
  // os netos dela (netosDaCasa.ts): a Clélia (o rabo de cavalo com a fita vermelha) e o Pérsio (o joelho remendado);
  // de dia e de noite são duas pessoas da cidade, com o mesmo jeito e uma coisa diferente na mão
  clelia: { corpo: 'crianca', cabelo: 'rabo', rosto: 'sardas', roupa: 'tunica', carrega: 'livro', pele: '#d8a070', corCabelo: '#6a3a1a', corRoupa: '#3a6a8a', corDetalhe: '#c83a3a', corCoisa: '#8a5a2a' },
  'clelia-noite': { corpo: 'crianca', cabelo: 'rabo', rosto: 'sardas', roupa: 'tunica', carrega: 'lanterna', pele: '#d8a070', corCabelo: '#6a3a1a', corRoupa: '#3a6a8a', corDetalhe: '#c83a3a', corCoisa: '#e8c050' },
  persio: { corpo: 'crianca', cabelo: 'cacheado', rosto: 'liso', roupa: 'remendada', carrega: 'pedra', pele: '#d8a070', corCabelo: '#4a2a14', corRoupa: '#8a6a3a', corDetalhe: '#5a7a4a', corCoisa: '#7a7a72' },
  'persio-noite': { corpo: 'crianca', cabelo: 'cacheado', rosto: 'liso', roupa: 'remendada', carrega: 'nada', pele: '#d8a070', corCabelo: '#4a2a14', corRoupa: '#8a6a3a', corDetalhe: '#5a7a4a' },
  marcial: { corpo: 'homem', cabelo: 'elmo', rosto: 'barba', roupa: 'armadura', carrega: 'lanterna', pele: '#d8a070', corCabelo: '#3a2414', corRoupa: '#7a5a2a', corDetalhe: '#a8a8a0', corCoisa: '#4a4a50' },
  // ---------------- o Coliseu e o Ludus
  celso: { corpo: 'magro', cabelo: 'cacheado', rosto: 'liso', roupa: 'tunica', carrega: 'pincel', pele: '#e0a878', corCabelo: '#8a4a1a', corRoupa: '#d8b060', corDetalhe: '#a4523a', corCoisa: '#c84a3a' },
  tercio: { corpo: 'gordo', cabelo: 'chapeu', rosto: 'bigode', roupa: 'toga', carrega: 'bolsa', pele: '#c88a5a', corCabelo: '#2a2a20', corRoupa: '#4a6a4a', corDetalhe: '#e8d8b0', corCoisa: '#c8a040' },
  vibia: { corpo: 'mulher', cabelo: 'trancas', rosto: 'sardas', roupa: 'vestido', carrega: 'cesto', pele: '#e8b890', corCabelo: '#3a2414', corRoupa: '#c86a4a', corDetalhe: '#f0d890', corCoisa: '#e8c890' },
  quintino: { corpo: 'crianca', cabelo: 'cacheado', rosto: 'liso', roupa: 'tunica', carrega: 'nada', pele: '#8a5030', corCabelo: '#140c08', corRoupa: '#6aa4c8', corDetalhe: '#f0e8d8' },
  aurelia: { corpo: 'velha', cabelo: 'lenco', rosto: 'rugas', roupa: 'avental', carrega: 'chave', pele: '#d8a070', corCabelo: '#a8a8a0', corRoupa: '#7a4a32', corDetalhe: '#e8dcc0', corCoisa: '#c8a040' },
  enio: { corpo: 'homem', cabelo: 'chapeu', rosto: 'barba', roupa: 'manto', carrega: 'cajado', pele: '#f0c8a0', corCabelo: '#c89a5a', corRoupa: '#5a6a8a', corDetalhe: '#a8906a', corCoisa: '#7a5a34' },
  rufio: { corpo: 'gordo', cabelo: 'elmo', rosto: 'barba', roupa: 'armadura', carrega: 'lanca', pele: '#a86a40', corCabelo: '#2a1a10', corRoupa: '#6a5a3a', corDetalhe: '#c8b070', corCoisa: '#5a3a1e' },
  taurino: { corpo: 'homem', cabelo: 'careca', rosto: 'cicatriz', roupa: 'avental', carrega: 'escudo', pele: '#6a3a20', corCabelo: '#140c08', corRoupa: '#3a3430', corDetalhe: '#8a6a4a', corCoisa: '#8a8a92' },
  gala: { corpo: 'mulher', cabelo: 'coque', rosto: 'rugas', roupa: 'avental', carrega: 'tesoura', pele: '#c88a5a', corCabelo: '#7a7a72', corRoupa: '#8aa48a', corDetalhe: '#f6f0e4', corCoisa: '#a8a8b0' },
  fabricio: { corpo: 'gordo', cabelo: 'gorro', rosto: 'bigode', roupa: 'avental', carrega: 'panela', pele: '#f0c8a0', corCabelo: '#a85a2a', corRoupa: '#e8e0cc', corDetalhe: '#8a5a3a', corCoisa: '#4a4a52' },
  cipiao: { corpo: 'homem', cabelo: 'curto', rosto: 'oculos', roupa: 'armadura', carrega: 'rede', pele: '#d8a070', corCabelo: '#5a3a1a', corRoupa: '#5a5450', corDetalhe: '#a8a098', corCoisa: '#a88a5a' },
  ticio: { corpo: 'magro', cabelo: 'espetado', rosto: 'sardas', roupa: 'tunica-curta', carrega: 'graveto', pele: '#f4d0b0', corCabelo: '#d8a040', corRoupa: '#a84a3a', corDetalhe: '#5a3a2a', corCoisa: '#a8844e' },
  albino: { corpo: 'homem', cabelo: 'rabo', rosto: 'liso', roupa: 'toga', carrega: 'pergaminho', pele: '#e0a878', corCabelo: '#6a3a1a', corRoupa: '#f0e8d8', corDetalhe: '#8a3a4a', corCoisa: '#e8d8b0' },
  sabino: { corpo: 'velho', cabelo: 'gorro', rosto: 'barba-branca', roupa: 'tunica-curta', carrega: 'vassoura', pele: '#a86a40', corCabelo: '#e0e0d8', corRoupa: '#c8b080', corDetalhe: '#6a5a3a', corCoisa: '#8a6a3a' },
  // ---------------- o Monte Palatino
  febo: { corpo: 'homem', cabelo: 'coroa-flores', rosto: 'barba', roupa: 'toga', carrega: 'cajado', pele: '#d8a070', corCabelo: '#4a7a34', corRoupa: '#f6f0e4', corDetalhe: '#d8a830', corCoisa: '#c8a040' },
  aurea: { corpo: 'velha', cabelo: 'lenco', rosto: 'rugas', roupa: 'manto', carrega: 'pombo', pele: '#c88a5a', corCabelo: '#6a4a7a', corRoupa: '#7a5a6a', corDetalhe: '#e0d6c4', corCoisa: '#d8d8e0' },
  'sibila-palatino': { corpo: 'mulher', cabelo: 'capuz', rosto: 'liso', roupa: 'estola', carrega: 'lanterna', pele: '#a86a40', corCabelo: '#2a3a5a', corRoupa: '#3a4a6a', corDetalhe: '#8ab0d8', corCoisa: '#4a4a50' },
  calisto: { corpo: 'crianca', cabelo: 'cacheado', rosto: 'sardas', roupa: 'tunica', carrega: 'graveto', pele: '#f0c8a0', corCabelo: '#c8902a', corRoupa: '#8a4a3a', corDetalhe: '#f0e4cc', corCoisa: '#c8a060' },
  severo: { corpo: 'magro', cabelo: 'elmo', rosto: 'bigode', roupa: 'armadura', carrega: 'lanca', pele: '#e0a878', corCabelo: '#3a2414', corRoupa: '#5a5a62', corDetalhe: '#d8a830', corCoisa: '#8a6a3a' },
  flora: { corpo: 'mulher', cabelo: 'trancas', rosto: 'sardas', roupa: 'tunica', carrega: 'flores', pele: '#d8a070', corCabelo: '#6a3a1a', corRoupa: '#5a7a3a', corDetalhe: '#c8b070', corCoisa: '#e06080' },
  apicio: { corpo: 'gordo', cabelo: 'gorro', rosto: 'bigode', roupa: 'avental', carrega: 'peixe', pele: '#f0c8a0', corCabelo: '#f0ece0', corRoupa: '#d4bc98', corDetalhe: '#7a5040', corCoisa: '#8ab0c8' },
  lucina: { corpo: 'velha', cabelo: 'lenco', rosto: 'liso', roupa: 'vestido', carrega: 'lanterna', pele: '#e0a878', corCabelo: '#a8603a', corRoupa: '#c8784a', corDetalhe: '#f8e080', corCoisa: '#3a2a1a' },
  mirao: { corpo: 'velho', cabelo: 'chapeu', rosto: 'barba', roupa: 'avental', carrega: 'pincel', pele: '#a86a40', corCabelo: '#c84a3a', corRoupa: '#e8dcc0', corDetalhe: '#c84a3a', corCoisa: '#3a6ab4' },
  cornelio: { corpo: 'velho', cabelo: 'careca', rosto: 'barba-branca', roupa: 'toga', carrega: 'bolsa', pele: '#f0c8a0', corCabelo: '#e8e8e0', corRoupa: '#ece8dc', corDetalhe: '#7a2a5a', corCoisa: '#8a5a2a' },
  // ---------------- o Monte do Observatório
  polio: { corpo: 'homem', cabelo: 'curto', rosto: 'oculos', roupa: 'avental', carrega: 'pedra', pele: '#d8a070', corCabelo: '#8a6a3a', corRoupa: '#5a6a7a', corDetalhe: '#dcd4c4', corCoisa: '#a8d0e8' },
  urania: { corpo: 'mulher', cabelo: 'comprido', rosto: 'sardas', roupa: 'estola', carrega: 'pincel', pele: '#a86a40', corCabelo: '#1a1a2a', corRoupa: '#2a3a5a', corDetalhe: '#e8d870', corCoisa: '#d8c070' },
  teodoro: { corpo: 'velho', cabelo: 'gorro', rosto: 'barba-branca', roupa: 'toga', carrega: 'livro', pele: '#d8a070', corCabelo: '#3a4a6a', corRoupa: '#e8e2d4', corDetalhe: '#3a4a6a', corCoisa: '#6a3a2a' },
  'livio-luneta': { corpo: 'crianca', cabelo: 'curto', rosto: 'oculos', roupa: 'tunica-curta', carrega: 'graveto', pele: '#e0a878', corCabelo: '#4a2a14', corRoupa: '#5a7aa8', corDetalhe: '#e8dcc4', corCoisa: '#8a8a92' },
  'gaia-jardim': { corpo: 'velha', cabelo: 'chapeu', rosto: 'rugas', roupa: 'tunica', carrega: 'flores', pele: '#c88a5a', corCabelo: '#c8c8c0', corRoupa: '#5a7a4a', corDetalhe: '#d8c8a0', corCoisa: '#e8e0f8' },
  'galba-torre': { corpo: 'magro', cabelo: 'elmo', rosto: 'barba', roupa: 'armadura', carrega: 'tocha', pele: '#8a5030', corCabelo: '#2a1a10', corRoupa: '#3a4a6a', corDetalhe: '#a8a8b0', corCoisa: '#6a4a2a' },
  // ---------------- o Campo de Marte
  sabina: { corpo: 'mulher', cabelo: 'coque', rosto: 'oculos', roupa: 'estola', carrega: 'pergaminho', pele: '#d8a070', corCabelo: '#2a1a10', corRoupa: '#8a6a4a', corDetalhe: '#e8dcc4', corCoisa: '#e8dcc0' },
  atalo: { corpo: 'magro', cabelo: 'careca', rosto: 'barba', roupa: 'avental', carrega: 'tesoura', pele: '#c88a5a', corCabelo: '#5a3a1a', corRoupa: '#c8b48c', corDetalhe: '#6a4a2a', corCoisa: '#8a8a92' },
  nicandro: { corpo: 'velho', cabelo: 'comprido', rosto: 'barba-branca', roupa: 'manto', carrega: 'cajado', pele: '#e0a878', corCabelo: '#e8e8e0', corRoupa: '#6a6a7a', corDetalhe: '#c8c0a8', corCoisa: '#8a6a3a' },
  cilon: { corpo: 'homem', cabelo: 'rabo', rosto: 'bigode', roupa: 'tunica-curta', carrega: 'lanca', pele: '#a86a40', corCabelo: '#3a2414', corRoupa: '#6a4a2a', corDetalhe: '#3a6a3a', corCoisa: '#8a6a3a' },
  'tito-corredor': { corpo: 'crianca', cabelo: 'cacheado', rosto: 'liso', roupa: 'tunica-curta', carrega: 'nada', pele: '#6a3a20', corCabelo: '#140c08', corRoupa: '#a42a2a', corDetalhe: '#f0e4cc' },
  enia: { corpo: 'mulher', cabelo: 'lenco', rosto: 'cicatriz', roupa: 'avental', carrega: 'jarro', pele: '#f0c8a0', corCabelo: '#3a3a5a', corRoupa: '#3a3a4a', corDetalhe: '#d8d0c4', corCoisa: '#1a1a24' },
  'marcia-banho': { corpo: 'gordo', cabelo: 'trancas', rosto: 'sardas', roupa: 'vestido', carrega: 'cesto', pele: '#e0a878', corCabelo: '#8a5a2a', corRoupa: '#3a7a9a', corDetalhe: '#f0ece0', corCoisa: '#e8e4d8' },
  'aulo-obras': { corpo: 'gordo', cabelo: 'gorro', rosto: 'barba', roupa: 'remendada', carrega: 'martelo', pele: '#8a5030', corCabelo: '#c8a060', corRoupa: '#9a8a6a', corDetalhe: '#5a4a3a', corCoisa: '#6a6a72' },
  // ---------------- a Via Ápia
  eutropio: { corpo: 'magro', cabelo: 'capuz', rosto: 'barba', roupa: 'remendada', carrega: 'lanterna', pele: '#c88a5a', corCabelo: '#4a3a2a', corRoupa: '#5a4a3a', corDetalhe: '#3a2a1a', corCoisa: '#e8c860' },
  pomponia: { corpo: 'velha', cabelo: 'coque', rosto: 'liso', roupa: 'manto', carrega: 'flores', pele: '#f0c8a0', corCabelo: '#e8e8e0', corRoupa: '#5a2a4a', corDetalhe: '#e8dcd0', corCoisa: '#e8e0f0' },
  cesonia: { corpo: 'mulher', cabelo: 'chapeu', rosto: 'sardas', roupa: 'manto', carrega: 'cajado', pele: '#c88a5a', corCabelo: '#3a2414', corRoupa: '#8a7a5a', corDetalhe: '#5a4a3a', corCoisa: '#a8844e' },
  'rufo-guarda': { corpo: 'velho', cabelo: 'elmo', rosto: 'cicatriz', roupa: 'armadura', carrega: 'tocha', pele: '#c88a5a', corCabelo: '#2a1a10', corRoupa: '#6a5a4a', corDetalhe: '#a8a8b0', corCoisa: '#6a4a2a' },
  deodato: { corpo: 'crianca', cabelo: 'curto', rosto: 'liso', roupa: 'tunica', carrega: 'pao', pele: '#8a5030', corCabelo: '#140c08', corRoupa: '#d8c8a0', corDetalhe: '#7a4a6a', corCoisa: '#c8904a' },
  lalia: { corpo: 'velha', cabelo: 'capuz', rosto: 'rugas', roupa: 'estola', carrega: 'livro', pele: '#d8a070', corCabelo: '#3a3a4a', corRoupa: '#2a2a3a', corDetalhe: '#c8a040', corCoisa: '#8a3a2a' },
  // ---------------- as Termas (no lugar do Circo)
  'flavia-oleos': { corpo: 'mulher', cabelo: 'coroa-flores', rosto: 'sardas', roupa: 'avental', carrega: 'jarro', pele: '#e0a878', corCabelo: '#6a2a1a', corRoupa: '#9a5a7a', corDetalhe: '#f0dcc8', corCoisa: '#c84a6a' },
  'ticio-massagista': { corpo: 'gordo', cabelo: 'careca', rosto: 'barba', roupa: 'tunica-curta', carrega: 'concha', pele: '#8a5030', corCabelo: '#140c08', corRoupa: '#e8e0cc', corDetalhe: '#5a7a5a', corCoisa: '#e0c890' },
  'balbo-banhista': { corpo: 'magro', cabelo: 'cacheado', rosto: 'liso', roupa: 'tunica-curta', carrega: 'nada', pele: '#f0c8a0', corCabelo: '#3a2414', corRoupa: '#4a9ab8', corDetalhe: '#f0ece0' },
  'hortensia-fofoca': { corpo: 'velha', cabelo: 'coque', rosto: 'oculos', roupa: 'estola', carrega: 'bolsa', pele: '#f0c8a0', corCabelo: '#d8d8d0', corRoupa: '#7a4a8a', corDetalhe: '#e8d8b0', corCoisa: '#8a5a2a' },
  'cornelio-senador': { corpo: 'gordo', cabelo: 'curto', rosto: 'rugas', roupa: 'toga', carrega: 'nada', pele: '#e0a878', corCabelo: '#a8a8a0', corRoupa: '#f4f0e8', corDetalhe: '#7a2a5a' },
  'milo-lutador': { corpo: 'homem', cabelo: 'rabo', rosto: 'cicatriz', roupa: 'tunica-curta', carrega: 'pedra', pele: '#a86a40', corCabelo: '#2a1a10', corRoupa: '#a8844a', corDetalhe: '#5a3a1e', corCoisa: '#8a8a82' },
  'lucila-toalhas': { corpo: 'mulher', cabelo: 'lenco', rosto: 'liso', roupa: 'tunica', carrega: 'cesto', pele: '#6a3a20', corCabelo: '#140c08', corRoupa: '#d8e4ec', corDetalhe: '#4a7a9a', corCoisa: '#f0ece0' },
  'saturnino-taberneiro': { corpo: 'velho', cabelo: 'gorro', rosto: 'bigode', roupa: 'avental', carrega: 'panela', pele: '#c88a5a', corCabelo: '#6a6a60', corRoupa: '#7a5a3a', corDetalhe: '#e8dcc0', corCoisa: '#5a5a62' },
  // ---------------- o Aqueduto
  plumbio: { corpo: 'gordo', cabelo: 'espetado', rosto: 'cicatriz', roupa: 'avental', carrega: 'tabua', pele: '#c88a5a', corCabelo: '#4a4a50', corRoupa: '#5a5e66', corDetalhe: '#3a3a40', corCoisa: '#7a7a82' },
  'caio-aquario': { corpo: 'magro', cabelo: 'chapeu', rosto: 'bigode', roupa: 'toga', carrega: 'chave', pele: '#e0a878', corCabelo: '#3a2414', corRoupa: '#4a8a9a', corDetalhe: '#e8e0cc', corCoisa: '#c8a040' },
  'ceres-moleira': { corpo: 'mulher', cabelo: 'lenco', rosto: 'rugas', roupa: 'tunica-curta', carrega: 'cesto', pele: '#d8a070', corCabelo: '#8a5a2a', corRoupa: '#e8dcb8', corDetalhe: '#a8743a', corCoisa: '#c8a060' },
  frontino: { corpo: 'velho', cabelo: 'capuz', rosto: 'barba-branca', roupa: 'estola', carrega: 'pergaminho', pele: '#c88a5a', corCabelo: '#e0e0d8', corRoupa: '#2e6a86', corDetalhe: '#e8f0ec', corCoisa: '#e0c890' },
  servia: { corpo: 'velha', cabelo: 'lenco', rosto: 'liso', roupa: 'remendada', carrega: 'jarro', pele: '#8a5030', corCabelo: '#3a2a20', corRoupa: '#7a6a5a', corDetalhe: '#4a7a8a', corCoisa: '#a85a3a' },
  nevio: { corpo: 'crianca', cabelo: 'cacheado', rosto: 'sardas', roupa: 'tunica', carrega: 'balde', pele: '#f0c8a0', corCabelo: '#a85a1a', corRoupa: '#5a8a4a', corDetalhe: '#3a5a2a', corCoisa: '#8a6a40' },
  mamerco: { corpo: 'homem', cabelo: 'elmo', rosto: 'rugas', roupa: 'manto', carrega: 'lanca', pele: '#a86a40', corCabelo: '#2a1a10', corRoupa: '#3a5a6a', corDetalhe: '#b8b8c0', corCoisa: '#6a4a2a' },
  // ---------------- a Ilha do Tibre
  // o GLAUCO, o barqueiro (07/12/2026): chapéu de palha de aba larga, barba de quem vive no sol, a túnica azul
  // de rio desbotada e o remo na mão
  glauco: { corpo: 'homem', cabelo: 'chapeu', rosto: 'barba', roupa: 'tunica-curta', carrega: 'remo', pele: '#9a5a30', corCabelo: '#3a2a1e', corRoupa: '#3a6a8a', corDetalhe: '#c8b890', corCoisa: '#c09a52' },
  bovio: { corpo: 'gordo', cabelo: 'chapeu', rosto: 'bigode', roupa: 'remendada', carrega: 'cajado', pele: '#c88a5a', corCabelo: '#4a2a14', corRoupa: '#7a4a2a', corDetalhe: '#d8c47a', corCoisa: '#8a6440' },
  cocles: { corpo: 'magro', cabelo: 'elmo', rosto: 'barba', roupa: 'armadura', carrega: 'escudo', pele: '#e0a878', corCabelo: '#6a3a1a', corRoupa: '#6a6a4a', corDetalhe: '#c8b070', corCoisa: '#3a5a7a' },
  eutiquio: { corpo: 'velho', cabelo: 'coroa-flores', rosto: 'barba-branca', roupa: 'toga', carrega: 'cajado', pele: '#d8a070', corCabelo: '#e8e8e0', corRoupa: '#f2ece0', corDetalhe: '#4a7a5a', corCoisa: '#6a9a5a' },
  higia: { corpo: 'mulher', cabelo: 'trancas', rosto: 'liso', roupa: 'avental', carrega: 'ervas', pele: '#8a5030', corCabelo: '#1a1410', corRoupa: '#6a8a4a', corDetalhe: '#e8e0c8', corCoisa: '#5a8a3a' },
  porcia: { corpo: 'gordo', cabelo: 'coque', rosto: 'sardas', roupa: 'vestido', carrega: 'jarro', pele: '#f0c8a0', corCabelo: '#a85a2a', corRoupa: '#9a4a2a', corDetalhe: '#e4c89a', corCoisa: '#8a3a2a' },
  doriao: { corpo: 'velho', cabelo: 'gorro', rosto: 'rugas', roupa: 'tunica-curta', carrega: 'rede', pele: '#a86a40', corCabelo: '#a8a8a0', corRoupa: '#5a6a5a', corDetalhe: '#8a7a5a', corCoisa: '#b8a878' },
  tiberia: { corpo: 'crianca', cabelo: 'comprido', rosto: 'liso', roupa: 'tunica', carrega: 'pedra', pele: '#d8a070', corCabelo: '#5a3414', corRoupa: '#c8a040', corDetalhe: '#7a3a2a', corCoisa: '#9a9284' },
  // ---------------- o Porto de Óstia
  anio: { corpo: 'gordo', cabelo: 'curto', rosto: 'cicatriz', roupa: 'manto', carrega: 'pergaminho', pele: '#a86a40', corCabelo: '#3a2a1a', corRoupa: '#2e4a6a', corDetalhe: '#c8a040', corCoisa: '#e8dcb8' },
  'sabina-trigo': { corpo: 'mulher', cabelo: 'coque', rosto: 'sardas', roupa: 'estola', carrega: 'cesto', pele: '#e0a878', corCabelo: '#2a1a10', corRoupa: '#c8a040', corDetalhe: '#7a4a2a', corCoisa: '#d8c060' },
  fausto: { corpo: 'homem', cabelo: 'careca', rosto: 'barba', roupa: 'tunica-curta', carrega: 'tabua', pele: '#6a3a20', corCabelo: '#140c08', corRoupa: '#8a7a5a', corDetalhe: '#5a4a3a', corCoisa: '#8a6440' },
  quieta: { corpo: 'crianca', cabelo: 'trancas', rosto: 'liso', roupa: 'vestido', carrega: 'lanterna', pele: '#c88a5a', corCabelo: '#1a1410', corRoupa: '#3e7aa0', corDetalhe: '#f2c14e', corCoisa: '#e8762a' },
};

/** As pessoas do esgoto (05/12/2026): cada uma com o seu jeito, como as outras. */
export const VISUAIS_ESGOTO: Record<string, Visual> = {
  ennio: { corpo: 'velho', cabelo: 'capuz', rosto: 'oculos', roupa: 'manto', carrega: 'livro', pele: '#e0b890', corCabelo: '#c8c8c0', corRoupa: '#3a3a5a', corDetalhe: '#d8c060', corCoisa: '#7a3a2a' },
  tita: { corpo: 'mulher', cabelo: 'lenco', rosto: 'rugas', roupa: 'remendada', carrega: 'vassoura', pele: '#a86a40', corCabelo: '#4a6a3a', corRoupa: '#6a6a4a', corDetalhe: '#3a3a2a', corCoisa: '#8a6a3a' },
  'caio-barqueiro': { corpo: 'homem', cabelo: 'gorro', rosto: 'barba', roupa: 'manto', carrega: 'lanterna', pele: '#c88a5a', corCabelo: '#2a2a3a', corRoupa: '#2a3a4a', corDetalhe: '#8a7a5a', corCoisa: '#d8a040' },
};

/** As pessoas do Campo de Marte do Norte (05/12/2026). */
export const VISUAIS_CAMPO_NORTE: Record<string, Visual> = {
  silvano: { corpo: 'velho', cabelo: 'careca', rosto: 'oculos', roupa: 'avental', carrega: 'livro', pele: '#d8a070', corCabelo: '#c8c8c0', corRoupa: '#5a3a2a', corDetalhe: '#c8a060', corCoisa: '#8a3a2a' },
  sulpicia: { corpo: 'velha', cabelo: 'coque', rosto: 'oculos', roupa: 'toga', carrega: 'chave', pele: '#f0c8a0', corCabelo: '#a8a8b0', corRoupa: '#4a6a8a', corDetalhe: '#e8e0cc', corCoisa: '#c8a040' },
  luperca: { corpo: 'mulher', cabelo: 'cacheado', rosto: 'sardas', roupa: 'vestido', carrega: 'cesto', pele: '#c88a5a', corCabelo: '#2a1a10', corRoupa: '#3a5a4a', corDetalhe: '#e8c040', corCoisa: '#e8e0d0' },
  roscio: { corpo: 'magro', cabelo: 'cacheado', rosto: 'bigode', roupa: 'toga', carrega: 'flores', pele: '#e0a878', corCabelo: '#6a2a1a', corRoupa: '#9a3a3a', corDetalhe: '#e8c040', corCoisa: '#e85a7a' },
  quintiliano: { corpo: 'velho', cabelo: 'curto', rosto: 'barba', roupa: 'toga', carrega: 'livro', pele: '#a86a40', corCabelo: '#8a8a80', corRoupa: '#6a5a7a', corDetalhe: '#e4dccc', corCoisa: '#5a3a2a' },
  vestalina: { corpo: 'mulher', cabelo: 'capuz', rosto: 'liso', roupa: 'vestido', carrega: 'lanterna', pele: '#f0c8a0', corCabelo: '#e8e4dc', corRoupa: '#e8e2d4', corDetalhe: '#c8a060', corCoisa: '#e8a040' },
  // 14/12/2026: a Rua do Teatro, a feira dos livros e a segunda fileira, a obra e o Jardim dos Leitores
  porcia: { corpo: 'gordo', cabelo: 'coroa-flores', rosto: 'sardas', roupa: 'avental', carrega: 'flores', pele: '#e0a878', corCabelo: '#7a3a1a', corRoupa: '#c8a040', corDetalhe: '#f0e4c8', corCoisa: '#e85a7a' },
  'peregrina-panteao': { corpo: 'magro', cabelo: 'lenco', rosto: 'rugas', roupa: 'manto', carrega: 'cajado', pele: '#a86a40', corCabelo: '#4a3a2a', corRoupa: '#7a6a4a', corDetalhe: '#c8b890', corCoisa: '#8a6a3a' },
  talia: { corpo: 'velha', cabelo: 'comprido', rosto: 'rugas', roupa: 'estola', carrega: 'flores', pele: '#f0c8a0', corCabelo: '#e8e4dc', corRoupa: '#8a2a4a', corDetalhe: '#e8c040', corCoisa: '#f0d040' },
  'caio-teatro': { corpo: 'crianca', cabelo: 'cacheado', rosto: 'liso', roupa: 'tunica-curta', carrega: 'graveto', pele: '#8a5030', corCabelo: '#c8902a', corRoupa: '#c8902a', corDetalhe: '#6a3a1a', corCoisa: '#7a5a34' },
  'lelia-teatro': { corpo: 'crianca', cabelo: 'curto', rosto: 'sardas', roupa: 'tunica-curta', carrega: 'escudo', pele: '#f4d0b0', corCabelo: '#3a2414', corRoupa: '#a4a8b0', corDetalhe: '#8a2a2a', corCoisa: '#c8a040' },
  venia: { corpo: 'mulher', cabelo: 'trancas', rosto: 'oculos', roupa: 'avental', carrega: 'tesoura', pele: '#c88a5a', corCabelo: '#2a1a10', corRoupa: '#7a3a6a', corDetalhe: '#f0e0d0', corCoisa: '#b8b8c0' },
  'tacito-mausoleu': { corpo: 'velho', cabelo: 'chapeu', rosto: 'barba-branca', roupa: 'tunica', carrega: 'tesoura', pele: '#c88a5a', corCabelo: '#e0dcd4', corRoupa: '#4a5a3a', corDetalhe: '#8a7a5a', corCoisa: '#9a9aa0' },
  'baco-taberna': { corpo: 'gordo', cabelo: 'cacheado', rosto: 'barba', roupa: 'avental', carrega: 'jarro', pele: '#d8a070', corCabelo: '#4a1a2a', corRoupa: '#9a4a2a', corDetalhe: '#e6cfa8', corCoisa: '#7a2a3a' },
  fabia: { corpo: 'mulher', cabelo: 'rabo', rosto: 'oculos', roupa: 'tunica', carrega: 'livro', pele: '#e0a878', corCabelo: '#8a4a2a', corRoupa: '#7a4a4a', corDetalhe: '#e0ccb0', corCoisa: '#5a3a2a' },
  'flora-feira': { corpo: 'crianca', cabelo: 'coroa-flores', rosto: 'liso', roupa: 'vestido', carrega: 'livro', pele: '#a86a40', corCabelo: '#140c08', corRoupa: '#4a8a6a', corDetalhe: '#f0e0b0', corCoisa: '#c84a3a' },
  marcial: { corpo: 'homem', cabelo: 'gorro', rosto: 'bigode', roupa: 'avental', carrega: 'serrote', pele: '#a86a40', corCabelo: '#3a2414', corRoupa: '#8a6a3a', corDetalhe: '#dcc49c', corCoisa: '#b8b8c0' },
  prisca: { corpo: 'mulher', cabelo: 'coque', rosto: 'sardas', roupa: 'estola', carrega: 'pincel', pele: '#f0c8a0', corCabelo: '#c8501a', corRoupa: '#3a4a7a', corDetalhe: '#e8c040', corCoisa: '#e8c040' },
  anubio: { corpo: 'magro', cabelo: 'careca', rosto: 'liso', roupa: 'manto', carrega: 'pergaminho', pele: '#6a3a20', corCabelo: '#140c08', corRoupa: '#e8d8a8', corDetalhe: '#3a6ab4', corCoisa: '#e8d8a8' },
  'lucio-cartas': { corpo: 'velho', cabelo: 'curto', rosto: 'oculos', roupa: 'tunica', carrega: 'pergaminho', pele: '#e0a878', corCabelo: '#b8b8b0', corRoupa: '#5a6a4a', corDetalhe: '#e4dcc4', corCoisa: '#e8dcc0' },
  'galo-treino': { corpo: 'homem', cabelo: 'espetado', rosto: 'cicatriz', roupa: 'tunica-curta', carrega: 'lanca', pele: '#c88a5a', corCabelo: '#a83a1a', corRoupa: '#8a2a2a', corDetalhe: '#c8a060', corCoisa: '#6a4a2a' },
  'atalanta-treino': { corpo: 'mulher', cabelo: 'rabo', rosto: 'cicatriz', roupa: 'tunica-curta', carrega: 'pedra', pele: '#8a5030', corCabelo: '#2a1a10', corRoupa: '#e8e0cc', corDetalhe: '#4a6a8a', corCoisa: '#8a8272' },
  'rufo-obra': { corpo: 'magro', cabelo: 'espetado', rosto: 'sardas', roupa: 'remendada', carrega: 'tabua', pele: '#f0c8a0', corCabelo: '#c8902a', corRoupa: '#9a8a6a', corDetalhe: '#6a5a3a', corCoisa: '#a87a40' },
  'cornelia-leitora': { corpo: 'velha', cabelo: 'lenco', rosto: 'oculos', roupa: 'manto', carrega: 'livro', pele: '#a86a40', corCabelo: '#d8d8d0', corRoupa: '#4a6a5a', corDetalhe: '#e8dcc0', corCoisa: '#8a3a2a' },
  'decio-treino': { corpo: 'magro', cabelo: 'curto', rosto: 'sardas', roupa: 'tunica-curta', carrega: 'lanca', pele: '#d8a070', corCabelo: '#4a2a1a', corRoupa: '#a8783a', corDetalhe: '#5a3a1a', corCoisa: '#8a6a3a' },
  'cloe-treino': { corpo: 'mulher', cabelo: 'trancas', rosto: 'liso', roupa: 'armadura', carrega: 'escudo', pele: '#b07850', corCabelo: '#1a1410', corRoupa: '#8a8a8a', corDetalhe: '#6a2a2a', corCoisa: '#9a6a3a' },
  'piso-aprendiz': { corpo: 'crianca', cabelo: 'cacheado', rosto: 'sardas', roupa: 'tunica', carrega: 'pergaminho', pele: '#e8b890', corCabelo: '#6a3a1a', corRoupa: '#c8b890', corDetalhe: '#3a3a5a', corCoisa: '#e8dcc0' },
};

/** As pessoas da Via Ápia maior (05/12/2026). */
export const VISUAIS_APIA_NOVA: Record<string, Visual> = {
  'galba-porta': { corpo: 'velho', cabelo: 'elmo', rosto: 'barba', roupa: 'armadura', carrega: 'escudo', pele: '#e0a878', corCabelo: '#3a2414', corRoupa: '#5a5a64', corDetalhe: '#a42a2a', corCoisa: '#6a4a2a' },
  'marcia-pousada': { corpo: 'mulher', cabelo: 'lenco', rosto: 'sardas', roupa: 'avental', carrega: 'panela', pele: '#c88a5a', corCabelo: '#6a3a1a', corRoupa: '#8a5a3a', corDetalhe: '#e4d4b4', corCoisa: '#5a5a62' },
  crixo: { corpo: 'velho', cabelo: 'curto', rosto: 'cicatriz', roupa: 'manto', carrega: 'cajado', pele: '#a86a40', corCabelo: '#c8c8c0', corRoupa: '#6a4a3a', corDetalhe: '#a89a7a', corCoisa: '#7a5a34' },
  'apio-lapidario': { corpo: 'magro', cabelo: 'capuz', rosto: 'barba', roupa: 'avental', carrega: 'martelo', pele: '#e0a878', corCabelo: '#8a8a80', corRoupa: '#9a948c', corDetalhe: '#5a5a5a', corCoisa: '#a8a8b0' },
  tercia: { corpo: 'mulher', cabelo: 'capuz', rosto: 'liso', roupa: 'manto', carrega: 'flores', pele: '#f0c8a0', corCabelo: '#1a1410', corRoupa: '#2a2430', corDetalhe: '#5a5060', corCoisa: '#e8e0f0' },
};

/** Os aprendizes novos do Ludus (06/12/2026). */
export const VISUAIS_LUDUS: Record<string, Visual> = {
  'lelia-ludus': { corpo: 'mulher', cabelo: 'rabo', rosto: 'sardas', roupa: 'tunica-curta', carrega: 'graveto', pele: '#a86a40', corCabelo: '#1a1410', corRoupa: '#3a5a8a', corDetalhe: '#e8dcc0', corCoisa: '#a8844e' },
  'marcelo-ludus': { corpo: 'gordo', cabelo: 'curto', rosto: 'liso', roupa: 'tunica-curta', carrega: 'pedra', pele: '#e0a878', corCabelo: '#6a3a1a', corRoupa: '#6a7a4a', corDetalhe: '#4a3a2a', corCoisa: '#7a5a34' },
};

/** As pessoas do Bairro das Máquinas e do Tabulário (05/12/2026). */
export const VISUAIS_MAQUINAS: Record<string, Visual> = {
  dedala: { corpo: 'mulher', cabelo: 'rabo', rosto: 'oculos', roupa: 'avental', carrega: 'martelo', pele: '#d8a070', corCabelo: '#4a2a14', corRoupa: '#6a5a4a', corDetalhe: '#c8a040', corCoisa: '#8a8a92' },
  brontes: { corpo: 'gordo', cabelo: 'careca', rosto: 'cicatriz', roupa: 'avental', carrega: 'tabua', pele: '#8a5030', corCabelo: '#140c08', corRoupa: '#3a3a3e', corDetalhe: '#e05a1a', corCoisa: '#b8843a' },
  ctesibia: { corpo: 'velha', cabelo: 'coque', rosto: 'oculos', roupa: 'vestido', carrega: 'jarro', pele: '#f0c8a0', corCabelo: '#a8a8b0', corRoupa: '#3a6a7a', corDetalhe: '#e8e0cc', corCoisa: '#6aa0c0' },
  herao: { corpo: 'magro', cabelo: 'cacheado', rosto: 'barba', roupa: 'tunica', carrega: 'chave', pele: '#c88a5a', corCabelo: '#6a4a2a', corRoupa: '#8a4a5a', corDetalhe: '#e8d8b0', corCoisa: '#c8a040' },
  ferrucio: { corpo: 'homem', cabelo: 'gorro', rosto: 'barba', roupa: 'remendada', carrega: 'balde', pele: '#a86a40', corCabelo: '#5a4a3a', corRoupa: '#7a6a54', corDetalhe: '#4a4a40', corCoisa: '#6a6a72' },
  tabulo: { corpo: 'velho', cabelo: 'careca', rosto: 'oculos', roupa: 'toga', carrega: 'livro', pele: '#e0a878', corCabelo: '#d8d8d0', corRoupa: '#e8e4dc', corDetalhe: '#5a5a64', corCoisa: '#7a5a34' },
  severo: { corpo: 'homem', cabelo: 'elmo', rosto: 'bigode', roupa: 'armadura', carrega: 'chave', pele: '#c88a5a', corCabelo: '#2a1a10', corRoupa: '#5a5a64', corDetalhe: '#b8b8c0', corCoisa: '#c8a040' },
  faisca: { corpo: 'crianca', cabelo: 'espetado', rosto: 'sardas', roupa: 'avental', carrega: 'martelo', pele: '#f0c8a0', corCabelo: '#e07a1a', corRoupa: '#8a6a48', corDetalhe: '#3a3a3e', corCoisa: '#8a8a92' },
  // 14/12/2026 (os bairros a 10): o escriba, a moça da fila, o guarda da esquina, a filha do escriba, o da grua, a das peças, o carregador
  'decimo-escriba': { corpo: 'magro', cabelo: 'curto', rosto: 'liso', roupa: 'toga', carrega: 'tabua', pele: '#d8a878', corCabelo: '#3a2a1a', corRoupa: '#cfc6b0', corDetalhe: '#6a6a72', corCoisa: '#b8843a' },
  fabia: { corpo: 'mulher', cabelo: 'lenco', rosto: 'liso', roupa: 'vestido', carrega: 'pergaminho', pele: '#c89068', corCabelo: '#4a6a8a', corRoupa: '#8a5a6a', corDetalhe: '#e8dcc0', corCoisa: '#e8dcb0' },
  murena: { corpo: 'velho', cabelo: 'elmo', rosto: 'barba', roupa: 'armadura', carrega: 'pergaminho', pele: '#a86a40', corCabelo: '#2a1a10', corRoupa: '#6a3a34', corDetalhe: '#c8b49a', corCoisa: '#8a3a2a' },
  'quinta-escriba': { corpo: 'crianca', cabelo: 'trancas', rosto: 'sardas', roupa: 'tunica-curta', carrega: 'graveto', pele: '#e0b088', corCabelo: '#5a3a1a', corRoupa: '#c8b878', corDetalhe: '#6a6a72', corCoisa: '#8a6a40' },
  estacio: { corpo: 'gordo', cabelo: 'gorro', rosto: 'barba', roupa: 'tunica-curta', carrega: 'remo', pele: '#9a6038', corCabelo: '#7a3a2a', corRoupa: '#4a5a6a', corDetalhe: '#c8a060', corCoisa: '#a87a4a' },
  opimia: { corpo: 'mulher', cabelo: 'rabo', rosto: 'sardas', roupa: 'avental', carrega: 'bolsa', pele: '#e8c09a', corCabelo: '#2a1a14', corRoupa: '#8a7a3a', corDetalhe: '#4a4a52', corCoisa: '#6a4a2a' },
  eolia: { corpo: 'mulher', cabelo: 'comprido', rosto: 'oculos', roupa: 'avental', carrega: 'panela', pele: '#c89068', corCabelo: '#6a2a1a', corRoupa: '#5a4a40', corDetalhe: '#d8a838', corCoisa: '#a87a30' },
  gneu: { corpo: 'homem', cabelo: 'espetado', rosto: 'bigode', roupa: 'remendada', carrega: 'pedra', pele: '#b07a4a', corCabelo: '#1a1a1a', corRoupa: '#9a8064', corDetalhe: '#5a4a3a', corCoisa: '#b8843a' },
};

/** As pessoas da Margem Velha e de Óstia (05/12/2026). */
export const VISUAIS_MARGENS: Record<string, Visual> = {
  nona: { corpo: 'velha', cabelo: 'lenco', rosto: 'rugas', roupa: 'avental', carrega: 'rede', pele: '#d0a07a', corCabelo: '#8a3a3a', corRoupa: '#5a6a7a', corDetalhe: '#d8ccb0', corCoisa: '#a89870' },
  tulia: { corpo: 'gordo', cabelo: 'coque', rosto: 'sardas', roupa: 'avental', carrega: 'pao', pele: '#e8c09a', corCabelo: '#8a5a2a', corRoupa: '#e8e0cc', corDetalhe: '#a4502e', corCoisa: '#c88a40' },
  lino: { corpo: 'magro', cabelo: 'chapeu', rosto: 'barba-branca', roupa: 'tunica-curta', carrega: 'peixe', pele: '#b07a4a', corCabelo: '#c8b070', corRoupa: '#4a6a5a', corDetalhe: '#3a3a2a', corCoisa: '#9ab0b8' },
  nereu: { corpo: 'homem', cabelo: 'rabo', rosto: 'cicatriz', roupa: 'remendada', carrega: 'ancora', pele: '#8a5a3a', corCabelo: '#1a1a22', corRoupa: '#2a4a7a', corDetalhe: '#e8e0d0', corCoisa: '#6a6a70' },
  cora: { corpo: 'crianca', cabelo: 'trancas', rosto: 'sardas', roupa: 'vestido', carrega: 'concha', pele: '#c89068', corCabelo: '#3a2414', corRoupa: '#e0a0a0', corDetalhe: '#f0e8d8', corCoisa: '#f0d0c0' },
};
