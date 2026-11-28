"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { register } from "@/store/slices/authSlice";
import { useToast } from "@/components/ui/toast";
import { Spinner } from "@/components/ui/loader";

const inputClass =
  "h-11 w-full rounded-lg border border-line bg-surface px-4 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-brand-500 focus:bg-white";
const labelClass = "mb-1.5 block text-sm font-medium text-foreground";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
  rePassword: "",
};

export default function RegisterForm() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { show } = useToast();

  const token = useAppSelector((state) => state.auth.token);
  const status = useAppSelector((state) => state.auth.status);

  const [form, setForm] = useState(initialForm);
  const [inlineError, setInlineError] = useState<string | null>(null);

  const submitting = status === "loading";

  useEffect(() => {
    if (token) router.replace("/");
  }, [token, router]);

  function update(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setInlineError(null);

    if (form.password.length < 6) {
      setInlineError("Password must be at least 6 characters.");
      return;
    }
    if (form.password !== form.rePassword) {
      setInlineError("Passwords do not match.");
      return;
    }

    try {
      await dispatch(
        register({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          rePassword: form.rePassword,
        }),
      ).unwrap();
      show("Account created. Welcome to FreshCart!");
      router.replace("/");
      router.refresh();
    } catch (error) {
      const message = typeof error === "string" ? error : "Unable to create account";
      setInlineError(message);
      show(message, "error");
    }
  }

  return (
    <div className="container-px flex min-h-[70vh] items-center justify-center py-12">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-xl font-extrabold text-white">
            F
          </span>
          <h1 className="text-2xl font-bold text-foreground">Create your account</h1>
          <p className="mt-1 text-sm text-muted">Join FreshCart and start shopping today.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className={labelClass}>
              Full name
            </label>
            <input
              id="name"
              type="text"
              required
              autoComplete="name"
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              placeholder="Jane Doe"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="email" className={labelClass}>
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="phone" className={labelClass}>
              Phone
            </label>
            <input
              id="phone"
              type="tel"
              required
              autoComplete="tel"
              value={form.phone}
              onChange={(event) => update("phone", event.target.value)}
              placeholder="01012345678"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="password" className={labelClass}>
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="new-password"
              value={form.password}
              onChange={(event) => update("password", event.target.value)}
              placeholder="At least 6 characters"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="rePassword" className={labelClass}>
              Confirm password
            </label>
            <input
              id="rePassword"
              type="password"
              required
              autoComplete="new-password"
              value={form.rePassword}
              onChange={(event) => update("rePassword", event.target.value)}
              placeholder="Re-enter your password"
              className={inputClass}
            />
          </div>

          {inlineError && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
              {inlineError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting && <Spinner className="h-4 w-4" />}
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-brand-600 transition hover:text-brand-700">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
