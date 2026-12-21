# Carteira

Front-end da [digital-wallet-api](https://github.com/trindadeeesx/digital-wallet-api), publicado em
`/carteira/`.

- Tudo é simulado: a página fala com uma versão da API em TypeScript (`src/lib/api/mock.ts`), que
  segue o mesmo contrato e as mesmas regras do código Java: idempotência por `Idempotency-Key`,
  razão em partidas dobradas, saldo que não fica negativo. Nada sai do navegador.
- A API não tem rota pra listar contas, então a página abre as contas da demonstração ao carregar e
  guarda os ids que criou (`src/lib/wallet.ts`).
- O painel de requisições e o cliente HTTP vêm de `@trindade/api-console`.
