"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import type { Pagination as P } from "@/lib/api/types";

export function Pagination({ pagination, onPage }: { pagination?: P; onPage: (page: number) => void }) {
  if (!pagination || pagination.totalPages <= 1) {
    return pagination ? (
      <p className="text-xs text-muted-foreground">{pagination.total} total</p>
    ) : null;
  }
  const { page, totalPages, total } = pagination;
  return (
    <div className="flex items-center justify-between gap-2">
      <p className="text-xs text-muted-foreground">
        Page {page} of {totalPages} · {total} total
      </p>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} data-icon="inline-start" /> Previous
        </Button>
        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
          Next <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} data-icon="inline-end" />
        </Button>
      </div>
    </div>
  );
}
