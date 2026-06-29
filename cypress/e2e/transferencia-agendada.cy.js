import TransferenciaAgendadaPage from '../pages/TransferenciaAgendadaPage'

describe('Transferência Agendada', () => {
  beforeEach(() => {
    // Login via API para reduzir dependência da tela de autenticação e manter o teste focado no fluxo de transferência agendada.
    cy.loginComoUsuarioValido()
    
    // Interceptação usada para validar o contrato enviado pelo frontend e o retorno esperado da API de agendamento.
    cy.intercept('POST', '/api/v1/transferencias/agendar').as('postAgendamento')
  })
  it('deve agendar uma transferência com sucesso para uma data futura', () => {
    const transferencia = {
      valor: '1500.00',
      contaOrigem: '98765-4',
      contaDestino: '12345-6',
      dataAgendamento: '2025-08-15',
      descricao: 'Pagamento fornecedor'
    }

    TransferenciaAgendadaPage.visitar()
    TransferenciaAgendadaPage.preencherValor(transferencia.valor)
    TransferenciaAgendadaPage.preencherContaOrigem(transferencia.contaOrigem)
    TransferenciaAgendadaPage.preencherContaDestino(transferencia.contaDestino)
    TransferenciaAgendadaPage.preencherDataAgendamento(transferencia.dataAgendamento)
    TransferenciaAgendadaPage.preencherDescricao(transferencia.descricao)
    TransferenciaAgendadaPage.confirmarAgendamento()

    cy.wait('@postAgendamento').then(({ request, response }) => {
      expect(request.body).to.include({
        conta_origem: transferencia.contaOrigem,
        conta_destino: transferencia.contaDestino,
        data_agendamento: transferencia.dataAgendamento,
        descricao: transferencia.descricao
      })

      expect(Number(request.body.valor)).to.eq(1500.00)
      expect(response.statusCode).to.eq(201)
      expect(response.headers['content-type']).to.contain('application/json')
      expect(response.body).to.have.property('id')
      expect(response.body.status).to.eq('AGENDADO')

      // Validação para não depender apenas da mensagem exibida na tela.
      cy.request({
        method: 'GET',
        url: `/api/v1/transferencias/${response.body.id}`,
        headers: {
          Authorization: `Bearer ${Cypress.env('token')}`
        }
  
      }).then((consulta) => {
        expect(consulta.status).to.eq(200)
        expect(consulta.body.id).to.eq(response.body.id)
        expect(consulta.body.status).to.eq('AGENDADO')
        expect(consulta.body.conta_origem).to.eq(transferencia.contaOrigem)
        expect(consulta.body.conta_destino).to.eq(transferencia.contaDestino)
        expect(consulta.body.data_agendamento).to.eq(transferencia.dataAgendamento)
        expect(consulta.body.data_execucao).to.be.null
      })
    })

    TransferenciaAgendadaPage.validarMensagemSucesso()
  })

  it('não deve permitir agendamento com data passada', () => {
    TransferenciaAgendadaPage.visitar()
    TransferenciaAgendadaPage.preencherValor('500.00')
    TransferenciaAgendadaPage.preencherContaOrigem('98765-4')
    TransferenciaAgendadaPage.preencherContaDestino('12345-6')
    TransferenciaAgendadaPage.preencherDataAgendamento('2024-01-10')
    TransferenciaAgendadaPage.preencherDescricao('Teste data passada')
    TransferenciaAgendadaPage.confirmarAgendamento()

    cy.wait('@postAgendamento').then(({ response }) => {
      expect(response.statusCode).to.be.oneOf([400, 422])
      expect(response.body).to.have.property('message')
      expect(response.body.message.toLowerCase()).to.contain('data')
    })

    TransferenciaAgendadaPage.validarMensagemErro('Data de agendamento inválida')
  })

  it('não deve permitir agendamento com valor igual a zero', () => {
    TransferenciaAgendadaPage.visitar()
    TransferenciaAgendadaPage.preencherValor('0')
    TransferenciaAgendadaPage.preencherContaOrigem('98765-4')
    TransferenciaAgendadaPage.preencherContaDestino('12345-6')
    TransferenciaAgendadaPage.preencherDataAgendamento('2025-08-15')
    TransferenciaAgendadaPage.preencherDescricao('Teste valor zerado')
    TransferenciaAgendadaPage.confirmarAgendamento()

    cy.wait('@postAgendamento').then(({ response }) => {
      expect(response.statusCode).to.be.oneOf([400, 422])
      expect(response.body).to.have.property('message')
      expect(response.body.message.toLowerCase()).to.contain('valor')
    })

    TransferenciaAgendadaPage.validarMensagemErro('Valor deve ser maior que zero')
  })
})