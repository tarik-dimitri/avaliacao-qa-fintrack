# Avaliação Técnica QA — FinTrack

Repositório criado para organizar os artefatos da avaliação técnica para a vaga de Analista de Qualidade de Software QA.

## Objetivo

O objetivo desta entrega é apresentar uma estratégia de qualidade para a feature de Transferência Agendada da plataforma FinTrack, considerando análise de riscos, estratégia de testes, automação E2E com Cypress, validação de API REST, consultas SQL, métricas de qualidade e integração com CI/CD.

## Contexto

A FinTrack é uma plataforma de gestão financeira B2B. O módulo analisado é o de Transferências entre contas, com foco na funcionalidade de Transferência Agendada.

O cenário apresentado informa que:

- houve uma refatoração significativa no backend;
- a API REST está parcialmente documentada;
- algumas regras de negócio ainda não estão formalizadas;
- existe banco PostgreSQL acessível para validação;
- há uma suíte Cypress existente, porém desatualizada;
- a funcionalidade precisa ser validada antes de ir para produção.

## Estrutura do repositório

```text
avaliacao-qa-fintrack/
│
├── README.md
├── .gitignore
├── package.json
├── cypress.config.js
│
├── docs/
│   └── avaliacao-tecnica.md
│
cypress/
│   ├── e2e/
│   │   └── transferencia-agendada.cy.js
│   ├── fixtures/
│   │   └── transferencia-agendada.json
│   ├── pages/
│   │   └── TransferenciaAgendadaPage.js
│   └── support/
│       ├── commands.js
│       └── e2e.js
│
└── .github/
    └── workflows/
        └── qa.yml
```

## Documento principal

A documentação completa da avaliação está disponível em:

```text
docs/avaliacao-tecnica.md
```

O documento está organizado por exercício e subitem, conforme solicitado no enunciado.

## Mapeamento dos exercícios

| Exercício | Conteúdo | Local |
|---|---|---|
| Exercício 1 | Análise de riscos e estratégia de testes | `docs/avaliacao-tecnica.md` |
| Exercício 2 | Automação E2E com Cypress | `docs/avaliacao-tecnica.md` e pasta `cypress/` |
| Exercício 3 | Validação de API REST | `docs/avaliacao-tecnica.md` |
| Exercício 4 | SQL e validação de dados | `docs/avaliacao-tecnica.md` |
| Exercício 5 | Métricas, CI/CD e melhoria contínua | `docs/avaliacao-tecnica.md` e `.github/workflows/qa.yml` |

## Artefatos de código

### Exercício 2 — Automação E2E com Cypress

```text
cypress/e2e/transferencia-agendada.cy.js
cypress/fixtures/transferencia-agendada.json
cypress/pages/TransferenciaAgendadaPage.js
cypress/support/commands.js
cypress/support/e2e.js
cypress.config.js
```

### Exercício 5.2 — Pipeline GitHub Actions

```text
.github/workflows/qa.yml
```

## Tecnologias utilizadas

- Markdown
- JavaScript
- Cypress
- Axios
- SQL
- PostgreSQL
- GitHub Actions

## Pré-requisitos para execução local

Para executar os testes Cypress localmente, é necessário ter:

- Node.js instalado;
- npm instalado;
- aplicação disponível em ambiente compatível com os endpoints e seletores utilizados;
- variáveis de ambiente configuradas, quando aplicável.

## Instalação

```bash
npm install
```

## Executar testes Cypress em modo headless

```bash
npm run test:e2e
```

ou:

```bash
npx cypress run
```

## Abrir Cypress em modo interativo

```bash
npm run cypress:open
```

ou:

```bash
npx cypress open
```

## Observações sobre execução

Os testes foram escritos com base no cenário apresentado no desafio técnico.

Como o enunciado não disponibiliza uma aplicação real executável neste repositório, alguns endpoints, seletores e massas foram simulados de forma coerente com as informações fornecidas.

A intenção dos artefatos é demonstrar:

- organização da suíte;
- uso de Page Object;
- separação de responsabilidades;
- interceptação de chamadas de API;
- validação de contrato;
- validação pós-ação via API ou banco;
- integração com pipeline de CI.

## Decisões de arquitetura

### Page Object

Foi utilizado Page Object para centralizar seletores e ações da tela de Transferência Agendada, reduzindo duplicação e facilitando manutenção.

### Login via comando customizado

O login foi representado como comando customizado para reduzir dependência da tela de autenticação e manter o foco dos testes no fluxo de transferência agendada.

### Interceptação de API

Foi utilizado `cy.intercept` para validar o contrato da requisição enviada ao backend e o retorno esperado da API.

### Validação pós-ação

Após o agendamento, a validação do estado final foi simulada via API, evitando depender apenas da mensagem exibida na interface.

## Pipeline QA

O arquivo `.github/workflows/qa.yml` configura a execução da suíte Cypress em pull requests para as branches `main` e `develop`.

O pipeline contempla:

- checkout do repositório;
- configuração do Node.js;
- instalação das dependências;
- execução dos testes Cypress;
- upload de screenshots em caso de falha;
- upload de vídeos em caso de falha;
- notificação no Slack em caso de falha.

## Trade-offs assumidos

Como o prazo do desafio é curto e o cenário não fornece uma aplicação real executável, a entrega prioriza clareza, organização, estratégia e demonstração de raciocínio técnico.

A automação foi estruturada para representar uma implementação realista, mas alguns pontos dependem de ajustes conforme ambiente, seletores reais, autenticação real e massa de dados disponível.

## Autor

Tarik Dimitri da Silva Feitosa