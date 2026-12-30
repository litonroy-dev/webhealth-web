"use client";

import { Button } from "@/components/ui/button";
import { toast } from "sonner";

/** Read-only value with a copy button, for DNS records, tokens and snippets. */
export function CopyField({ label, value }: { label: string; value: string }) {
  return (
    // min-w-0: without it a long value stretches a grid parent such as a dialog, instead of scrolling.
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        <code className="min-w-0 flex-1 overflow-x-auto rounded-lg bg-muted px-3 py-2 font-mono text-xs whitespace-nowrap">{value}</code>
        <Button
          variant="outline"
          size="sm"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(value);
              toast.success("Copied");
            } catch {
              toast.error("Could not copy. Select the text and copy it manually.");
            }
          }}
        >
          Copy
        </Button>
      </div>
    </div>
  );
}
