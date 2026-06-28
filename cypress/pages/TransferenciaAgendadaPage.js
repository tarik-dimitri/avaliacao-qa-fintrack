class TransferenciaAgendadaPage {
  visitar() {
    cy.visit('/transferencia/agendada')
  }

  preencherValor(valor) {
    cy.get('[data-testid="input-valor"]').clear().type(valor)
  }

  preencherContaOrigem(contaOrigem) {
    cy.get('[data-testid="input-conta-origem"]').clear().type(contaOrigem)
  }

  preencherContaDestino(contaDestino) {
    cy.get('[data-testid="input-conta-destino"]').clear().type(contaDestino)
  }

  preencherDataAgendamento(dataAgendamento) {
    cy.get('[data-testid="input-data-agendamento"]').clear().type(dataAgendamento)
  }

  preencherDescricao(descricao) {
    cy.get('[data-testid="input-descricao"]').clear().type(descricao)
  }

  preencherFormulario(transferencia) {
    this.preencherValor(transferencia.valor)
    this.preencherContaOrigem(transferencia.contaOrigem)
    this.preencherContaDestino(transferencia.contaDestino)
    this.preencherDataAgendamento(transferencia.dataAgendamento)
    this.preencherDescricao(transferencia.descricao)
  }

  confirmarAgendamento() {
    cy.get('[data-testid="btn-agendar-transferencia"]').click()
  }

  confirmarAgendamentoDuasVezes() {
    cy.get('[data-testid="btn-agendar-transferencia"]').dblclick()
  }

  validarMensagemSucesso() {
    cy.contains('Transferência agendada com sucesso').should('be.visible')
  }

  validarMensagemErro(mensagem) {
    cy.contains(mensagem).should('be.visible')
  }
}

export default new TransferenciaAgendadaPage()