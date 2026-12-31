"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { InformationCircleIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { GUIDES, type Guide as GuideContent, type GuideKey } from "@/lib/guides";

export function Guide({ name }: { name: GuideKey }) {
  const guide: GuideContent = GUIDES[name];
  return (
    <Sheet>
      <SheetTrigger render={<Button type="button" variant="ghost" size="sm" aria-label={`Guide: ${guide.title}`} />}>
        <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={2} />
        Guide
      </SheetTrigger>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{guide.title}</SheetTitle>
          <SheetDescription>{guide.intro}</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-5 px-6 pb-6 text-sm">
          {guide.sections.map((section) => {
            const List = section.steps ? "ol" : "ul";
            return (
              <section key={section.heading}>
                <h3 className="mb-1.5 font-medium">{section.heading}</h3>
                <List className={`flex flex-col gap-1.5 pl-5 text-muted-foreground ${section.steps ? "list-decimal" : "list-disc"}`}>
                  {section.items.map((item) => <li key={item}>{item}</li>)}
                </List>
              </section>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
