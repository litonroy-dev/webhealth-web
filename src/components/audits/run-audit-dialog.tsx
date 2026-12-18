"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/common/field";
import { WebsiteSelect } from "@/components/common/website-select";

/** Shared "pick a website (+ extra options) and queue an audit" dialog. */
export function RunAuditDialog({
  open,
  onOpenChange,
  title,
  description,
  pending,
  onRun,
  extra,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description: string;
  pending: boolean;
  onRun: (websiteId: string) => void;
  extra?: ReactNode;
}) {
  const [websiteId, setWebsiteId] = useState("");
  const [touched, setTouched] = useState(false);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            setTouched(true);
            if (websiteId) onRun(websiteId);
          }}
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <Field id="audit-site" label="Website" error={touched && !websiteId ? "Select a website" : undefined}>
            <WebsiteSelect id="audit-site" value={websiteId} onChange={setWebsiteId} className="w-full" />
          </Field>
          {extra}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={pending}>{pending ? "Queuing…" : "Run audit"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ScoreBadge({ score }: { score?: number | null }) {
  if (score === undefined || score === null) return <span className="text-muted-foreground">—</span>;
  const tone = score >= 90 ? "text-emerald-600 dark:text-emerald-400" : score >= 50 ? "text-amber-600 dark:text-amber-400" : "text-red-600 dark:text-red-400";
  return <span className={`font-semibold tabular-nums ${tone}`}>{Math.round(score)}</span>;
}
