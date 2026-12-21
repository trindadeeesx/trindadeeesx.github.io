# Agenda

Front-end da [booking-api](https://github.com/trindadeeesx/booking-api), publicado em `/agenda/`.

- No ar, a página fala com uma simulação da API (`src/lib/api/mock.ts`) que segue o mesmo contrato
  e as mesmas regras do código Java. O botão "Servidor" troca pra uma booking-api rodando na máquina
  (precisa de CORS liberado pra origem da página e de dados cadastrados pelo admin).
- Toda requisição aparece no painel "Requisições HTTP" (`src/scripts/log.ts`).
- Comportamento em `src/scripts/`, com uma entrada só (`agenda.ts`) pra que os painéis dividam a
  mesma sessão.
