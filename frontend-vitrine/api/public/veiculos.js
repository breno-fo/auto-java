import { FALLBACK_VEICULOS } from '../../src/services/showroomApi.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    return res.status(204).end()
  }
  if (req.method !== 'GET') {
    return res.status(405).json({ erro: 'Método não permitido.' })
  }

  const backendUrl = (process.env.BACKEND_API_URL || '').trim().replace(/\/$/, '')
  if (backendUrl) {
    try {
      const upstream = await fetch(`${backendUrl}/api/public/veiculos`, {
        headers: { Accept: 'application/json' },
      })
      if (upstream.ok) {
        const dados = await upstream.json()
        return res.status(200).json(dados)
      }
    } catch {
      // Fallback para o catálogo demonstrativo caso o túnel esteja offline
    }
  }

  return res.status(200).json(FALLBACK_VEICULOS)
}
