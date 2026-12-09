/**
 * Exporta uma lista de objetos para arquivo CSV compatível com Excel (UTF-8 BOM).
 *
 * Segurança: neutraliza CSV Formula Injection (células iniciando com =, +, -, @)
 * para evitar execução acidental de fórmulas ao abrir no Excel/LibreOffice.
 */
function escaparCelulaCsv(valor) {
  let texto = String(valor ?? '')
  if (/^[=+\-@]/.test(texto)) {
    texto = `'${texto}`
  }
  return `"${texto.replace(/"/g, '""')}"`
}

export function exportarParaCsv(nomeArquivo, colunas, linhas) {
  const cabecalho = colunas.map((c) => escaparCelulaCsv(c.label)).join(';')
  const corpo = linhas.map((linha) =>
    colunas.map((c) => escaparCelulaCsv(linha[c.key])).join(';')
  )

  const conteudo = '\uFEFF' + [cabecalho, ...corpo].join('\n')
  const blob = new Blob([conteudo], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = nomeArquivo
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
