# ancora-seguros

Âncora Seguros, corretora de seguros fictícia. Site demonstrativo publicado em `trindadeeesx.github.io/ancora-seguros/`.

- Páginas: início (com a calculadora de cobertura), `/seguro-de-vida/`, `/previdencia/` e `/residencial/`.
- Os três seguros saem de `src/content/products.json`; as etapas de atendimento, de `src/content/steps.json`.
- Calculadora em `src/scripts/coverage-calculator.ts`: (gastos mensais × 12 × anos) + dívidas. É só uma estimativa e o site avisa isso.
- Formulário de contato demonstrativo, sem envio real.

Comandos (na raiz do repositório): `pnpm --filter ancora-seguros dev`, `pnpm --filter ancora-seguros build`.
