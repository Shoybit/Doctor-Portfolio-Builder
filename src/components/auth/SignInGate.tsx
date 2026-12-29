"use client";

import { useState } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { signIn } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

interface SignInGateProps {
  title?: string;
  description?: string;
  callbackURL?: string;
}

export function SignInGate({
  title = "Sign in to continue",
  description = "Use your Google account to create and manage your clinical portfolio privately.",
  callbackURL = "/dashboard",
}: SignInGateProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await signIn.social({ provider: "google", callbackURL });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start Google sign-in");
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-5 py-16">
      <div className="w-full max-w-md rounded-2xl border border-hairline bg-surface p-7 shadow-[0_24px_60px_-40px_rgba(15,23,42,0.3)] sm:p-9">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent-dark">
          <ShieldCheck className="h-5 w-5" aria-hidden />
        </span>
        <h1 className="font-editorial mt-6 text-3xl font-medium tracking-tight text-ink">
          {title}
        </h1>
        <p className="mt-3 text-[14px] leading-7 text-ink-muted">{description}</p>
        <Button
          type="button"
          size="lg"
          className="mt-7 w-full"
          disabled={loading}
          onClick={handleSignIn}
        >
          {loading ? "Redirecting…" : "Continue with Google"}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Button>
        {error && (
          <p role="alert" className="mt-3 text-[12px] text-amber-ink">
            {error}
          </p>
        )}
        <p className="mt-5 text-[12px] leading-5 text-ink-subtle">
          Your draft stays private until you explicitly publish it.
        </p>
      </div>
    </main>
  );
}
