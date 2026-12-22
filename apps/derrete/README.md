# derrete

Projeto demonstrativo de uma marca fictícia, feito por Trindade.
Publicado em `trindadeeesx.github.io/derrete/`.

Marca de picolé de fruta. A regra é "o fundo é a casca e o picolé é o miolo": trocar o sabor muda as
cores do site. O nome usa a fonte Climate Crisis, que tem um eixo que derrete as letras.

## Como a página anda

- **Abertura e sabores** (`FlavorStage.astro`, `stage.ts`, `act.ts`): um palco fixo. Os quatro
  picolés têm o mesmo contorno, então três esperam escondidos atrás do primeiro e saem na rolagem.
- **Mordida** (`Bites.astro`, `bites.ts`): a rolagem só escolhe a etapa; a mordida toca sozinha.
- **Caixa** (`BoxBuilder.astro`, `box.ts`): qualquer botão com `data-add` põe um picolé nela.
- **Final** (`Melt.astro`, `melt.ts`): 36 quadros desenhados num canvas, carregados pouco antes.

Sem JavaScript ou com movimento reduzido, tudo vira seções comuns, uma embaixo da outra.

## Imagens

Feitas com IA (Nano Banana) a partir de modelos 3D do projeto, usados como molde. É por isso que uma
foto troca pela outra sem pular. Os originais, os moldes e o script que recorta tudo ficam fora deste
repositório, em `derrete-imagens/` (`node recortar.mjs` grava em `src/assets/`).
