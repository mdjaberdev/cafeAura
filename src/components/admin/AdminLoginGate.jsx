"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { loginAdmin } from "@/data/adminAuth";

export function AdminLoginGate({ onSuccess, redirectTo }) {
  const router = useRouter();
  const emailInputRef = useRef(null);
  const passwordInputRef = useRef(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const submittedEmail = emailInputRef.current?.value ?? email;
    const submittedPassword = passwordInputRef.current?.value ?? password;

    const result = await loginAdmin(submittedEmail, submittedPassword);
    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.error || "Unable to verify admin access.");
      return;
    }

    if (typeof onSuccess === "function") {
      onSuccess(result.session);
    }

    if (redirectTo) {
      router.push(redirectTo);
    }
  }

  return (
    <main className="mx-auto flex min-h-[75vh] max-w-7xl items-center justify-center px-4 py-14 sm:px-6 lg:px-8">
      <div className="w-full max-w-md rounded-3xl border border-white/[0.08] bg-[#1B110A] p-6 shadow-2xl sm:p-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs text-[#B9A795] transition hover:text-[#DE9E57]"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Back to storefront
        </Link>

        <div className="mt-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#DE9E57]/25 bg-[#DE9E57]/10 text-[#DE9E57]">
            <ShieldCheck size={22} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DE9E57]">
              Café Aura
            </p>
            <h1 className="font-serif text-2xl font-medium text-[#F5EBE1]">
              Admin access only
            </h1>
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#B9A795]">
          Sign in with your administrator credentials to view customer orders
          and manage the coffee catalog.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm text-[#E8D8C7]">
            Admin email
            <input
              ref={emailInputRef}
              type="email"
              required
              autoComplete="off"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
              onInput={(event) => {
                setEmail(event.currentTarget.value);
                setError("");
              }}
              placeholder="admin@cafeaura.com"
              className="mt-2 w-full rounded-xl border border-white/10 bg-[#120B06] px-4 py-3 text-sm text-[#F5EBE1] outline-none transition placeholder:text-[#9A8978] focus:border-[#DE9E57]"
            />
          </label>

          <label className="block text-sm text-[#E8D8C7]">
            Admin password
            <div className="relative mt-2">
              <input
                ref={passwordInputRef}
                type={showPassword ? "text" : "password"}
                required
                autoComplete="off"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                onInput={(event) => {
                  setPassword(event.currentTarget.value);
                  setError("");
                }}
                placeholder="Enter admin password"
                className="w-full rounded-xl border border-white/10 bg-[#120B06] py-3 pl-4 pr-11 text-sm text-[#F5EBE1] outline-none transition placeholder:text-[#9A8978] focus:border-[#DE9E57]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9A8978] transition hover:text-[#DE9E57]"
              >
                {showPassword ? (
                  <EyeOff size={17} aria-hidden="true" />
                ) : (
                  <Eye size={17} aria-hidden="true" />
                )}
              </button>
            </div>
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-400/20 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#DE9E57] px-5 text-sm font-semibold text-[#1B110A] transition hover:bg-[#EBB36F] disabled:opacity-60"
          >
            <Lock size={16} aria-hidden="true" />
            {isSubmitting ? "Verifying..." : "Unlock admin panel"}
          </button>
        </form>
      </div>
    </main>
  );
}
