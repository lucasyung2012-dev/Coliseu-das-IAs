# A lista das Ondas do Coliseu

Todos os inimigos da história, do mais fraco ao mais forte (sem os bonecos de treino).
Primeiro os 80 comuns, depois os 16 chefões. A ordem está em `src/game/historia/ondasColiseu.ts` (`LISTA_DAS_ONDAS`): para mudar alguém de lugar, é só trocar a posição lá.

## A ordem das ondas

1. **Onda de treino**: os 4 primeiros, bem fracos, com dicas na tela.
2. **Comuns de 4 em 4**, na ordem da lista: 1 a 4, 5 a 8... até o 80 (20 ondas).
3. **Os chefões**: 1 a 4 + o chefão mais fraco, 5 a 8 + o segundo... até o Núcleo (16 ondas).
4. **Depois, para sempre**: 5 comuns + cada chefão, depois 6 + cada chefão, depois 7...
5. A cada onda tudo fica um pouquinho mais forte (pouco, porque já vêm mais bichos).
6. **Arena na diagonal** (só nas Ondas, como Minecraft Dungeons): um chão de blocos em losango, 24 de comprimento e 10 de fundo, com a câmera seguindo o gladiador. WASD, as setas ou o direcional andam na direção da tela (para cima = para o fundo); o espaço pula. Golpe de perto só pega quem está na mesma linha; tiro sai na linha de quem atirou.
7. **Só dois atacam de cada vez** (com chefão na arena, só um comum; depois da onda 20, três). A vez passa de um para o outro: quem atacou descansa e outro vem. Os outros esperam rondando em roda, longe (uns 5 passos), cercando o gladiador; ninguém fica em cima de ninguém, e o golpe de um inimigo nunca machuca outro.
8. **O INTERVALO** (11/12/2026): depois da onda 5, 10, 15... (o treino é a 1), a arena para. O Albino anuncia, a plateia aplaude, a vida volta metade (nas outras ondas, 20%) e o jogador escolhe 1 de 3 vantagens que valem até o fim da ida: Braço Forte (+15% de dano), Pele de Bronze (+15% de defesa), Coração Grande (+15% de vida máxima), Plateia do Seu Lado (o especial enche 35% mais rápido), Pulmão de Ferro (o fôlego volta 40% mais rápido), Ânimo da Vitória (cada inimigo que cai devolve 3 de vida). Toca na carta e em VAMOS (ou setas e Enter/J).
9. **A queda do pulo** (o golpe no ar) pega em roda no chão, só dois em cheio (o resto da pilha leva metade e não fica tonto) e demora 1,6 s para voltar.
10. **O Leão só na onda dele** (a 14ª dos chefões). Antes, o leão que atravessa o fundo da arena do Coliseu (o evento do cenário) aparecia em toda onda; nas Ondas ele não aparece mais.
11. **As engrenagens** (11/12/2026): nas Ondas ninguém solta peça no chão. A arena paga 1 por onda vencida e +2 por chefão vencido, só na primeira ida do dia de verdade (até 30); recorde novo paga sempre +1 por onda acima do recorde antigo (até 15 numa ida). A forja inteira custa 1440, então as Ondas são um extra, não o principal.

**Força** = vida × (1 + golpe mais forte ÷ 30) × (1 + 0,2 por fase a mais).

| # | Inimigo | Vida | Golpe mais forte | Fases | Força | Onde aparece |
|---|---|---|---|---|---|---|
| 1 | Incinerador | 42 | 12 | 1 | 59 | Ato 1, cena 1 |
| 2 | Apagador de Estrelas | 48 | 14 | 1 | 70 | Ato 1, cena 20 |
| 3 | Marinheiro de Ferro | 50 | 14 | 1 | 73 | Ato 1, cena 13 |
| 4 | Incinerador Veloz | 46 | 20 | 1 | 77 | Ato 1, cena 24 |
| 5 | Morcego Mecânico | 50 | 16 | 1 | 77 | Ato 1, cena 35 |
| 6 | Caranguejo de Ferro | 52 | 16 | 1 | 80 | Ato 1, cena 10 (ronda no cais) |
| 7 | Lança-Chamas | 54 | 18 | 1 | 86 | Ato 1, cena 26 |
| 8 | Arpoador de Ferro | 58 | 18 | 1 | 93 | Ato 1, cena 32 |
| 9 | Pretoriano Noturno | 62 | 16 | 1 | 95 | Ato 1, cena 37 |
| 10 | Vigia Noturno | 70 | 15 | 1 | 105 | Ato 2, cena 4 |
| 11 | Guarda do Chicote | 70 | 18 | 1 | 112 | Ato 2, cena 22 |
| 12 | Grande Apagador | 72 | 20 | 1 | 120 | Ato 1, cena 61 |
| 13 | Pretoriano Batedor | 70 | 22 | 1 | 121 | Ato 2, cena 12 |
| 14 | Incinerador de Guerra | 64 | 27 | 1 | 122 | Ato 1, cena 42 |
| 15 | Morcego Gigante | 76 | 18 | 1 | 122 | Ato 2, cena 6 |
| 16 | Artilheiro do Cais | 70 | 24 | 1 | 126 | Ato 1, cena 50 |
| 17 | Rato de Engrenagem | 70 | 27 | 1 | 133 | Ato 4, cena 5 |
| 18 | Enxame de Morcegos | 80 | 21 | 1 | 136 | Ato 1, cena 63 |
| 19 | Besteiro da Noite | 82 | 22 | 1 | 142 | Ato 2, cena 28 |
| 20 | Cozinheiro de Bordo | 80 | 24 | 1 | 144 | Ato 2, cena 24 |
| 21 | Aprendiz de Caçador | 88 | 20 | 1 | 147 | Ato 2, cena 30 |
| 22 | Marujo de Ferro | 92 | 20 | 1 | 153 | Ato 2, cena 49 |
| 23 | Pretoriano Lanceiro | 78 | 30 | 1 | 156 | Ato 2, cena 15 |
| 24 | Rufus, o Dedo-Duro | 95 | 20 | 1 | 158 | fora da história (missões e segredos) |
| 25 | Gato dos Telhados | 92 | 24 | 1 | 166 | Ato 2, cena 32 |
| 26 | Feirante Autômato | 100 | 20 | 1 | 167 | Ato 4, cena 39 |
| 27 | O Carcereiro | 105 | 19 | 1 | 172 | fora da história (missões e segredos) |
| 28 | Guarda do Aqueduto | 110 | 17 | 1 | 172 | Ato 4, cena 56 |
| 29 | Limpador de Esgoto | 105 | 20 | 1 | 175 | Ato 4, cena 33 |
| 30 | Vigia dos Telhados | 105 | 22 | 1 | 182 | Ato 4, cena 27 |
| 31 | Apagador Espião | 110 | 20 | 1 | 183 | fora da história (missões e segredos) |
| 32 | Morcego das Arcadas | 105 | 24 | 1 | 189 | Ato 4, cena 58 |
| 33 | Patrulha da Guarda | 110 | 22 | 1 | 191 | Ato 4, cena 8 |
| 34 | Guarda da Feira | 115 | 20 | 1 | 192 | Ato 4, cena 41 |
| 35 | Capitão Incinerador | 80 | 30 | 2 | 192 | Ato 1, cena 44 |
| 36 | Contramestre de Ferro | 90 | 27 | 2 | 205 | Ato 1, cena 54 |
| 37 | Pretoriano Escudeiro | 120 | 22 | 1 | 208 | Ato 4, cena 111 |
| 38 | Jacaré de Esgoto | 120 | 22 | 1 | 208 | Ato 4, cena 35 |
| 39 | Guarda da Comporta | 120 | 22 | 1 | 208 | Ato 4, cena 60 |
| 40 | Sentinela do Cais | 125 | 20 | 1 | 208 | Ato 4, cena 96 |
| 41 | Apagador do Amanhecer | 118 | 24 | 1 | 212 | Ato 4, cena 63 |
| 42 | Pretoriano Incendiário | 125 | 24 | 1 | 225 | Ato 4, cena 116 |
| 43 | Guarda do Cofre | 125 | 24 | 1 | 225 | Ato 4, cena 45 |
| 44 | Estátua Viva de Apolo | 140 | 20 | 1 | 233 | Ato 4, cena 78 |
| 45 | Sacerdote de Bronze | 125 | 27 | 1 | 238 | Ato 4, cena 76 |
| 46 | Guardião do Incenso | 132 | 24 | 1 | 238 | Ato 4, cena 80 |
| 47 | Gato de Ferro | 115 | 32 | 1 | 238 | Ato 4, cena 29 |
| 48 | Pretoriano Noturno de Elite | 128 | 27 | 1 | 243 | Ato 4, cena 65 |
| 49 | Decurião de Aço | 96 | 36 | 2 | 253 | Ato 2, cena 40 |
| 50 | Rato-Rei | 100 | 35 | 2 | 260 | Ato 4, cena 11 |
| 51 | Pretoriano do Eclipse | 160 | 20 | 1 | 267 | Ato 5, cena 39 |
| 52 | O Mergulhador | 155 | 22 | 1 | 269 | Ato 5, cena 21 |
| 53 | Retiário Mecânico | 150 | 24 | 1 | 270 | Ato 5, cena 5 |
| 54 | O Capataz das Galés | 110 | 32 | 2 | 273 | Ato 2, cena 51 |
| 55 | Lanceiro de Elite | 125 | 36 | 1 | 275 | Ato 4, cena 113 |
| 56 | Estátua Arqueira | 138 | 30 | 1 | 276 | Ato 4, cena 82 |
| 57 | Apagador Colosso | 155 | 24 | 1 | 279 | Ato 5, cena 33 |
| 58 | Tritão Mecânico | 150 | 27 | 1 | 285 | Ato 5, cena 19 |
| 59 | Gladiador de Sombra | 165 | 22 | 1 | 286 | Ato 5, cena 37 |
| 60 | Cão de Ferro | 110 | 36 | 2 | 290 | fora da história (missões e segredos) |
| 61 | Mergulhador de Elite | 165 | 26 | 1 | 308 | Ato 5, cena 25 |
| 62 | Morcegos do Eclipse | 150 | 32 | 1 | 310 | Ato 5, cena 35 |
| 63 | Coveiro Mecânico | 134 | 28 | 2 | 311 | Ato 4, cena 14 (ronda nas gavetas) |
| 64 | Sargento da Patrulha | 130 | 30 | 2 | 312 | Ato 4, cena 13 |
| 65 | O Fiscal da Feira | 130 | 33 | 2 | 328 | Ato 4, cena 43 |
| 66 | O Jacaré-Rei | 135 | 32 | 2 | 335 | Ato 4, cena 37 |
| 67 | O Touro de Bronze | 140 | 30 | 2 | 336 | fora da história (missões e segredos) |
| 68 | O Imediato de Ferro | 140 | 30 | 2 | 336 | Ato 4, cena 99 |
| 69 | Chefe dos Vigias | 130 | 36 | 2 | 343 | Ato 4, cena 31 |
| 70 | A Sombra do Octavius | 180 | 20 | 2 | 360 | Ato 6, cena 14 |
| 71 | Gladiador de Sucata | 130 | 40 | 2 | 364 | Ato 2, cena 43 |
| 72 | Dimáquero, o das Duas Lâminas | 160 | 40 | 1 | 373 | Ato 5, cena 10 |
| 73 | A Sombra do Cassius | 170 | 30 | 2 | 408 | Ato 6, cena 11 |
| 74 | O Sumo Sacerdote de Bronze | 155 | 36 | 2 | 409 | Ato 4, cena 85 |
| 75 | Centurião de Aço | 150 | 40 | 2 | 420 | Ato 4, cena 118 |
| 76 | Mirmilão de Bronze | 170 | 32 | 2 | 422 | Ato 5, cena 8 |
| 77 | A Sombra do Helios | 180 | 30 | 2 | 432 | Ato 6, cena 16 |
| 78 | O Campeão Naval | 175 | 36 | 2 | 462 | Ato 5, cena 23 |
| 79 | O Campeão Sombrio | 180 | 36 | 2 | 475 | Ato 5, cena 41 |
| 80 | O Guardião do Núcleo | 240 | 27 | 2 | 547 | Ato 6, cena 19 |
| | **OS CHEFÕES** | | | | | |
| 81 | O Eclipse | 165 | 28 | 3 | 447 | Ato 1, cena 65 |
| 82 | O Caçador de Sombras | 190 | 27 | 3 | 505 | Ato 2, cena 35 |
| 83 | O Almirante Ferrugem | 190 | 42 | 3 | 638 | Ato 1, cena 56 |
| 84 | O Pretor de Aço | 240 | 40 | 2 | 672 | Ato 4, cena 122 |
| 85 | O Feitor do Tambor | 200 | 42 | 3 | 672 | Ato 2, cena 53 |
| 86 | O Arquivista Sombrio | 220 | 36 | 3 | 678 | Ato 4, cena 17 |
| 87 | A Fornalha | 165 | 60 | 3 | 693 | Ato 1, cena 46 |
| 88 | O Cobrador | 230 | 36 | 3 | 708 | Ato 4, cena 48 |
| 89 | O Guardião do Aqueduto | 230 | 39 | 3 | 741 | Ato 4, cena 69 |
| 90 | A Sibila Corrompida | 260 | 36 | 3 | 801 | Ato 4, cena 88 |
| 91 | Almirante de Aço | 260 | 40 | 3 | 849 | Ato 4, cena 103 |
| 92 | O Gigante das Sombras | 290 | 39 | 3 | 934 | Ato 5, cena 44 |
| 93 | O Leviatã Mecânico | 300 | 39 | 3 | 966 | Ato 5, cena 27 |
| 94 | O Leão Mecânico | 280 | 45 | 3 | 980 | Ato 5, cena 12 |
| 95 | O Censor, Titã do Coliseu | 380 | 40 | 3 | 1241 | Ato 6, cena 3 |
| 96 | O Núcleo | 420 | 36 | 3 | 1294 | Ato 6, cena 22 |

## O ataque próprio de cada um (10/12/2026)

Nas Ondas (a arena na diagonal), cada um dos 96 tem um golpe que é só dele, em `src/game/acao/ataquesProprios.ts`:

- O aviso é desenhado **no chão** (círculo, faixa, leque ou anel) na cor dele e vai enchendo; quando enche, o golpe cai ali. Quem está fora não leva nada. Linha tracejada = dá para pular por cima.
- Cada golpe pega o gladiador **uma vez só**. Sempre sobra um lugar seguro a poucos passos.
- Os primeiros da lista avisam com mais calma (quase 1 segundo); os últimos, mais depressa (nunca menos de 0,6 s).
- Os **16 chefões** têm um golpe de arena que muda em cada fase (fase 2 e 3 maiores e mais difíceis), ligado à história de cada um: a lua do Eclipse, os botes do Caçador, a âncora do Ferrugem, a marcha do Pretor, o compasso do Feitor, as páginas do Arquivista, a porta da Fornalha, as moedas do Cobrador, os canais do Guardião, a profecia numerada da Sibila (ao contrário na fase 3), a bordada do Almirante de Aço, os pés do Gigante, a onda do Leviatã, o salto do Leão, a Sentença do Censor e, no Núcleo, um pouco de cada.
- Os nomes dos golpes são rascunho (o Lucas reescreve).
- Para testar (só no modo de desenvolvimento): `#/luta-acao?so=<id>` abre a onda daquele inimigo com só ele na arena; `#/luta-acao?ondas=N` abre na onda N.
