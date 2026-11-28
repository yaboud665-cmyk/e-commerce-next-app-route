import { api } from "../api";
import type { WishlistResponse } from "../types";

export const wishlistService = {
  async get() {
    const { data } = await api.get<WishlistResponse>("/wishlist");
    return data;
  },

  async add(productId: string) {
    const { data } = await api.post<WishlistResponse>("/wishlist", { productId });
    return data;
  },

  async remove(productId: string) {
    const { data } = await api.delete<WishlistResponse>(`/wishlist/${productId}`);
    return data;
  },
};
