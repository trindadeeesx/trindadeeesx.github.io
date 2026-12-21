# Pedidos

Front-end da [order-pipeline](https://github.com/trindadeeesx/order-pipeline), publicado em
`/pedidos/`.

- No ar, a página fala com uma simulação dos dois serviços (`src/lib/api/mock.ts`): as rotas HTTP
  respondem como os controllers Java, e por trás timers fazem o papel do relay da outbox, das filas do
  RabbitMQ, dos consumidores e do gateway falso, com as esperas reais de 1, 5 e 25 segundos e a dlq.
- Cada passo da mensagem acende a esteira (`Conveyor.astro`). Com a API local, a página só enxerga o
  status do pedido; o caminho por dentro fica no Jaeger.
- O botão "Servidor" aceita os dois endereços (order-service e payment-service). Os dois precisam de
  CORS liberado pra origem da página.
- A chave "Gateway fora do ar" só existe na simulação: no Java, quem desliga a queda são os testes.
