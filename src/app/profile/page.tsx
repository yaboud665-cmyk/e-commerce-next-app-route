"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setUser } from "@/store/slices/authSlice";
import { authService } from "@/lib/services/auth";
import { getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useToast } from "@/components/ui/toast";
import { PageLoader, Spinner } from "@/components/ui/loader";
import type { User } from "@/lib/types";

const inputClass =
  "h-11 w-full rounded-lg border border-line bg-surface px-4 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-brand-500 focus:bg-white";
const labelClass = "mb-1.5 block text-sm font-medium text-foreground";

export default function Page() {
  return (
    <AuthGuard>
      <ProfileView />
    </AuthGuard>
  );
}

function ProfileView() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.auth.userId);
  const { show } = useToast();

  const [profile, setProfile] = useState<User | null>(null);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });

  useEffect(() => {
    if (!userId) return;
    let active = true;
    authService
      .getMyProfile(userId)
      .then((res) => {
        if (!active) return;
        setProfile(res.data);
        setForm({
          name: res.data.name ?? "",
          email: res.data.email ?? "",
          phone: res.data.phone ?? "",
        });
      })
      .catch((error) => {
        if (active) show(getErrorMessage(error), "error");
      })
      .finally(() => {
        if (active) setLoadedFor(userId);
      });
    return () => {
      active = false;
    };
  }, [userId, show]);

  const loading = Boolean(userId) && loadedFor !== userId;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!userId) return;

    const payload: { name?: string; email?: string; phone?: string } = {};
    if (form.name.trim()) payload.name = form.name.trim();
    if (form.email.trim()) payload.email = form.email.trim();
    if (form.phone.trim()) payload.phone = form.phone.trim();

    setSaving(true);
    try {
      const res = await authService.updateMyProfile(userId, payload);
      setProfile(res.data);
      setForm({
        name: res.data.name ?? "",
        email: res.data.email ?? "",
        phone: res.data.phone ?? "",
      });
      dispatch(setUser({ name: res.data.name, email: res.data.email }));
      show("Profile updated successfully");
    } catch (error) {
      show(getErrorMessage(error), "error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <PageLoader label="Loading your profile…" />;
  }

  return (
    <div className="container-px py-10 sm:py-12">
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold text-foreground">My profile</h1>

        {profile && (
          <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-6 shadow-sm">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-100 text-2xl font-bold text-brand-700">
              {profile.name ? profile.name.charAt(0).toUpperCase() : "U"}
            </span>
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold text-foreground">{profile.name}</p>
              <p className="truncate text-sm text-muted">{profile.email}</p>
              <span className="mt-1.5 inline-flex items-center rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium capitalize text-brand-700">
                {profile.role}
              </span>
            </div>
          </div>
        )}

        {profile && (
          <dl className="grid grid-cols-1 gap-4 rounded-2xl border border-line bg-white p-6 shadow-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">Full name</dt>
              <dd className="mt-1 text-sm font-medium text-foreground">{profile.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">Email</dt>
              <dd className="mt-1 truncate text-sm font-medium text-foreground">{profile.email}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">Phone</dt>
              <dd className="mt-1 text-sm font-medium text-foreground">{profile.phone || "—"}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">Role</dt>
              <dd className="mt-1 text-sm font-medium capitalize text-foreground">{profile.role}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">Joined</dt>
              <dd className="mt-1 text-sm font-medium text-foreground">
                {formatDate(profile.createdAt)}
              </dd>
            </div>
          </dl>
        )}

        <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Update profile</h2>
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
                onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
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
                onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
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
                autoComplete="tel"
                value={form.phone}
                onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
                placeholder="01012345678"
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {saving && <Spinner className="h-4 w-4" />}
              {saving ? "Saving…" : "Save changes"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
