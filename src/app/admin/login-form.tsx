"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { EASE } from "@/components/ui/motion";
import { PenArrow, PenNote } from "@/components/ui/pen";
import { SiteImage } from "@/components/ui/site-image";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { IMAGES } from "@/config/images";

const inputClass =
  "h-13 w-full rounded-xl border border-input bg-card px-4 text-base outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground focus:border-foreground focus:ring-1 focus:ring-foreground disabled:opacity-60";

export default function AdminLoginForm({ iconUrl }: { iconUrl: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (res.ok) {
        router.replace("/admin/dashboard");
        router.refresh();
        return;
      }

      const data = (await res.json().catch(() => null)) as {
        message?: string | string[];
      } | null;

      const message = Array.isArray(data?.message) ? data?.message.join(", ") : data?.message;

      setError(message ?? "That email and password do not match. Check both and try again.");
    } catch {
      setError("Could not reach the server. Check your connection, then try again.");
    } finally {
      setStatus("idle");
    }
  }

  const busy = status === "submitting";

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* The yellow side: what this door leads to */}
      <motion.aside
        initial={{ clipPath: "inset(0 100% 0 0)" }}
        animate={{ clipPath: "inset(0 0% 0 0)" }}
        transition={{ duration: 0.9, ease: EASE }}
        className="sun flex flex-col justify-between gap-10 px-6 py-8 sm:px-10 lg:w-[46%] lg:px-14 lg:py-12"
      >
        <Link href="/" className="link-draw inline-flex items-center gap-2 self-start py-2 font-medium">
          <ArrowLeft size={18} strokeWidth={1.75} /> Back to the site
        </Link>

        <div>
          <p className="eyebrow text-foreground">Portfolio / Admin</p>
          <h1 className="mt-4 text-[clamp(3rem,7vw,6.5rem)] leading-[0.96] font-semibold tracking-[-0.065em]">
            The desk behind the site.
          </h1>
          <div className="mt-8 hidden items-start gap-1.5 sm:flex">
            <PenNote className="max-w-xs">every word, project and certificate is edited from here</PenNote>
            <PenArrow to="down-right" className="mt-3 lg:hidden" />
          </div>
        </div>

        <p className="eyebrow text-foreground">Not indexed / Owner access only</p>
      </motion.aside>

      {/* The form */}
      <div className="relative flex flex-1 items-center justify-center px-6 py-14 sm:px-10">
        <div className="absolute right-4 top-4 sm:right-8 sm:top-6">
          <ThemeToggle />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.25 }}
          className="w-full max-w-md"
        >
          <SiteImage
            src={iconUrl}
            fallback={IMAGES.icon.fallback}
            alt=""
            width={56}
            height={56}
            className="-ml-2.5 size-14 object-cover invert dark:invert-0"
          />
          <h2 className="mt-4 text-[2.5rem] leading-none font-semibold tracking-[-0.05em]">Sign in</h2>
          <p className="mt-3 text-muted-foreground">Use the admin email and password to manage the portfolio.</p>

          <form onSubmit={handleSubmit} className="mt-10 space-y-5">
            <div className="space-y-2">
              <label htmlFor="email" className="eyebrow block text-foreground">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={busy}
                className={inputClass}
                placeholder="you@example.com"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="eyebrow block text-foreground">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={busy}
                  className={`${inputClass} pr-13`}
                  placeholder="Your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((shown) => !shown)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-1.5 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  {showPassword ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}
                </button>
              </div>
            </div>

            <p role="alert" className="min-h-6 text-[0.9375rem] font-medium text-destructive">
              {error}
            </p>

            <button type="submit" disabled={busy} className="btn btn-primary w-full">
              {busy ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> Signing in…
                </>
              ) : (
                <>
                  Sign in <ArrowRight size={18} strokeWidth={1.75} className="go" />
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
