# A lista das Ondas do Coliseu

Todos os inimigos da história, do mais fraco ao mais forte (sem os bonecos de treino).
Primeiro os 78 comuns, depois os 16 chefões. A ordem está em `src/game/historia/ondasColiseu.ts` (`LISTA_DAS_ONDAS`): para mudar alguém de lugar, é só trocar a posição lá.

**Força** = vida × (1 + golpe mais forte ÷ 30) × (1 + 0,2 por fase a mais).

| # | Inimigo | Vida | Golpe mais forte | Fases | Força | Onde aparece |
|---|---|---|---|---|---|---|
| 1 | Incinerador | 42 | 12 | 1 | 59 | Ato 1, cena 1 |
| 2 | Apagador de Estrelas | 48 | 14 | 1 | 70 | Ato 1, cena 20 |
| 3 | Marinheiro de Ferro | 50 | 14 | 1 | 73 | Ato 1, cena 13 |
| 4 | Incinerador Veloz | 46 | 20 | 1 | 77 | Ato 1, cena 24 |
| 5 | Morcego Mecânico | 50 | 16 | 1 | 77 | Ato 1, cena 35 |
| 6 | Lança-Chamas | 54 | 18 | 1 | 86 | Ato 1, cena 26 |
| 7 | Arpoador de Ferro | 58 | 18 | 1 | 93 | Ato 1, cena 32 |
| 8 | Pretoriano Noturno | 62 | 16 | 1 | 95 | Ato 1, cena 37 |
| 9 | Vigia Noturno | 70 | 15 | 1 | 105 | Ato 2, cena 4 |
| 10 | Guarda do Chicote | 70 | 18 | 1 | 112 | Ato 2, cena 22 |
| 11 | Grande Apagador | 72 | 20 | 1 | 120 | Ato 1, cena 61 |
| 12 | Pretoriano Batedor | 70 | 22 | 1 | 121 | Ato 2, cena 12 |
| 13 | Incinerador de Guerra | 64 | 27 | 1 | 122 | Ato 1, cena 42 |
| 14 | Morcego Gigante | 76 | 18 | 1 | 122 | Ato 2, cena 6 |
| 15 | Artilheiro do Cais | 70 | 24 | 1 | 126 | Ato 1, cena 50 |
| 16 | Rato de Engrenagem | 70 | 27 | 1 | 133 | Ato 4, cena 5 |
| 17 | Enxame de Morcegos | 80 | 21 | 1 | 136 | Ato 1, cena 63 |
| 18 | Besteiro da Noite | 82 | 22 | 1 | 142 | Ato 2, cena 28 |
| 19 | Cozinheiro de Bordo | 80 | 24 | 1 | 144 | Ato 2, cena 24 |
| 20 | Aprendiz de Caçador | 88 | 20 | 1 | 147 | Ato 2, cena 30 |
| 21 | Marujo de Ferro | 92 | 20 | 1 | 153 | Ato 2, cena 49 |
| 22 | Pretoriano Lanceiro | 78 | 30 | 1 | 156 | Ato 2, cena 15 |
| 23 | Rufus, o Dedo-Duro | 95 | 20 | 1 | 158 | fora da história (missões e segredos) |
| 24 | Gato dos Telhados | 92 | 24 | 1 | 166 | Ato 2, cena 32 |
| 25 | Feirante Autômato | 100 | 20 | 1 | 167 | Ato 4, cena 39 |
| 26 | O Carcereiro | 105 | 19 | 1 | 172 | fora da história (missões e segredos) |
| 27 | Guarda do Aqueduto | 110 | 17 | 1 | 172 | Ato 4, cena 56 |
| 28 | Limpador de Esgoto | 105 | 20 | 1 | 175 | Ato 4, cena 33 |
| 29 | Vigia dos Telhados | 105 | 22 | 1 | 182 | Ato 4, cena 27 |
| 30 | Apagador Espião | 110 | 20 | 1 | 183 | fora da história (missões e segredos) |
| 31 | Morcego das Arcadas | 105 | 24 | 1 | 189 | Ato 4, cena 58 |
| 32 | Patrulha da Guarda | 110 | 22 | 1 | 191 | Ato 4, cena 8 |
| 33 | Guarda da Feira | 115 | 20 | 1 | 192 | Ato 4, cena 41 |
| 34 | Capitão Incinerador | 80 | 30 | 2 | 192 | Ato 1, cena 44 |
| 35 | Contramestre de Ferro | 90 | 27 | 2 | 205 | Ato 1, cena 54 |
| 36 | Pretoriano Escudeiro | 120 | 22 | 1 | 208 | Ato 4, cena 111 |
| 37 | Jacaré de Esgoto | 120 | 22 | 1 | 208 | Ato 4, cena 35 |
| 38 | Guarda da Comporta | 120 | 22 | 1 | 208 | Ato 4, cena 60 |
| 39 | Sentinela do Cais | 125 | 20 | 1 | 208 | Ato 4, cena 96 |
| 40 | Apagador do Amanhecer | 118 | 24 | 1 | 212 | Ato 4, cena 63 |
| 41 | Pretoriano Incendiário | 125 | 24 | 1 | 225 | Ato 4, cena 116 |
| 42 | Guarda do Cofre | 125 | 24 | 1 | 225 | Ato 4, cena 45 |
| 43 | Estátua Viva de Apolo | 140 | 20 | 1 | 233 | Ato 4, cena 78 |
| 44 | Sacerdote de Bronze | 125 | 27 | 1 | 238 | Ato 4, cena 76 |
| 45 | Guardião do Incenso | 132 | 24 | 1 | 238 | Ato 4, cena 80 |
| 46 | Gato de Ferro | 115 | 32 | 1 | 238 | Ato 4, cena 29 |
| 47 | Pretoriano Noturno de Elite | 128 | 27 | 1 | 243 | Ato 4, cena 65 |
| 48 | Decurião de Aço | 96 | 36 | 2 | 253 | Ato 2, cena 40 |
| 49 | Rato-Rei | 100 | 35 | 2 | 260 | Ato 4, cena 11 |
| 50 | Pretoriano do Eclipse | 160 | 20 | 1 | 267 | Ato 5, cena 39 |
| 51 | O Mergulhador | 155 | 22 | 1 | 269 | Ato 5, cena 21 |
| 52 | Retiário Mecânico | 150 | 24 | 1 | 270 | Ato 5, cena 5 |
| 53 | O Capataz das Galés | 110 | 32 | 2 | 273 | Ato 2, cena 51 |
| 54 | Lanceiro de Elite | 125 | 36 | 1 | 275 | Ato 4, cena 113 |
| 55 | Estátua Arqueira | 138 | 30 | 1 | 276 | Ato 4, cena 82 |
| 56 | Apagador Colosso | 155 | 24 | 1 | 279 | Ato 5, cena 33 |
| 57 | Tritão Mecânico | 150 | 27 | 1 | 285 | Ato 5, cena 19 |
| 58 | Gladiador de Sombra | 165 | 22 | 1 | 286 | Ato 5, cena 37 |
| 59 | Cão de Ferro | 110 | 36 | 2 | 290 | fora da história (missões e segredos) |
| 60 | Mergulhador de Elite | 165 | 26 | 1 | 308 | Ato 5, cena 25 |
| 61 | Morcegos do Eclipse | 150 | 32 | 1 | 310 | Ato 5, cena 35 |
| 62 | Sargento da Patrulha | 130 | 30 | 2 | 312 | Ato 4, cena 13 |
| 63 | O Fiscal da Feira | 130 | 33 | 2 | 328 | Ato 4, cena 43 |
| 64 | O Jacaré-Rei | 135 | 32 | 2 | 335 | Ato 4, cena 37 |
| 65 | O Touro de Bronze | 140 | 30 | 2 | 336 | fora da história (missões e segredos) |
| 66 | O Imediato de Ferro | 140 | 30 | 2 | 336 | Ato 4, cena 99 |
| 67 | Chefe dos Vigias | 130 | 36 | 2 | 343 | Ato 4, cena 31 |
| 68 | A Sombra do Octavius | 180 | 20 | 2 | 360 | Ato 6, cena 14 |
| 69 | Gladiador de Sucata | 130 | 40 | 2 | 364 | Ato 2, cena 43 |
| 70 | Dimáquero, o das Duas Lâminas | 160 | 40 | 1 | 373 | Ato 5, cena 10 |
| 71 | A Sombra do Cassius | 170 | 30 | 2 | 408 | Ato 6, cena 11 |
| 72 | O Sumo Sacerdote de Bronze | 155 | 36 | 2 | 409 | Ato 4, cena 85 |
| 73 | Centurião de Aço | 150 | 40 | 2 | 420 | Ato 4, cena 118 |
| 74 | Mirmilão de Bronze | 170 | 32 | 2 | 422 | Ato 5, cena 8 |
| 75 | A Sombra do Helios | 180 | 30 | 2 | 432 | Ato 6, cena 16 |
| 76 | O Campeão Naval | 175 | 36 | 2 | 462 | Ato 5, cena 23 |
| 77 | O Campeão Sombrio | 180 | 36 | 2 | 475 | Ato 5, cena 41 |
| 78 | O Guardião do Núcleo | 240 | 27 | 2 | 547 | Ato 6, cena 19 |
| | **OS CHEFÕES** | | | | | |
| 79 | O Eclipse | 165 | 28 | 3 | 447 | Ato 1, cena 65 |
| 80 | O Caçador de Sombras | 190 | 27 | 3 | 505 | Ato 2, cena 35 |
| 81 | O Almirante Ferrugem | 190 | 42 | 3 | 638 | Ato 1, cena 56 |
| 82 | O Pretor de Aço | 240 | 40 | 2 | 672 | Ato 4, cena 122 |
| 83 | O Feitor do Tambor | 200 | 42 | 3 | 672 | Ato 2, cena 53 |
| 84 | O Arquivista Sombrio | 220 | 36 | 3 | 678 | Ato 4, cena 17 |
| 85 | A Fornalha | 165 | 60 | 3 | 693 | Ato 1, cena 46 |
| 86 | O Cobrador | 230 | 36 | 3 | 708 | Ato 4, cena 48 |
| 87 | O Guardião do Aqueduto | 230 | 39 | 3 | 741 | Ato 4, cena 69 |
| 88 | A Sibila Corrompida | 260 | 36 | 3 | 801 | Ato 4, cena 88 |
| 89 | Almirante de Aço | 260 | 40 | 3 | 849 | Ato 4, cena 103 |
| 90 | O Gigante das Sombras | 290 | 39 | 3 | 934 | Ato 5, cena 44 |
| 91 | O Leviatã Mecânico | 300 | 39 | 3 | 966 | Ato 5, cena 27 |
| 92 | O Leão Mecânico | 280 | 45 | 3 | 980 | Ato 5, cena 12 |
| 93 | O Censor, Titã do Coliseu | 380 | 40 | 3 | 1241 | Ato 6, cena 3 |
| 94 | O Núcleo | 420 | 36 | 3 | 1294 | Ato 6, cena 22 |
