"use client";

import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { makeStore } from "@/store";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { initializeAuth } from "@/store/slices/authSlice";
import { fetchCart, resetCart } from "@/store/slices/cartSlice";
import { fetchWishlist, resetWishlist } from "@/store/slices/wishlistSlice";
import { ToastProvider } from "./ui/toast";

/** Reads the persisted session and keeps cart/wishlist in sync with auth state. */
function SessionBootstrap({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const initialized = useAppSelector((state) => state.auth.initialized);
  const token = useAppSelector((state) => state.auth.token);

  useEffect(() => {
    dispatch(initializeAuth());
  }, [dispatch]);

  useEffect(() => {
    if (!initialized) return;
    if (token) {
      dispatch(fetchCart());
      dispatch(fetchWishlist());
    } else {
      dispatch(resetCart());
      dispatch(resetWishlist());
    }
  }, [dispatch, initialized, token]);

  return <>{children}</>;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  const [store] = useState(() => makeStore());

  return (
    <Provider store={store}>
      <ToastProvider>
        <SessionBootstrap>{children}</SessionBootstrap>
      </ToastProvider>
    </Provider>
  );
}
