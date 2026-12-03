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
  marcial: { corpo: 'homem', cabelo: 'elmo', rosto: 'barba', roupa: 'armadura', carrega: 'lanterna', pele: '#d8a070', corCabelo: '#3a2414', corRoupa: '#7a5a2a', corDetalhe: '#a8a8a0', corCoisa: '#4a4a50' },
};
