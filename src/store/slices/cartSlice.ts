import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { getErrorMessage } from "@/lib/api";
import { cartService } from "@/lib/services/cart";
import type { CartProductItem, CartResponse } from "@/lib/types";

type Status = "idle" | "loading" | "succeeded" | "failed";

interface CartState {
  cartId: string | null;
  items: CartProductItem[];
  numOfCartItems: number;
  totalCartPrice: number;
  status: Status;
  error: string | null;
}

const initialState: CartState = {
  cartId: null,
  items: [],
  numOfCartItems: 0,
  totalCartPrice: 0,
  status: "idle",
  error: null,
};

function applyCart(state: CartState, payload: CartResponse) {
  state.cartId = payload.cartId ?? null;
  state.items = payload.data?.products ?? [];
  state.numOfCartItems = payload.numOfCartItems;
  state.totalCartPrice = payload.data?.totalCartPrice ?? 0;
  state.status = "succeeded";
  state.error = null;
}

export const fetchCart = createAsyncThunk<CartResponse | null, void, { rejectValue: string }>(
  "cart/fetch",
  async (_, { rejectWithValue }) => {
    try {
      return await cartService.get();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const addToCart = createAsyncThunk<
  CartResponse,
  { productId: string },
  { rejectValue: string }
>("cart/add", async ({ productId }, { rejectWithValue }) => {
  try {
    return await cartService.add(productId);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const updateCartItem = createAsyncThunk<
  CartResponse,
  { productId: string; count: number },
  { rejectValue: string }
>("cart/update", async ({ productId, count }, { rejectWithValue }) => {
  try {
    return await cartService.update(productId, count);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const removeCartItem = createAsyncThunk<
  CartResponse,
  { cartItemId: string },
  { rejectValue: string }
>("cart/remove", async ({ cartItemId }, { rejectWithValue }) => {
  try {
    return await cartService.remove(cartItemId);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const clearCart = createAsyncThunk<CartResponse, void, { rejectValue: string }>(
  "cart/clear",
  async (_, { rejectWithValue }) => {
    try {
      return await cartService.clear();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    resetCart(state) {
      Object.assign(state, initialState);
    },
  },
  extraReducers(builder) {
    const pending = (state: CartState) => {
      state.status = "loading";
    };
    const rejected = (state: CartState, action: PayloadAction<string | undefined>) => {
      state.status = "failed";
      state.error = action.payload ?? "Cart request failed";
    };

    builder
      .addCase(fetchCart.pending, pending)
      .addCase(fetchCart.fulfilled, (state, action) => {
        if (action.payload) {
          applyCart(state, action.payload);
        } else {
          state.status = "succeeded";
          state.error = null;
        }
      })
      .addCase(fetchCart.rejected, (state, action) => {
        // An empty cart is a normal state, not an error worth surfacing.
        state.items = [];
        state.numOfCartItems = 0;
        state.totalCartPrice = 0;
        state.status = "succeeded";
        state.error = action.payload ?? null;
      })
      .addCase(addToCart.pending, pending)
      .addCase(addToCart.fulfilled, (state, action) => applyCart(state, action.payload))
      .addCase(addToCart.rejected, rejected)
      .addCase(updateCartItem.pending, pending)
      .addCase(updateCartItem.fulfilled, (state, action) => applyCart(state, action.payload))
      .addCase(updateCartItem.rejected, rejected)
      .addCase(removeCartItem.pending, pending)
      .addCase(removeCartItem.fulfilled, (state, action) => applyCart(state, action.payload))
      .addCase(removeCartItem.rejected, rejected)
      .addCase(clearCart.pending, pending)
      .addCase(clearCart.fulfilled, (state, action) => applyCart(state, action.payload))
      .addCase(clearCart.rejected, rejected);
  },
});

export const { resetCart } = cartSlice.actions;
export default cartSlice.reducer;
