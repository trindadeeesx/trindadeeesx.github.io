# Cantina Maré Alta

Cantina italiana de praia, com cardápio em abas e página de reserva. O restaurante é fictício: é um site demonstrativo, feito pro portfólio do [Trindade](https://github.com/trindadeeesx).

**No ar:** <https://trindadeeesx.github.io/cantina-mare-alta/>

![Página inicial da Cantina Maré Alta com a frase "A nonna é italiana. O camarão é daqui."](docs/home.jpg)

## A ideia

"A nonna é italiana. O camarão é daqui." A frase da abertura resume a casa: massa feita na mão e fruto do mar da região.

- **O cardápio em cima da toalha xadrez.** É o que marca o site. O resto fica quieto em volta dele.
- **As cores da mesa.** Vermelho tomate da toalha, azul do mar de Peruíbe e branco.

## As páginas

| Cardápio                                                            | Reserva                                                                     |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| ![Cardápio em abas sobre uma toalha xadrez vermelha](docs/menu.jpg) | ![Página de reserva com dia, horário e número de pessoas](docs/booking.jpg) |

<p>
  <img src="docs/home-mobile.jpg" alt="Página inicial no celular" width="260" />
  <img src="docs/menu-mobile.jpg" alt="Cardápio no celular" width="260" />
</p>

## Como funciona

- **Cardápio** (`src/content/menu.json`). Cinco abas, de massas a bebidas, com preço e descrição. Prato novo é uma linha a mais no JSON.
- **Reserva** (`src/scripts/table-booking.ts`). Mostra os próximos dias abertos (segunda a casa fecha) e os horários do almoço ou do jantar, e monta o resumo enquanto a pessoa escolhe. No fim aparece um aviso: nada é enviado.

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
`apps/cantina-mare-alta`. O repositório `cantina-mare-alta` é uma cópia que instala e builda sozinha, com as
configurações compartilhadas em `vendor/`.

Fotos do [Unsplash](https://unsplash.com/).
