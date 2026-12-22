# digital-wallet-web

App de banco da Tarrafa, uma conta digital fictícia. É o front-end da [digital-wallet-api](https://github.com/trindadeeesx/digital-wallet-api), minha API de carteira digital em Java.

**No ar:** <https://trindadeeesx.github.io/carteira/>\
**Como a API funciona:** <https://trindadeeesx.github.io/backend/digital-wallet-api/>

![Conta da Tarrafa com o saldo no cartão escuro, a transferência e o extrato](docs/home.jpg)

## A ideia

Esta página é o que um cliente do banco veria ao usar a API: ela fala a língua do banco, e o lado técnico fica num botão discreto.

- **Tarrafa** é a rede redonda dos pescadores daqui. A malha dela é a textura do cartão de saldo.
- **O comprovante.** É o que marca a página: papel térmico com a borda rasgada, a prova de que o dinheiro andou.
- **Mar fundo e amarelo de boia.** O amarelo aparece só em marcas pequenas no cartão escuro.

## As telas

| Comprovante                                                        | Vinte pagamentos                                                               |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| ![Comprovante de transferência em papel térmico](docs/receipt.jpg) | ![Vinte pagamentos ao mesmo tempo, dez aceitos e dez recusados](docs/rush.jpg) |

<p>
  <img src="docs/home-mobile.jpg" alt="Conta no celular" width="260" />
  <img src="docs/receipt-mobile.jpg" alt="Comprovante no celular" width="260" />
</p>

## Como funciona

- **Tudo é simulado.** A página fala com uma versão da API em TypeScript (`src/lib/api/mock.ts`), com o mesmo contrato e as mesmas regras do código Java. Nada sai do navegador.
- **Reenvio sem cobrar de novo** (`src/scripts/transfer.ts`). A chave de idempotência nasce na revisão, então repetir o pedido depois de uma queda de internet não transfere duas vezes.
- **Vinte pagamentos no mesmo instante** (`src/scripts/rush.ts`). Uma conta com R$ 500 manda vinte de R$ 50: dez passam e o saldo nunca fica negativo.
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
`apps/carteira`. O repositório `digital-wallet-web` é uma cópia que instala e builda sozinha, com as
configurações compartilhadas em `vendor/`.
