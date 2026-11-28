import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { getErrorMessage } from "@/lib/api";
import { wishlistService } from "@/lib/services/wishlist";
import type { Product, WishlistResponse } from "@/lib/types";

type Status = "idle" | "loading" | "succeeded" | "failed";

interface WishlistState {
  items: Product[];
  count: number;
  status: Status;
  error: string | null;
}

const initialState: WishlistState = { items: [], count: 0, status: "idle", error: null };

export const fetchWishlist = createAsyncThunk<
  WishlistResponse | null,
  void,
  { rejectValue: string }
>("wishlist/fetch", async (_, { rejectWithValue }) => {
  try {
    return await wishlistService.get();
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const addToWishlist = createAsyncThunk<
  WishlistResponse,
  { productId: string },
  { rejectValue: string }
>("wishlist/add", async ({ productId }, { rejectWithValue }) => {
  try {
    return await wishlistService.add(productId);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const removeFromWishlist = createAsyncThunk<
  WishlistResponse,
  { productId: string },
  { rejectValue: string }
>("wishlist/remove", async ({ productId }, { rejectWithValue }) => {
  try {
    return await wishlistService.remove(productId);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    resetWishlist(state) {
      Object.assign(state, initialState);
    },
  },
  extraReducers(builder) {
    const pending = (state: WishlistState) => {
      state.status = "loading";
    };
    const rejected = (state: WishlistState, action: PayloadAction<string | undefined>) => {
      state.status = "failed";
      state.error = action.payload ?? "Wishlist request failed";
    };
    const applyData = (state: WishlistState, payload: WishlistResponse) => {
      state.items = payload.data ?? [];
      state.count = payload.count ?? state.items.length;
      state.status = "succeeded";
      state.error = null;
    };

    builder
      .addCase(fetchWishlist.pending, pending)
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        if (action.payload) {
          applyData(state, action.payload);
        } else {
          state.status = "succeeded";
          state.error = null;
          state.items = [];
          state.count = 0;
        }
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.status = "succeeded";
        state.items = [];
        state.count = 0;
        state.error = action.payload ?? null;
      })
      .addCase(addToWishlist.pending, pending)
      .addCase(addToWishlist.fulfilled, (state, action) => applyData(state, action.payload))
      .addCase(addToWishlist.rejected, rejected)
      .addCase(removeFromWishlist.pending, pending)
      .addCase(removeFromWishlist.fulfilled, (state, action) => applyData(state, action.payload))
      .addCase(removeFromWishlist.rejected, rejected);
  },
});

export const { resetWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
