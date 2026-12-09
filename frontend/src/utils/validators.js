/**
 * Funções puras de validação de formulários.
 *
 * Boa prática de engenharia: manter regras de validação fora dos componentes
 * Vue permite reutilizá-las em várias telas e testá-las facilmente.
 *
 * Lembrete de segurança: validar no frontend melhora a experiência do usuário,
 * mas o backend Java/Python SEMPRE precisa repetir essas validações!
 */

const CHASSI_REGEX = /^[A-HJ-NPR-Z0-9]{17}$/

/**
 * Valida os dados de um veículo antes de cadastrar ou editar.
 * Retorna uma mensagem de erro (string) ou null se estiver tudo válido.
 */
export function validarVeiculo(dados, veiculosExistentes = [], idIgnorado = null) {
  const modelo = String(dados.modelo || '').trim()
  if (modelo.length < 2) {
    return 'Informe um modelo válido (mínimo 2 caracteres).'
  }

  const ano = Number(dados.ano)
  const anoMaximo = new Date().getFullYear() + 1
  if (!Number.isInteger(ano) || ano < 1950 || ano > anoMaximo) {
    return `O ano do veículo deve estar entre 1950 e ${anoMaximo}.`
  }

  const valor = Number(dados.valor)
  if (Number.isNaN(valor) || valor <= 0) {
    return 'O valor do veículo deve ser maior que zero.'
  }

  const km = Number(dados.km ?? 0)
  if (Number.isNaN(km) || km < 0) {
    return 'A quilometragem não pode ser negativa.'
  }

  if (dados.numero_de_serie !== undefined) {
    const chassi = String(dados.numero_de_serie || '').toUpperCase().trim()
    if (!CHASSI_REGEX.test(chassi)) {
      return 'O Chassi (Nº de Série) deve ter exatamente 17 caracteres alfanuméricos (sem I, O ou Q).'
    }

    // Evita violar a constraint UNIQUE numero_de_serie_UNIQUE do MySQL
    const duplicado = veiculosExistentes.some(
      (v) => v.id !== idIgnorado && v.numero_de_serie.toUpperCase() === chassi
    )
    if (duplicado) {
      return 'Já existe um veículo cadastrado com este número de Chassi.'
    }
  }

  return null
}

/**
 * Valida CPF brasileiro (formato e dígitos verificadores).
 */
export function validarCpf(cpf) {
  const digitos = String(cpf || '').replace(/\D/g, '')
  if (digitos.length !== 11 || /^(\d)\1{10}$/.test(digitos)) return false

  let soma = 0
  for (let i = 0; i < 9; i++) soma += Number(digitos[i]) * (10 - i)
  let resto = (soma * 10) % 11
  if (resto === 10) resto = 0
  if (resto !== Number(digitos[9])) return false

  soma = 0
  for (let i = 0; i < 10; i++) soma += Number(digitos[i]) * (11 - i)
  resto = (soma * 10) % 11
  if (resto === 10) resto = 0
  return resto === Number(digitos[10])
}

/**
 * Aplica máscara automática de CPF: 000.000.000-00
 */
export function aplicarMascaraCpf(valor) {
  const d = String(valor || '').replace(/\D/g, '').slice(0, 11)
  if (d.length <= 3) return d
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`
}

/**
 * Aplica máscara automática de telefone brasileiro: (11) 99999-8888
 */
export function aplicarMascaraTelefone(valor) {
  const d = String(valor || '').replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

/**
 * Valida cadastro de cliente (nome, telefone e CPF opcional/válido e único).
 */
export function validarCliente(dados, clientesExistentes = []) {
  const nome = String(dados.nome || '').trim()
  if (nome.length < 3) {
    return 'Informe o nome completo do cliente (mínimo 3 caracteres).'
  }

  const telefoneDigitos = String(dados.numero || '').replace(/\D/g, '')
  if (telefoneDigitos.length < 10 || telefoneDigitos.length > 11) {
    return 'Informe um telefone/WhatsApp válido com DDD (10 ou 11 dígitos).'
  }

  const cpfLimpo = String(dados.cpf || '').trim()
  if (cpfLimpo) {
    if (!validarCpf(cpfLimpo)) {
      return 'CPF inválido. Verifique os dígitos informados.'
    }
    const cpfDigitos = cpfLimpo.replace(/\D/g, '')
    const duplicado = clientesExistentes.some(
      (c) => String(c.cpf || '').replace(/\D/g, '') === cpfDigitos
    )
    if (duplicado) {
      return 'Já existe um cliente cadastrado com este CPF.'
    }
  }

  return null
}
