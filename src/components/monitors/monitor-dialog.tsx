"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Field } from "@/components/common/field";
import { OptionSelect, WebsiteSelect } from "@/components/common/website-select";
import { useCreateMonitor, useUpdateMonitor } from "@/lib/api/hooks";
import { ApiError } from "@/lib/api/client";
import type { Monitor } from "@/lib/api/types";

const int = (min: number, max: number) =>
  z.coerce.number({ message: "Enter a number" }).int("Whole numbers only").min(min, `Min ${min}`).max(max, `Max ${max}`);

const schema = z
  .object({
    websiteId: z.string().min(1, "Select a website"),
    name: z.string().trim().min(1, "Required").max(100),
    type: z.enum(["http", "keyword", "api"]),
    url: z.string().trim().max(2048).refine((v) => v === "" || /^https?:\/\//i.test(v), "Enter a full URL or leave blank"),
    keywordText: z.string().trim().max(200),
    keywordShouldExist: z.boolean(),
    intervalMinutes: int(1, 1440),
    timeoutSeconds: int(1, 60),
    retries: int(0, 5),
    failureThreshold: int(1, 10),
  })
  .refine((v) => v.type !== "keyword" || v.keywordText.length > 0, { path: ["keywordText"], message: "Keyword is required" });

type In = z.input<typeof schema>;
type Out = z.output<typeof schema>;

export function MonitorDialog({
  open,
  onOpenChange,
  monitor,
  defaultWebsiteId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  monitor?: Monitor;
  defaultWebsiteId?: string;
}) {
  const create = useCreateMonitor();
  const update = useUpdateMonitor(monitor?._id ?? "");
  const pending = create.isPending || update.isPending;
  const {
    register,
    control,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm<In, unknown, Out>({
    resolver: zodResolver(schema),
    defaultValues: {
      websiteId: monitor?.websiteId ?? defaultWebsiteId ?? "",
      name: monitor?.name ?? "",
      type: monitor?.type ?? "http",
      url: monitor && monitor.url ? monitor.url : "",
      keywordText: monitor?.keyword?.text ?? "",
      keywordShouldExist: monitor?.keyword?.shouldExist ?? true,
      intervalMinutes: monitor?.intervalMinutes ?? 5,
      timeoutSeconds: monitor?.timeoutSeconds ?? 10,
      retries: monitor?.retries ?? 2,
      failureThreshold: monitor?.failureThreshold ?? 1,
    },
  });
  const type = watch("type");

  const onSubmit = handleSubmit((v) => {
    const tuning = {
      intervalMinutes: v.intervalMinutes,
      timeoutSeconds: v.timeoutSeconds,
      retries: v.retries,
      failureThreshold: v.failureThreshold,
    };
    const keyword = v.type === "keyword" ? { text: v.keywordText, shouldExist: v.keywordShouldExist } : undefined;
    const done = { onSuccess: () => onOpenChange(false) };
    const fail = (err: Error) => {
      if (err instanceof ApiError) {
        for (const [path, message] of Object.entries(err.fieldErrors)) {
          if (path === "name" || path === "url") setError(path, { message });
        }
      }
    };
    if (monitor) {
      update.mutate({ name: v.name, ...(v.url ? { url: v.url } : {}), ...(keyword ? { keyword } : {}), ...tuning }, { ...done, onError: fail });
    } else {
      create.mutate(
        { websiteId: v.websiteId, name: v.name, type: v.type, ...(v.url ? { url: v.url } : {}), ...(keyword ? { keyword } : {}), ...tuning },
        { ...done, onError: fail },
      );
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{monitor ? "Edit monitor" : "New monitor"}</DialogTitle>
            <DialogDescription>Checks run from our servers on the interval you choose.</DialogDescription>
          </DialogHeader>

          {!monitor && (
            <Field id="m-site" label="Website" error={errors.websiteId?.message}>
              <Controller
                control={control}
                name="websiteId"
                render={({ field }) => <WebsiteSelect id="m-site" value={field.value} onChange={field.onChange} className="w-full" />}
              />
            </Field>
          )}
          <Field id="m-name" label="Name" error={errors.name?.message}>
            <Input id="m-name" aria-invalid={!!errors.name} {...register("name")} />
          </Field>
          {!monitor && (
            <Field id="m-type" label="Type">
              <Controller
                control={control}
                name="type"
                render={({ field }) => (
                  <OptionSelect
                    label="Monitor type"
                    className="w-full"
                    value={field.value}
                    onChange={field.onChange}
                    options={[
                      { value: "http", label: "HTTP — status code" },
                      { value: "keyword", label: "Keyword — page contains text" },
                      { value: "api", label: "API endpoint" },
                    ]}
                  />
                )}
              />
            </Field>
          )}
          <Field id="m-url" label="URL (optional)" error={errors.url?.message} hint="Defaults to the website URL.">
            <Input id="m-url" type="url" aria-invalid={!!errors.url} {...register("url")} />
          </Field>

          {type === "keyword" && (
            <div className="flex flex-col gap-3 rounded-xl border p-3">
              <Field id="m-kw" label="Keyword" error={errors.keywordText?.message}>
                <Input id="m-kw" aria-invalid={!!errors.keywordText} {...register("keywordText")} />
              </Field>
              <Controller
                control={control}
                name="keywordShouldExist"
                render={({ field }) => (
                  <label className="flex items-center gap-3 text-sm">
                    <Switch checked={field.value} onCheckedChange={field.onChange} aria-label="Keyword should exist" />
                    {field.value ? "Alert when the keyword is missing" : "Alert when the keyword appears"}
                  </label>
                )}
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Field id="m-int" label="Interval (min)" hint="How often to check." error={errors.intervalMinutes?.message}>
              <Input id="m-int" type="number" {...register("intervalMinutes")} />
            </Field>
            <Field id="m-to" label="Timeout (s)" hint="Wait this long for a reply." error={errors.timeoutSeconds?.message}>
              <Input id="m-to" type="number" {...register("timeoutSeconds")} />
            </Field>
            <Field id="m-re" label="Retries per check" hint="Extra tries before a check fails." error={errors.retries?.message}>
              <Input id="m-re" type="number" {...register("retries")} />
            </Field>
            <Field id="m-ft" label="Failures before down" hint="Failed checks in a row." error={errors.failureThreshold?.message}>
              <Input id="m-ft" type="number" {...register("failureThreshold")} />
            </Field>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={pending}>{pending ? "Saving…" : monitor ? "Save changes" : "Create monitor"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
