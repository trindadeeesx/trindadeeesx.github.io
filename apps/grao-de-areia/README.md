# Grão de Areia

Café com espaço de trabalho, com cardápio e reserva de mesa. O café é fictício: é um site demonstrativo, feito pro portfólio do [Trindade](https://github.com/trindadeeesx).

**No ar:** <https://trindadeeesx.github.io/grao-de-areia/>

![Página inicial do Grão de Areia: a frase "Café passado na hora e uma mesa pra trabalhar" ao lado da foto de um latte](docs/home.jpg)

## A ideia

A casa vende duas coisas, café e um lugar pra trabalhar, e a página trata as duas juntas: o passe do cowork já vem com café.

- **O cardápio por método de preparo.** É o que marca o site: espresso, coado, prensa, gelado.
- **Marrom de café torrado.** O grafite de um site antigo esquentou até virar café, com a cor da crema no destaque.

## As páginas

| Cardápio                                                    | Cowork                                                             |
| ----------------------------------------------------------- | ------------------------------------------------------------------ |
| ![Cardápio organizado por método de preparo](docs/menu.jpg) | ![Mapa das mesas do cowork com uma mesa escolhida](docs/desks.jpg) |

<p>
  <img src="docs/home-mobile.jpg" alt="Página inicial no celular" width="260" />
  <img src="docs/menu-mobile.jpg" alt="Cardápio no celular" width="260" />
</p>

## Como funciona

- **Reserva de mesa** (`src/scripts/desk-booking.ts`). Mostra os próximos dias abertos e o mapa das mesas, com algumas já ocupadas, e soma o total conforme a escolha. As ocupadas são simuladas, sempre as mesmas pro mesmo dia. No fim aparece um aviso: nada é enviado.
- **Conteúdo em JSON.** Cardápio, passes e horários ficam em `src/content/`.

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
`apps/grao-de-areia`. O repositório `grao-de-areia` é uma cópia que instala e builda sozinha, com as
configurações compartilhadas em `vendor/`.

Fotos do [Unsplash](https://unsplash.com/).
