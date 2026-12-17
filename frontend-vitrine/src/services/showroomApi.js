// Comunicação com a API pública da Concessionária via proxy Vite (/api -> http://localhost:8085)
// Não envia token JWT — opera sempre no perfil público/cliente com proteção LGPD (sem chassi).

export const FALLBACK_VEICULOS = [
  {
    id: 1,
    marca: 'Volkswagen',
    modelo: 'VW Gol 1.0 Trend',
    categoria: 'CARRO',
    ano: 2018,
    potencia: '82 cv (1.0 Flex)',
    valor: 42900,
    km: 68400,
    status: 'DISPONIVEL',
    condicao: 'SEMINOVO',
    taxa_documentacao: 950,
  },
  {
    id: 2,
    marca: 'Chevrolet',
    modelo: 'Chevrolet Onix LT Turbo',
    categoria: 'CARRO',
    ano: 2023,
    potencia: '116 cv (1.0 Turbo)',
    valor: 84900,
    km: 24500,
    status: 'DISPONIVEL',
    condicao: 'SEMINOVO',
    taxa_documentacao: 950,
  },
  {
    id: 3,
    marca: 'Honda',
    modelo: 'Honda Civic EXL',
    categoria: 'CARRO',
    ano: 2022,
    potencia: '155 cv (2.0 i-VTEC)',
    valor: 132900,
    km: 34500,
    status: 'DISPONIVEL',
    condicao: 'SEMINOVO',
    taxa_documentacao: 950,
  },
  {
    id: 4,
    marca: 'Toyota',
    modelo: 'Toyota Corolla XEi',
    categoria: 'CARRO',
    ano: 2025,
    potencia: '175 cv (2.0 Dynamic)',
    valor: 158900,
    km: 0,
    status: 'DISPONIVEL',
    condicao: 'NOVO',
    taxa_documentacao: 950,
  },
  {
    id: 5,
    marca: 'Hyundai',
    modelo: 'Hyundai HB20 Comfort',
    categoria: 'CARRO',
    ano: 2024,
    potencia: '80 cv (1.0 Kappa)',
    valor: 79500,
    km: 14200,
    status: 'DISPONIVEL',
    condicao: 'SEMINOVO',
    taxa_documentacao: 950,
  },
  {
    id: 6,
    marca: 'Honda',
    modelo: 'Honda CG 160 Titan',
    categoria: 'MOTO',
    ano: 2025,
    potencia: '162 cc (15,1 cv)',
    valor: 18900,
    km: 0,
    status: 'DISPONIVEL',
    condicao: 'NOVO',
    taxa_documentacao: 450,
  },
  {
    id: 7,
    marca: 'Yamaha',
    modelo: 'Yamaha Fazer FZ25 ABS',
    categoria: 'MOTO',
    ano: 2024,
    potencia: '249 cc (21,3 cv)',
    valor: 23500,
    km: 6800,
    status: 'DISPONIVEL',
    condicao: 'SEMINOVO',
    taxa_documentacao: 450,
  },
  {
    id: 8,
    marca: 'Honda',
    modelo: 'Honda CB 500F ABS',
    categoria: 'MOTO',
    ano: 2025,
    potencia: '471 cc (50,2 cv)',
    valor: 44900,
    km: 0,
    status: 'DISPONIVEL',
    condicao: 'NOVO',
    taxa_documentacao: 450,
  },
  {
    id: 9,
    marca: 'Yamaha',
    modelo: 'Yamaha MT-03 ABS',
    categoria: 'MOTO',
    ano: 2023,
    potencia: '321 cc (42 cv)',
    valor: 31800,
    km: 9400,
    status: 'DISPONIVEL',
    condicao: 'SEMINOVO',
    taxa_documentacao: 450,
  },
  {
    id: 10,
    marca: 'Fiat',
    modelo: 'Fiat Strada Freedom Cab. Dupla',
    categoria: 'UTILITARIO',
    ano: 2026,
    potencia: '107 cv (1.3 Firefly)',
    valor: 118990,
    km: 0,
    status: 'DISPONIVEL',
    condicao: 'NOVO',
    taxa_documentacao: 1200,
  },
  {
    id: 11,
    marca: 'Toyota',
    modelo: 'Toyota Hilux SRX 4x4 Diesel',
    categoria: 'UTILITARIO',
    ano: 2023,
    potencia: '204 cv (2.8 Turbo Diesel)',
    valor: 269000,
    km: 41000,
    status: 'DISPONIVEL',
    condicao: 'SEMINOVO',
    taxa_documentacao: 1200,
  },
  {
    id: 12,
    marca: 'Volkswagen',
    modelo: 'VW Saveiro Robust CS',
    categoria: 'UTILITARIO',
    ano: 2022,
    potencia: '116 cv (1.6 MSI)',
    valor: 74900,
    km: 52300,
    status: 'DISPONIVEL',
    condicao: 'SEMINOVO',
    taxa_documentacao: 1200,
  },
]

function normalizarVeiculo(v) {
  const modelo = String(v.modelo || '')
  let marca = v.marca || ''
  if (!marca) {
    const primeira = modelo.split(' ')[0] || ''
    marca = primeira === 'VW' ? 'Volkswagen' : primeira
  }
  return {
    id: v.id,
    marca,
    modelo,
    categoria: String(v.categoria || 'carro').toUpperCase(),
    ano: Number(v.ano || 0),
    potencia: v.potencia || 'Consulte motorização',
    valor: Number(v.valor || 0),
    km: Number(v.km || 0),
    status: String(v.status || 'disponivel').toUpperCase(),
    condicao: String(v.condicao || 'seminovo').toUpperCase(),
    taxa_documentacao: Number(v.taxa_documentacao || 0),
  }
}

function resolverApiBaseUrl() {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search)
    const apiParam = params.get('api')
    if (apiParam) {
      const limpa = apiParam.trim().replace(/\/$/, '')
      if (limpa === 'reset') {
        sessionStorage.removeItem('horizon_vitrine_api')
      } else {
        sessionStorage.setItem('horizon_vitrine_api', limpa)
        return limpa
      }
    }
    const salva = sessionStorage.getItem('horizon_vitrine_api')
    if (salva) return salva
  }

  const envUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/$/, '')
  if (envUrl) return envUrl

  if (typeof window !== 'undefined') {
    const host = window.location.hostname
    const port = window.location.port
    // Em dev (Vite :5174) ou hospedado no Vercel (Serverless /api/*), usa rota relativa
    if (port === '5174' || host.endsWith('.vercel.app')) {
      return ''
    }
  }

  // No Netlify Drop (arquivos estáticos), conecta direto no Backend Java local (porta 8085)
  return 'http://localhost:8085'
}

export function apiEndpoint(path) {
  return `${resolverApiBaseUrl()}${path}`
}

export async function carregarEstoquePublico() {
  try {
    const res = await fetch(apiEndpoint('/api/public/veiculos'), {
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    if (!Array.isArray(data)) throw new Error('Formato inválido')
    return {
      veiculos: data.map(normalizarVeiculo),
      aoVivo: true,
    }
  } catch {
    return {
      veiculos: FALLBACK_VEICULOS,
      aoVivo: false,
    }
  }
}

export async function enviarPerguntaIa(mensagem) {
  const res = await fetch(apiEndpoint('/api/ai/chat'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mensagem }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.erro || 'Não foi possível consultar o assistente agora.')
  }
  return data
}
