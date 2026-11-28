import { api } from "../api";
import type { CartResponse } from "../types";

/**
 * NOTE (verified against the live API):
 * - `addItem` sends { productId }
 * - `updateItem` must use the **productId**, not the cart-item `_id`
 *   (using the cart-item id returns 500 "No Product Cart item found").
 * - `removeItem` uses the cart-item `_id`.
 */
export const cartService = {
  async get() {
    const { data } = await api.get<CartResponse>("/cart");
    return data;
  },

  async add(productId: string) {
    const { data } = await api.post<CartResponse>("/cart", { productId });
    return data;
  },

  async update(productId: string, count: number) {
    const { data } = await api.put<CartResponse>(`/cart/${productId}`, { count });
    return data;
  },

  async remove(cartItemId: string) {
    const { data } = await api.delete<CartResponse>(`/cart/${cartItemId}`);
    return data;
  },

  async clear() {
    const { data } = await api.delete<CartResponse>("/cart");
    return data;
  },
};
