# Agenda

Front-end da [booking-api](https://github.com/trindadeeesx/booking-api), publicado em `/agenda/`.

- Tudo é simulado: a página fala com uma versão da API em TypeScript (`src/lib/api/mock.ts`), que
  segue o mesmo contrato e as mesmas regras do código Java. Nada sai do navegador.
- Toda requisição aparece no painel "Requisições HTTP" (`src/scripts/log.ts`).
- Comportamento em `src/scripts/`, com uma entrada só (`agenda.ts`) pra que os painéis dividam a
  mesma sessão.
