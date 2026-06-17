/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { ArrowUpRight, ChevronRight, MapPin, Sparkles } from "lucide-react";

import { DataPanels } from "@/components/site/data-panels";
import { SectionHeading, SiteChrome, StoryRail } from "@/components/site/site-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { PageBlock, SiteBundle } from "@/lib/site-content";

type HomePageProps = {
  bundle: SiteBundle;
};

function getHomeBlock(blocks: PageBlock[], blockKey: string) {
  return blocks.find((block) => block.pageSlug === "home" && block.blockKey === blockKey);
}

export function HomePage({ bundle }: HomePageProps) {
  const hero = bundle.heroSlides[0];
  const leadNews = bundle.news[0];
  const supportNews = bundle.news.slice(1, 4);
  const heroStories = bundle.heroSlides.slice(1, 4).map((slide) => ({
    id: slide.id,
    imageUrl: slide.imageUrl,
    category: slide.badge,
    title: slide.title,
  }));
  const homeAbout = getHomeBlock(bundle.pageBlocks, "about-highlight");
  const homeMetrics = getHomeBlock(bundle.pageBlocks, "metrics");
  const metrics =
    homeMetrics?.payload?.metrics ??
    bundle.settings.payload.metrics.map((item) => ({
      value: item.value,
      label: item.label,
    }));
  const duplicatedSponsors = [...bundle.sponsors, ...bundle.sponsors];

  return (
    <SiteChrome bundle={bundle} currentRoute={bundle.locale === "tr" ? "/" : "/en"}>
      <main className="pb-20">
        <section className="relative overflow-hidden bg-slate-950 pb-20 pt-8 text-white sm:pt-10">
          <div
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage: `linear-gradient(105deg, rgba(6, 15, 28, 0.95) 18%, rgba(6, 15, 28, 0.68) 56%, rgba(6, 15, 28, 0.76) 100%), url(${hero.imageUrl})`,
              backgroundPosition: "center",
              backgroundSize: "cover",
            }}
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-slate-950 to-transparent" />

          <div className="relative mx-auto grid w-[min(1380px,calc(100vw-2rem))] gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(360px,0.8fr)] lg:items-end">
            <div className="grid min-h-[calc(100svh-14rem)] content-end gap-7 py-10 sm:min-h-[40rem]">
              <Badge className="w-fit border-white/10 bg-white/8 text-white" variant="outline">
                {hero.badge}
              </Badge>

              <div className="grid gap-5">
                <h1 className="max-w-5xl font-[family-name:var(--font-display)] text-6xl uppercase leading-[0.88] tracking-[0.03em] text-balance sm:text-7xl lg:text-[7rem]">
                  {hero.title}
                </h1>
                <p className="max-w-2xl text-base leading-8 text-slate-200 sm:text-lg">
                  {hero.excerpt}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link href={hero.ctaHref || bundle.settings.ctaHref}>
                    {hero.ctaLabel || bundle.settings.ctaLabel}
                    <ArrowUpRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/admin-panel">
                    {bundle.locale === "tr" ? "Yonetim paneli" : "Admin panel"}
                    <ChevronRight className="size-4" />
                  </Link>
                </Button>
              </div>

              <div className="flex flex-wrap gap-3">
                {hero.highlights.map((highlight) => (
                  <span
                    className="rounded-full border border-white/10 bg-white/8 px-4 py-2 text-sm font-medium text-white/88 backdrop-blur"
                    key={`${hero.id}-${highlight}`}
                  >
                    {highlight}
                  </span>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {metrics.slice(0, 3).map((metric) => (
                  <div
                    className="rounded-[24px] border border-white/10 bg-white/8 px-4 py-4 backdrop-blur"
                    key={`${metric.value}-${metric.label}`}
                  >
                    <p className="font-[family-name:var(--font-display)] text-4xl uppercase tracking-[0.04em] text-white">
                      {metric.value}
                    </p>
                    <p className="mt-2 text-sm text-slate-300">{metric.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-5 lg:pb-8">
              <StoryRail
                items={heroStories}
                title={bundle.locale === "tr" ? "Manset Akisi" : "Headline Flow"}
                copy={
                  bundle.locale === "tr"
                    ? "Elle secilen vitrin haberleri, kampanya ve duyuru ritmini bozmadan tek bakista okunur."
                    : "Hand-curated lead stories stay visible without turning the homepage into a crowded portal."
                }
              />

              {leadNews ? (
                <Card className="overflow-hidden border-white/12 bg-white/10 text-white shadow-2xl backdrop-blur">
                  <div className="grid gap-0 sm:grid-cols-[minmax(0,1fr)_16rem]">
                    <CardContent className="grid gap-4 p-6">
                      <Badge className="w-fit border-white/10 bg-white/8 text-white" variant="outline">
                        {leadNews.category}
                      </Badge>
                      <div className="grid gap-3">
                        <h2 className="font-[family-name:var(--font-display)] text-3xl uppercase leading-none tracking-[0.05em]">
                          {leadNews.title}
                        </h2>
                        <p className="text-sm leading-7 text-slate-200">{leadNews.excerpt}</p>
                      </div>
                    </CardContent>
                    <img
                      className="h-full min-h-52 w-full object-cover"
                      src={leadNews.imageUrl}
                      alt={leadNews.title}
                    />
                  </div>
                </Card>
              ) : null}
            </div>
          </div>
        </section>

        <section className="-mt-8 relative z-10">
          <div className="mx-auto w-[min(1380px,calc(100vw-2rem))]">
            <div className="grid gap-6 rounded-[34px] border border-border/60 bg-white/90 p-6 shadow-[0_35px_90px_-45px_rgba(15,23,42,0.4)] backdrop-blur xl:grid-cols-[minmax(0,1fr)_28rem]">
              <div className="grid gap-6">
                <SectionHeading
                  eyebrow={bundle.locale === "tr" ? "Branslar" : "Disciplines"}
                  title={
                    bundle.locale === "tr"
                      ? "Buz, denge ve performans ayni omurgada."
                      : "Ice, balance and performance in one program spine."
                  }
                  copy={
                    bundle.locale === "tr"
                      ? "Sezonluk akislari ve yas gruplarini tek bir bakista anlamak icin branş akisini sade ama iddiali bir ritimle kurduk."
                      : "Programs, age groups and academy rhythm are framed in a cleaner structure with stronger hierarchy."
                  }
                />

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  {bundle.branches.map((branch) => (
                    <Link
                      className="group rounded-[26px] border border-border/60 bg-slate-50/80 p-5 transition hover:-translate-y-1 hover:border-primary/30 hover:bg-white"
                      href={branch.href}
                      key={branch.id}
                    >
                      <div className="mb-5 flex items-center justify-between">
                        <span className="font-[family-name:var(--font-display)] text-5xl uppercase tracking-[0.02em] text-slate-950">
                          {branch.icon}
                        </span>
                        <Badge>{branch.metaLabel}</Badge>
                      </div>
                      <h3 className="font-[family-name:var(--font-display)] text-3xl uppercase leading-none tracking-[0.05em] text-slate-950">
                        {branch.title}
                      </h3>
                      <p className="mt-3 text-sm leading-7 text-slate-600">{branch.excerpt}</p>
                    </Link>
                  ))}
                </div>
              </div>

              <aside className="grid gap-5">
                <DataPanels
                  fixtureGroups={bundle.fixtureGroups}
                  standingGroups={bundle.standingGroups}
                  fixtureLabel={bundle.locale === "tr" ? "Yaklasan Program" : "Upcoming Schedule"}
                  standingLabel={bundle.locale === "tr" ? "Puan Durumu" : "Standings"}
                />
              </aside>
            </div>
          </div>
        </section>

        <section className="mt-20">
          <div className="mx-auto grid w-[min(1380px,calc(100vw-2rem))] gap-8 xl:grid-cols-[minmax(0,1.02fr)_minmax(360px,0.72fr)]">
            <div className="grid gap-6">
              <SectionHeading
                eyebrow={bundle.locale === "tr" ? "Haber Akisi" : "Newsroom"}
                title={
                  bundle.locale === "tr"
                    ? "Gundem artik daha temiz okunuyor."
                    : "The editorial flow reads cleaner now."
                }
                copy={
                  bundle.locale === "tr"
                    ? "Manset, destek haberleri ve kamp icerigi birbirini bogmadan akiyor. Sayfa daha az yoruyor, daha hizli anlasiliyor."
                    : "Lead stories and supporting posts flow with less clutter and stronger editorial pacing."
                }
              />

              <div className="grid gap-6 lg:grid-cols-2">
                {supportNews.map((item, index) => (
                  <article
                    className={[
                      "overflow-hidden rounded-[30px] border border-border/60 bg-white/90 shadow-[0_24px_70px_-44px_rgba(15,23,42,0.4)]",
                      index === 0 ? "lg:col-span-2" : "",
                    ].join(" ")}
                    key={item.id}
                  >
                    <div className={index === 0 ? "grid lg:grid-cols-[minmax(0,1fr)_20rem]" : "grid"}>
                      <div className="grid gap-4 p-6">
                        <Badge className="w-fit" variant="outline">
                          {item.category}
                        </Badge>
                        <div className="grid gap-3">
                          <h3 className="font-[family-name:var(--font-display)] text-4xl uppercase leading-none tracking-[0.05em] text-slate-950">
                            {item.title}
                          </h3>
                          <p className="text-sm leading-7 text-slate-600">{item.excerpt}</p>
                        </div>
                      </div>
                      <img
                        className="h-full min-h-64 w-full object-cover"
                        src={item.imageUrl}
                        alt={item.title}
                      />
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {homeAbout ? (
              <div className="grid gap-6">
                <Card className="overflow-hidden">
                  <img className="h-72 w-full object-cover" src={homeAbout.imageUrl} alt={homeAbout.imageAlt} />
                  <CardContent className="grid gap-5 p-6">
                    <Badge className="w-fit" variant="outline">
                      {homeAbout.title}
                    </Badge>
                    <div className="grid gap-3">
                      <h2 className="font-[family-name:var(--font-display)] text-4xl uppercase leading-none tracking-[0.04em] text-slate-950">
                        {homeAbout.subtitle || homeAbout.title}
                      </h2>
                      <p className="text-sm leading-7 text-slate-600">{homeAbout.body}</p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {metrics.map((metric) => (
                        <div
                          className="rounded-[24px] border border-border/60 bg-secondary/60 px-4 py-4"
                          key={`${metric.value}-${metric.label}`}
                        >
                          <p className="font-[family-name:var(--font-display)] text-4xl uppercase leading-none tracking-[0.04em] text-slate-950">
                            {metric.value}
                          </p>
                          <p className="mt-2 text-sm text-slate-600">{metric.label}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-950 text-white">
                  <CardContent className="grid gap-4 p-6">
                    <div className="flex items-center gap-3">
                      <Sparkles className="size-5 text-primary" />
                      <p className="font-[family-name:var(--font-display)] text-2xl uppercase tracking-[0.08em]">
                        {bundle.locale === "tr" ? "Hizli Eylem" : "Quick Actions"}
                      </p>
                    </div>
                    <p className="text-sm leading-7 text-slate-300">
                      {bundle.locale === "tr"
                        ? "Kayit, deneme dersi ve saha sorulari icin tek rota. Icerik ve operasyon yonetimi ayni Next codebase icinde akis halinde ilerliyor."
                        : "One route for registration, trial lessons and venue requests. Content and operations now move inside the same Next.js codebase."}
                    </p>
                    <div className="grid gap-3">
                      <Link
                        className="inline-flex items-center justify-between rounded-[22px] border border-white/10 bg-white/6 px-4 py-4 font-semibold text-white"
                        href={bundle.settings.ctaHref}
                      >
                        <span>{bundle.settings.ctaLabel}</span>
                        <ArrowUpRight className="size-4" />
                      </Link>
                      <Link
                        className="inline-flex items-center justify-between rounded-[22px] border border-white/10 bg-white/6 px-4 py-4 font-semibold text-white"
                        href={bundle.locale === "tr" ? "/iletisim" : "/en/contact"}
                      >
                        <span>{bundle.locale === "tr" ? "Iletisim" : "Contact"}</span>
                        <MapPin className="size-4" />
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : null}
          </div>
        </section>

        <section className="mt-20">
          <div className="mx-auto w-[min(1380px,calc(100vw-2rem))]">
            <SectionHeading
              eyebrow={bundle.locale === "tr" ? "Partnerler" : "Partners"}
              title={
                bundle.locale === "tr"
                  ? "Buzun etrafinda buyuyen ortakliklar."
                  : "Partnerships growing around the ice."
              }
              copy={
                bundle.locale === "tr"
                  ? "Sponsor ve paydas logosu burada kurumsal bir bant gibi akar; kalabalik degil, hafizali bir izlenim birakir."
                  : "Sponsor marks move like a clean institutional ribbon instead of a generic logo cloud."
              }
            />
            <div className="mt-8 overflow-hidden rounded-[32px] border border-border/60 bg-white/88 py-5 shadow-[0_25px_70px_-46px_rgba(15,23,42,0.3)]">
              <div className="flex min-w-max items-center gap-4 px-5 animate-marquee">
                {duplicatedSponsors.map((sponsor, index) => (
                  <a
                    className="grid min-h-28 min-w-56 place-items-center rounded-[26px] border border-border/60 bg-slate-50/90 px-6 py-4"
                    href={sponsor.websiteUrl}
                    key={`${sponsor.id}-${index}`}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {sponsor.logoUrl ? (
                      <img className="max-h-12 w-auto object-contain" src={sponsor.logoUrl} alt={sponsor.title} />
                    ) : (
                      <span className="font-[family-name:var(--font-display)] text-2xl uppercase tracking-[0.08em] text-slate-900">
                        {sponsor.title}
                      </span>
                    )}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </SiteChrome>
  );
}
