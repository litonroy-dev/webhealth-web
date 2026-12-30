"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { useSetVerification } from "@/lib/api/admin";

export function VerifyButton({ id, domain, verified }: { id: string; domain: string; verified: boolean }) {
  const set = useSetVerification();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>{verified ? "Unverify" : "Mark verified"}</Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={verified ? `Remove verification of ${domain}?` : `Mark ${domain} as verified?`}
        description={
          verified
            ? "Monitoring is switched off until the site is verified again."
            : "No ownership check will run. Only do this if you know the workspace may monitor this site."
        }
        confirmLabel={verified ? "Unverify" : "Mark verified"}
        destructive={verified}
        pending={set.isPending}
        onConfirm={() => set.mutate({ id, verified: !verified }, { onSuccess: () => setOpen(false) })}
      />
    </>
  );
}
