# Pedidos

Front-end da [order-pipeline](https://github.com/trindadeeesx/order-pipeline), publicado em
`/pedidos/`.

- Tudo é simulado: a página fala com uma versão em TypeScript dos dois serviços (`src/lib/api/mock.ts`): as rotas HTTP
  respondem como os controllers Java, e por trás timers fazem o papel do relay da outbox, das filas do
  RabbitMQ, dos consumidores e do gateway falso, com as esperas reais de 1, 5 e 25 segundos e a dlq.
- Cada passo da mensagem acende a esteira (`Conveyor.astro`).
- A chave "Gateway fora do ar" desliga a queda do gateway falso, como os testes fazem no Java.
