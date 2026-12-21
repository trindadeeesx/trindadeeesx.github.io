# Agenda

Front-end da [booking-api](https://github.com/trindadeeesx/booking-api), publicado em `/agenda/`.
Tem cara de app de agendamento do Estúdio Jundu, um salão fictício, e não de console.

- Tudo é simulado: a página fala com uma versão da API em TypeScript (`src/lib/api/mock.ts`), que
  segue o mesmo contrato e as mesmas regras do código Java. Nada sai do navegador.
- Agendar: a tabela de serviços, os profissionais (com o expediente que vem da API), os dias e os
  horários livres. O cartão de horário ao lado se preenche com a escolha; depois da reserva ganha
  um carimbo, e o verso mostra o pedido e a resposta (`src/scripts/card.ts`).
- Recepção: a agenda do dia como o caderno do salão, uma coluna por profissional, com as mudanças
  que cada situação permite. Como cliente, a API responde 403.
- Horário disputado: vinte clientes pedem o mesmo horário ao mesmo tempo; um consegue.
- Bastidores da API: o botão no canto abre todas as requisições (`src/scripts/backstage.ts`).
- Comportamento em `src/scripts/`, com uma entrada só (`agenda.ts`) pra que as telas dividam a
  mesma sessão.
