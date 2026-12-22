# Âncora Seguros

Corretora de seguros com calculadora de cobertura e uma página pra cada produto. A corretora é fictícia: é um site demonstrativo, feito pro portfólio do [Trindade](https://github.com/trindadeeesx).

**No ar:** <https://trindadeeesx.github.io/ancora-seguros/>

![Página inicial da Âncora Seguros: a frase "Sua família amparada, aconteça o que acontecer" ao lado da foto de uma família no sofá](docs/home.jpg)

## A ideia

O tom é de conversa calma: a página explica cada seguro e faz a conta junto com a pessoa antes de chamar pra falar com um corretor.

- **Mar fundo, areia e coral.** O azul-marinho dá o tom sério, e o coral aparece só no destaque.
- **Fraunces nos títulos.** A serifa dá o tom de conversa; a Inter Tight cuida do texto.
- **A calculadora em forma de recibo.** É o que marca o site: a conta fica à vista, com a cobertura sugerida em número grande.

## As páginas

| Calculadora                                                                         | Produto                                       |
| ----------------------------------------------------------------------------------- | --------------------------------------------- |
| ![Calculadora de cobertura com o resultado em forma de recibo](docs/calculator.jpg) | ![Página do seguro de vida](docs/product.jpg) |

<p>
  <img src="docs/home-mobile.jpg" alt="Página inicial no celular" width="260" />
  <img src="docs/calculator-mobile.jpg" alt="Calculadora no celular" width="260" />
</p>

## Como funciona

- **Calculadora** (`src/scripts/coverage-calculator.ts`). A conta é (gastos do mês × 12 × anos) + dívidas. É só uma estimativa pra começar a conversa, e a página avisa isso ao lado do resultado.
- **Produtos** (`src/content/products.json`). Seguro de vida, previdência e residencial saem do mesmo arquivo, uma página estática pra cada.
- **Contato.** O formulário é demonstrativo: nada é enviado nem guardado.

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
`apps/ancora-seguros`. O repositório `ancora-seguros` é uma cópia que instala e builda sozinha, com as
configurações compartilhadas em `vendor/`.

Fotos do [Unsplash](https://unsplash.com/).
