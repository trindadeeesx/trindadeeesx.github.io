# booking-web

Página de agendamento do Estúdio Jundu, um salão fictício. É o front-end da [booking-api](https://github.com/trindadeeesx/booking-api), minha API de agendamento em Java.

**No ar:** <https://trindadeeesx.github.io/agenda/>\
**Como a API funciona:** <https://trindadeeesx.github.io/backend/booking-api/>

![Agendamento no Estúdio Jundu: serviço, profissional e horário escolhidos, com o cartão de horário preenchido ao lado](docs/home.jpg)

## A ideia

Esta página é o que um cliente do salão veria ao usar a API: ela fala a língua do salão, e o lado técnico fica num botão discreto.

- **O cartão de horário.** É o que marca a página: o mesmo cartão que o salão entrega no balcão, que vai se preenchendo com a escolha e ganha um carimbo quando a reserva sai.
- **O caderno do salão.** A recepção vê o dia como no caderno: uma coluna por profissional.
- **Cor de tinta de cabelo.** Branco lilás de espelho limpo, berinjela no texto e ameixa no que a pessoa escolhe. Horas e datas em Bodoni, como em revista de beleza.

## As telas

| Recepção                                                             | Mesmo horário                                                                 |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| ![Agenda do dia com uma coluna por profissional](docs/reception.jpg) | ![Vinte clientes pedindo o mesmo horário, e só um conseguindo](docs/race.jpg) |

<p>
  <img src="docs/home-mobile.jpg" alt="Página de agendamento no celular" width="260" />
  <img src="docs/card-mobile.jpg" alt="Cartão de horário carimbado no celular" width="260" />
</p>

## Como funciona

- **Tudo é simulado.** A página fala com uma versão da API em TypeScript (`src/lib/api/mock.ts`), com o mesmo contrato e as mesmas regras do código Java. Nada sai do navegador.
- **Vinte pessoas no mesmo horário** (`src/scripts/race.ts`). Todas pedem ao mesmo tempo e só uma consegue. No Java, quem garante isso é uma regra do PostgreSQL contra sobreposição.
- **Ver por dentro** (`src/scripts/backstage.ts`). O botão no canto abre todas as requisições, com caminho, status e JSON.

Feito com [Astro](https://astro.build/) e TypeScript strict, em página estática.

## Rodar

Precisa do Node 26 e do pnpm.

```sh
pnpm install
pnpm dev     # modo de desenvolvimento
pnpm build   # gera o site em dist/
pnpm lint    # ESLint, Stylelint e Prettier
pnpm check   # tipos
```

## De onde vem este código

O site é desenvolvido e publicado no monorepo
[trindadeeesx.github.io](https://github.com/trindadeeesx/trindadeeesx.github.io), na pasta
`apps/agenda`. O repositório `booking-web` é uma cópia que instala e builda sozinha, com as
configurações compartilhadas em `vendor/`.
