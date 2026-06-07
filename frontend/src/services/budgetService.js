import api from './api'

export const budgetService = {
  async getAll(params = {}) {
    const response = await api.get('/budgets', { params })
    return response.data
  },

  async create(data) {
    const response = await api.post('/budgets', data)
    return response.data
  },

  async update(id, data) {
    const response = await api.put(`/budgets/${id}`, data)
    return response.data
  },

  async delete(id) {
    const response = await api.delete(`/budgets/${id}`)
    return response.data
  },
}
