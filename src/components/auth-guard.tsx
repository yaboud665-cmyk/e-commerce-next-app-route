"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAppSelector } from "@/store/hooks";
import { PageLoader } from "@/components/ui/loader";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const initialized = useAppSelector((state) => state.auth.initialized);
  const token = useAppSelector((state) => state.auth.token);

  useEffect(() => {
    if (initialized && !token) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [initialized, token, router, pathname]);

  if (!initialized || !token) {
    return <PageLoader label="Checking your session…" />;
  }

  return <>{children}</>;
}
