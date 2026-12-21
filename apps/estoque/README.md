# Estoque

Front-end da [stocksentry](https://github.com/trindadeeesx/stocksentry), publicado em `/estoque/`. É o
sistema de estoque do Armazém Itinga, um atacado fictício: a tela fala a língua do armazém, e o lado
técnico fica num botão discreto.

- Tudo é simulado: quem responde é a versão em TypeScript em `src/lib/api/mock.ts`, com as mesmas
  rotas, status e corpos `{ "error": "..." }`, o isolamento por empresa, o alerta depois da gravação e
  a janela de 30 minutos. Nenhum e-mail sai.
- Ao abrir, a página cadastra o Armazém pela API (`POST /auth/register`), quatro produtos, o estoque
  inicial e um e-mail de alerta (`src/lib/company.ts`). Tudo que aparece veio da API.
- Estoque: cada produto é uma etiqueta de prateleira com a linha do mínimo, e o formulário registra
  saída, entrada e contagem (`src/scripts/stock.ts` e `src/scripts/move.ts`).
- Alertas: chegam pelo stream de eventos (`POST /events/ticket` e depois `GET /events?ticket=...`) e
  aparecem na hora num aviso no canto da tela (`src/scripts/alerts.ts`).
- Outra empresa: a Mercearia Sambaqui entra com a conta dela e tenta ver e mexer no estoque do Armazém
  (`src/scripts/other.ts`).
- Ver por dentro: o botão no canto abre todas as requisições e eventos (`@trindade/api-console/backstage`).
