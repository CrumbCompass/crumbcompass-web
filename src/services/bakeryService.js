import { BaseService } from './baseService';
import apiClient from './api';

class BakeryService extends BaseService {
  constructor() {
    super('/bakeries');
  }

  async getTopBakeries(limit = 4) {
    const response = await apiClient.get(`${this.endpoint}/top?limit=${limit}`, true);
    return response;
  }

  async getBakeryStats(id) {
    const response = await apiClient.get(`${this.endpoint}/${id}/stats`, true);
    return response;
  }

  // [{ bakery_id, ratings: { service, price, atmosphere, location } }, ...]; the API takes 50 ids per call
  async getStatsOf(ids) {
    const calls = [];
    for (let i = 0; i < ids.length; i += 50) {
      calls.push(apiClient.get(`${this.endpoint}/stats?ids=${ids.slice(i, i + 50).join(',')}`, true));
    }
    return (await Promise.all(calls)).flatMap(({ stats }) => stats);
  }

  async searchBakeries(query) {
    const response = await apiClient.get(`${this.endpoint}?search=${encodeURIComponent(query)}`, true);
    return response;
  }

  async getBakeryProducts(bakeryId) {
    const response = await apiClient.get(`${this.endpoint}/${bakeryId}/products`, true);
    return response;
  }
}

export default new BakeryService();