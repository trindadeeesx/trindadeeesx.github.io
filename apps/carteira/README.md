# Carteira

Front-end da [digital-wallet-api](https://github.com/trindadeeesx/digital-wallet-api), publicado em
`/carteira/`.

- No ar, a página fala com uma simulação da API (`src/lib/api/mock.ts`) que segue o mesmo contrato e
  as mesmas regras do código Java: idempotência por `Idempotency-Key`, razão em partidas dobradas,
  saldo que não fica negativo. O botão "Servidor" troca pra uma digital-wallet-api rodando na máquina
  (precisa de CORS liberado pra origem da página).
- A API não tem rota pra listar contas, então a página abre as contas da demonstração ao carregar e
  guarda os ids que criou (`src/lib/wallet.ts`).
- O painel de requisições, o cliente HTTP e a troca de servidor vêm de `@trindade/api-console`.
