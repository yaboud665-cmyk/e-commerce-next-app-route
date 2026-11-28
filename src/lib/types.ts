export type Role = "user" | "admin";

export interface ApiMetadata {
  currentPage: number;
  numberOfPages: number;
  limit: number;
  nextPage?: number;
  prevPage?: number;
}

export interface ApiListResponse<T> {
  results: number;
  metadata: ApiMetadata;
  data: T[];
}

export interface CategoryRef {
  _id: string;
  name: string;
  slug: string;
  image?: string;
}

export interface SubcategoryRef {
  _id: string;
  name: string;
  slug: string;
  category: string | CategoryRef;
}

export interface BrandRef {
  _id: string;
  name: string;
  slug: string;
  image?: string;
}

export interface Category extends CategoryRef {
  createdAt?: string;
  updatedAt?: string;
}

export interface Brand extends BrandRef {
  createdAt?: string;
  updatedAt?: string;
}

export interface Subcategory extends SubcategoryRef {
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  _id: string;
  id?: string;
  title: string;
  slug: string;
  description: string;
  quantity: number;
  price: number;
  priceAfterDiscount?: number;
  sold?: number;
  images: string[];
  imageCover: string;
  ratingsAverage?: number;
  ratingsQuantity?: number;
  category: CategoryRef;
  brand: BrandRef;
  subcategory?: SubcategoryRef[];
  reviews?: Review[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Review {
  _id: string;
  review: string;
  rating: number;
  product: string;
  user: { _id: string; name: string };
  createdAt: string;
  updatedAt: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  active?: boolean;
  wishlist?: string[];
  addresses?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
  rePassword: string;
  phone: string;
}

export interface SignupResponse {
  message: string;
  user: Pick<User, "name" | "email" | "role">;
  token: string;
}

export interface SigninResponse {
  message: string;
  user: Pick<User, "name" | "email" | "role">;
  token: string;
}

export interface AuthSession {
  token: string;
  user: {
    _id?: string;
    name: string;
    email: string;
    role: Role;
  };
}

export interface CartProductItem {
  count: number;
  /** cart item id (not the product id) */
  _id: string;
  product: Product;
  price: number;
}

export interface Cart {
  _id: string;
  cartOwner: string;
  products: CartProductItem[];
  totalCartPrice: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartResponse {
  status: string;
  numOfCartItems: number;
  /** absent when the cart is empty */
  cartId?: string;
  data: Cart;
}

export interface WishlistResponse {
  status: string;
  count: number;
  data: Product[];
}

export interface ShippingAddress {
  details: string;
  phone: string;
  city: string;
  postalCode: string;
}

export interface OrderCartItem {
  count: number;
  _id: string;
  product: Product | string;
  price: number;
}

export interface Order {
  _id: string;
  id?: number;
  user: User | { _id: string; name: string; email: string; phone?: string };
  cartItems: OrderCartItem[];
  shippingAddress: ShippingAddress;
  taxPrice: number;
  shippingPrice: number;
  totalOrderPrice: number;
  paymentMethodType: "cash" | "card";
  isPaid: boolean;
  isDelivered: boolean;
  paidAt?: string;
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderResponse {
  status: string;
  data: Order;
}

export interface CheckoutSessionResponse {
  status: string;
  session: {
    url: string;
    id?: string;
    success_url?: string;
    cancel_url?: string;
  };
}

export interface MessageResponse {
  status?: string;
  message: string;
}

export interface ProductQuery {
  keyword?: string;
  page?: number;
  limit?: number;
  sort?: string;
  category?: string;
  brand?: string;
  subcategory?: string;
  "price[gte]"?: number;
  "price[lte]"?: number;
  fields?: string;
}
