import { api } from "../api";
import type {
  CheckoutSessionResponse,
  Order,
  OrderResponse,
  ShippingAddress,
} from "../types";

export const ordersService = {
  /** Cash on delivery. */
  async createCashOrder(cartId: string, shippingAddress: ShippingAddress) {
    const { data } = await api.post<OrderResponse>(`/orders/${cartId}`, { shippingAddress });
    return data;
  },

  /** Online payment — returns a Stripe checkout session URL. */
  async createCheckoutSession(
    cartId: string,
    shippingAddress: ShippingAddress,
    returnUrl: string,
  ) {
    const { data } = await api.post<CheckoutSessionResponse>(
      `/orders/checkout-session/${cartId}`,
      { shippingAddress },
      { params: { url: returnUrl } },
    );
    return data;
  },

  /** Orders for a specific user (the generic GET /orders returns everyone's). */
  async listByUser(userId: string) {
    const { data } = await api.get<Order[]>(`/orders/user/${userId}`);
    return data;
  },

  async getById(orderId: string) {
    const { data } = await api.get<OrderResponse>(`/orders/${orderId}`);
    return data;
  },
};
