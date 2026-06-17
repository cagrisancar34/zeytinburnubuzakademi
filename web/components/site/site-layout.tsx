/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, Clock3, ExternalLink, MoveUpRight } from "lucide-react";

import { MobileNavigation } from "@/components/site/mobile-navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { Locale, NavigationItem, SiteBundle } from "@/lib/site-content";
import { formatCurrentDateLabel, getRoute, isRouteActive } from "@/lib/site-content";

type SiteChromeProps = {
  bundle: SiteBundle;
  currentRoute: string;
  children: ReactNode;
};

export function SiteChrome({ bundle, currentRoute, children }: SiteChromeProps) {
  const currentDate = formatCurrentDateLabel(bundle.locale);
  const socialLinks = bundle.settings.payload.socialLinks;
  const footerColumns = bundle.settings.payload.footerColumns;
  const adminLabel = bundle.locale === "tr" ? "Yonetim paneli" : "Admin panel";

  return (
    <div className="relative overflow-x-clip">
      <div className="absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(circle_at_top,_rgba(31,91,162,0.18),_transparent_38%),linear-gradient(180deg,rgba(10,18,32,0.98),rgba(10,18,32,0.92)_62%,transparent)]" />

      <div className="border-b border-white/10 bg-slate-950/92 text-slate-100 backdrop-blur">
        <div className="mx-auto flex min-h-12 w-[min(1380px,calc(100vw-2rem))] items-center justify-between gap-4 text-xs sm:text-sm">
          <div className="flex items-center gap-3">
            <Badge className="border-white/10 bg-white/8 text-white" variant="outline">
              {bundle.settings.label}
            </Badge>
            <span className="hidden text-slate-300 md:inline">{bundle.settings.subtitle}</span>
          </div>
          <div className="flex items-center gap-4 text-slate-300">
            <span className="hidden items-center gap-2 md:inline-flex">
              <Clock3 className="size-4" />
              {currentDate}
            </span>
            <nav className="hidden items-center gap-3 md:flex" aria-label="Social media">
              {socialLinks.map((item) => (
                <a
                  className="hover:text-white"
                  href={item.href}
                  key={item.label}
                  rel="noreferrer"
                  target="_blank"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <LanguageSwitch locale={bundle.locale} />
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-border/40 bg-background/88 backdrop-blur-xl">
        <div className="mx-auto flex min-h-20 w-[min(1380px,calc(100vw-2rem))] items-center justify-between gap-6">
          <Link className="flex items-center gap-4" href={getRoute(bundle.locale, "home")}>
            <div className="grid size-14 place-items-center rounded-[20px] border border-white/10 bg-slate-950 shadow-lg shadow-slate-950/20">
              <img className="h-10 w-10 object-contain" src="/media/academy-mark.png" alt={bundle.settings.title} />
            </div>
            <div className="min-w-0">
              <p className="font-[family-name:var(--font-display)] text-sm uppercase tracking-[0.28em] text-primary">
                {bundle.settings.payload.brandLabel}
              </p>
              <p className="max-w-[14rem] font-[family-name:var(--font-display)] text-2xl uppercase leading-none tracking-[0.06em] text-slate-950 sm:max-w-none sm:text-3xl">
                {bundle.settings.title}
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-2 md:flex" aria-label="Main navigation">
            {bundle.navigation.map((item) => (
              <Link
                className={[
                  "rounded-full px-4 py-2 text-sm font-semibold text-slate-600 transition",
                  isRouteActive(currentRoute, item.href)
                    ? "bg-slate-950 text-white"
                    : "hover:bg-slate-100 hover:text-slate-950",
                ].join(" ")}
                href={item.href}
                key={`${item.label}-${item.href}`}
                rel={item.targetBlank ? "noreferrer" : undefined}
                target={item.targetBlank ? "_blank" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Button asChild className="hidden md:inline-flex" variant="outline">
              <Link href="/admin-panel">
                {adminLabel}
                <MoveUpRight className="size-4" />
              </Link>
            </Button>
            <MobileNavigation
              adminLabel={adminLabel}
              navigation={bundle.navigation}
              title={bundle.settings.title}
            />
          </div>
        </div>
      </header>

      {children}

      <footer className="mt-20 bg-slate-950 text-slate-100">
        <div className="mx-auto grid w-[min(1380px,calc(100vw-2rem))] gap-10 px-0 py-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div className="grid gap-8">
            <div className="flex items-center gap-4">
              <div className="grid size-[4.5rem] place-items-center rounded-[28px] border border-white/12 bg-white/6">
                <img className="h-12 w-12 object-contain" src="/media/academy-mark.png" alt={bundle.settings.title} />
              </div>
              <div>
                <p className="font-[family-name:var(--font-display)] text-xl uppercase tracking-[0.12em]">
                  {bundle.settings.title}
                </p>
                <p className="max-w-xl text-sm leading-7 text-slate-300">{bundle.settings.body}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {socialLinks.map((item) => (
                <a
                  className="rounded-full border border-white/12 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-white/20 hover:bg-white/8 hover:text-white"
                  href={item.href}
                  key={item.label}
                  rel="noreferrer"
                  target="_blank"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-2">
            {footerColumns.map((column) => (
              <div className="grid gap-4" key={column.title}>
                <p className="font-[family-name:var(--font-display)] text-xl uppercase tracking-[0.12em] text-white">
                  {column.title}
                </p>
                <div className="grid gap-3 text-sm leading-6 text-slate-300">
                  {column.lines.map((line) =>
                    column.type === "link" ? (
                      <a
                        className="inline-flex items-center gap-2 hover:text-white"
                        href={line.href}
                        key={`${column.title}-${line.label}`}
                      >
                        {line.label}
                        <ExternalLink className="size-3.5" />
                      </a>
                    ) : (
                      <p key={`${column.title}-${line.label}`}>{line.label}</p>
                    ),
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <Separator className="bg-white/10" />

        <div className="mx-auto flex w-[min(1380px,calc(100vw-2rem))] flex-col gap-3 py-5 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>{bundle.settings.payload.copyright}</span>
          <Link className="inline-flex items-center gap-2 hover:text-white" href="/admin-panel">
            {adminLabel}
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </footer>
    </div>
  );
}

function LanguageSwitch({ locale }: { locale: Locale }) {
  return (
    <div className="inline-flex items-center rounded-full border border-white/10 bg-white/5 p-1">
      <Link
        className={[
          "rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] transition",
          locale === "tr" ? "bg-white text-slate-950" : "text-slate-200 hover:text-white",
        ].join(" ")}
        href={getRoute("tr", "home")}
        hrefLang="tr"
      >
        TR
      </Link>
      <Link
        className={[
          "rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] transition",
          locale === "en" ? "bg-white text-slate-950" : "text-slate-200 hover:text-white",
        ].join(" ")}
        href={getRoute("en", "home")}
        hrefLang="en"
      >
        EN
      </Link>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  copy,
}: {
  eyebrow: string;
  title: string;
  copy: string;
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,0.72fr)] lg:items-end">
      <div className="grid gap-3">
        <Badge className="w-fit" variant="outline">
          {eyebrow}
        </Badge>
        <h2 className="font-[family-name:var(--font-display)] text-4xl uppercase leading-none tracking-[0.04em] text-slate-950 sm:text-5xl">
          {title}
        </h2>
      </div>
      <p className="max-w-xl text-sm leading-7 text-slate-600 sm:text-base">{copy}</p>
    </div>
  );
}

export function StoryRail({
  items,
  title,
  copy,
}: {
  items: { id: string; imageUrl: string; category: string; title: string }[];
  title: string;
  copy: string;
}) {
  return (
    <div className="rounded-[32px] border border-border/60 bg-card/92 p-6 shadow-[0_25px_70px_-42px_rgba(15,23,42,0.4)]">
      <div className="mb-5 grid gap-2">
        <p className="font-[family-name:var(--font-display)] text-2xl uppercase tracking-[0.08em] text-slate-950">
          {title}
        </p>
        <p className="text-sm leading-6 text-slate-600">{copy}</p>
      </div>

      <div className="grid gap-4">
        {items.map((item) => (
          <article
            className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 rounded-[24px] border border-border/60 bg-white/80 p-3"
            key={item.id}
          >
            <img
              className="h-24 w-24 rounded-[18px] object-cover"
              src={item.imageUrl}
              alt={item.title}
            />
            <div className="grid content-center gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-primary">
                {item.category}
              </p>
              <p className="text-sm font-semibold leading-6 text-slate-900">{item.title}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function NavigationPreview({ items }: { items: NavigationItem[] }) {
  return (
    <div className="grid gap-3">
      {items.map((item) => (
        <article
          className="rounded-[22px] border border-border/60 bg-white/80 px-4 py-3"
          key={`${item.label}-${item.href}`}
        >
          <strong className="block text-sm text-slate-900">{item.label}</strong>
          <span className="text-xs text-slate-500">{item.href}</span>
        </article>
      ))}
    </div>
  );
}
