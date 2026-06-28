const { defineConfig } = require('cypress')

module.exports = defineConfig({
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL || 'https://homolog.fintrack.com',
    supportFile: 'cypress/support/e2e.js'
  },
  env: {
    usuario: process.env.CYPRESS_USUARIO || 'usuario.qa',
    senha: process.env.CYPRESS_SENHA || 'senha.qa'
  }
})