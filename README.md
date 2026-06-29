# Avaliação Técnica QA — FinTrack

Este repositório reúne os artefatos desenvolvidos para a avaliação técnica da vaga de **Analista de Qualidade de Software (QA)**.

## Objetivo

O objetivo desta entrega é apresentar a estratégia de qualidade proposta para a funcionalidade **Transferência Agendada** da plataforma FinTrack.

Além da documentação da avaliação, o repositório também contém os artefatos de automação desenvolvidos durante o desafio, incluindo testes E2E com Cypress, um exemplo de automação de API em JavaScript e o workflow de integração contínua utilizando GitHub Actions.

## Contexto

O desafio considera um cenário em que uma funcionalidade de **Transferência Agendada** foi desenvolvida sobre um módulo financeiro já existente.

Durante o cenário apresentado, algumas informações chamaram atenção e influenciaram diretamente a estratégia adotada nesta entrega:

* houve uma refatoração significativa no backend;
* a API está apenas parcialmente documentada;
* algumas regras de negócio ainda dependem de conhecimento do time de desenvolvimento;
* existe acesso ao banco PostgreSQL para validação dos dados;
* a suíte Cypress existente está desatualizada;
* o prazo para validação da funcionalidade é reduzido.

Esses pontos foram considerados ao longo de todos os exercícios.

## Escopo da entrega

Este repositório contém:

* documentação completa da avaliação técnica;
* automação E2E utilizando Cypress;
* exemplo de automação de testes de API em JavaScript;
* workflow GitHub Actions para execução da suíte em Pull Requests.

Os artefatos foram organizados considerando exclusivamente as informações disponibilizadas no enunciado do desafio.

## Estrutura do repositório

```text
avaliacao-qa-fintrack/
│
├── README.md
├── .gitignore
├── package.json
├── package-lock.json
├── cypress.config.js
│
├── docs/
│   └── avaliacao-tecnica.md
│
├── cypress/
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
├── tests/
│   └── api/
│       └── agendar-transferencia.spec.js
│
└── .github/
    └── workflows/
        └── qa.yml
```

## Documento principal

Toda a documentação da avaliação está concentrada em:

```text
docs/avaliacao-tecnica.md
```

O documento foi organizado por exercício e subitem, seguindo a estrutura proposta no enunciado.

## Organização dos exercícios

| Exercício   | Conteúdo                                 | Local                                                    |
| ----------- | ---------------------------------------- | -------------------------------------------------------- |
| Exercício 1 | Análise de riscos e estratégia de testes | `docs/avaliacao-tecnica.md`                              |
| Exercício 2 | Automação E2E com Cypress                | `docs/avaliacao-tecnica.md` e `cypress/`                 |
| Exercício 3 | Validação de API REST                    | `docs/avaliacao-tecnica.md` e `tests/api/`               |
| Exercício 4 | SQL e validação de dados                 | `docs/avaliacao-tecnica.md`                              |
| Exercício 5 | Métricas, CI/CD e melhoria contínua      | `docs/avaliacao-tecnica.md` e `.github/workflows/qa.yml` |

## Tecnologias utilizadas

* JavaScript
* Cypress
* Axios
* SQL
* PostgreSQL
* GitHub Actions
* Markdown

## Execução

### Pré-requisitos

Para executar os artefatos localmente é necessário:

* Node.js;
* npm;
* uma aplicação compatível com os endpoints e seletores utilizados nos testes;
* variáveis de ambiente configuradas, quando aplicável.

### Instalação

```bash
npm install
```

### Testes E2E

Modo headless:

```bash
npm run test:e2e
```

ou

```bash
npx cypress run
```

Modo interativo:

```bash
npm run cypress:open
```

ou

```bash
npx cypress open
```

### Testes de API

```bash
npm run test:api
```

## Considerações sobre a implementação

Como o desafio não disponibiliza uma aplicação funcional neste repositório, alguns endpoints, seletores, integrações e massas de dados foram simulados de forma consistente com o cenário descrito.

A proposta foi demonstrar como a solução seria estruturada em um projeto real, mantendo foco em organização, clareza e boas práticas.

Durante a implementação foram adotadas algumas decisões de arquitetura para facilitar manutenção e evolução da suíte.

### Page Object

Os elementos da interface foram centralizados em uma classe específica para reduzir duplicação de código e facilitar futuras alterações na interface.

### Comando customizado

O login foi representado por um comando customizado para evitar que a autenticação se tornasse dependência dos cenários de transferência agendada.

### Interceptação da API

Foi utilizado `cy.intercept()` para validar o contrato da requisição enviada ao backend e o comportamento esperado da API.

### Validação pós-ação

Sempre que possível, a validação do resultado foi feita além da interface, utilizando API ou banco de dados como fonte de verificação do estado final.

## Pipeline de CI

O workflow localizado em:

```text
.github/workflows/qa.yml
```

executa automaticamente a suíte Cypress em Pull Requests destinados às branches `main` e `develop`.

Em caso de falha, o pipeline realiza o upload dos artefatos gerados (screenshots e vídeos) e envia uma notificação para o Slack.

## Trade-offs

Como o desafio possui tempo limitado e não disponibiliza uma aplicação executável completa, algumas partes da automação precisaram ser representadas de forma simulada.

Optei por priorizar uma estrutura organizada, decisões de teste bem justificadas e uma automação de fácil manutenção. Em um ambiente real, alguns pontos dependeriam de ajustes, como autenticação, endpoints definitivos, massa de dados e seletores da aplicação.

## Autor

**Tarik Dimitri da Silva Feitosa**
