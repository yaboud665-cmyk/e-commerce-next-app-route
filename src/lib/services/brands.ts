import { api } from "../api";
import type { ApiListResponse, Brand } from "../types";

export const brandsService = {
  async list(params: { page?: number; limit?: number } = {}) {
    const { data } = await api.get<ApiListResponse<Brand>>("/brands", { params });
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get<{ data: Brand }>(`/brands/${id}`);
    return data;
  },
};
