
import { useEffect, useState } from 'react'
import type { Venda } from '../types/Vendas'
import type { Cliente } from '../types/Cliente'
import type { Produto } from '../types/Produto'
import { vendasService } from '../services/VendasService'
import { ClienteService } from '../services/clienteService'
import { produtoService } from '../services/produtoService'
import VendasForm from '../components/VendasForm'
import VendasList from '../components/VendasList'
import '../assets/css/Venda.css'

function VendasPage() {
  const [vendas, setVendas] = useState<Venda[]>([])
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [exportando, setExportando] = useState<string | null>(null)

  const carregarVendas = async () => {
    setLoading(true)
    setErro(null)

    try {
      const [listaVendas, listaClientes, listaProdutos] = await Promise.all([
        vendasService.listar(),
        ClienteService.listar(),
        produtoService.listar()
      ])

      setVendas(listaVendas)
      setClientes(listaClientes)
      setProdutos(listaProdutos)
    } catch {
      setErro('Erro ao carregar vendas.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    carregarVendas()
  }, [])

  // BAIXAR ARQUIVO
  const baixarArquivo = async (tipo: 'excel' | 'csv') => {
    setExportando(tipo)
    setErro(null)

    try {
      const arquivo = tipo === 'excel'
        ? await vendasService.exportarExcel()
        : await vendasService.exportarCsv()

      const url = window.URL.createObjectURL(arquivo)
      const link = document.createElement('a')

      link.href = url
      link.download = tipo === 'excel' ? 'vendas.xlsx' : 'vendas.csv'

      document.body.appendChild(link)
      link.click()

      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch {
      setErro(`Erro ao exportar vendas para ${tipo.toUpperCase()}.`)
    } finally {
      setExportando(null)
    }
  }

  return (
    <div>
      <h1 className="venda-titulo">Gestão de Vendas</h1>

      <VendasForm onVendaCriada={carregarVendas} />

      <div className="venda-exportacoes">
        <h2 className="venda-subtitulo">Vendas registradas</h2>

        <div className="venda-botoes-exportacao">
          <button
            type="button"
            className="botao-exportar excel"
            onClick={() => baixarArquivo('excel')}
            disabled={exportando !== null}
          >
            {exportando === 'excel' ? 'Exportando...' : '📊 Exportar Excel'}
          </button>

          <button
            type="button"
            className="botao-exportar csv"
            onClick={() => baixarArquivo('csv')}
            disabled={exportando !== null}
          >
            {exportando === 'csv' ? 'Exportando...' : '📄 Exportar CSV'}
          </button>
        </div>
      </div>

      {erro && <p className="venda-erro">{erro}</p>}

      <VendasList
        vendas={vendas}
        clientes={clientes}
        produtos={produtos}
        loading={loading}
      />
    </div>
  )
}

export default VendasPage
