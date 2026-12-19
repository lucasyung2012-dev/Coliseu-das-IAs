# LYUDIOS: a marca do Lucas

Criada em 19/12/2026. É a marca pessoal do Lucas Yung, para usar em todos os apps dele (Coliseu das IAs, Onda, ROUTIG...).

## O nome
**LYUDIOS**: o **L** de Lucas + "Yung" misturado com "studios", tudo junto (lê-se "li-Ú-dios"). Passou por LUDIOS e L. YUDIOS no mesmo dia.
Antes foi LUDIOS (o St de Studios trocado pelo L), trocado no mesmo dia porque já existiam Ludios/Lodios (até um cassino)
e um pedido de marca LUDIOS no Reino Unido. Antes de vender o jogo em loja, pesquisar o nome novo no INPI.

## O desenho
- Um **L cursivo** cujo pé vira uma **onda** (do app Onda).
- Traço de **pena**, com grossura que varia e leve tremido, para parecer feito à mão (gerado por `scripts/ludios-mao.cjs`, semente 7).
- Cor do traço: de baixo para cima, **azul do Onda → roxo**: `#6FE3D8 #22A3BA #2F86C9 #4F70E6 #6C63F0 #7B3FF6 #A845D8`.
- **Estrela dourada** `#F2C14E` (as estrelas do Coliseu), no alto à direita do laço.
- Fundo da vinheta: **brilho roxo** `#3f1d63` sumindo devagar até o **preto**. Sem anel.

## Arquivos
- `public/brand/ludios-l.svg`: só o L e a estrela, fundo transparente (para pôr sobre qualquer coisa).
- `public/brand/ludios-icone.svg`: quadrado com o fundo roxo/preto (ícone de app).
- `src/brand/ludios.ts`: os desenhos e cores em código. `src/brand/MarcaLudios.tsx`: o logo parado.
- `src/features/abertura/VinhetaLudios.tsx`: a animação ao abrir o jogo (4 s na primeira vez, sem pular; 1 s depois, pode pular).
