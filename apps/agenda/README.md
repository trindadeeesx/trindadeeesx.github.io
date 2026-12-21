# Agenda

Front-end da [booking-api](https://github.com/trindadeeesx/booking-api), publicado em `/agenda/`.
É a página de agendamento do Estúdio Jundu, um salão fictício: a tela fala a língua do salão, e
o lado técnico fica num botão discreto.

- Tudo é simulado: a página fala com uma versão da API em TypeScript (`src/lib/api/mock.ts`), que
  segue o mesmo contrato e as mesmas regras do código Java. Nada sai do navegador.
- Agendar: a tabela de serviços, os profissionais (com o expediente que vem da API), os dias e os
  horários livres. O cartão de horário ao lado se preenche com a escolha e ganha um carimbo
  quando a reserva sai (`src/scripts/card.ts`).
- Minhas reservas: as reservas da Lia, cliente, com o cancelamento.
- Recepção: a aba entra como a equipe do salão. A agenda do dia aparece como o caderno do salão,
  uma coluna por profissional, com as mudanças que cada situação permite. Embaixo, vinte clientes
  pedem o mesmo horário ao mesmo tempo, e só um consegue.
- Ver por dentro: o botão no canto abre todas as requisições, com caminho, status e JSON. É o
  único lugar da página onde eles aparecem (`src/scripts/backstage.ts`).
- A explicação técnica (a regra do PostgreSQL contra sobreposição) fica na página do projeto no
  portfólio.
