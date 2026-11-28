"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/lib/services/auth";
import { getErrorMessage } from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import { Spinner } from "@/components/ui/loader";

type Step = 1 | 2 | 3;

const inputClass =
  "h-11 w-full rounded-lg border border-line bg-surface px-4 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-brand-500 focus:bg-white";
const labelClass = "mb-1.5 block text-sm font-medium text-foreground";
const submitClass =
  "flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70";

const STEPS = [
  { index: 1, label: "Email" },
  { index: 2, label: "Verify" },
  { index: 3, label: "Reset" },
];

function StepIndicator({ step }: { step: Step }) {
  return (
    <ol className="mb-6 flex items-start">
      {STEPS.map((item, position) => {
        const active = step === item.index;
        const done = step > item.index;
        return (
          <li key={item.index} className="flex flex-1 items-start last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition ${
                  done
                    ? "bg-brand-600 text-white"
                    : active
                      ? "border-2 border-brand-600 bg-brand-50 text-brand-700"
                      : "border border-line bg-surface text-muted"
                }`}
              >
                {done ? "✓" : item.index}
              </span>
              <span
                className={`text-xs font-medium ${active || done ? "text-brand-700" : "text-muted"}`}
              >
                {item.label}
              </span>
            </div>
            {position < STEPS.length - 1 && (
              <span
                className={`mx-2 mt-4 h-0.5 flex-1 rounded ${done ? "bg-brand-600" : "bg-line"}`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { show } = useToast();

  const [step, setStep] = useState<Step>(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);

  async function handleEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setInlineError(null);
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email);
      show(res.message || "Reset code sent to your email");
      setStep(2);
    } catch (error) {
      const message = getErrorMessage(error);
      setInlineError(message);
      show(message, "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setInlineError(null);
    const trimmed = code.trim();
    if (trimmed.length !== 6) {
      setInlineError("Enter the 6-digit code sent to your email.");
      return;
    }
    setLoading(true);
    try {
      const res = await authService.verifyResetCode(trimmed);
      show(res.message || "Code verified");
      setStep(3);
    } catch (error) {
      const message = getErrorMessage(error);
      setInlineError(message);
      show(message, "error");
    } finally {
      setLoading(false);
    }
  }

  async function handlePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setInlineError(null);
    if (password.length < 6) {
      setInlineError("Password must be at least 6 characters.");
      return;
    }
    if (password !== rePassword) {
      setInlineError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await authService.resetPassword({ email, newPassword: password });
      show(res.message || "Password reset successfully");
      router.push("/login");
    } catch (error) {
      const message = getErrorMessage(error);
      setInlineError(message);
      show(message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-px flex min-h-[70vh] items-center justify-center py-12">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-foreground">Reset your password</h1>
          <p className="mt-1 text-sm text-muted">
            {step === 1 && "Enter your email and we'll send you a reset code."}
            {step === 2 && "Enter the 6-digit code from your email."}
            {step === 3 && "Choose a new password for your account."}
          </p>
        </div>

        <StepIndicator step={step} />

        {step === 1 && (
          <form onSubmit={handleEmail} className="space-y-4">
            <div>
              <label htmlFor="email" className={labelClass}>
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
            </div>

            {inlineError && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                {inlineError}
              </p>
            )}

            <button type="submit" disabled={loading} className={submitClass}>
              {loading && <Spinner className="h-4 w-4" />}
              {loading ? "Sending…" : "Send reset code"}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleCode} className="space-y-4">
            <div>
              <label htmlFor="code" className={labelClass}>
                Reset code
              </label>
              <input
                id="code"
                inputMode="numeric"
                maxLength={6}
                required
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                className={`${inputClass} tracking-[0.4em]`}
              />
              <p className="mt-1.5 text-xs text-muted">Sent to {email}</p>
            </div>

            {inlineError && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                {inlineError}
              </p>
            )}

            <button type="submit" disabled={loading} className={submitClass}>
              {loading && <Spinner className="h-4 w-4" />}
              {loading ? "Verifying…" : "Verify code"}
            </button>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handlePassword} className="space-y-4">
            <div>
              <label htmlFor="newPassword" className={labelClass}>
                New password
              </label>
              <input
                id="newPassword"
                type="password"
                required
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 6 characters"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className={labelClass}>
                Confirm password
              </label>
              <input
                id="confirmPassword"
                type="password"
                required
                autoComplete="new-password"
                value={rePassword}
                onChange={(event) => setRePassword(event.target.value)}
                placeholder="Re-enter your password"
                className={inputClass}
              />
            </div>

            {inlineError && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                {inlineError}
              </p>
            )}

            <button type="submit" disabled={loading} className={submitClass}>
              {loading && <Spinner className="h-4 w-4" />}
              {loading ? "Saving…" : "Reset password"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-muted">
          Remembered it?{" "}
          <Link href="/login" className="font-semibold text-brand-600 transition hover:text-brand-700">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
