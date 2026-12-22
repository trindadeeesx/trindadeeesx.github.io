# Quiosque Maresia

Quiosque de praia com cardápio e reserva de guarda-sol. O quiosque é fictício: é um site demonstrativo, feito pro portfólio do [Trindade](https://github.com/trindadeeesx).

**No ar:** <https://trindadeeesx.github.io/quiosque-maresia/>

![Página inicial do Quiosque Maresia: a frase "Pé na areia, copo gelado." sobre a foto de um drink na praia](docs/home.jpg)

## A ideia

A referência é a placa de quiosque pintada à mão.

- **O cardápio em forma de placa.** É o que marca o site, com a letra gorda da Lilita One.
- **As cores da orla.** Azul de barco, amarelo de guarda-sol e branco de areia.

## As páginas

| Cardápio                                             | Guarda-sol                                                           |
| ---------------------------------------------------- | -------------------------------------------------------------------- |
| ![Cardápio em forma de placa pintada](docs/menu.jpg) | ![Reserva de guarda-sol com dia, pessoas e total](docs/umbrella.jpg) |

<p>
  <img src="docs/home-mobile.jpg" alt="Página inicial no celular" width="260" />
  <img src="docs/menu-mobile.jpg" alt="Cardápio no celular" width="260" />
</p>

## Como funciona

- **Reserva de guarda-sol** (`src/scripts/umbrella-booking.ts`). O número de pessoas vira a quantidade de combos (duas cadeiras em cada) e o total. Os dias seguem o horário da casa: todo dia na temporada, sexta a domingo no resto do ano. No fim aparece um aviso: nada é enviado.
- **Conteúdo em JSON.** Cardápio, combo e horários ficam em `src/content/`.

Feito com [Astro](https://astro.build/) e TypeScript strict, em páginas estáticas.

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
`apps/quiosque-maresia`. O repositório `quiosque-maresia` é uma cópia que instala e builda sozinha, com as
configurações compartilhadas em `vendor/`.

Fotos do [Unsplash](https://unsplash.com/).
