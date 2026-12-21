# Pedidos

Front-end da [order-pipeline](https://github.com/trindadeeesx/order-pipeline), publicado em
`/pedidos/`. É a loja da Una, uma loja fictícia de cerâmica feita à mão: a tela fala a língua da
loja, e o lado técnico fica num botão discreto.

- Tudo é simulado: a página fala com uma versão em TypeScript dos dois serviços (`src/lib/api/mock.ts`).
  As rotas HTTP respondem como os controllers Java, e por trás timers fazem o papel do relay da
  outbox, das filas do RabbitMQ, dos consumidores e do gateway falso, com as esperas reais de 1, 5 e
  25 segundos e a fila de mensagens com erro. Nada sai do navegador.
- Loja: catálogo, checkout com cartão de teste (o cartão decide como a operadora se comporta) e o
  acompanhamento do pedido (`src/scripts/store.ts` e `src/scripts/tracking.ts`). O pedido responde na
  hora com 202, e a página pergunta o status até o pagamento chegar.
- Painel da loja: a operadora fora do ar, os pagamentos parados na fila de erro com o botão de cobrar
  de novo, e a lista de pedidos (`src/scripts/panel.ts`).
- As peças são desenhos em SVG (`src/components/Piece.astro`), não fotos.
- Ver por dentro: o botão no canto abre todas as requisições (`@trindade/api-console/backstage`).
