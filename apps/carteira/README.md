# Carteira

Front-end da [digital-wallet-api](https://github.com/trindadeeesx/digital-wallet-api), publicado em
`/carteira/`. É o app de banco da Tarrafa, uma conta digital fictícia: a tela fala a língua do
banco, e o lado técnico fica num botão discreto.

- Tudo é simulado: a página fala com uma versão da API em TypeScript (`src/lib/api/mock.ts`), que
  segue o mesmo contrato e as mesmas regras do código Java. Nada sai do navegador.
- A API não tem rota pra listar contas, então a página abre as contas da demonstração ao carregar
  (Ana, Bruno e a Padaria Maré Cheia) e guarda os ids que criou (`src/lib/wallet.ts`). O topo
  troca a conta em uso.
- Transferir em três passos: pra quem e quanto, a revisão e o comprovante (`src/scripts/transfer.ts`).
  A chave de idempotência nasce na revisão, então reenviar o mesmo pedido depois de uma queda de
  internet não transfere de novo.
- Vinte pagamentos no mesmo instante: uma conta com R$ 500 manda vinte pagamentos de R$ 50, dez
  passam e o saldo nunca fica negativo (`src/scripts/rush.ts`).
- Ver por dentro: o botão no canto abre todas as requisições (`@trindade/api-console/backstage`).
