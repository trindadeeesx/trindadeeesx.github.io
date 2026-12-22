# order-pipeline-web

Loja da Una, uma marca fictícia de cerâmica feita à mão. É o front-end do [order-pipeline](https://github.com/trindadeeesx/order-pipeline), meus serviços de pedido e pagamento em Java.

**No ar:** <https://trindadeeesx.github.io/pedidos/>\
**Como a API funciona:** <https://trindadeeesx.github.io/backend/order-pipeline/>

![Loja da Una com as quatro peças de cerâmica desenhadas, cada uma com preço e botão de comprar](docs/home.jpg)

## A ideia

Fila de mensagem não aparece na tela. Esta página mostra o que ela muda pra quem compra e pra quem vende: a loja fala a língua da loja, e o lado técnico fica num botão discreto.

- **As peças são desenhadas, não fotografadas.** As formas esmaltadas são o elemento da página (`src/components/Piece.astro`).
- **Porcelana.** Chão branco frio, azul cobalto no texto e os esmaltes das peças como únicas outras cores.
- **Cor com significado.** Verde é pago, vermelho é recusado, âmbar é pagamento esperando nova tentativa.

## As telas

| Compra                                                              | Acompanhamento                                                 | Painel da loja                                                                          |
| ------------------------------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| ![Finalização da compra com os cartões de teste](docs/checkout.jpg) | ![Acompanhamento do pedido até o pagamento](docs/tracking.jpg) | ![Painel com a operadora de cartão, os pagamentos parados e os pedidos](docs/panel.jpg) |

<p>
  <img src="docs/home-mobile.jpg" alt="Loja no celular" width="260" />
</p>

## Como funciona

- **Tudo é simulado.** A página fala com uma versão dos dois serviços em TypeScript (`src/lib/api/mock.ts`). As rotas respondem como as do Java, e por trás timers fazem o papel das filas do RabbitMQ, com as esperas reais de 1, 5 e 25 segundos. Nada sai do navegador.
- **Cartão de teste.** Ele decide como a operadora se comporta: aprova, recusa, demora ou cai.
- **Pagamento que não passa não se perde** (`src/scripts/panel.ts`). Depois de quatro tentativas ele para no painel, até alguém mandar cobrar de novo.
- **Ver por dentro.** O botão no canto abre todas as requisições, com caminho, status e JSON.

Feito com [Astro](https://astro.build/) e TypeScript strict, em página estática.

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
`apps/pedidos`. O repositório `order-pipeline-web` é uma cópia que instala e builda sozinha, com as
configurações compartilhadas em `vendor/`.
