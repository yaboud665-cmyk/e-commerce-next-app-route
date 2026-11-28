"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AuthGuard } from "@/components/auth-guard";
import { authService } from "@/lib/services/auth";
import { getErrorMessage } from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import { Spinner } from "@/components/ui/loader";

const inputClass =
  "h-11 w-full rounded-lg border border-line bg-surface px-4 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-brand-500 focus:bg-white";
const labelClass = "mb-1.5 block text-sm font-medium text-foreground";

export default function Page() {
  return (
    <AuthGuard>
      <ChangePasswordForm />
    </AuthGuard>
  );
}

function ChangePasswordForm() {
  const router = useRouter();
  const { show } = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setInlineError(null);

    if (password.length < 6) {
      setInlineError("New password must be at least 6 characters.");
      return;
    }
    if (password !== rePassword) {
      setInlineError("New passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await authService.changeMyPassword({ currentPassword, password, rePassword });
      show(res.message || "Password changed successfully");
      setCurrentPassword("");
      setPassword("");
      setRePassword("");
      router.push("/profile");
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
          <h1 className="text-2xl font-bold text-foreground">Change password</h1>
          <p className="mt-1 text-sm text-muted">Keep your account secure with a new password.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="currentPassword" className={labelClass}>
              Current password
            </label>
            <input
              id="currentPassword"
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              placeholder="Your current password"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="password" className={labelClass}>
              New password
            </label>
            <input
              id="password"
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
            <label htmlFor="rePassword" className={labelClass}>
              Confirm new password
            </label>
            <input
              id="rePassword"
              type="password"
              required
              autoComplete="new-password"
              value={rePassword}
              onChange={(event) => setRePassword(event.target.value)}
              placeholder="Re-enter the new password"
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
            disabled={loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading && <Spinner className="h-4 w-4" />}
            {loading ? "Updating…" : "Update password"}
          </button>
        </form>
      </div>
    </div>
  );
}
