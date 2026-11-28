import { Suspense } from "react";
import { PageLoader } from "@/components/ui/loader";
import RegisterForm from "./register-form";

export const metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <RegisterForm />
    </Suspense>
  );
}
