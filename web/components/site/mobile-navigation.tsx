"use client";

import Link from "next/link";
import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { NavigationItem } from "@/lib/site-content";

type MobileNavigationProps = {
  navigation: NavigationItem[];
  adminLabel: string;
  title: string;
};

export function MobileNavigation({
  navigation,
  adminLabel,
  title,
}: MobileNavigationProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          className="md:hidden"
          size="icon"
          variant="outline"
          aria-label="Open navigation"
        >
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[min(92vw,24rem)] border-l border-border/60 bg-card/98">
        <SheetHeader>
          <SheetTitle className="font-[family-name:var(--font-display)] text-3xl uppercase tracking-[0.08em]">
            {title}
          </SheetTitle>
          <SheetDescription>
            Site rotalari ve yonetim baglantilari tek panelde.
          </SheetDescription>
        </SheetHeader>

        <nav className="grid gap-2">
          {navigation.map((item) => (
            <Link
              className="rounded-2xl border border-border/60 px-4 py-3 text-sm font-semibold text-foreground transition hover:border-primary/35 hover:bg-accent/70"
              href={item.href}
              key={`${item.label}-${item.href}`}
              rel={item.targetBlank ? "noreferrer" : undefined}
              target={item.targetBlank ? "_blank" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto rounded-[28px] border border-border/70 bg-secondary/70 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
            Yonetim
          </p>
          <Link
            className="mt-3 flex items-center justify-between rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
            href="/admin-panel"
          >
            <span>{adminLabel}</span>
            <span>CMS</span>
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
