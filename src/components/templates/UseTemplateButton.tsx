"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { createCanvasFromContent } from "@/lib/canvas-factory";
import type { SiteContent, TemplateId } from "@/lib/schema";
import { cn } from "@/lib/utils";

interface UseTemplateButtonProps {
  templateId: TemplateId;
  baseSlug: string;
  title: string;
  className?: string;
}

/** Signed-in users get a saved canvas site; visitors get an instant starter trial. */
export function UseTemplateButton({
  templateId,
  baseSlug,
  title,
  className,
}: UseTemplateButtonProps) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [busy, setBusy] = useState(false);

  const openStarter = () => {
    router.push(`/editor/starter?template=${templateId}&mode=canvas` as const);
  };

  const createSavedCanvasSite = async () => {
    setBusy(true);
    try {
      const suffix = crypto.randomUUID().slice(0, 4);
      let created: { site?: { id: string; draft: SiteContent } } | null = null;

      for (let attempt = 0; attempt < 5 && !created; attempt++) {
        const slug = `${baseSlug}-${suffix}${attempt > 0 ? attempt : ""}`.slice(0, 60);
        const res = await fetch("/api/sites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ templateId, slug, title }),
        });
        if (res.status === 409) continue;
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Could not create portfolio");
        created = data;
      }

      if (!created?.site) throw new Error("Could not reserve a public address. Try again.");
      const { id, draft } = created.site;
      const canvas = createCanvasFromContent(draft);
      const patch = await fetch(`/api/sites/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          draft: { ...draft, mode: "canvas", pageStyle: canvas.pageStyle, elements: canvas.elements },
        }),
      });
      if (!patch.ok) {
        const err = await patch.json();
        throw new Error(err.error ?? "Could not initialize canvas");
      }

      toast.success("Canvas portfolio created");
      router.push(`/editor/${id}?mode=canvas` as const);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not start from this template");
      setBusy(false);
    }
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <Button
        type="button"
        size="sm"
        disabled={busy}
        onClick={() => {
          if (session) void createSavedCanvasSite();
          else openStarter();
        }}
      >
        {busy ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
        ) : (
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        )}
        Use &amp; Edit in Canvas
      </Button>
      <span className="text-[12px] text-ink-subtle">
        {isPending
          ? "Preparing instant trial…"
          : session
            ? "Creates a saved site in your dashboard"
            : "Instant trial — no account needed"}
      </span>
    </div>
  );
}
