import { createContext } from 'react';
import type { Contagem } from '@/game/historia/desafios';

/**
 * Quem quer saber o que aconteceu nas lutas (o QUADRO DE DESAFIOS DO BRUTUS): a história põe aqui uma função que
 * soma a contagem de cada luta no save. Fora da história (o protótipo), fica vazio e nada é contado.
 */
export const RegistroLuta = createContext<((c: Contagem) => void) | null>(null);
