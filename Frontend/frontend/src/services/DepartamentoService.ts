// src/services/DepartamentoService.ts
import api from './api'
import type { Departamento, NovoDepartamento } from '../types/Departamento'

export const departamentoService = {
  listar: async (): Promise<Departamento[]> => {
    const { data } = await api.get('/api/departamento')
    return data
  },

  criar: async (d: NovoDepartamento): Promise<Departamento> => {
    const { data } = await api.post('/api/departamento', d)
    return data
  },

  atualizar: async (d: Departamento): Promise<Departamento> => {
    const { data } = await api.put(`/api/departamento/${d.id}`, d)
    return data
  },

  excluir: async (id: number): Promise<void> => {
    await api.delete(`/api/departamento/${id}`)
  }
}

export const DepartamentoService = departamentoService