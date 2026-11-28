import { api } from "../api";
import type { ApiListResponse, Product, ProductQuery } from "../types";

export const productsService = {
  async list(query: ProductQuery = {}) {
    const { data } = await api.get<ApiListResponse<Product>>("/products", { params: query });
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get<{ data: Product }>(`/products/${id}`);
    return data;
  },

  async search(keyword: string, limit = 20) {
    const { data } = await api.get<ApiListResponse<Product>>("/products", {
      params: { keyword, limit },
    });
    return data;
  },
};
