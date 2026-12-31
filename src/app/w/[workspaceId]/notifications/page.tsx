"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Field } from "@/components/common/field";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { EmptyState, ErrorState, ListSkeleton, QueryBoundary } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { TelegramHelp } from "@/components/notifications/telegram-help";
import { OptionSelect } from "@/components/common/website-select";
import { useWorkspaceCtx } from "@/components/layout/workspace-context";
import { useDeliveries, useNotificationPrefs, useRetryDelivery, useUpdateNotificationPrefs } from "@/lib/api/hooks";
import type { NotificationPreferences } from "@/lib/api/types";
import { fmtDate, titleCase } from "@/lib/format";

const EVENT_LABELS: Record<string, string> = {
  monitorDown: "Monitor goes down",
  monitorRecovered: "Monitor recovers",
  incidentCreated: "Incident created",
  incidentAcknowledged: "Incident acknowledged",
  incidentResolved: "Incident resolved",
  securityAlert: "Possible hack detected",
  sslExpiring: "SSL certificate expiring",
  domainExpiring: "Domain expiring",
  seoCompleted: "SEO audit completed",
  criticalSeo: "Critical SEO issue found",
  performanceDrop: "Performance drop",
};

function PrefsForm({ prefs, readOnly }: { prefs: NotificationPreferences; readOnly: boolean }) {
  const update = useUpdateNotificationPrefs();
  const [draft, setDraft] = useState(prefs);
  const [chat, setChat] = useState(prefs.telegramChatId ?? "");
  const [botToken, setBotToken] = useState("");
  const [cooldown, setCooldown] = useState(String(prefs.cooldownMinutes));
  const cd = Number(cooldown);
  const cdValid = Number.isInteger(cd) && cd >= 0 && cd <= 1440;
  const tgInvalid = draft.telegramEnabled && !chat.trim();

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!cdValid || tgInvalid) return;
        update.mutate({
          emailEnabled: draft.emailEnabled,
          telegramEnabled: draft.telegramEnabled,
          telegramChatId: chat.trim() || null,
          ...(botToken.trim() && { telegramBotToken: botToken.trim() }),
          minSeverity: draft.minSeverity,
          cooldownMinutes: cd,
          events: draft.events,
        });
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Channels</CardTitle>
          <CardDescription>These preferences apply to you in this workspace.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <label className="flex items-center gap-3 text-sm">
            <Switch checked={draft.emailEnabled} disabled={readOnly} onCheckedChange={(v) => setDraft({ ...draft, emailEnabled: v })} aria-label="Email notifications" />
            Email notifications
          </label>
          <label className="flex items-center gap-3 text-sm">
            <Switch checked={draft.telegramEnabled} disabled={readOnly} onCheckedChange={(v) => setDraft({ ...draft, telegramEnabled: v })} aria-label="Telegram notifications" />
            Telegram notifications
          </label>
          {draft.telegramEnabled && (
            <Field id="tg" label="Telegram chat ID" error={tgInvalid ? "Required when Telegram is enabled" : undefined}>
              <div className="flex items-center gap-1">
                <Input id="tg" name="telegramChatId" autoComplete="off" data-1p-ignore data-lpignore="true" className="max-w-xs" value={chat} disabled={readOnly} onChange={(e) => setChat(e.target.value)} />
                <TelegramHelp />
              </div>
            </Field>
          )}
          {draft.telegramEnabled && (
            <Field id="tg-bot" label="Your own bot token (optional)" hint={prefs.telegramBotUsername ? "Leave empty to keep the current bot." : "Leave empty to use our bot."}>
              <Input id="tg-bot" name="telegramBotToken" type="password" autoComplete="new-password" data-1p-ignore data-lpignore="true" className="max-w-xs" value={botToken} disabled={readOnly} onChange={(e) => setBotToken(e.target.value)} />
              {prefs.telegramBotUsername && (
                <p className="text-xs">
                  Sending through @{prefs.telegramBotUsername}.{" "}
                  {!readOnly && (
                    <button type="button" className="underline" disabled={update.isPending} onClick={() => update.mutate({ telegramBotToken: null })}>
                      Use our bot instead
                    </button>
                  )}
                </p>
              )}
            </Field>
          )}
          <div className="flex flex-wrap gap-4">
            <Field id="sev" label="Minimum severity">
              <OptionSelect
                label="Minimum severity"
                value={draft.minSeverity}
                onChange={(v) => setDraft({ ...draft, minSeverity: v as NotificationPreferences["minSeverity"] })}
                options={["info", "low", "medium", "high", "critical"].map((v) => ({ value: v, label: titleCase(v) }))}
              />
            </Field>
            <Field id="cool" label="Cooldown (minutes)" error={!cdValid ? "0–1440" : undefined} hint="Minimum gap between repeat alerts.">
              <Input id="cool" type="number" className="w-32" value={cooldown} disabled={readOnly} onChange={(e) => setCooldown(e.target.value)} />
            </Field>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Events</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {Object.entries(draft.events).map(([key, on]) => (
            <label key={key} className="flex items-center gap-3 text-sm">
              <Switch checked={on} disabled={readOnly} onCheckedChange={(v) => setDraft({ ...draft, events: { ...draft.events, [key]: v } })} aria-label={EVENT_LABELS[key] ?? titleCase(key)} />
              {EVENT_LABELS[key] ?? titleCase(key)}
            </label>
          ))}
        </CardContent>
      </Card>

      {!readOnly && (
        <div><Button type="submit" disabled={update.isPending}>{update.isPending ? "Saving…" : "Save preferences"}</Button></div>
      )}
    </form>
  );
}

function Deliveries() {
  const [page, setPage] = useState(1);
  const query = useDeliveries(page);
  const retry = useRetryDelivery();
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-heading text-lg font-semibold">Delivery history</h2>
      <QueryBoundary query={query} isEmpty={query.data?.items.length === 0} empty={<EmptyState title="No notifications sent yet" />}>
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data?.items.map((d) => (
                <TableRow key={d._id}>
                  <TableCell>{titleCase(d.event)}</TableCell>
                  <TableCell>{titleCase(d.channel)}</TableCell>
                  <TableCell className="max-w-48 truncate">{d.target}</TableCell>
                  <TableCell>
                    <StatusBadge status={d.status} />
                    {d.error && <div className="max-w-56 truncate text-xs text-muted-foreground" title={d.error}>{d.error}</div>}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{fmtDate(d.createdAt)}</TableCell>
                  <TableCell className="text-right">
                    {d.status === "failed" && <Button size="sm" variant="outline" disabled={retry.isPending} onClick={() => retry.mutate(d._id)}>Retry</Button>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
        <Pagination pagination={query.data?.pagination} onPage={setPage} />
      </QueryBoundary>
    </section>
  );
}

export default function NotificationsPage() {
  const { can } = useWorkspaceCtx();
  const prefs = useNotificationPrefs();
  return (
    <>
      <PageHeader guide="notifications" title="Notifications" description="Choose how and when you are alerted." />
      {prefs.isPending ? (
        <ListSkeleton rows={3} />
      ) : prefs.isError ? (
        <ErrorState error={prefs.error} onRetry={() => prefs.refetch()} />
      ) : (
        <PrefsForm key={prefs.dataUpdatedAt} prefs={prefs.data} readOnly={!can("member")} />
      )}
      {can("admin") && <Deliveries />}
    </>
  );
}
