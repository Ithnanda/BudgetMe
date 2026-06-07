import api from './api'

export const transactionService = {
  async getAll(params = {}) {
    const response = await api.get('/transactions', { params })
    return response.data
  },

  async getById(id) {
    const response = await api.get(`/transactions/${id}`)
    return response.data
  },

  async create(data) {
    const response = await api.post('/transactions', data)
    return response.data
  },

  async update(id, data) {
    const response = await api.put(`/transactions/${id}`, data)
    return response.data
  },

  async delete(id) {
    const response = await api.delete(`/transactions/${id}`)
    return response.data
  },
}
