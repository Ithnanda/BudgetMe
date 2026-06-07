import api from './api'

export const reportService = {
  async getMonthly(params) {
    const response = await api.get('/reports/monthly', { params })
    return response.data
  },

  async getCategory(params) {
    const response = await api.get('/reports/category', { params })
    return response.data
  },
}
