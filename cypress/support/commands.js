Cypress.Commands.add('loginComoUsuarioValido', () => {
  cy.request({
    method: 'POST',
    url: '/api/v1/auth/login',
    body: {
      usuario: Cypress.env('usuario'),
      senha: Cypress.env('senha')
    }
  }).then((response) => {
    expect(response.status).to.eq(200)

    cy.window().then((win) => {
      win.localStorage.setItem('token', response.body.token)
    })

    Cypress.env('token', response.body.token)
  })
})