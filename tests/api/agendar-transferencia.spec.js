const axios = require('axios')
const assert = require('assert')
const crypto = require('crypto')

const client = axios.create({
  baseURL: process.env.API_BASE_URL || 'https://homolog.fintrack.com/api/v1',
  validateStatus: () => true,
  headers: {
    Authorization: `Bearer ${process.env.AUTH_TOKEN || 'token-qa'}`,
    'Content-Type': 'application/json'
  }
})

function validarHeaderJson(response) {
  assert.ok(
    response.headers['content-type']?.includes('application/json'),
    'O Content-Type deve ser application/json'
  )
}

function validarContratoSucesso(response) {
  assert.strictEqual(response.status, 201)
  validarHeaderJson(response)
  assert.ok(response.data.id)
  assert.match(
    response.data.id,
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  )
  assert.strictEqual(response.data.status, 'AGENDADO')
}

async function cenarioSucesso() {
  console.log('Cenário 1 - Agendamento com sucesso')

  const response = await client.post('/transferencias/agendar', {
    valor: 1500.00,
    conta_origem: '98765-4',
    conta_destino: '12345-6',
    data_agendamento: '2025-08-15',
    descricao: 'Pagamento fornecedor'
  })

  validarContratoSucesso(response)

  console.log('✔ OK')
}

async function cenarioSaldoInsuficiente() {
  console.log('Cenário 2 - Saldo insuficiente')

  const response = await client.post('/transferencias/agendar', {
    valor: 999999.00,
    conta_origem: '98765-4',
    conta_destino: '12345-6',
    data_agendamento: '2025-08-15',
    descricao: 'Saldo insuficiente'
  })

  validarHeaderJson(response)
  assert.ok([400, 409, 422].includes(response.status))
  assert.ok(response.data.message)
  assert.match(
    response.data.message.toLowerCase(),
    /saldo|limite|insuficiente/,
    'Mensagem deve indicar saldo, limite ou insuficiência de saldo'
  )

  console.log('✔ OK')
}

async function cenarioIdempotencia() {
  console.log('Cenário 3 - Idempotência')

  const payload = {
    valor: 250.00,
    conta_origem: '98765-4',
    conta_destino: '12345-6',
    data_agendamento: '2025-08-20',
    descricao: 'Teste de idempotência'
  }

  const chave = crypto.randomUUID()

  const primeiraResposta = await client.post(
    '/transferencias/agendar',
    payload,
    {
      headers: {
        'Idempotency-Key': chave
      }
    }
  )

  const segundaResposta = await client.post(
    '/transferencias/agendar',
    payload,
    {
      headers: {
        'Idempotency-Key': chave
      }
    }
  )

  validarContratoSucesso(primeiraResposta)
  validarHeaderJson(segundaResposta)

  assert.ok([200, 201, 409].includes(segundaResposta.status))

  if ([200, 201].includes(segundaResposta.status)) {
    assert.strictEqual(
      primeiraResposta.data.id,
      segundaResposta.data.id
    )
  }

  console.log('✔ OK')
}

async function executar() {
  try {
    await cenarioSucesso()
    await cenarioSaldoInsuficiente()
    await cenarioIdempotencia()

    console.log('\nTodos os cenários executados com sucesso.')
  } catch (error) {
    console.error('\nFalha durante a execução:')
    console.error(error.message)
    process.exit(1)
  }
}

executar()