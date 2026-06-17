import type { ReactNode } from "react";
import Link from "next/link";
import {
  Globe2,
  LayoutGrid,
  Link2,
  Rocket,
} from "lucide-react";

import { NavigationPreview } from "@/components/site/site-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type {
  BranchItem,
  FixtureGroup,
  Locale,
  NewsItem,
  PageBlock,
  SiteBundle,
  Sponsor,
  StandingGroup,
} from "@/lib/site-content";

import {
  saveStudioBranch,
  saveStudioFixtureGroup,
  saveStudioHero,
  saveStudioNewsItem,
  saveStudioPageBlock,
  saveStudioSettings,
  saveStudioSponsor,
  saveStudioStandingGroup,
} from "@/app/studio/actions";

type StudioPageProps = {
  bundles: SiteBundle[];
  hasPublicUrl: boolean;
  hasAnonKey: boolean;
  hasWriteAccess: boolean;
};

type PageSlug = "home" | "about" | "branches" | "media" | "contact";

type StudioSection = "general" | "home" | "about" | "branches" | "media" | "contact" | "news";

const pageRoutes: Record<Locale, Record<PageSlug, string>> = {
  tr: {
    home: "/",
    about: "/kurumsal",
    branches: "/branslar",
    media: "/medya",
    contact: "/iletisim",
  },
  en: {
    home: "/en",
    about: "/en/about",
    branches: "/en/branches",
    media: "/en/media",
    contact: "/en/contact",
  },
};

const sectionLabels: Record<Locale, Record<StudioSection, string>> = {
  tr: {
    general: "Genel",
    home: "Anasayfa",
    about: "Kurumsal",
    branches: "Branslar",
    media: "Medya",
    contact: "Iletisim",
    news: "Haberler",
  },
  en: {
    general: "General",
    home: "Homepage",
    about: "About",
    branches: "Branches",
    media: "Media",
    contact: "Contact",
    news: "News",
  },
};

function getPageBlocks(bundle: SiteBundle, pageSlug: PageSlug) {
  return bundle.pageBlocks.filter((block) => block.pageSlug === pageSlug);
}

function getHomeBlock(bundle: SiteBundle, blockKey: string) {
  return bundle.pageBlocks.find(
    (block) => block.pageSlug === "home" && block.blockKey === blockKey,
  );
}

function getStableSlug(value: string | undefined, fallback: string) {
  return value && value.trim().length ? value : fallback;
}

function serializeList(items: string[] | undefined) {
  return (items ?? []).join("\n");
}

function serializeMetrics(items: { value: string; label: string }[] | undefined) {
  return (items ?? []).map((item) => `${item.value} | ${item.label}`).join("\n");
}

function serializeCards(items: { title: string; copy: string }[] | undefined) {
  return (items ?? []).map((item) => `${item.title} | ${item.copy}`).join("\n");
}

function serializeSocialLinks(items: { label: string; href: string }[] | undefined) {
  return (items ?? []).map((item) => `${item.label} | ${item.href}`).join("\n");
}

function serializeFooterText(items: { label: string }[] | undefined) {
  return (items ?? []).map((item) => item.label).join("\n");
}

function serializeFooterLinks(items: { label: string; href?: string }[] | undefined) {
  return (items ?? []).map((item) => `${item.label} | ${item.href ?? ""}`).join("\n");
}

function serializeFixtureItems(items: FixtureGroup["items"]) {
  return items
    .map((item) =>
      [item.date, item.time, item.home, item.away, item.location, item.note ?? ""].join(" | "),
    )
    .join("\n");
}

function serializeStandingColumns(columns: string[]) {
  return columns.join(" | ");
}

function serializeStandingRows(rows: string[][]) {
  return rows.map((row) => row.join(" | ")).join("\n");
}

function getPageBlockInputConfig(block: PageBlock) {
  const key = `${block.pageSlug}/${block.blockKey}`;

  switch (key) {
    case "home/about-highlight":
    case "home/metrics":
      return { showList: false, showMetrics: true, showCards: false };
    case "about/hero":
    case "branches/hero":
      return { showList: false, showMetrics: true, showCards: true };
    case "media/hero":
    case "contact/hero":
      return { showList: false, showMetrics: false, showCards: true };
    case "about/story":
    case "branches/curation":
    case "media/editorial":
    case "contact/contact-card":
      return { showList: true, showMetrics: false, showCards: false };
    default:
      return {
        showList: Array.isArray(block.payload?.list),
        showMetrics: Array.isArray(block.payload?.metrics),
        showCards: Array.isArray(block.payload?.cards),
      };
  }
}

function getLocaleTitle(locale: Locale) {
  return locale === "tr" ? "Turkce yayin katmani" : "English publishing layer";
}

function getLocaleCopy(locale: Locale) {
  return locale === "tr"
    ? "Bu alan anasayfa disindaki tum temel public sayfalari da ayni yerden yonetir."
    : "This workspace now manages the full public surface, not just the homepage.";
}

export function StudioPage({
  bundles,
  hasPublicUrl,
  hasAnonKey,
  hasWriteAccess,
}: StudioPageProps) {
  const ready = hasPublicUrl && hasAnonKey && hasWriteAccess;
  const editableCount = bundles.reduce(
    (total, bundle) =>
      total +
      bundle.heroSlides.length +
      bundle.news.length +
      bundle.branches.length +
      bundle.fixtureGroups.length +
      bundle.standingGroups.length +
      bundle.sponsors.length +
      bundle.pageBlocks.length +
      1,
    0,
  );

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#07111d_0%,#0d1727_30%,#f6f7fb_30%,#f6f7fb_100%)] pb-16">
      <section className="px-4 pb-16 pt-10 text-white sm:px-6">
        <div className="mx-auto grid w-[min(1440px,100%)] gap-8">
          <div className="grid gap-4">
            <Badge className="w-fit border-white/10 bg-white/10 text-white" variant="outline">
              Public CMS
            </Badge>
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-end">
              <div className="grid gap-3">
                <h1 className="font-[family-name:var(--font-display)] text-6xl uppercase leading-[0.9] tracking-[0.04em] sm:text-7xl">
                  Public yayin katmani artik /admin-panel icinde yasiyor.
                </h1>
                <p className="max-w-3xl text-base leading-8 text-slate-300">
                  `Kurumsal`, `Branslar`, `Medya`, `Iletisim`, `Haberler`, slider, sponsor ve
                  tablo bloklari ayni yayinci arayuzunde toplandi. Kaydetme akisi admin session +
                  RLS ile calisir.
                </p>
              </div>

              <div className="grid gap-3 rounded-[30px] border border-white/10 bg-white/8 p-5 backdrop-blur">
                <StatusLine
                  active={hasPublicUrl}
                  label="NEXT_PUBLIC_SUPABASE_URL"
                  value={hasPublicUrl ? "Hazir" : "Eksik"}
                />
                <StatusLine
                  active={hasAnonKey}
                  label="NEXT_PUBLIC_SUPABASE_ANON_KEY"
                  value={hasAnonKey ? "Hazir" : "Eksik"}
                />
                <StatusLine
                  active={hasWriteAccess}
                  label="Admin session"
                  value={hasWriteAccess ? "Hazir" : "Yetki yok"}
                />
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <TopStat
              icon={<Globe2 className="size-5 text-primary" />}
              label="Preview rotalari"
              value={`${bundles.length * 5} sayfa`}
            />
            <TopStat
              icon={<LayoutGrid className="size-5 text-primary" />}
              label="Duzenlenebilir alan"
              value={`${editableCount}+ blok`}
            />
            <TopStat
              icon={<Rocket className="size-5 text-primary" />}
              label="Kaydetme modu"
              value={ready ? "Supabase aktif" : "Baglanti bekliyor"}
            />
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6">
        <div className="mx-auto grid w-[min(1440px,100%)] gap-8">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
            <Card className="rounded-[34px]">
              <CardHeader>
                <Badge className="w-fit" variant="outline">
                  Sayfa Haritasi
                </Badge>
                <CardTitle className="font-[family-name:var(--font-display)] text-4xl uppercase tracking-[0.05em]">
                  Public rotalar
                </CardTitle>
                <CardDescription>
                  Her locale icin aktif navigasyonu ve canli preview rotalarini ayni yerde gorebilirsin.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-5 lg:grid-cols-2">
                {bundles.map((bundle) => (
                  <div className="grid gap-4" key={bundle.locale}>
                    <div className="flex items-center justify-between">
                      <Badge>{bundle.locale.toUpperCase()}</Badge>
                      <Link
                        className="inline-flex items-center gap-2 text-sm font-semibold text-primary"
                        href={pageRoutes[bundle.locale].home}
                      >
                        Public preview
                        <Link2 className="size-4" />
                      </Link>
                    </div>
                    <NavigationPreview items={bundle.navigation} />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="rounded-[34px]">
              <CardHeader>
                <Badge className="w-fit" variant="outline">
                  Baglanti
                </Badge>
                <CardTitle className="font-[family-name:var(--font-display)] text-4xl uppercase tracking-[0.05em]">
                  Supabase notu
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 text-sm leading-7 text-slate-600">
                <p>
                  Bu arayuz tum public sayfalari tek yerde duzenler. Kaydetme icin Supabase URL,
                  anon key ve aktif admin oturumu gerekir.
                </p>
                <p>
                  Her kayit authenticated server action ile ilgili tabloya yazilir ve public
                  rotalar otomatik yeniden validate edilir.
                </p>
                <div className="rounded-[24px] border border-border/60 bg-secondary/65 p-4">
                  <p className="font-semibold text-slate-950">Gereken env adlari</p>
                  <ul className="mt-3 grid gap-2 text-xs leading-6 text-slate-600">
                    <li>`NEXT_PUBLIC_SUPABASE_URL`</li>
                    <li>`NEXT_PUBLIC_SUPABASE_ANON_KEY`</li>
                    <li>Authenticated admin session</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs className="gap-6" defaultValue={bundles[0]?.locale ?? "tr"}>
            <TabsList className="h-auto flex-wrap gap-2 rounded-[28px] p-2">
              {bundles.map((bundle) => (
                <TabsTrigger className="flex-none px-5" key={bundle.locale} value={bundle.locale}>
                  {bundle.locale.toUpperCase()}
                </TabsTrigger>
              ))}
            </TabsList>

            {bundles.map((bundle) => (
              <TabsContent className="grid gap-6" key={bundle.locale} value={bundle.locale}>
                <LocaleStudio bundle={bundle} ready={ready} />
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </section>
    </main>
  );
}

function LocaleStudio({ bundle, ready }: { bundle: SiteBundle; ready: boolean }) {
  const localeSections: StudioSection[] = [
    "general",
    "home",
    "about",
    "branches",
    "media",
    "contact",
    "news",
  ];

  return (
    <section className="grid gap-6">
      <div className="flex flex-col gap-4 rounded-[34px] border border-border/60 bg-white/90 p-6 shadow-[0_28px_80px_-44px_rgba(15,23,42,0.32)] backdrop-blur lg:flex-row lg:items-end lg:justify-between">
        <div className="grid gap-3">
          <Badge className="w-fit" variant="outline">
            {bundle.locale.toUpperCase()}
          </Badge>
          <div className="grid gap-2">
            <h2 className="font-[family-name:var(--font-display)] text-5xl uppercase tracking-[0.05em] text-slate-950">
              {getLocaleTitle(bundle.locale)}
            </h2>
            <p className="max-w-3xl text-sm leading-7 text-slate-600">{getLocaleCopy(bundle.locale)}</p>
          </div>
        </div>

        <Button asChild variant="outline">
          <Link href={pageRoutes[bundle.locale].home}>Public sayfayi ac</Link>
        </Button>
      </div>

      <Tabs className="gap-6" defaultValue="general">
        <TabsList className="h-auto flex-wrap gap-2 rounded-[28px] p-2">
          {localeSections.map((section) => (
            <TabsTrigger className="flex-none px-4" key={section} value={section}>
              {sectionLabels[bundle.locale][section]}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent className="grid gap-6" value="general">
          <GeneralSection bundle={bundle} ready={ready} />
        </TabsContent>

        <TabsContent className="grid gap-8" value="home">
          <HomeSection bundle={bundle} ready={ready} />
        </TabsContent>

        <TabsContent className="grid gap-8" value="about">
          <PageSection bundle={bundle} pageSlug="about" ready={ready} />
        </TabsContent>

        <TabsContent className="grid gap-8" value="branches">
          <BranchesSection bundle={bundle} ready={ready} />
        </TabsContent>

        <TabsContent className="grid gap-8" value="media">
          <PageSection bundle={bundle} pageSlug="media" ready={ready} />
        </TabsContent>

        <TabsContent className="grid gap-8" value="contact">
          <PageSection bundle={bundle} pageSlug="contact" ready={ready} />
        </TabsContent>

        <TabsContent className="grid gap-8" value="news">
          <NewsSection bundle={bundle} ready={ready} />
        </TabsContent>
      </Tabs>
    </section>
  );
}

function GeneralSection({ bundle, ready }: { bundle: SiteBundle; ready: boolean }) {
  const footerAddressColumn =
    bundle.settings.payload.footerColumns.find((column) => column.type === "text") ??
    bundle.settings.payload.footerColumns[0];
  const footerLinksColumn =
    bundle.settings.payload.footerColumns.find((column) => column.type === "link") ??
    bundle.settings.payload.footerColumns[1];

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.12fr)_minmax(340px,0.88fr)]">
      <EditorCard
        description={
          bundle.locale === "tr"
            ? "Marka tonu, ust anons, footer ve sosyal akislari tek kayitta toplanir."
            : "Brand tone, announcement bar, footer and supporting content live in one record."
        }
        eyebrow="Site kimligi"
        title={bundle.settings.title}
      >
        <form action={saveStudioSettings} className="grid gap-5">
          <input name="locale" type="hidden" value={bundle.locale} />

          <div className="grid gap-5 lg:grid-cols-2">
            <Field
              defaultValue={bundle.settings.title}
              id={`${bundle.locale}-site-title`}
              label="Site basligi"
              name="title"
            />
            <Field
              defaultValue={bundle.settings.subtitle}
              id={`${bundle.locale}-site-subtitle`}
              label="Ust tarih / alt baslik"
              name="subtitle"
            />
            <Field
              defaultValue={bundle.settings.label}
              id={`${bundle.locale}-site-label`}
              label="Durum rozeti"
              name="label"
            />
            <Field
              defaultValue={bundle.settings.payload.brandLabel}
              id={`${bundle.locale}-brand-label`}
              label="Marka alt etiketi"
              name="brand_label"
            />
            <Field
              defaultValue={bundle.settings.ctaLabel}
              id={`${bundle.locale}-cta-label`}
              label="Ana CTA etiketi"
              name="cta_label"
            />
            <Field
              defaultValue={bundle.settings.ctaHref}
              id={`${bundle.locale}-cta-href`}
              label="Ana CTA linki"
              name="cta_href"
            />
            <Field
              defaultValue={bundle.settings.payload.secondaryCtaLabel}
              id={`${bundle.locale}-secondary-cta-label`}
              label="Ikincil CTA etiketi"
              name="secondary_cta_label"
            />
            <Field
              defaultValue={bundle.settings.payload.secondaryCtaHref}
              id={`${bundle.locale}-secondary-cta-href`}
              label="Ikincil CTA linki"
              name="secondary_cta_href"
            />
            <Field
              defaultValue={bundle.settings.href}
              id={`${bundle.locale}-status-href`}
              label="Durum linki"
              name="href"
            />
            <Field
              defaultValue={bundle.settings.seoImageUrl}
              id={`${bundle.locale}-seo-image`}
              label="Vitrin / SEO gorseli"
              name="media_url"
            />
            <Field
              defaultValue={bundle.settings.seoTitle}
              id={`${bundle.locale}-seo-title`}
              label="SEO baslik"
              name="seo_title"
            />
            <Field
              defaultValue={bundle.settings.payload.copyright}
              id={`${bundle.locale}-copyright`}
              label="Copyright"
              name="copyright"
            />
          </div>

          <TextField
            defaultValue={bundle.settings.payload.announcement}
            description="Header ustunde cikan kisa bilgi metni."
            id={`${bundle.locale}-announcement`}
            label="Anons metni"
            name="announcement"
          />
          <TextField
            defaultValue={bundle.settings.excerpt}
            description="Genel site aciklamasi."
            id={`${bundle.locale}-site-excerpt`}
            label="Kisa aciklama"
            name="excerpt"
          />
          <TextField
            defaultValue={bundle.settings.body}
            description="Footer veya genel anlatida kullanilan uzun metin."
            id={`${bundle.locale}-site-body`}
            label="Uzun aciklama"
            name="body"
          />
          <TextField
            defaultValue={bundle.settings.seoDescription}
            description="Arama motoru aciklamasi."
            id={`${bundle.locale}-seo-description`}
            label="SEO aciklama"
            name="seo_description"
          />

          <div className="grid gap-5 lg:grid-cols-2">
            <TextField
              defaultValue={serializeSocialLinks(bundle.settings.payload.socialLinks)}
              description="Her satir: Etiket | URL"
              id={`${bundle.locale}-social-links`}
              label="Sosyal baglantilar"
              name="social_links_text"
            />
            <TextField
              defaultValue={serializeMetrics(bundle.settings.payload.metrics)}
              description="Her satir: Deger | Etiket"
              id={`${bundle.locale}-metrics`}
              label="Ana metrikler"
              name="metrics_text"
            />
            <Field
              defaultValue={footerAddressColumn?.title ?? ""}
              id={`${bundle.locale}-footer-address-title`}
              label="Footer adres basligi"
              name="footer_address_title"
            />
            <Field
              defaultValue={footerLinksColumn?.title ?? ""}
              id={`${bundle.locale}-footer-links-title`}
              label="Footer baglanti basligi"
              name="footer_links_title"
            />
            <TextField
              defaultValue={serializeFooterText(footerAddressColumn?.lines)}
              description="Her satir footer adres kolonu icin ayri bir satirdir."
              id={`${bundle.locale}-footer-address`}
              label="Footer adres satirlari"
              name="footer_address_text"
            />
            <TextField
              defaultValue={serializeFooterLinks(footerLinksColumn?.lines)}
              description="Her satir: Etiket | Link"
              id={`${bundle.locale}-footer-links`}
              label="Footer baglanti satirlari"
              name="footer_links_text"
            />
          </div>

          <TextField
            defaultValue={serializeCards(bundle.settings.payload.infoCards)}
            description="Her satir: Baslik | Aciklama"
            id={`${bundle.locale}-info-cards`}
            label="Bilgi kartlari"
            name="info_cards_text"
          />

          <SubmitButton ready={ready} />
        </form>
      </EditorCard>

      <div className="grid gap-6">
        <EditorCard
          description={
            bundle.locale === "tr"
              ? "Yonetim artik sadece anasayfada kalmiyor; her public rota icin ayri edit alani var."
              : "Editing now covers every public route with its own dedicated section."
          }
          eyebrow="Canli rotalar"
          title="Sayfa haritasi"
        >
          <div className="grid gap-3">
            {(Object.keys(pageRoutes[bundle.locale]) as PageSlug[]).map((pageSlug) => (
              <Link
                className="flex items-center justify-between rounded-[22px] border border-border/60 bg-secondary/55 px-4 py-4 text-sm font-medium text-slate-700 transition hover:border-primary/30 hover:bg-white"
                href={pageRoutes[bundle.locale][pageSlug]}
                key={`${bundle.locale}-${pageSlug}`}
              >
                <span>{sectionLabels[bundle.locale][pageSlug === "home" ? "home" : pageSlug]}</span>
                <span className="text-xs uppercase tracking-[0.18em] text-slate-400">
                  {pageRoutes[bundle.locale][pageSlug]}
                </span>
              </Link>
            ))}
          </div>
        </EditorCard>

        <EditorCard
          description={
            bundle.locale === "tr"
              ? "Kaydetme sonrasinda ilgili sayfalar otomatik olarak yeniden validate edilir."
              : "After each save, the affected public routes are revalidated automatically."
          }
          eyebrow="Yayin mantigi"
          title="Supabase + revalidate"
        >
          <div className="grid gap-4 text-sm leading-7 text-slate-600">
            <div className="rounded-[24px] border border-border/60 bg-secondary/60 p-4">
              <p className="font-semibold text-slate-950">Bu locale icin yonetilen kaynaklar</p>
              <ul className="mt-3 grid gap-2">
                <li>Site ayarlari ve footer</li>
                <li>Hero slider ve anasayfa bloklari</li>
                <li>Kurumsal, branslar, medya, iletisim bloklari</li>
                <li>Haberler, sponsorlar, puan ve mac alanlari</li>
              </ul>
            </div>
            <p>
              WordPress tarafindaki `Web Sitesi` menusu kaldirildigi icin public yayin katmani bu
              ekrandan devam eder.
            </p>
          </div>
        </EditorCard>
      </div>
    </div>
  );
}

function HomeSection({ bundle, ready }: { bundle: SiteBundle; ready: boolean }) {
  const homeAbout = getHomeBlock(bundle, "about-highlight");
  const homeMetrics = getHomeBlock(bundle, "metrics");

  return (
    <div className="grid gap-8">
      <SectionHeader
        copy="Hero, anasayfa spotlight, tablo bloklari ve sponsor seridi ayni yayinda toplanir."
        title="Anasayfa akisi"
      />

      <div className="grid gap-6 xl:grid-cols-2">
        {bundle.heroSlides.map((slide, index) => (
          <HeroEditor
            index={index}
            key={`${bundle.locale}-hero-${slide.id}`}
            locale={bundle.locale}
            ready={ready}
            slide={slide}
          />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {homeAbout ? (
          <PageBlockEditor
            block={homeAbout}
            index={0}
            key={`${bundle.locale}-home-about`}
            locale={bundle.locale}
            ready={ready}
            title="Spotlight blogu"
          />
        ) : null}

        {homeMetrics ? (
          <PageBlockEditor
            block={homeMetrics}
            index={1}
            key={`${bundle.locale}-home-metrics`}
            locale={bundle.locale}
            ready={ready}
            title="Ana metrik blogu"
          />
        ) : null}
      </div>

      <SectionHeader
        copy="Sag kolon program kartlari ve puan durumu bloklari manuel yayina uygundur."
        title="Mac ve tablo alanlari"
      />

      <div className="grid gap-6 xl:grid-cols-2">
        {bundle.fixtureGroups.map((group, index) => (
          <FixtureGroupEditor
            group={group}
            index={index}
            key={`${bundle.locale}-fixture-${group.id}`}
            locale={bundle.locale}
            ready={ready}
          />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {bundle.standingGroups.map((group, index) => (
          <StandingGroupEditor
            group={group}
            index={index}
            key={`${bundle.locale}-standing-${group.id}`}
            locale={bundle.locale}
            ready={ready}
          />
        ))}
      </div>

      <SectionHeader
        copy="Footer ustundeki sponsor seridini dogrudan bu alandan yonetebilirsin."
        title="Sponsor seridi"
      />

      <div className="grid gap-6 lg:grid-cols-2 2xl:grid-cols-4">
        {bundle.sponsors.map((sponsor, index) => (
          <SponsorEditor
            index={index}
            key={`${bundle.locale}-sponsor-${sponsor.id}`}
            locale={bundle.locale}
            ready={ready}
            sponsor={sponsor}
          />
        ))}
      </div>
    </div>
  );
}

function PageSection({
  bundle,
  pageSlug,
  ready,
}: {
  bundle: SiteBundle;
  pageSlug: Exclude<PageSlug, "home">;
  ready: boolean;
}) {
  const blocks = getPageBlocks(bundle, pageSlug);

  return (
    <div className="grid gap-8">
      <SectionHeader
        copy="Sayfa hero, icerik bloklari ve SEO alanlari bu sekmede ayni akista guncellenir."
        title={sectionLabels[bundle.locale][pageSlug]}
      />

      <div className="grid gap-6 xl:grid-cols-2">
        {blocks.map((block, index) => (
          <PageBlockEditor
            block={block}
            index={index}
            key={`${bundle.locale}-${pageSlug}-${block.id}`}
            locale={bundle.locale}
            ready={ready}
          />
        ))}
      </div>
    </div>
  );
}

function BranchesSection({ bundle, ready }: { bundle: SiteBundle; ready: boolean }) {
  return (
    <div className="grid gap-8">
      <PageSection bundle={bundle} pageSlug="branches" ready={ready} />

      <SectionHeader
        copy="Anasayfa ve branslar sayfasinda gorunen program kartlari buradan duzenlenir."
        title={bundle.locale === "tr" ? "Program kartlari" : "Program cards"}
      />

      <div className="grid gap-6 lg:grid-cols-2 2xl:grid-cols-3">
        {bundle.branches.map((branch, index) => (
          <BranchEditor
            branch={branch}
            index={index}
            key={`${bundle.locale}-branch-${branch.id}`}
            locale={bundle.locale}
            ready={ready}
          />
        ))}
      </div>
    </div>
  );
}

function NewsSection({ bundle, ready }: { bundle: SiteBundle; ready: boolean }) {
  return (
    <div className="grid gap-8">
      <SectionHeader
        copy="Anasayfa editorial akisi ve medya sayfasi haber vitrini ayni haber koleksiyonundan beslenir."
        title={bundle.locale === "tr" ? "Haber akisi" : "Editorial flow"}
      />

      <div className="grid gap-6 xl:grid-cols-2">
        {bundle.news.map((item, index) => (
          <NewsEditor
            index={index}
            item={item}
            key={`${bundle.locale}-news-${item.id}`}
            locale={bundle.locale}
            ready={ready}
          />
        ))}
      </div>
    </div>
  );
}

function HeroEditor({
  slide,
  locale,
  ready,
  index,
}: {
  slide: SiteBundle["heroSlides"][number];
  locale: Locale;
  ready: boolean;
  index: number;
}) {
  const slug = getStableSlug(slide.slug, `hero-${index + 1}`);

  return (
    <EditorCard
      description="Hero, destek hikaye ve ust vitrin alanlari ayni slider kaynagindan okunur."
      eyebrow={`Slider ${index + 1}`}
      title={slide.title}
    >
      <form action={saveStudioHero} className="grid gap-5">
        <input name="locale" type="hidden" value={locale} />
        <input name="slug" type="hidden" value={slug} />
        <input name="sort_order" type="hidden" value={index} />

        <Field
          defaultValue={slide.badge}
          id={`${locale}-${slug}-badge`}
          label="Rozet"
          name="label"
        />
        <Field
          defaultValue={slide.title}
          id={`${locale}-${slug}-title`}
          label="Baslik"
          name="title"
        />
        <Field
          defaultValue={slide.subtitle}
          id={`${locale}-${slug}-subtitle`}
          label="Alt baslik"
          name="subtitle"
        />
        <Field
          defaultValue={slide.ctaLabel}
          id={`${locale}-${slug}-cta-label`}
          label="CTA etiket"
          name="cta_label"
        />
        <Field
          defaultValue={slide.ctaHref}
          id={`${locale}-${slug}-cta-href`}
          label="CTA link"
          name="cta_href"
        />
        <Field
          defaultValue={slide.imageUrl}
          id={`${locale}-${slug}-image`}
          label="Gorsel URL"
          name="media_url"
        />
        <Field
          defaultValue={slide.imageAlt}
          id={`${locale}-${slug}-alt`}
          label="Gorsel alt metni"
          name="media_alt"
        />
        <TextField
          defaultValue={slide.excerpt}
          description="Hero altindaki ana aciklama."
          id={`${locale}-${slug}-excerpt`}
          label="Ozet"
          name="excerpt"
        />
        <TextField
          defaultValue={serializeList(slide.highlights)}
          description="Her satir hero altinda cikan ayri etiket olarak gosterilir."
          id={`${locale}-${slug}-highlights`}
          label="One cikan etiketler"
          name="highlights_text"
        />

        <SubmitButton ready={ready} />
      </form>
    </EditorCard>
  );
}

function PageBlockEditor({
  block,
  locale,
  ready,
  index,
  title,
}: {
  block: PageBlock;
  locale: Locale;
  ready: boolean;
  index: number;
  title?: string;
}) {
  const slug = getStableSlug(block.slug, `${block.pageSlug}-${block.blockKey}-${index + 1}`);
  const config = getPageBlockInputConfig(block);

  return (
    <EditorCard
      description={`${block.pageSlug} sayfasindaki ${block.blockKey} blogu icin yayin duzenlemesi.`}
      eyebrow={title ?? block.blockKey}
      title={block.subtitle || block.title}
    >
      <form action={saveStudioPageBlock} className="grid gap-5">
        <input name="locale" type="hidden" value={locale} />
        <input name="page_slug" type="hidden" value={block.pageSlug} />
        <input name="slug" type="hidden" value={slug} />
        <input name="block_key" type="hidden" value={block.blockKey} />
        <input name="sort_order" type="hidden" value={index} />

        <Field
          defaultValue={block.title}
          id={`${locale}-${slug}-title`}
          label="Baslik"
          name="title"
        />
        <Field
          defaultValue={block.subtitle}
          id={`${locale}-${slug}-subtitle`}
          label="Alt baslik"
          name="subtitle"
        />
        <Field
          defaultValue={block.ctaLabel}
          id={`${locale}-${slug}-cta-label`}
          label="CTA etiket"
          name="cta_label"
        />
        <Field
          defaultValue={block.ctaHref}
          id={`${locale}-${slug}-cta-href`}
          label="CTA link"
          name="cta_href"
        />
        <Field
          defaultValue={block.imageUrl}
          id={`${locale}-${slug}-image`}
          label="Gorsel URL"
          name="media_url"
        />
        <Field
          defaultValue={block.imageAlt}
          id={`${locale}-${slug}-alt`}
          label="Gorsel alt metni"
          name="media_alt"
        />
        <Field
          defaultValue={block.seoTitle}
          id={`${locale}-${slug}-seo-title`}
          label="SEO baslik"
          name="seo_title"
        />
        <TextField
          defaultValue={block.excerpt}
          description="Kisa ozet veya destek metni."
          id={`${locale}-${slug}-excerpt`}
          label="Ozet"
          name="excerpt"
        />
        <TextField
          defaultValue={block.body}
          description="Sayfa blogunun ana govde metni."
          id={`${locale}-${slug}-body`}
          label="Govde"
          name="body"
        />
        <TextField
          defaultValue={block.seoDescription}
          description="Arama motoru aciklamasi."
          id={`${locale}-${slug}-seo-description`}
          label="SEO aciklama"
          name="seo_description"
        />

        {config.showList ? (
          <TextField
            defaultValue={serializeList(block.payload.list)}
            description="Her satir ayri bir madde olarak gosterilir."
            id={`${locale}-${slug}-list`}
            label="Liste satirlari"
            name="list_text"
          />
        ) : null}

        {config.showMetrics ? (
          <TextField
            defaultValue={serializeMetrics(block.payload.metrics)}
            description="Her satir: Deger | Etiket"
            id={`${locale}-${slug}-metrics`}
            label="Metrik satirlari"
            name="metrics_text"
          />
        ) : null}

        {config.showCards ? (
          <TextField
            defaultValue={serializeCards(block.payload.cards)}
            description="Her satir: Baslik | Aciklama"
            id={`${locale}-${slug}-cards`}
            label="Bilgi kartlari"
            name="cards_text"
          />
        ) : null}

        <SubmitButton ready={ready} />
      </form>
    </EditorCard>
  );
}

function NewsEditor({
  item,
  locale,
  ready,
  index,
}: {
  item: NewsItem;
  locale: Locale;
  ready: boolean;
  index: number;
}) {
  const slug = getStableSlug(item.slug, `news-${index + 1}`);

  return (
    <EditorCard
      description="Anasayfa ve medya akisinda gorunen editorial kart."
      eyebrow={index === 0 ? "Lead haber" : `Haber ${index + 1}`}
      title={item.title}
    >
      <form action={saveStudioNewsItem} className="grid gap-5">
        <input name="locale" type="hidden" value={locale} />
        <input name="slug" type="hidden" value={slug} />
        <input name="sort_order" type="hidden" value={index} />

        <div className="flex items-center gap-3 rounded-[18px] border border-border/60 bg-secondary/60 px-4 py-3">
          <input
            className="size-4 accent-[var(--primary)]"
            defaultChecked={item.featured}
            id={`${locale}-${slug}-featured`}
            name="featured"
            type="checkbox"
          />
          <Label htmlFor={`${locale}-${slug}-featured`}>One cikan haber olarak isaretle</Label>
        </div>

        <Field
          defaultValue={item.category}
          id={`${locale}-${slug}-category`}
          label="Kategori"
          name="category_name"
        />
        <Field
          defaultValue={item.title}
          id={`${locale}-${slug}-title`}
          label="Baslik"
          name="title"
        />
        <Field
          defaultValue={item.title}
          id={`${locale}-${slug}-seo-title`}
          label="SEO baslik"
          name="seo_title"
        />
        <Field
          defaultValue={item.imageUrl}
          id={`${locale}-${slug}-image`}
          label="Kapak URL"
          name="media_url"
        />
        <Field
          defaultValue={item.imageAlt}
          id={`${locale}-${slug}-alt`}
          label="Kapak alt metni"
          name="media_alt"
        />
        <TextField
          defaultValue={item.excerpt}
          description="Kart altinda gosterilen ozet."
          id={`${locale}-${slug}-excerpt`}
          label="Ozet"
          name="excerpt"
        />
        <TextField
          defaultValue={item.body}
          description="Haber govdesi veya daha uzun tanim."
          id={`${locale}-${slug}-body`}
          label="Govde"
          name="body"
        />
        <TextField
          defaultValue={item.excerpt}
          description="Arama motoru aciklamasi."
          id={`${locale}-${slug}-seo-description`}
          label="SEO aciklama"
          name="seo_description"
        />

        <SubmitButton ready={ready} />
      </form>
    </EditorCard>
  );
}

function BranchEditor({
  branch,
  locale,
  ready,
  index,
}: {
  branch: BranchItem;
  locale: Locale;
  ready: boolean;
  index: number;
}) {
  const slug = getStableSlug(branch.href.split("#")[1], `branch-${index + 1}`);

  return (
    <EditorCard
      description="Brans kartlari anasayfa ve branslar sayfasinda ortak kullanilir."
      eyebrow={`Kart ${index + 1}`}
      title={branch.title}
    >
      <form action={saveStudioBranch} className="grid gap-5">
        <input name="locale" type="hidden" value={locale} />
        <input name="slug" type="hidden" value={slug} />
        <input name="sort_order" type="hidden" value={index} />

        <Field
          defaultValue={branch.title}
          id={`${locale}-${slug}-title`}
          label="Baslik"
          name="title"
        />
        <Field
          defaultValue={branch.metaLabel}
          id={`${locale}-${slug}-meta`}
          label="Yan etiket"
          name="meta_label"
        />
        <Field
          defaultValue={branch.icon}
          id={`${locale}-${slug}-icon`}
          label="Kisa ikon metni"
          name="icon_name"
        />
        <TextField
          defaultValue={branch.excerpt}
          description="Kart ozet metni."
          id={`${locale}-${slug}-excerpt`}
          label="Ozet"
          name="excerpt"
        />

        <SubmitButton ready={ready} />
      </form>
    </EditorCard>
  );
}

function FixtureGroupEditor({
  group,
  locale,
  ready,
  index,
}: {
  group: FixtureGroup;
  locale: Locale;
  ready: boolean;
  index: number;
}) {
  const slug = `fixture-group-${index + 1}`;

  return (
    <EditorCard
      description="Sag kolon manuel program / mac kutusu."
      eyebrow={group.tabLabel}
      title={group.title}
    >
      <form action={saveStudioFixtureGroup} className="grid gap-5">
        <input name="locale" type="hidden" value={locale} />
        <input name="slug" type="hidden" value={slug} />
        <input name="sort_order" type="hidden" value={index} />

        <Field
          defaultValue={group.title}
          id={`${locale}-${slug}-title`}
          label="Grup basligi"
          name="title"
        />
        <Field
          defaultValue={group.tabLabel}
          id={`${locale}-${slug}-tab`}
          label="Sekme etiketi"
          name="tab_label"
        />
        <TextField
          defaultValue={serializeFixtureItems(group.items)}
          description="Her satir: Tarih | Saat | Ev | Deplasman | Lokasyon | Not"
          id={`${locale}-${slug}-items`}
          label="Program satirlari"
          name="items_text"
        />

        <SubmitButton ready={ready} />
      </form>
    </EditorCard>
  );
}

function StandingGroupEditor({
  group,
  locale,
  ready,
  index,
}: {
  group: StandingGroup;
  locale: Locale;
  ready: boolean;
  index: number;
}) {
  const slug = `standing-group-${index + 1}`;

  return (
    <EditorCard
      description="Puan tablosu sekmeleri manuel veri ile yonetilir."
      eyebrow={group.tabLabel}
      title={group.title}
    >
      <form action={saveStudioStandingGroup} className="grid gap-5">
        <input name="locale" type="hidden" value={locale} />
        <input name="slug" type="hidden" value={slug} />
        <input name="sort_order" type="hidden" value={index} />

        <Field
          defaultValue={group.title}
          id={`${locale}-${slug}-title`}
          label="Grup basligi"
          name="title"
        />
        <Field
          defaultValue={group.tabLabel}
          id={`${locale}-${slug}-tab`}
          label="Sekme etiketi"
          name="tab_label"
        />
        <Field
          defaultValue={serializeStandingColumns(group.columns)}
          id={`${locale}-${slug}-columns`}
          label="Kolonlar"
          name="columns_text"
        />
        <TextField
          defaultValue={serializeStandingRows(group.rows)}
          description="Her satir: Sutun 1 | Sutun 2 | Sutun 3 ..."
          id={`${locale}-${slug}-rows`}
          label="Tablo satirlari"
          name="rows_text"
        />

        <SubmitButton ready={ready} />
      </form>
    </EditorCard>
  );
}

function SponsorEditor({
  sponsor,
  locale,
  ready,
  index,
}: {
  sponsor: Sponsor;
  locale: Locale;
  ready: boolean;
  index: number;
}) {
  const slug = `sponsor-${index + 1}`;

  return (
    <EditorCard
      description="Sponsor seridindeki logo veya metin kutusu."
      eyebrow={`Sponsor ${index + 1}`}
      title={sponsor.title}
    >
      <form action={saveStudioSponsor} className="grid gap-5">
        <input name="locale" type="hidden" value={locale} />
        <input name="slug" type="hidden" value={slug} />
        <input name="sort_order" type="hidden" value={index} />

        <Field
          defaultValue={sponsor.title}
          id={`${locale}-${slug}-title`}
          label="Baslik"
          name="title"
        />
        <Field
          defaultValue={sponsor.logoUrl}
          id={`${locale}-${slug}-logo`}
          label="Logo URL"
          name="media_url"
        />
        <Field
          defaultValue={sponsor.websiteUrl}
          id={`${locale}-${slug}-link`}
          label="Web sitesi"
          name="website_url"
        />

        <SubmitButton ready={ready} />
      </form>
    </EditorCard>
  );
}

function SectionHeader({ title, copy }: { title: string; copy: string }) {
  return (
    <div className="grid gap-2">
      <Badge className="w-fit" variant="outline">
        Public edit
      </Badge>
      <h3 className="font-[family-name:var(--font-display)] text-4xl uppercase tracking-[0.05em] text-slate-950">
        {title}
      </h3>
      <p className="max-w-3xl text-sm leading-7 text-slate-600">{copy}</p>
    </div>
  );
}

function EditorCard({
  eyebrow,
  title,
  description,
  children,
  className,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("rounded-[34px]", className)}>
      <CardHeader className="gap-3">
        <Badge className="w-fit" variant="outline">
          {eyebrow}
        </Badge>
        <CardTitle className="font-[family-name:var(--font-display)] text-3xl uppercase tracking-[0.05em]">
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function TopStat({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-white/8 p-5 text-white backdrop-blur">
      <div className="mb-4">{icon}</div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">{label}</p>
      <p className="mt-2 font-[family-name:var(--font-display)] text-3xl uppercase tracking-[0.05em]">
        {value}
      </p>
    </div>
  );
}

function StatusLine({
  active,
  label,
  value,
}: {
  active: boolean;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[18px] border border-white/8 bg-white/6 px-4 py-3">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          {label}
        </p>
        <p className={active ? "text-sm font-semibold text-white" : "text-sm text-slate-300"}>
          {value}
        </p>
      </div>
      <span
        className={[
          "size-3 rounded-full",
          active ? "bg-emerald-400 shadow-[0_0_0_6px_rgba(74,222,128,0.15)]" : "bg-amber-300",
        ].join(" ")}
      />
    </div>
  );
}

function Field({
  label,
  name,
  id,
  defaultValue,
}: {
  label: string;
  name: string;
  id: string;
  defaultValue: string;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input defaultValue={defaultValue} id={id} name={name} />
    </div>
  );
}

function TextField({
  label,
  name,
  id,
  defaultValue,
  description,
}: {
  label: string;
  name: string;
  id: string;
  defaultValue: string;
  description?: string;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Textarea className="min-h-32" defaultValue={defaultValue} id={id} name={name} />
      {description ? <p className="text-xs leading-6 text-slate-500">{description}</p> : null}
    </div>
  );
}

function SubmitButton({ ready }: { ready: boolean }) {
  return (
    <>
      <Separator />
      <div className="flex flex-wrap items-center gap-3">
        <Button disabled={!ready} type="submit">
          Kaydet ve yayinla
        </Button>
        {!ready ? (
          <p className="text-sm text-slate-500">
            Kaydetme Supabase baglantisi ve admin yetkisi oldugunda acilir.
          </p>
        ) : (
          <p className="text-sm text-slate-500">
            Kayit sonrasi public rotalar otomatik revalidate edilir.
          </p>
        )}
      </div>
    </>
  );
}
