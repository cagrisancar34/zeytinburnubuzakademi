/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";

import { SectionHeading, SiteChrome } from "@/components/site/site-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { StaticPageData, SiteBundle } from "@/lib/site-content";

type NarrativePageProps = {
  bundle: SiteBundle;
  page: StaticPageData;
};

export function NarrativePage({ bundle, page }: NarrativePageProps) {
  const metrics = page.hero.payload?.metrics ?? bundle.settings.payload.metrics.slice(0, 4);
  const infoList = page.hero.payload?.cards ?? bundle.settings.payload.infoCards;

  return (
    <SiteChrome bundle={bundle} currentRoute={page.route}>
      <main className="pb-20">
        <section className="relative overflow-hidden bg-slate-950 pb-20 pt-10 text-white">
          <div
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage: `linear-gradient(108deg, rgba(6, 15, 28, 0.95) 18%, rgba(6, 15, 28, 0.7) 58%, rgba(6, 15, 28, 0.84) 100%), url(${page.hero.imageUrl})`,
              backgroundPosition: "center",
              backgroundSize: "cover",
            }}
          />

          <div className="relative mx-auto grid w-[min(1380px,calc(100vw-2rem))] gap-10 py-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.72fr)] lg:items-end">
            <div className="grid min-h-[30rem] content-end gap-6">
              <Badge className="w-fit border-white/10 bg-white/8 text-white" variant="outline">
                {page.hero.title}
              </Badge>
              <h1 className="max-w-5xl font-[family-name:var(--font-display)] text-6xl uppercase leading-[0.9] tracking-[0.03em] text-balance sm:text-7xl">
                {page.hero.subtitle || page.hero.title}
              </h1>
              <p className="max-w-2xl text-base leading-8 text-slate-200">{page.hero.body}</p>
              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link href={page.hero.ctaHref}>
                    {page.hero.ctaLabel}
                    <ArrowUpRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/admin-panel">
                    {bundle.locale === "tr" ? "Yonetim paneli" : "Admin panel"}
                  </Link>
                </Button>
              </div>
            </div>

            <Card className="border-white/12 bg-white/10 text-white backdrop-blur">
              <CardHeader>
                <Badge className="w-fit border-white/12 bg-white/8 text-white" variant="outline">
                  {bundle.locale === "tr" ? "Sayfa Ozeti" : "Page Summary"}
                </Badge>
                <CardTitle className="font-[family-name:var(--font-display)] text-3xl uppercase tracking-[0.08em] text-white">
                  {page.leadTitle}
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 text-sm leading-7 text-slate-200">
                <p>{page.leadCopy}</p>
                {infoList.slice(0, 2).map((item) => (
                  <div className="rounded-[22px] border border-white/10 bg-white/6 px-4 py-3" key={`${page.slug}-${item.title}`}>
                    <strong className="block text-white">{item.title}</strong>
                    <span className="text-slate-300">{item.copy}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="-mt-8 relative z-10">
          <div className="mx-auto grid w-[min(1380px,calc(100vw-2rem))] gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(340px,0.72fr)]">
            <div className="grid gap-6 rounded-[34px] border border-border/60 bg-white/92 p-6 shadow-[0_35px_90px_-48px_rgba(15,23,42,0.38)] backdrop-blur">
              <SectionHeading
                eyebrow={page.headline}
                title={page.leadTitle}
                copy={page.leadCopy}
              />

              <div className="grid gap-6 lg:grid-cols-2">
                {page.blocks.map((block, index) => (
                  <article
                    className={[
                      "grid gap-4 rounded-[28px] border border-border/60 bg-slate-50/85 p-6",
                      index === 0 ? "lg:col-span-2" : "",
                    ].join(" ")}
                    key={block.id}
                  >
                    <div className="grid gap-3">
                      <Badge className="w-fit" variant="outline">
                        {block.title}
                      </Badge>
                      <h2 className="font-[family-name:var(--font-display)] text-4xl uppercase leading-none tracking-[0.04em] text-slate-950">
                        {block.subtitle || block.title}
                      </h2>
                      <p className="text-sm leading-7 text-slate-600">{block.body}</p>
                    </div>

                    {Array.isArray(block.payload?.list) ? (
                      <ul className="grid gap-3 rounded-[22px] border border-border/60 bg-white/80 p-4 text-sm leading-7 text-slate-700">
                        {block.payload.list.map((item: string) => (
                          <li className="flex items-start gap-3" key={`${block.id}-${item}`}>
                            <Sparkles className="mt-1 size-4 text-primary" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {block.imageUrl ? (
                      <div className="overflow-hidden rounded-[24px] border border-border/60">
                        <img className="h-72 w-full object-cover" src={block.imageUrl} alt={block.imageAlt} />
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            </div>

            <aside className="grid gap-6">
              <Card>
                <CardHeader>
                  <Badge className="w-fit" variant="outline">
                    {bundle.locale === "tr" ? "Metrikler" : "Metrics"}
                  </Badge>
                  <CardTitle className="font-[family-name:var(--font-display)] text-3xl uppercase tracking-[0.08em]">
                    {bundle.locale === "tr" ? "Kilit Sayilar" : "Key Numbers"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-3">
                  {metrics.map((metric: { value: string; label: string }) => (
                    <div
                      className="rounded-[24px] border border-border/60 bg-secondary/60 px-4 py-4"
                      key={`${metric.value}-${metric.label}`}
                    >
                      <strong className="font-[family-name:var(--font-display)] text-4xl uppercase leading-none tracking-[0.04em] text-slate-950">
                        {metric.value}
                      </strong>
                      <span className="mt-2 block text-sm text-slate-600">{metric.label}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="bg-slate-950 text-white">
                <CardHeader>
                  <Badge className="w-fit border-white/10 bg-white/8 text-white" variant="outline">
                    {bundle.locale === "tr" ? "Hizli Notlar" : "Quick Notes"}
                  </Badge>
                  <CardTitle className="font-[family-name:var(--font-display)] text-3xl uppercase tracking-[0.08em] text-white">
                    {bundle.locale === "tr" ? "Operasyon Ozeti" : "Operational Notes"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4">
                  {infoList.map((item: { title: string; copy: string }) => (
                    <article
                      className="rounded-[24px] border border-white/10 bg-white/6 px-4 py-4"
                      key={`${page.slug}-${item.title}`}
                    >
                      <strong className="block text-white">{item.title}</strong>
                      <span className="mt-2 block text-sm leading-7 text-slate-300">{item.copy}</span>
                    </article>
                  ))}
                </CardContent>
              </Card>
            </aside>
          </div>
        </section>
      </main>
    </SiteChrome>
  );
}
