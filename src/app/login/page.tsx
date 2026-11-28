import { Suspense } from "react";
import { PageLoader } from "@/components/ui/loader";
import LoginForm from "./login-form";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <LoginForm />
    </Suspense>
  );
}
