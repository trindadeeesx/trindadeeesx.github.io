# Derrete

Marca de picolé de fruta em que trocar o sabor muda o site inteiro. A marca é fictícia: é um site demonstrativo, feito pro portfólio do [Trindade](https://github.com/trindadeeesx).

**No ar:** <https://trindadeeesx.github.io/derrete/>

![Página inicial da Derrete: um picolé de melancia no meio do nome da marca em letras enormes](docs/home.jpg)

## A ideia

A regra é **"o fundo é a casca e o picolé é o miolo"**: cada fruta traz as cores dela, e trocar o sabor troca a página toda.

O nome usa a Climate Crisis, uma fonte com um eixo que derrete as letras. Ele vai de inteiro a derretido, e o final da página é o único lugar em que isso acontece, junto com o picolé.

## As páginas

| Sabores                                                                          | Mordida                                                         |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| ![Os quatro sabores lado a lado, cada um na coluna da sua cor](docs/flavors.jpg) | ![Picolé mordido, com o texto da etapa ao lado](docs/bites.jpg) |

| Caixa                                              | Final                                               |
| -------------------------------------------------- | --------------------------------------------------- |
| ![Caixa com oito picolés misturados](docs/box.jpg) | ![Picolé e nome da marca derretendo](docs/melt.jpg) |

<p>
  <img src="docs/home-mobile.jpg" alt="Página inicial no celular" width="260" />
  <img src="docs/box-mobile.jpg" alt="Caixa no celular" width="260" />
</p>

## Como funciona

- **Abertura e sabores** (`FlavorStage.astro`, `stage.ts`, `act.ts`). Os quatro picolés têm o mesmo contorno, então três esperam escondidos atrás do primeiro e saem na rolagem.
- **Mordida** (`Bites.astro`, `bites.ts`). A rolagem só escolhe a etapa; a mordida toca sozinha.
- **Caixa** (`BoxBuilder.astro`, `box.ts`). Oito picolés misturados do jeito que a pessoa quiser. O pedido é demonstrativo: nada é enviado nem cobrado.
- **Final** (`Melt.astro`, `melt.ts`). São 36 quadros desenhados num canvas, carregados pouco antes de aparecer.
- **Sem JavaScript ou com movimento reduzido**, tudo vira seções comuns, uma embaixo da outra.

Feito com [Astro](https://astro.build/) e TypeScript strict, em página estática.

## As imagens

Os picolés foram feitos com IA (Nano Banana) a partir de modelos 3D do projeto, usados como molde. É por
isso que uma foto troca pela outra sem pular: todas nasceram do mesmo contorno. Os moldes, os originais e
o script que recorta tudo ficam fora deste repositório.

## Rodar

Precisa do Node 26 e do pnpm.

```sh
pnpm install
pnpm dev     # modo de desenvolvimento
pnpm build   # gera o site em dist/
pnpm lint    # ESLint, Stylelint e Prettier
pnpm check   # tipos
```

## De onde vem este código

O site é desenvolvido e publicado no monorepo
[trindadeeesx.github.io](https://github.com/trindadeeesx/trindadeeesx.github.io), na pasta
`apps/derrete`. O repositório `derrete` é uma cópia que instala e builda sozinha, com as
configurações compartilhadas em `vendor/`.
