import  api  from './api'
import type { Venda, VendaCriar } from '../types/Vendas'

export const vendasService = {
  async listar(): Promise<Venda[]> {
    const { data } = await api.get<Venda[]>('/api/vendas')
    return data
  },

  async criar(venda: VendaCriar): Promise<Venda> {
    const { data } = await api.post<Venda>('/api/vendas', venda)
    return data
  }
}