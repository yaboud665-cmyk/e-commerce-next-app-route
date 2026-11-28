import { api } from "../api";
import type { ApiListResponse, MessageResponse, Review } from "../types";

export const reviewsService = {
  async listByProduct(productId: string, params: { page?: number; limit?: number } = {}) {
    const { data } = await api.get<ApiListResponse<Review>>(`/products/${productId}/reviews`, {
      params,
    });
    return data;
  },

  async create(productId: string, payload: { review: string; rating: number }) {
    const { data } = await api.post<MessageResponse>(`/products/${productId}/reviews`, payload);
    return data;
  },
};
