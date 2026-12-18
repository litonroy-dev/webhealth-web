"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAllWebsites } from "@/lib/api/hooks";

/** Select for a website. `allowAll` adds an "All websites" option with value "all". */
export function WebsiteSelect({
  value,
  onChange,
  allowAll,
  className,
  id,
}: {
  value: string;
  onChange: (v: string) => void;
  allowAll?: boolean;
  className?: string;
  id?: string;
}) {
  const { data = [], isPending } = useAllWebsites();
  const items = [
    ...(allowAll ? [{ value: "all", label: "All websites" }] : []),
    ...data.map((w) => ({ value: w._id, label: `${w.name} (${w.normalizedDomain})` })),
  ];
  return (
    <Select items={items} value={value || null} onValueChange={(v) => onChange(v ?? "")}>
      <SelectTrigger id={id} className={className ?? "w-64"} aria-label="Website">
        <SelectValue placeholder={isPending ? "Loading…" : "Select a website"} />
      </SelectTrigger>
      <SelectContent>
        {items.map((i) => (
          <SelectItem key={i.value} value={i.value}>
            {i.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Simple enum select with a label map. */
export function OptionSelect({
  value,
  onChange,
  options,
  placeholder,
  className,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  className?: string;
  label: string;
}) {
  return (
    <Select items={options} value={value} onValueChange={(v) => onChange(v ?? "")}>
      <SelectTrigger className={className ?? "w-44"} aria-label={label}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
