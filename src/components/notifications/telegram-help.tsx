"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { InformationCircleIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const BOT = process.env.NEXT_PUBLIC_TELEGRAM_BOT ?? "sitestayup_alert_bot";

const link = (username: string) => (
  <a href={`https://t.me/${username}`} target="_blank" rel="noreferrer" className="font-medium underline">
    @{username}
  </a>
);

const STEPS = [
  { title: "Start our bot", body: <>Open {link(BOT)} in Telegram and press <b>Start</b>. A bot cannot message you until you do this.</> },
  { title: "Get your chat ID", body: <>Open {link("userinfobot")} and press <b>Start</b>. It replies with your <b>Id</b>, a number such as 123456789.</> },
  { title: "Paste it here", body: <>Copy the number into <b>Telegram chat ID</b>.</> },
  { title: "Save", body: <>Press <b>Save preferences</b>. You will get alerts for the events switched on below.</> },
];

export function TelegramHelp() {
  return (
    <Sheet>
      <SheetTrigger render={<Button type="button" variant="ghost" size="icon" aria-label="How to find your Telegram chat ID" />}>
        <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={2} />
      </SheetTrigger>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Find your Telegram chat ID</SheetTitle>
          <SheetDescription>It takes about a minute.</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-5 px-6 pb-6">
          <ol className="flex flex-col gap-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">{i + 1}</span>
                <div>
                  <p className="font-medium">{s.title}</p>
                  <p className="text-muted-foreground">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="rounded-lg border p-3">
            <p className="font-medium">Want alerts from your own bot? (optional)</p>
            <ol className="list-decimal pl-5 text-muted-foreground">
              <li>Open {link("BotFather")} and send <b>/newbot</b>.</li>
              <li>Give it a name, then a username ending in <b>bot</b>.</li>
              <li>Copy the token BotFather sends into <b>Your own bot token</b>. Keep it secret.</li>
              <li>Open your new bot and press <b>Start</b>.</li>
              <li>Enter your chat ID and save.</li>
            </ol>
          </div>
          <div className="rounded-lg border p-3">
            <p className="font-medium">Sending alerts to a group?</p>
            <p className="text-muted-foreground">
              Add {link(BOT)} to the group, then add {link("RawDataBot")}. Copy the <b>chat id</b> it shows, including the minus sign, and remove RawDataBot afterwards.
            </p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
