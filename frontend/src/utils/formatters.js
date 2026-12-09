export function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(value || 0))
}

export function formatKm(value) {
  const num = Number(value || 0)
  if (num === 0) return '0 km (Novo)'
  return `${new Intl.NumberFormat('pt-BR').format(num)} km`
}

export function formatDate(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`)
  return d.toLocaleDateString('pt-BR')
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatPhone(phone) {
  if (!phone) return '—'
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  }
  return phone
}

export function whatsappLink(phone, message = '') {
  const digits = (phone || '').replace(/\D/g, '')
  const text = encodeURIComponent(message)
  return `https://wa.me/55${digits}${text ? `?text=${text}` : ''}`
}

export function statusBadgeClass(status) {
  switch (status) {
    case 'DISPONIVEL':
    case 'COMPROU':
      return 'badge-success'
    case 'RESERVADO':
    case 'EM_ATENDIMENTO':
      return 'badge-warning'
    case 'VENDIDO':
    case 'INTERESSADO':
      return 'badge-info'
    case 'INATIVO':
      return 'badge-neutral'
    default:
      return 'badge-neutral'
  }
}

export function formatEnumLabel(value) {
  const map = {
    DISPONIVEL: 'Disponível',
    RESERVADO: 'Reservado',
    VENDIDO: 'Vendido',
    NOVO: '0 km',
    SEMINOVO: 'Seminovo',
    GERENTE: 'Gerente',
    VENDEDOR: 'Vendedor',
    COMPROU: 'Comprou',
    EM_ATENDIMENTO: 'Em atendimento',
    INTERESSADO: 'Interessado',
    INATIVO: 'Inativo',
    PIX: 'PIX',
    FINANCIAMENTO: 'Financiamento',
    CONSORCIO: 'Consórcio',
    A_VISTA: 'À vista',
    CARTAO: 'Cartão',
  }
  return map[value] || value
}
