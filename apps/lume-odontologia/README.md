# Lume Odontologia

Clínica odontológica com página de cada tratamento e agendamento. A clínica é fictícia: é um site demonstrativo, feito pro portfólio do [Trindade](https://github.com/trindadeeesx).

**No ar:** <https://trindadeeesx.github.io/lume-odontologia/>

![Página inicial da Lume: a frase "Dentista sem aquele frio na barriga" ao lado da foto de uma consulta](docs/home.jpg)

## A ideia

Consultório não pode parecer hospital. A página fala com quem tem medo de dentista e conta antes o que vai acontecer.

- **O roteiro da primeira consulta.** É o que marca o site: três passos, e o tratamento só começa quando a pessoa aprova.
- **Azul-ardósia, mais claro e calmo.** Vem de um site antigo.

## As páginas

| Primeira consulta                                            | Tratamento                                   | Agendamento                                                             |
| ------------------------------------------------------------ | -------------------------------------------- | ----------------------------------------------------------------------- |
| ![Os três passos da primeira consulta](docs/first-visit.jpg) | ![Página do clareamento](docs/treatment.jpg) | ![Página de agendamento com dia e horário escolhidos](docs/booking.jpg) |

<p>
  <img src="docs/home-mobile.jpg" alt="Página inicial no celular" width="260" />
  <img src="docs/booking-mobile.jpg" alt="Agendamento no celular" width="260" />
</p>

## Como funciona

- **Agendamento** (`src/scripts/booking.ts`). Monta os próximos dias a partir do horário da clínica, pula domingo e feriado nacional e monta o resumo enquanto a pessoa escolhe. Os horários ocupados são simulados. No fim aparece um aviso: nada é enviado.
- **Tratamentos** (`src/content/treatments.json`). São seis, com uma página estática pra cada.

Feito com [Astro](https://astro.build/) e TypeScript strict, em páginas estáticas.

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
`apps/lume-odontologia`. O repositório `lume-odontologia` é uma cópia que instala e builda sozinha, com as
configurações compartilhadas em `vendor/`.

Fotos do [Unsplash](https://unsplash.com/).
