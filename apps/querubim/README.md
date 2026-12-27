# Querubim Skate Shop

Uma loja de skate fictícia de Peruíbe, com cara de pintura renascentista. Marca, produtos, preços e
medidas são inventados: é um site demonstrativo, feito pro portfólio do
[Trindade](https://trindadeeesx.github.io).

**No ar:** <https://trindadeeesx.github.io/querubim/>

![Abertura da Querubim: dois personagens pintados andando de skate sobre uma ladeira à noite](docs/home.jpg)

## A ideia

Roxo, limão e osso sobre quase preto. Anjos pintados a óleo andando de skate, e uma lenda pra contar de
onde a casa veio.

## Como funciona

- **Abertura na rolagem** (`src/scripts/opening.ts`). Os dois personagens pintados dão lugar a uma
  catedral, com o skate em 3D (three.js) e uma passagem de partículas.
- **Monta o teu** (`src/scripts/builder.ts`). Desenho, largura e rodas, com o skate girando no dedo.
- **Sacola** (`src/scripts/cart.ts`). Kits com desconto e cupom de teste. Fica guardada no navegador;
  nada é enviado nem cobrado.
- **A lenda** (`src/scripts/legend.ts`). A história contada na rolagem, com pinturas e partículas.

As pinturas, as fotos das peças e o vídeo foram gerados com IA.

Feito com [Astro](https://astro.build/), TypeScript strict, three.js e GSAP, em páginas estáticas.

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
`apps/querubim`.
