"use client";

import { useEffect, useState } from "react";
import { getErrorMessage } from "./api";

interface AsyncState<T> {
  signature: string;
  data: T | null;
  error: string | null;
}

/**
 * Minimal client-side data fetching helper.
 *
 * The request signature (derived from `deps`) is compared against the signature
 * of the last settled request, so `loading` is computed during render instead of
 * being written synchronously inside the effect body.
 */
export function useAsyncData<T>(loader: () => Promise<T>, deps: React.DependencyList) {
  const signature = JSON.stringify(deps);
  const [state, setState] = useState<AsyncState<T> | null>(null);

  useEffect(() => {
    let active = true;
    const current = signature;
    loader()
      .then((result) => {
        if (active) setState({ signature: current, data: result, error: null });
      })
      .catch((error) => {
        if (active) setState({ signature: current, data: null, error: getErrorMessage(error) });
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  const loading = state === null || state.signature !== signature;

  return {
    data: state?.data ?? null,
    loading,
    error: state && state.signature === signature ? state.error : null,
  };
}
