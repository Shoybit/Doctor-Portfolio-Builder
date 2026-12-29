"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, KeyRound, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signOut } from "@/lib/auth-client";
import { slugSchema, TEMPLATE_IDS, type TemplateId } from "@/lib/schema";
import { TEMPLATE_META } from "@/lib/templates";
import { slugify } from "@/lib/utils";

export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await signOut();
        router.push("/");
        router.refresh();
      }}
    >
      {busy ? "Signing out…" : "Sign out"}
    </Button>
  );
}

export function CreateSiteForm() {
  const router = useRouter();
  const [templateId, setTemplateId] = useState<TemplateId>("classic-clinic");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const effectiveSlug = slugTouched ? slug : slugify(title);
  const slugValid = slugSchema.safeParse(effectiveSlug).success;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!slugValid) {
      setError("Choose a public slug with 3–60 lowercase letters, numbers or hyphens.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/sites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId,
          slug: effectiveSlug,
          ...(title.trim() ? { title: title.trim() } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Could not create portfolio");
      }
      toast.success("Portfolio created");
      router.push(`/editor/${data.site.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create portfolio");
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-hairline bg-surface p-5 sm:p-6"
    >
      <p className="text-[11px] font-semibold tracking-[0.16em] text-accent-dark uppercase">
        New portfolio
      </p>
      <h2 className="font-editorial mt-1.5 text-2xl font-medium tracking-tight text-ink">
        Start from a clinical template
      </h2>

      <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
        {TEMPLATE_IDS.map((id) => {
          const meta = TEMPLATE_META.find((item) => item.id === id);
          const active = templateId === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setTemplateId(id)}
              className={`rounded-lg border p-3 text-left transition-colors ${
                active
                  ? "border-accent bg-accent-soft/60 ring-1 ring-accent/30"
                  : "border-hairline bg-canvas hover:border-accent/40"
              }`}
            >
              <span
                className="block h-1.5 w-8 rounded-full"
                style={{ backgroundColor: meta?.accent }}
                aria-hidden
              />
              <span className="mt-2.5 block text-[13px] font-semibold text-ink">
                {meta?.name}
              </span>
              <span className="mt-0.5 block text-[11px] text-ink-subtle">
                {meta?.specialty}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="new-title">Doctor name / title</Label>
          <Input
            id="new-title"
            value={title}
            maxLength={120}
            placeholder="Dr. Farhana Rahman"
            onChange={(event) => {
              setTitle(event.target.value);
              if (!slugTouched) setSlug(slugify(event.target.value));
            }}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="new-slug">Public address</Label>
          <div className="flex items-center rounded-lg border border-hairline bg-canvas focus-within:border-accent">
            <span className="tabular shrink-0 pl-3 text-[12px] text-ink-subtle">/p/</span>
            <Input
              id="new-slug"
              value={effectiveSlug}
              maxLength={60}
              aria-invalid={Boolean(effectiveSlug && !slugValid)}
              onChange={(event) => {
                setSlugTouched(true);
                setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
              }}
              className="border-0 bg-transparent focus-visible:outline-0"
            />
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-[12px] text-amber-ink">
          {error}
        </p>
      )}

      <Button type="submit" disabled={busy} className="mt-5">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Plus className="h-4 w-4" aria-hidden />}
        Create & open editor
      </Button>
    </form>
  );
}

export function CopyLinkButton({ path, label }: { path: string; label: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="h-8 px-2 text-[12px]"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(new URL(path, window.location.origin).href);
          setCopied(true);
          toast.success(`${label} link copied`);
          setTimeout(() => setCopied(false), 1800);
        } catch {
          toast.error("Could not copy link");
        }
      }}
      aria-label={`Copy ${label} link`}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-accent-dark" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
      <span className="hidden sm:inline">Copy {label}</span>
    </Button>
  );
}

export function RotatePreviewTokenButton({ siteId }: { siteId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={busy}
      className="h-8 px-2 text-[12px]"
      onClick={async () => {
        setBusy(true);
        try {
          const res = await fetch(`/api/sites/${siteId}/preview-token`, { method: "POST" });
          if (!res.ok) throw new Error("Could not rotate preview link");
          toast.success("Private preview link rotated");
          router.refresh();
        } catch (err) {
          toast.error(err instanceof Error ? err.message : "Could not rotate link");
          setBusy(false);
        }
      }}
      aria-label="Rotate private preview link"
      title="Invalidate old preview link and generate a new one"
    >
      <KeyRound className="h-3.5 w-3.5" aria-hidden />
      <span className="hidden sm:inline">Rotate preview</span>
    </Button>
  );
}

export function DeleteSiteButton({ siteId, title }: { siteId: string; title: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={busy}
      className="h-8 px-2 text-[12px] text-ink-subtle hover:text-red-700"
      onClick={async () => {
        if (!window.confirm(`Delete "${title}" and unpublish its portfolio?`)) return;
        setBusy(true);
        try {
          const res = await fetch(`/api/sites/${siteId}`, { method: "DELETE" });
          if (!res.ok) throw new Error("Could not delete portfolio");
          toast.success("Portfolio deleted");
          router.refresh();
        } catch (err) {
          toast.error(err instanceof Error ? err.message : "Could not delete portfolio");
          setBusy(false);
        }
      }}
      aria-label={`Delete ${title}`}
    >
      <Trash2 className="h-3.5 w-3.5" aria-hidden />
    </Button>
  );
}
