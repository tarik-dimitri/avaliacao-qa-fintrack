# Avaliação Técnica — Analista de Qualidade de Software (QA)

**Candidato:** Tarik Dimitri da Silva Feitosa

**Empresa:** Talent Studio by UDS Tecnologia

**Projeto:** FinTrack — Transferência Agendada

**Repositório GitHub:**

> https://github.com/tarik-dimitri/avaliacao-qa-fintrack

---

# Objetivo

Este documento apresenta minha proposta de estratégia de qualidade para a funcionalidade de **Transferência Agendada** da plataforma **FinTrack**, contemplando análise de riscos, estratégia de testes, automação E2E, validação de API, consultas SQL e práticas de qualidade para sustentação da entrega.

Todas as respostas foram elaboradas considerando exclusivamente o cenário apresentado no desafio técnico e as informações disponibilizadas no enunciado.

Sempre que uma regra de negócio não estava explicitamente definida, tratei o ponto como uma premissa de trabalho ou como uma dúvida de refinamento, evitando assumir comportamentos que não foram especificados.

---

# Premissas adotadas

Durante a elaboração desta avaliação considerei as seguintes premissas:

- A funcionalidade de Transferência Agendada possui comportamento semelhante ao fluxo de transferência imediata, acrescentando apenas as regras relacionadas ao agendamento para datas futuras.
- O ambiente de homologação representa um ambiente estável para execução dos testes.
- A API REST disponibilizada corresponde ao backend atualmente em homologação.
- O banco PostgreSQL pode ser utilizado para validação da persistência dos dados.
- O objetivo da automação é demonstrar estratégia, organização e cobertura dos principais riscos da funcionalidade, e não reproduzir integralmente um ambiente produtivo.

# Exercício 1 — Análise de Risco e Estratégia de Testes

## 1.1 Riscos identificados

Considerando que a funcionalidade realiza movimentação financeira e passou recentemente por uma refatoração no backend, minha primeira preocupação seria reduzir o risco de falhas que possam gerar impacto financeiro, inconsistência de dados ou perda de confiança do usuário.

A tabela abaixo apresenta os principais riscos que eu priorizaria durante a validação.

| Descrição do risco | Probabilidade | Justificativa | Impacto ao usuário final | Tipo de teste que mitigaria |
|--------------------|---------------|---------------|--------------------------|-----------------------------|
| Transferência executada antes da data agendada. | Alta | A funcionalidade passou recentemente por uma refatoração e depende diretamente da lógica de agendamento. | Movimentação financeira indevida e perda de confiança do usuário. | Testes de integração, API e validação em banco de dados. |
| Transferência não executada na data programada. | Alta | O processamento depende de rotinas agendadas e integrações que podem falhar silenciosamente. | O pagamento esperado não acontece, podendo gerar prejuízos operacionais ao cliente. | Testes de integração, E2E e validação do processamento agendado. |
| Agendamento aceito para datas inválidas ou passadas. | Média | A regra de datas futuras foi descrita de forma superficial e pode não estar validada em todas as camadas da aplicação. | Criação de agendamentos inconsistentes e comportamento inesperado do sistema. | Testes funcionais, testes de API e validação das regras de negócio. |
| Criação de agendamentos duplicados após múltiplos envios da mesma requisição. | Média | Falhas de idempotência são comuns em operações financeiras quando há retry ou duplo clique. | Transferências duplicadas, impacto financeiro e retrabalho operacional. | Testes de API, concorrência e idempotência. |
| Usuário sem permissão conseguir visualizar ou criar agendamentos utilizando outra conta. | Baixa | O cenário depende de falhas na camada de autorização, mas possui alto impacto caso ocorra. | Exposição de dados sensíveis e risco de fraude. | Testes de autenticação, autorização e segurança. |
| Lentidão ou falha no processamento de grande volume de transferências agendadas. | Média | O processamento pode degradar conforme aumenta a quantidade de agendamentos simultâneos. | Atrasos na execução das transferências e degradação da experiência do usuário. | Testes de performance, carga e estresse. |

## 1.2 Perguntas obrigatórias para refinamento

A frase "funciona igual à transferência imediata, mas para datas futuras" ajuda a direcionar o entendimento inicial, mas ainda deixa pontos importantes em aberto. Antes de validar ou automatizar essa funcionalidade, eu levaria as perguntas abaixo para refinamento.

1. **Qual é a menor data permitida para agendamento?**  
   Preciso entender se o sistema permite agendar apenas a partir do próximo dia ou se aceita a data atual com horário futuro. Essa definição impacta diretamente os cenários de data mínima.

2. **Existe um horário específico para a execução da transferência agendada?**  
   A data por si só não deixa claro se a transferência será executada no início do dia, em horário comercial, no fim do dia ou por algum job com periodicidade definida.

3. **O saldo deve ser validado no momento do agendamento ou somente no momento da execução?**  
   Essa é uma das principais regras do fluxo. Se o saldo for validado no agendamento, o comportamento esperado é um. Se for validado apenas na execução, os cenários de teste e as mensagens de erro mudam bastante.

4. **O valor fica reservado ou bloqueado após o agendamento?**  
   Caso o valor não seja reservado, o cliente pode usar o saldo antes da data programada. Isso afeta regras de saldo disponível, extrato e possíveis falhas no dia da execução.

5. **O limite diário da conta deve considerar a data de criação do agendamento ou a data de execução?**  
   Como existe limite diário na conta, é importante entender se ele será consumido no momento em que o usuário agenda ou somente quando a transferência for executada.

6. **É possível cancelar uma transferência agendada? Até quando?**  
   Mesmo que o endpoint apresentado seja de criação, cancelamento costuma fazer parte do ciclo de vida desse tipo de operação. Sem essa regra, o fluxo fica incompleto do ponto de vista do usuário.

7. **O sistema deve impedir agendamentos duplicados?**  
   Preciso saber como tratar casos de duplo clique, timeout, retry da API ou envio repetido da mesma solicitação. Essa definição é importante para validar idempotência.

8. **Quais status uma transferência agendada pode assumir?**  
   Para validar corretamente tela, API e banco, preciso conhecer o ciclo de vida esperado. Por exemplo: AGENDADO, CANCELADO, EXECUTADO, FALHOU ou EXPIRADO.

## 1.3 Estratégia de testes para 2 dias de validação

Considerando o prazo de apenas 2 dias, eu não tentaria cobrir todos os cenários possíveis. Minha estratégia seria baseada em risco, priorizando primeiro as validações que podem gerar impacto financeiro, inconsistência de dados ou falha de segurança.

Minha ordem de prioridade seria:

1. Testes de Integração e API;
2. Testes Unitários;
3. Testes End-to-End (E2E);
4. Testes de Segurança;
5. Testes de Performance.

Essa ordem foi definida priorizando os cenários com maior risco de impacto financeiro e maior retorno de cobertura no menor tempo possível.

### Prioridade 1 — Testes de integração e API

Eu começaria pela API e pela integração com o banco, porque essa camada permite validar mais regras de negócio em menos tempo. Como a transferência agendada depende de data, saldo, limite e persistência, eu priorizaria:

- criação de agendamento válido;
- data passada ou inválida;
- valor zero, negativo ou acima do limite;
- saldo insuficiente;
- conta origem e destino;
- status inicial do agendamento;
- persistência correta no banco;
- comportamento com requisições duplicadas.

Essa seria minha primeira frente porque reduz rapidamente o risco principal da funcionalidade: criar ou executar uma transferência financeira de forma incorreta.

### Prioridade 2 — Testes unitários

Mesmo que o QA não implemente todos os testes unitários diretamente, eu alinharia com os desenvolvedores a necessidade de cobertura nas regras críticas do backend, principalmente:

- validação de data futura;
- validação de valor permitido;
- regra de limite diário;
- regra de saldo insuficiente;
- normalização de status;
- cálculo ou definição da data de execução.

Eu não colocaria testes unitários como primeira execução do QA em homologação, mas considero essa camada importante para evitar regressões futuras na regra de negócio.

### Prioridade 3 — Testes E2E com Cypress

Depois de validar API e persistência, eu evoluiria a suíte Cypress apenas nos fluxos mais importantes:

- agendamento com sucesso;
- tentativa de agendamento com data inválida;
- tentativa de agendamento com valor inválido.

Como o prazo é curto e a suíte existente está desatualizada, eu evitaria criar uma grande cobertura E2E neste primeiro momento. A ideia seria garantir o fluxo principal e pelo menos um cenário negativo crítico, sem transformar a interface no único ponto de validação.

### Prioridade 4 — Segurança

Faria uma validação mínima de segurança ainda dentro dos 2 dias, principalmente em API:

- requisição sem autenticação;
- token inválido ou expirado;
- usuário tentando agendar usando conta origem sem permissão;
- manipulação de payload para outra conta.

Mesmo que esses cenários sejam poucos, eu não deixaria segurança totalmente fora da validação, porque o módulo envolve dados financeiros e contas de usuários.

### Prioridade 5 — Performance

Por último, faria uma checagem básica de performance, sem propor um teste de carga completo neste ciclo. O foco seria observar:

- tempo de resposta do endpoint de agendamento;
- comportamento com múltiplas requisições em sequência;
- risco de duplicidade em cenários de retry;
- possível lentidão no processamento de agendamentos.

Eu abriria mão de um teste de carga mais elaborado nesta primeira validação, porque o prazo é curto. Deixaria essa frente como recomendação para uma etapa seguinte, principalmente se houver expectativa de alto volume de agendamentos.

### O que eu abriria mão neste primeiro ciclo

Com apenas 2 dias, eu abriria mão de uma cobertura E2E extensa, testes visuais detalhados, testes cross-browser completos e teste de carga robusto. Preferiria concentrar o esforço nos cenários que podem causar impacto financeiro ou inconsistência de dados.

## Uso de IA

**Ferramenta utilizada:** ChatGPT.

**Prompt ou instrução principal utilizada:**
Revise minha análise de riscos, as perguntas de refinamento e a estratégia de testes para verificar se a priorização está coerente com um cenário financeiro e com o prazo informado no desafio.

**O que foi gerado automaticamente:**
Foram apresentadas sugestões de organização da análise de riscos, observações sobre a estratégia de testes e recomendações para tornar a justificativa das prioridades mais clara.

**Ajustes, correções ou complementos realizados:**
Analisei criticamente todas as sugestões e utilizei apenas aquelas que faziam sentido para o cenário descrito no enunciado. Reorganizei alguns riscos, simplifiquei trechos da estratégia e mantive a priorização baseada no impacto para o negócio e no prazo de dois dias informado no desafio. As decisões finais de conteúdo e priorização foram tomadas por mim.


---

# Exercício 2 — Automação E2E com Cypress

## 2.1 Problemas identificados no teste existente

Teste original analisado:

```javascript
describe('Transferência Imediata', () => {
  it('deve transferir com sucesso', () => {
    cy.visit('/transferencia')
    cy.get('#valor').type('100')
    cy.get('#conta-destino').type('12345-6')
    cy.get('#btn-transferir').click()
    cy.contains('Transferência realizada').should('be.visible')
  })
})
```

Os principais problemas que identifiquei foram:

| Problema | Impacto |
|----------|---------|
| Valida apenas uma mensagem na tela | O teste pode passar mesmo que a transferência não tenha sido persistida corretamente. |
| Não valida a chamada de API | Não há garantia de que o frontend enviou o contrato correto para o backend. |
| Não valida status code nem body da resposta | Falhas de contrato podem passar despercebidas. |
| Não valida estado final via API ou banco | O teste fica restrito à interface e pode gerar falso positivo. |
| Não utiliza Page Object ou padrão equivalente | A manutenção fica mais difícil conforme a tela evolui. |
| Usa seletores diretamente no teste | A spec fica acoplada à implementação da tela. |
| Não possui massa de dados organizada | Dificulta manutenção e reaproveitamento dos cenários. |
| Não cobre cenários negativos | Valida apenas o caminho feliz. |
| Não trata duplicidade | Em fluxo financeiro, duplo clique ou retry pode gerar impacto relevante. |
| Não deixa claro como o usuário foi autenticado | O teste depende de uma condição externa não documentada. |

Na minha visão, o maior risco desse teste é ele passar sem garantir que houve processamento real da transferência. Para um fluxo financeiro, eu não consideraria suficiente validar apenas uma mensagem visual.

## 2.2 Evolução do teste para Transferência Agendada

Para evoluir o teste, organizei a automação em arquivos separados dentro da estrutura Cypress:

```text
cypress/
├── e2e/
│   └── transferencia-agendada.cy.js
├── fixtures/
│   └── transferencia-agendada.json
├── pages/
│   └── TransferenciaAgendadaPage.js
└── support/
    ├── commands.js
    └── e2e.js
```

A implementação completa está no repositório, na pasta `cypress/`.

As principais decisões foram:

- utilizar **Page Object** para centralizar ações e seletores da tela;
- manter os dados de teste em **fixture**, facilitando manutenção;
- fazer login por comando customizado, evitando dependência da tela de autenticação;
- usar `cy.intercept` para validar a requisição enviada ao backend;
- validar a resposta da API, incluindo status code, headers e body;
- simular validação pós-ação via API, para não depender apenas da mensagem exibida em tela;
- incluir um cenário de duplicidade, porque esse risco foi identificado no Exercício 1.

Trecho do Page Object:

```javascript
preencherFormulario(transferencia) {
  this.preencherValor(transferencia.valor)
  this.preencherContaOrigem(transferencia.contaOrigem)
  this.preencherContaDestino(transferencia.contaDestino)
  this.preencherDataAgendamento(transferencia.dataAgendamento)
  this.preencherDescricao(transferencia.descricao)
}
```

Trecho da validação do contrato com `cy.intercept`:

```javascript
cy.wait('@postAgendamento').then(({ request, response }) => {
  expect(request.body).to.include({
    conta_origem: agendamentoValido.contaOrigem,
    conta_destino: agendamentoValido.contaDestino,
    data_agendamento: agendamentoValido.dataAgendamento,
    descricao: agendamentoValido.descricao
  })

  expect(Number(request.body.valor)).to.eq(1500.00)
  expect(response.statusCode).to.eq(201)
  expect(response.headers['content-type']).to.contain('application/json')
  expect(response.body).to.have.property('id')
  expect(response.body.status).to.eq('AGENDADO')
})
```

Cenários cobertos na suíte:

Cenários cobertos na suíte:

| Cenário | Tipo | Objetivo |
|---------|------|----------|
| Agendar transferência com sucesso para data futura | Positivo | Validar o fluxo principal da funcionalidade. |
| Não permitir agendamento com data passada | Negativo | Validar regra de data futura. |
| Não permitir agendamento com valor igual a zero | Negativo | Validar regra de valor permitido. |

Optei por implementar três cenários porque atendem integralmente ao requisito do enunciado, que solicita pelo menos três cenários distintos, incluindo ao menos um cenário negativo. A seleção prioriza o fluxo principal da funcionalidade e duas regras de negócio críticas relacionadas à validação de data e valor.

## 2.3 Trade-off: Cypress x Playwright

Eu levaria essa discussão olhando primeiro para o contexto do time, e não apenas para a ferramenta.

Hoje já existe uma suíte Cypress no projeto, mesmo que desatualizada. Com a sprint prestes a fechar e apenas 2 dias para validação, eu não recomendaria trocar a ferramenta neste momento. A prioridade agora seria recuperar a confiabilidade mínima da suíte existente e cobrir os fluxos críticos da Transferência Agendada.

Argumentos para manter Cypress no curto prazo:

- já existe uma base Cypress no projeto;
- o time provavelmente já tem algum histórico com a ferramenta;
- evita custo de migração durante uma entrega crítica;
- atende bem aos principais fluxos E2E web;
- permite evoluir a suíte atual sem interromper a validação da sprint.

Argumentos a favor de avaliar Playwright:

- melhor suporte nativo a múltiplos navegadores;
- boa performance;
- boa estabilidade em cenários modernos;
- recursos interessantes para múltiplas abas, contextos isolados e cenários mais complexos.

Minha recomendação seria **não substituir Cypress por Playwright nesta sprint**. Eu manteria Cypress para a entrega atual e abriria uma prova de conceito com Playwright depois, usando poucos cenários críticos para comparar estabilidade, velocidade, curva de aprendizado e custo de manutenção.

Com isso, o time toma uma decisão baseada em evidência, sem aumentar o risco da entrega atual.

## Uso de IA

**Ferramenta utilizada:** Claude (integrado ao VS Code).

**Prompt ou instrução principal utilizada:**
Analise a implementação da automação localizada na pasta cypress juntamente com a seção exercicio 2 no arquivo docs/avaliacao-tecnica.md. Verifique se a documentação representa corretamente o código implementado, identifique inconsistências entre ambos e sugira apenas melhorias de organização, legibilidade e manutenção, sem alterar o escopo atual do projeto.

**O que foi gerado automaticamente:**
Foi apresentada uma revisão da implementação apontando oportunidades de simplificação, melhorias de organização da suíte, reutilização de código e inconsistências entre a documentação e a automação.

**Ajustes, correções ou complementos realizados:**
Revisei cada sugestão e incorporei apenas as que melhoravam a organização do projeto sem alterar o escopo da solução proposta. Mantive a definição dos cenários, a estratégia de automação e a estrutura final da suíte conforme meu entendimento da funcionalidade e dos requisitos do desafio. Todas as decisões sobre implementação permaneceram sob minha responsabilidade.

---

# Exercício 3 — Validação de API REST

Endpoint analisado:

```http
POST /api/v1/transferencias/agendar
```

Payload base:

```json
{
  "valor": 1500.00,
  "conta_origem": "98765-4",
  "conta_destino": "12345-6",
  "data_agendamento": "2025-08-15",
  "descricao": "Pagamento fornecedor"
}
```

Resposta de sucesso documentada:

```http
HTTP 201
```

```json
{
  "id": "uuid",
  "status": "AGENDADO"
}
```

## 3.1 Plano de testes de API

| ID     | Cenário                           | Entrada                                                         | Resultado esperado                                                              |
| ------ | --------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| API-01 | Criar agendamento com sucesso     | Payload completo com valor válido, contas válidas e data futura | Retornar HTTP 201, body com `id` em formato UUID e `status` igual a `AGENDADO`. |
| API-02 | Validar campo `valor` obrigatório | Payload sem o campo `valor`                                     | Retornar HTTP 400 ou 422 com mensagem indicando campo obrigatório.              |
| API-03 | Não permitir valor igual a zero   | `valor = 0`                                                     | Retornar HTTP 400 ou 422 com mensagem de valor inválido.                        |
| API-04 | Não permitir valor negativo       | `valor = -100`                                                  | Retornar HTTP 400 ou 422 com mensagem de valor inválido.                        |
| API-05 | Não permitir data passada         | `data_agendamento` anterior à data atual                        | Retornar HTTP 400 ou 422 com mensagem relacionada à data.                       |
| API-06 | Validar formato inválido de data  | `data_agendamento = "15/08/2025"`                               | Retornar HTTP 400 ou 422 com mensagem de formato inválido.                      |
| API-07 | Validar conta origem inexistente  | `conta_origem` não cadastrada                                   | Retornar HTTP 404, 400 ou 422, conforme padrão da API.                          |
| API-08 | Validar conta destino inexistente | `conta_destino` não cadastrada                                  | Retornar HTTP 404, 400 ou 422, conforme padrão da API.                          |
| API-09 | Validar autenticação ausente      | Requisição sem token                                            | Retornar HTTP 401.                                                              |
| API-10 | Validar saldo insuficiente        | Valor maior que o saldo disponível                              | Retornar HTTP 400, 409 ou 422, sem criar agendamento válido.                    |
| API-11 | Validar idempotência              | Duas requisições iguais com a mesma chave de idempotência       | Não deve criar dois agendamentos distintos.                                     |
| API-12 | Validar limite diário excedido    | Valor acima do limite diário da conta origem                    | Retornar HTTP 400, 409 ou 422, conforme regra da API.                           |

Para automação inicial, eu priorizaria os cenários de sucesso, saldo insuficiente e idempotência. Esses três cenários cobrem o fluxo principal, uma regra crítica de negócio e um risco importante em operações financeiras.

## 3.2 Script de automação de API em JavaScript

A automação foi implementada em JavaScript utilizando Axios, conforme permitido no enunciado.

Arquivo no repositório:

```text
tests/api/agendar-transferencia.spec.js
```

O script cobre os três cenários que considero mais críticos:

1. criação de transferência agendada com sucesso;
2. rejeição por saldo insuficiente;
3. prevenção de duplicidade por idempotência.

A implementação contém validações específicas de:

* status code;
* header `Content-Type`;
* campo `id`;
* formato UUID;
* campo `status`;
* mensagens de erro;
* comportamento da segunda requisição com a mesma chave de idempotência.

Trecho principal de validação do contrato de sucesso:

```javascript
function validarContratoSucesso(response) {
  assert.strictEqual(response.status, 201, 'Status esperado deve ser HTTP 201')
  validarHeaderJson(response)
  assert.ok(response.data.id, 'Body deve retornar o campo id')
  assert.match(
    response.data.id,
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    'Campo id deve estar no formato UUID'
  )
  assert.strictEqual(response.data.status, 'AGENDADO', 'Status deve retornar AGENDADO')
}
```

A escolha desses três cenários foi baseada em risco. Campos obrigatórios e formatos inválidos são importantes e estão no plano de testes, mas eu priorizaria a automação inicial nos cenários com maior impacto financeiro e maior chance de regressão.

## 3.3 Registro dos defeitos encontrados

Durante a execução, foram identificados dois defeitos:

| ID         | Defeito                                                                                 | Impacto                                                                                 |
| ---------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| BUG-API-01 | Endpoint retorna HTTP 200 em vez de HTTP 201 para criação bem-sucedida                  | Quebra o contrato documentado da API e pode afetar integrações ou testes automatizados. |
| BUG-API-02 | Campo `status` retorna de forma inconsistente, alternando entre `agendado` e `AGENDADO` | Pode gerar falhas em consumidores da API que dependem de valores padronizados.          |

### Bug report completo — BUG-API-01

**Título:**
`POST /api/v1/transferencias/agendar` retorna HTTP 200 em criação bem-sucedida, divergindo da documentação

**Ambiente:**
Homologação
API: FinTrack
Endpoint: `POST /api/v1/transferencias/agendar`
Data da execução: 29/06/2026

**Pré-condições:**

* Usuário autenticado.
* Conta origem ativa.
* Conta destino válida.
* Valor dentro do saldo e limite permitido.
* Data de agendamento futura.

**Payload utilizado:**

```json
{
  "valor": 1500.00,
  "conta_origem": "98765-4",
  "conta_destino": "12345-6",
  "data_agendamento": "2025-08-15",
  "descricao": "Pagamento fornecedor"
}
```

**Passos para reprodução:**

1. Enviar uma requisição `POST` para `/api/v1/transferencias/agendar`.
2. Informar um payload válido com valor, conta origem, conta destino, data futura e descrição.
3. Executar a requisição com token válido.
4. Observar o status code retornado pela API.
5. Comparar o retorno com a documentação do endpoint.

**Resultado esperado:**
A API deve retornar `HTTP 201 Created`, conforme documentado, indicando criação bem-sucedida do recurso.

**Resultado obtido:**
A API retorna `HTTP 200 OK`, mesmo quando o agendamento é criado com sucesso.

**Evidências:**

* Response da requisição indicando `HTTP 200`.
* Body retornado com `id` e `status`.
* Documentação do endpoint informando resposta esperada `HTTP 201`.

**Severidade:** Média
A operação aparentemente é criada, mas existe quebra de contrato da API.

**Prioridade:** Alta
Deve ser corrigido antes da liberação ou a documentação deve ser atualizada, pois consumidores da API e testes automatizados podem depender do contrato documentado.

**Sugestão:**
Alinhar implementação, documentação e testes automatizados. Para criação de novo recurso, eu manteria `HTTP 201 Created`, conforme já previsto na documentação.

## Uso de IA

**Ferramenta utilizada:** Claude (integrado ao VS Code).

**Prompt ou instrução principal utilizada:**
Analise o arquivo tests/api/agendar-transferencia.spec.js juntamente com a seção do Exercício 3 em docs/avaliacao-tecnica.md. Verifique se o código e a documentação estão consistentes, avalie a organização das validações e sugira apenas melhorias de clareza e manutenção, preservando os cenários definidos.

**O que foi gerado automaticamente:**
Foi apresentada uma revisão do script apontando oportunidades de melhoria na organização das funções, padronização das validações e consistência entre o código implementado e a documentação do Exercício 3. Também foram sugeridos pequenos ajustes para melhorar a legibilidade e reduzir duplicações, preservando a estratégia de testes definida.

**Ajustes, correções ou complementos realizados:**
Avaliei as sugestões recebidas e utilizei apenas melhorias relacionadas à organização e legibilidade. Mantive a estratégia de testes, os três cenários automatizados e todas as validações definidas por mim com base na análise de risco realizada anteriormente. As decisões finais permaneceram alinhadas ao enunciado e ao objetivo da automação.


---


# Exercício 4 — SQL e Validação de Dados

## 4.1 Queries SQL para validação pós-execução

Para as consultas abaixo, considerei como parâmetro o identificador da transferência criada durante o teste, representado por `:transferencia_id`.

### a) Confirmar que o agendamento foi salvo corretamente com todos os campos esperados

```sql
SELECT
  id,
  conta_origem,
  conta_destino,
  valor,
  status,
  tipo,
  data_criacao,
  data_agendamento,
  data_execucao,
  usuario_id
FROM transferencias
WHERE id = :transferencia_id
  AND conta_origem = :conta_origem
  AND conta_destino = :conta_destino
  AND valor = :valor
  AND data_agendamento = :data_agendamento
  AND status = :status;
```

Essa query confirma se a transferência foi persistida corretamente e se os principais campos armazenados correspondem aos valores enviados durante o teste.

### b) Validar que nenhuma transferência agendada foi executada antes da data programada

```sql
SELECT
  id,
  conta_origem,
  conta_destino,
  valor,
  status,
  tipo,
  data_agendamento,
  data_execucao,
  usuario_id
FROM transferencias
WHERE data_execucao IS NOT NULL
  AND data_execucao < data_agendamento;
```

Essa query identifica transferências que possuem data de execução anterior à data de agendamento.

### c) Identificar possíveis duplicidades de agendamento

```sql
SELECT
  t1.id AS transferencia_id_1,
  t2.id AS transferencia_id_2,
  t1.conta_origem,
  t1.conta_destino,
  t1.valor,
  t1.data_agendamento,
  t1.data_criacao AS data_criacao_1,
  t2.data_criacao AS data_criacao_2
FROM transferencias t1
JOIN transferencias t2
  ON t1.id <> t2.id
  AND t1.conta_origem = t2.conta_origem
  AND t1.conta_destino = t2.conta_destino
  AND t1.valor = t2.valor
  AND t1.data_agendamento = t2.data_agendamento
  AND ABS(EXTRACT(EPOCH FROM (t2.data_criacao - t1.data_criacao))) < 300
WHERE t1.data_criacao < t2.data_criacao;
```

Essa query busca possíveis duplicidades considerando mesmo valor, mesma conta origem, mesma conta destino, mesma data de agendamento e registros criados com menos de 5 minutos de diferença.

### d) Verificar se a tabela de auditoria registrou a criação do agendamento

```sql
SELECT
  id,
  entidade,
  entidade_id,
  acao,
  usuario_id,
  timestamp,
  payload_antes,
  payload_depois
FROM auditoria
WHERE entidade = 'transferencias'
  AND entidade_id = :transferencia_id
ORDER BY timestamp DESC;
```

Essa query verifica se existe registro de auditoria relacionado à transferência criada. Como o enunciado não informa os valores possíveis do campo `acao`, eu validaria o retorno analisando se a ação registrada representa a criação do agendamento.

## 4.2 Processo de investigação para registros com `data_execucao < data_agendamento`

Encontrar 3 registros com `data_execucao < data_agendamento` seria tratado como um ponto crítico de investigação, porque indica possível execução de transferências antes da data escolhida pelo usuário.

Meu processo seria:

1. **Preservar as evidências**  
   Salvaria os IDs das transferências, contas envolvidas, valores, `data_criacao`, `data_agendamento`, `data_execucao`, status, tipo, usuário e resultado da query utilizada.

2. **Validar se existe problema de timezone ou tipo de dado**  
   Antes de concluir que houve execução antecipada, verificaria se as datas estão gravadas no mesmo fuso horário e se os campos usam o mesmo padrão de data/hora.

3. **Consultar a auditoria dos registros afetados**  
   Verificaria quem criou os agendamentos, qual payload foi gravado, se houve alteração posterior e em qual momento a execução foi registrada.

4. **Procurar padrão entre os 3 casos**  
   Analisaria se os registros têm algo em comum, como mesmo usuário, conta, horário de criação, valor, data de agendamento ou janela de execução.

5. **Reproduzir em homologação, se possível**  
   Criaria um novo agendamento controlado para uma data futura e acompanharia se ele permanece sem `data_execucao` até a data correta.

6. **Escalar para o time**  
   Comunicaria o Tech Lead, o desenvolvedor responsável e a PO, apresentando as evidências coletadas para avaliação conjunta do impacto, identificação da causa raiz e definição da estratégia mais adequada para a liberação da funcionalidade.

A comunicação com o time seria objetiva:

> Durante a validação em banco, identifiquei 3 transferências com data_execucao anterior à data_agendamento. Estou validando se existe relação com timezone ou se há falha na regra de execução. Compartilho as evidências para avaliarmos o impacto e definirmos conjuntamente a estratégia antes da liberação da funcionalidade.

## Uso de IA

**Ferramenta utilizada:** ChatGPT.

**Prompt ou instrução principal utilizada:**
Revise as consultas SQL e o processo de investigação para verificar se estão coerentes com o cenário apresentado e sem assumir regras que não foram documentadas.

**O que foi gerado automaticamente:**
Foram apresentadas sugestões para simplificar algumas consultas, reduzir suposições sobre regras de negócio e tornar o processo de investigação mais objetivo.

**Ajustes, correções ou complementos realizados:**
Revisei todas as sugestões e mantive apenas aquelas compatíveis com as informações disponibilizadas no desafio. Optei por remover qualquer premissa não sustentada pelo enunciado e preservei uma abordagem baseada em evidências, auditoria e investigação técnica. As decisões finais sobre as consultas e o processo de investigação foram tomadas por mim.


---

# Exercício 5 — Métricas, CI/CD e Melhoria Contínua

## 5.1 Dashboard mínimo de QA

| Indicador                                  | O que mede                                               | Como calcular                                                | Threshold aceitável                 | Como ajuda o time                                                             |
| ------------------------------------------ | -------------------------------------------------------- | ------------------------------------------------------------ | ----------------------------------- | ----------------------------------------------------------------------------- |
| Quantidade de bugs críticos em produção                   | Quantidade de bugs críticos encontrados em produção por sprint     | Quantidade de bugs críticos encontrados em produção por sprint                    | 0 bugs críticos em produção        | Mostra se a validação antes da release está sendo suficiente.                 |
| Taxa de aprovação dos testes automatizados | Estabilidade da suíte automatizada                       | Testes aprovados / total de testes executados                | Acima de 95%                        | Ajuda a identificar regressões e instabilidade da suíte.                      |
| Cobertura dos fluxos críticos              | Quanto dos fluxos de maior risco está coberto por testes | Fluxos críticos cobertos / total de fluxos críticos mapeados | Acima de 80%                        | Garante foco nas funcionalidades de maior impacto para o negócio.             |
| Tempo médio de correção de bugs            | Tempo entre abertura e correção dos defeitos             | Média entre data de abertura e data de resolução             | Até 2 dias para bugs altos/críticos | Ajuda o time a entender gargalos na correção.                                 |
| Reabertura de bugs                         | Defeitos corrigidos que voltaram por falha na correção   | Bugs reabertos / bugs resolvidos                             | Abaixo de 10%                       | Indica qualidade da correção e necessidade de melhorar análise de causa raiz. |

Eu começaria com esses cinco indicadores porque eles são simples de acompanhar e ajudam o time a tomar decisões sem criar uma carga operacional alta.

## 5.2 Workflow GitHub Actions

O workflow foi criado no arquivo:

```text
.github/workflows/qa.yml
```

Ele executa a suíte Cypress apenas em Pull Requests para as branches `main` e `develop`, faz upload de screenshots e vídeos em caso de falha e envia notificação para o Slack quando a suíte falha.

## 5.3 Resposta situacional

Eu responderia de forma colaborativa, sem entrar em confronto:

> Concordo que o código pode parecer simples agora, mas como estamos falando de uma funcionalidade financeira, o risco não está só na complexidade do código. O risco está no impacto de uma falha: executar uma transferência antes da data, duplicar agendamento ou aceitar uma regra inválida.
>
> Minha proposta não é automatizar tudo, e sim proteger os fluxos mais críticos. Podemos começar com poucos testes bem escolhidos: sucesso, data inválida, saldo insuficiente e duplicidade. Assim mantemos a suíte enxuta, mas com cobertura nos pontos que mais poderiam gerar impacto para o usuário e para o negócio.

## Uso de IA

**Ferramenta utilizada:** Claude (integrado ao VS Code).

**Prompt principal utilizado:**
Analise o arquivo .github/workflows/qa.yml juntamente com a seção do Exercício 5 em docs/avaliacao-tecnica.md. Verifique se a documentação descreve corretamente o pipeline implementado, identifique inconsistências e sugira melhorias de organização e robustez, sem ampliar o escopo da solução.

**O que foi gerado automaticamente:**
Foi apresentada uma revisão do workflow GitHub Actions e da documentação correspondente, destacando oportunidades de melhoria na organização do pipeline, consistência entre a implementação e o documento, além de pequenos ajustes para tornar a configuração mais robusta sem alterar o comportamento esperado.

**Ajustes realizados:**
Revisei os indicadores para manter foco em métricas simples e úteis para tomada de decisão, ajustei o workflow acrescentando "if-no-files-found: ignore" nos passos de upload porque em alguns cenários, a suíte pode falhar antes mesmo de gerar screenshots ou vídeos. Sem essa opção, o próprio passo de upload pode falhar porque a pasta não existe, mascarando a causa original da falha. Com essa opção sugerida, o pipeline continua mostrando o motivo real da falha dos testes e o upload é feito quando os arquivos existirem. Já quando não existir, o pipeline apenas ignora esse passo. Achei coerente a sugestão e decidi acrescentar.
