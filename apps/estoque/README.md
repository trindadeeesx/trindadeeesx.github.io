# Estoque

Front-end da [stocksentry](https://github.com/trindadeeesx/stocksentry), publicado em `/estoque/`.

- Ao abrir, a página cadastra o Armazém Itinga pela API (`POST /auth/register`), quatro produtos, o
  estoque inicial e um e-mail de alerta. Tudo que aparece veio da API.
- Tudo é simulado: quem responde é a versão em TypeScript em `src/lib/api/mock.ts`: mesmas rotas, status e corpos
  `{ "error": "..." }`, com o isolamento por empresa, o alerta depois da gravação e a janela de 30
  minutos. Nenhum e-mail sai.
- Os alertas chegam pelo stream de eventos: `POST /events/ticket` e depois `GET /events?ticket=...`.
