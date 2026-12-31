import type { ReactNode } from "react";
import { Guide } from "@/components/common/guide";
import type { GuideKey } from "@/lib/guides";

export function PageHeader({ title, description, actions, guide }: { title: string; description?: string; actions?: ReactNode; guide?: GuideKey }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <title>{`${title} · SiteStayUp`}</title>
      <div className="min-w-0">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {(guide || actions) && (
        <div className="flex flex-wrap items-center gap-2">
          {guide && <Guide name={guide} />}
          {actions}
        </div>
      )}
    </div>
  );
}
