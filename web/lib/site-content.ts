import type { Metadata } from "next";
import { unstable_cache } from "next/cache";

import { createClient } from "@supabase/supabase-js";

import { resolvePublicMediaUrl } from "@/lib/media";

export type Locale = "tr" | "en";
export type RouteKey = "home" | "about" | "branches" | "media" | "contact";

type JsonValue =
  | string
  | number
  | boolean
  | null
  | { [key: string]: JsonValue }
  | JsonValue[];

type CmsRow = {
  id?: string;
  locale?: string | null;
  slug?: string | null;
  status?: string | null;
  sort_order?: number | null;
  title?: string | null;
  subtitle?: string | null;
  excerpt?: string | null;
  body?: string | null;
  label?: string | null;
  href?: string | null;
  cta_label?: string | null;
  cta_href?: string | null;
  media_url?: string | null;
  media_alt?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  seo_image_url?: string | null;
  payload?: JsonValue | string | null;
  published_at?: string | null;
  category_name?: string | null;
  featured?: boolean | null;
  icon_name?: string | null;
  meta_label?: string | null;
  tab_label?: string | null;
  season_label?: string | null;
  website_url?: string | null;
  group_name?: string | null;
  target_blank?: boolean | null;
  page_slug?: string | null;
  block_key?: string | null;
};

type FooterLine = {
  label: string;
  href?: string;
};

type FooterColumn = {
  title: string;
  type: "text" | "link";
  lines: FooterLine[];
};

type SocialLink = {
  label: string;
  href: string;
};

type Metric = {
  value: string;
  label: string;
};

type InfoCard = {
  title: string;
  copy: string;
};

type SiteSettingsPayload = {
  announcement: string;
  brandLabel: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  socialLinks: SocialLink[];
  footerColumns: FooterColumn[];
  metrics: Metric[];
  infoCards: InfoCard[];
  copyright: string;
};

export type SiteSettings = {
  id: string;
  locale: Locale;
  title: string;
  subtitle: string;
  excerpt: string;
  body: string;
  label: string;
  href: string;
  ctaLabel: string;
  ctaHref: string;
  seoTitle: string;
  seoDescription: string;
  seoImageUrl: string;
  payload: SiteSettingsPayload;
};

export type NavigationItem = {
  id: string;
  label: string;
  href: string;
  targetBlank: boolean;
};

export type HeroSlide = {
  id: string;
  slug?: string;
  badge: string;
  title: string;
  subtitle: string;
  excerpt: string;
  imageUrl: string;
  imageAlt: string;
  ctaLabel: string;
  ctaHref: string;
  highlights: string[];
};

export type NewsItem = {
  id: string;
  slug?: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  imageUrl: string;
  imageAlt: string;
  dateLabel: string;
  featured: boolean;
};

export type BranchItem = {
  id: string;
  title: string;
  excerpt: string;
  href: string;
  icon: string;
  metaLabel: string;
};

export type FixtureItem = {
  id: string;
  date: string;
  time: string;
  home: string;
  away: string;
  location: string;
  note?: string;
};

export type FixtureGroup = {
  id: string;
  title: string;
  tabLabel: string;
  items: FixtureItem[];
};

export type StandingGroup = {
  id: string;
  title: string;
  tabLabel: string;
  columns: string[];
  rows: string[][];
};

export type Sponsor = {
  id: string;
  title: string;
  logoUrl: string;
  websiteUrl: string;
};

type PageBlockPayload = {
  list?: string[];
  metrics?: Metric[];
  cards?: InfoCard[];
};

export type PageBlock = {
  id: string;
  slug?: string;
  pageSlug: RouteKey;
  blockKey: string;
  title: string;
  subtitle: string;
  excerpt: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
  imageAlt: string;
  seoTitle: string;
  seoDescription: string;
  payload: PageBlockPayload;
};

export type SiteBundle = {
  locale: Locale;
  settings: SiteSettings;
  navigation: NavigationItem[];
  heroSlides: HeroSlide[];
  news: NewsItem[];
  branches: BranchItem[];
  fixtureGroups: FixtureGroup[];
  standingGroups: StandingGroup[];
  sponsors: Sponsor[];
  pageBlocks: PageBlock[];
};

export type StaticPageData = {
  slug: RouteKey;
  route: string;
  headline: string;
  leadTitle: string;
  leadCopy: string;
  hero: PageBlock;
  blocks: PageBlock[];
  seo: {
    title: string;
    description: string;
  };
};

const routes: Record<Locale, Record<RouteKey, string>> = {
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

function createId(prefix: string, suffix: string) {
  return `${prefix}-${suffix}`;
}

const defaultPayloads: Record<Locale, SiteSettingsPayload> = {
  tr: {
    announcement: "2026 yaz sezonu acik · Programlar ve tanimlar panelden tek noktadan guncellenir.",
    brandLabel: "Belediye spor merkezi",
    secondaryCtaLabel: "Iletisime gec",
    secondaryCtaHref: "/iletisim",
    socialLinks: [
      { label: "Instagram", href: "https://instagram.com/zeytinburnubuzakademi" },
      { label: "YouTube", href: "https://youtube.com" },
      { label: "Facebook", href: "https://facebook.com" },
    ],
    footerColumns: [
      {
        title: "Adres",
        type: "text",
        lines: [
          { label: "Zeytinburnu Buz Adasi ve Spor Merkezi" },
          { label: "Kazlicesme Mah. 10. Yil Cad. Istanbul" },
        ],
      },
      {
        title: "Baglantilar",
        type: "link",
        lines: [
          { label: "Kurumsal", href: "/kurumsal" },
          { label: "Branslar", href: "/branslar" },
          { label: "Iletisim", href: "/iletisim" },
        ],
      },
    ],
    metrics: [
      { value: "14+", label: "aktif program" },
      { value: "280+", label: "ogrenci kapasitesi" },
      { value: "7/7", label: "gunluk operasyon" },
      { value: "2", label: "dil destegi" },
    ],
    infoCards: [
      {
        title: "Yonetilebilir vitrin",
        copy: "Slider, haber ve tablolar panelden manuel kurulur.",
      },
      {
        title: "Ayni domain yapisi",
        copy: "Public site kokte, yonetim paneli /admin-panel altinda kurgulanir.",
      },
      {
        title: "Supabase merkezli icerik",
        copy: "Tum yayin verisi ve medya baglantilari yeni CMS tabanindan beslenir.",
      },
      {
        title: "Operasyon paneli korunur",
        copy: "Spor okulu, finans ve sporcu ekranlari etkilenmeden calismaya devam eder.",
      },
    ],
    copyright: "© 2026 Zeytinburnu Buz Akademi. Tum haklari saklidir.",
  },
  en: {
    announcement: "Summer 2026 is live · Schedules and front-page modules are edited from a single CMS.",
    brandLabel: "Municipal sports campus",
    secondaryCtaLabel: "Contact us",
    secondaryCtaHref: "/en/contact",
    socialLinks: [
      { label: "Instagram", href: "https://instagram.com/zeytinburnubuzakademi" },
      { label: "YouTube", href: "https://youtube.com" },
      { label: "Facebook", href: "https://facebook.com" },
    ],
    footerColumns: [
      {
        title: "Address",
        type: "text",
        lines: [
          { label: "Zeytinburnu Ice Island and Sports Center" },
          { label: "Kazlicesme District, 10. Yil Avenue, Istanbul" },
        ],
      },
      {
        title: "Navigation",
        type: "link",
        lines: [
          { label: "About", href: "/en/about" },
          { label: "Branches", href: "/en/branches" },
          { label: "Contact", href: "/en/contact" },
        ],
      },
    ],
    metrics: [
      { value: "14+", label: "active programs" },
      { value: "280+", label: "student capacity" },
      { value: "7/7", label: "operational rhythm" },
      { value: "2", label: "language layers" },
    ],
    infoCards: [
      {
        title: "CMS-controlled front page",
        copy: "Hero slides, editorial cards and standings are all manually curated.",
      },
      {
        title: "Same-domain setup",
        copy: "The public site sits at root while operations stay under /admin-panel.",
      },
      {
        title: "Supabase-first content",
        copy: "Every published layer is planned to flow from the new content backend.",
      },
      {
        title: "Operations remain intact",
        copy: "Sports school, finance and athlete workflows keep their current admin logic.",
      },
    ],
    copyright: "© 2026 Zeytinburnu Ice Academy. All rights reserved.",
  },
};

const fallbackBundles: Record<Locale, SiteBundle> = {
  tr: {
    locale: "tr",
    settings: {
      id: createId("settings", "tr"),
      locale: "tr",
      title: "Zeytinburnu Buz Akademi",
      subtitle: "13 Haziran 2026 Cumartesi",
      excerpt:
        "Zeytinburnu Buz Akademi, ilcenin buz sporlarini, salon programlarini ve genc sporcu gelisimini tek bir kurumsal vitrinde bulusturan yeni nesil belediye spor deneyimidir.",
      body:
        "Yeni web yapisi; vitrin icerigi, haberler, sponsorlar ve tanimlari panel uzerinden yonetilecek sekilde tasarlandi.",
      label: "Akademi Durumu",
      href: "/admin-panel",
      ctaLabel: "Kayit takvimi",
      ctaHref: "/iletisim",
      seoTitle: "Zeytinburnu Buz Akademi",
      seoDescription:
        "Cift dilli, Supabase destekli Zeytinburnu Buz Akademi vitrin sitesi.",
      seoImageUrl: "/media/facility.jpg",
      payload: defaultPayloads.tr,
    },
    navigation: [
      { id: "nav-tr-home", label: "Anasayfa", href: "/", targetBlank: false },
      {
        id: "nav-tr-about",
        label: "Kurumsal",
        href: "/kurumsal",
        targetBlank: false,
      },
      {
        id: "nav-tr-branches",
        label: "Branslar",
        href: "/branslar",
        targetBlank: false,
      },
      {
        id: "nav-tr-media",
        label: "Medya",
        href: "/medya",
        targetBlank: false,
      },
      {
        id: "nav-tr-contact",
        label: "Iletisim",
        href: "/iletisim",
        targetBlank: false,
      },
    ],
    heroSlides: [
      {
        id: "hero-tr-1",
        badge: "Ana manset",
        title: "Buzun temposu, sehrin yeni spor vitrini.",
        subtitle: "Zeytinburnu Buz Akademi",
        excerpt:
          "Referans ekran goruntulerindeki kurumsal ritmi koruyan bu ilk surum, gundem, puan tablosu ve program verisini tek katmanda toplar.",
        imageUrl: "/media/facility.jpg",
        imageAlt: "Zeytinburnu spor tesisinden gorunum",
        ctaLabel: "Programlari incele",
        ctaHref: "/branslar",
        highlights: ["Supabase CMS", "Cift dilli vitrin", "Ayni domain altinda panel"],
      },
      {
        id: "hero-tr-2",
        badge: "Kis kampi",
        title: "Yas gruplarina ozel ritim ve program akisi",
        subtitle: "Program omurgasi",
        excerpt:
          "Brans, haber ve landing bloklari panelden ayri ayri yonetilmek uzere parcali hale getirildi.",
        imageUrl: "/media/coach.jpg",
        imageAlt: "Akademi ekibinden portre",
        ctaLabel: "Detaylar",
        ctaHref: "/kurumsal",
        highlights: ["Manuel slider", "Kisa form icerik akisi"],
      },
      {
        id: "hero-tr-3",
        badge: "Yonetim sistemi",
        title: "Yeni web sitesi, mevcut operasyon panelini bozmadan buyur.",
        subtitle: "Gecis mimarisi",
        excerpt:
          "Public deneyim Next.js ile, operasyonel yonetim WordPress paneli uzerinden korunur.",
        imageUrl: "/media/academy-mark.png",
        imageAlt: "Zeytinburnu Buz Akademi isareti",
        ctaLabel: "Panel girisi",
        ctaHref: "/admin-panel",
        highlights: ["/admin-panel alias", "Yeniden dogrulama API"],
      },
    ],
    news: [
      {
        id: "news-tr-1",
        title: "Yaz sezonu kayit akisi icin yeni program penceresi acildi",
        excerpt:
          "Ana sayfa artik haberleri editorial kart yapisiyla sunuyor; tarih, kategori ve ozet alanlari Supabase kaydindan geliyor.",
        body: "",
        category: "Duyuru",
        imageUrl: "/media/facility.jpg",
        imageAlt: "Spor tesisinden gorunum",
        dateLabel: "14 Haziran 2026",
        featured: true,
      },
      {
        id: "news-tr-2",
        title: "Buz sporlarinda haftalik takvim artik manuel bloklar uzerinden yonetiliyor",
        excerpt:
          "Yaklasan program alaninda istendigi kadar tablo ve fixture grubu panelden eklenebilecek.",
        body: "",
        category: "Yonetim",
        imageUrl: "/media/academy-mark.png",
        imageAlt: "Akademi amblemi",
        dateLabel: "12 Haziran 2026",
        featured: false,
      },
      {
        id: "news-tr-3",
        title: "Cift dilli site yapisi ile uluslararasi etkinlik akisi hazir",
        excerpt:
          "TR ve EN icerikler ayni CMS katmanindan locale bazli okunuyor; yayin filtresi sadece published kayitlari gosterecek.",
        body: "",
        category: "Teknoloji",
        imageUrl: "/media/coach.jpg",
        imageAlt: "Akademi ekibinden portre",
        dateLabel: "10 Haziran 2026",
        featured: false,
      },
      {
        id: "news-tr-4",
        title: "Sponsor seridi ve footer yapisi artik bagimsiz bileşenler olarak tasarlandi",
        excerpt:
          "Karanlik footer, adres, baglantilar ve yonetim paneline hizli gecis icin yeniden duzenlendi.",
        body: "",
        category: "Arayuz",
        imageUrl: "/media/elite-kids.png",
        imageAlt: "Program logosu",
        dateLabel: "09 Haziran 2026",
        featured: false,
      },
    ],
    branches: [
      {
        id: "branch-tr-1",
        title: "Buz pateni",
        excerpt: "Temel kayma, ritim ve buz ustu koordinasyon.",
        href: "/branslar",
        icon: "BP",
        metaLabel: "5-14 yas",
      },
      {
        id: "branch-tr-2",
        title: "Hokey gelisim",
        excerpt: "Yetenek gelisimi, hizli karar ve takim oyunu.",
        href: "/branslar",
        icon: "HK",
        metaLabel: "U12 · U16",
      },
      {
        id: "branch-tr-3",
        title: "Kuvvet & kondisyon",
        excerpt: "Buz disi performans ve dengeli fiziksel hazirlik.",
        href: "/branslar",
        icon: "KC",
        metaLabel: "Hafta ici",
      },
      {
        id: "branch-tr-4",
        title: "Mini akademi",
        excerpt: "Cocuklar icin oyun tabanli spora giris kurgusu.",
        href: "/branslar",
        icon: "MA",
        metaLabel: "Baslangic",
      },
      {
        id: "branch-tr-5",
        title: "Acik seanslar",
        excerpt: "Kamuya acik gunluk deneyim ve tesis tanitimi.",
        href: "/branslar",
        icon: "AS",
        metaLabel: "Gunluk akış",
      },
    ],
    fixtureGroups: [
      {
        id: "fixture-tr-1",
        title: "Haftalik program",
        tabLabel: "Buz Pateni",
        items: [
          {
            id: "fx1",
            date: "17 Haziran 2026",
            time: "18:30",
            home: "Baslangic grubu",
            away: "Hiz calismasi",
            location: "Buz pisti A",
            note: "Kayit acik",
          },
          {
            id: "fx2",
            date: "18 Haziran 2026",
            time: "19:15",
            home: "Mini akademi",
            away: "Serbest kayis",
            location: "Buz pisti B",
          },
        ],
      },
      {
        id: "fixture-tr-2",
        title: "Takim programi",
        tabLabel: "Hokey",
        items: [
          {
            id: "fx3",
            date: "19 Haziran 2026",
            time: "20:00",
            home: "U16 taktik",
            away: "Scrimmage",
            location: "Buz pisti A",
            note: "Kadro duyurusu panelden",
          },
          {
            id: "fx4",
            date: "21 Haziran 2026",
            time: "11:30",
            home: "Kaleci kampi",
            away: "Kuvvet devresi",
            location: "Kondisyon salonu",
          },
        ],
      },
    ],
    standingGroups: [
      {
        id: "standing-tr-1",
        title: "Puan durumu",
        tabLabel: "Buz Pateni",
        columns: ["Sira", "Takim", "O", "G", "P"],
        rows: [
          ["1", "ZBA Elite", "9", "8", "24"],
          ["2", "Galata Genclik", "9", "7", "21"],
          ["3", "Istanbul Buz", "9", "5", "15"],
          ["4", "Marmara Stars", "9", "4", "12"],
        ],
      },
      {
        id: "standing-tr-2",
        title: "Puan durumu",
        tabLabel: "Hokey",
        columns: ["Sira", "Takim", "O", "G", "P"],
        rows: [
          ["1", "ZBA U16", "7", "6", "18"],
          ["2", "Anadolu Ice", "7", "5", "15"],
          ["3", "Sahil Bulls", "7", "4", "12"],
          ["4", "Kent Arena", "7", "2", "6"],
        ],
      },
    ],
    sponsors: [
      {
        id: "sponsor-tr-1",
        title: "Zeytinburnu Akademi",
        logoUrl: "/media/academy-mark.png",
        websiteUrl: "https://zeytinburnubuzakademi.com",
      },
      {
        id: "sponsor-tr-2",
        title: "Elite Kids",
        logoUrl: "/media/elite-kids.png",
        websiteUrl: "https://zeytinburnubuzakademi.com",
      },
      {
        id: "sponsor-tr-3",
        title: "Istanbul Spor Kampusu",
        logoUrl: "",
        websiteUrl: "https://zeytinburnubuzakademi.com",
      },
      {
        id: "sponsor-tr-4",
        title: "ZBA Genclik Programi",
        logoUrl: "",
        websiteUrl: "https://zeytinburnubuzakademi.com",
      },
    ],
    pageBlocks: [
      {
        id: "block-tr-home-about",
        pageSlug: "home",
        blockKey: "about-highlight",
        title: "Mimari vurgu",
        subtitle: "Kurum hafizasini tasiyan yeni dijital cephe.",
        excerpt: "",
        body:
          "Bu poster bolumu, referans sitelerdeki kurumsal agirligi korurken; yeni frontend, Supabase schema ve panel entegrasyonunu tek hikayede birlestirir.",
        ctaLabel: "Kurumsal detay",
        ctaHref: "/kurumsal",
        imageUrl: "/media/facility.jpg",
        imageAlt: "Tesis goruntusu",
        seoTitle: "",
        seoDescription: "",
        payload: {
          metrics: defaultPayloads.tr.metrics.slice(0, 3),
        },
      },
      {
        id: "block-tr-home-metrics",
        pageSlug: "home",
        blockKey: "metrics",
        title: "Metrikler",
        subtitle: "",
        excerpt: "",
        body: "",
        ctaLabel: "",
        ctaHref: "",
        imageUrl: "",
        imageAlt: "",
        seoTitle: "",
        seoDescription: "",
        payload: {
          metrics: defaultPayloads.tr.metrics.slice(0, 3),
        },
      },
      {
        id: "block-tr-about-hero",
        pageSlug: "about",
        blockKey: "hero",
        title: "Kurumsal",
        subtitle: "Tesis, ritim ve icerik altyapisini ayni anlatida birlestiren yeni vitrin.",
        excerpt: "",
        body:
          "Kurumsal sayfa; kurum dili, spor merkezi anlatisi ve yonetim paneli ile olan iliskiyi daha net bir ritimle aciklar.",
        ctaLabel: "Iletisime gec",
        ctaHref: "/iletisim",
        imageUrl: "/media/facility.jpg",
        imageAlt: "Kurumsal tesis goruntusu",
        seoTitle: "Kurumsal | Zeytinburnu Buz Akademi",
        seoDescription: "Kurumsal hikaye, tasarim ve sistem altyapisi.",
        payload: {
          metrics: defaultPayloads.tr.metrics,
          cards: defaultPayloads.tr.infoCards,
        },
      },
      {
        id: "block-tr-about-body-1",
        pageSlug: "about",
        blockKey: "story",
        title: "Yeni yapinin omurgasi",
        subtitle: "Tasarim, operasyon paneline saygili bir gecisle kuruluyor.",
        excerpt: "",
        body:
          "WordPress icindeki mevcut sporcu, finans ve okul operasyonlari aynen korunurken; public katman Next.js uzerine tasinacak sekilde parcali ve kontrollu bir yapida tasarlandi.",
        ctaLabel: "",
        ctaHref: "",
        imageUrl: "/media/academy-mark.png",
        imageAlt: "Marka isareti",
        seoTitle: "",
        seoDescription: "",
        payload: {
          list: [
            "Ayni domainde kok site + /admin-panel kurgusu",
            "Supabase tabanli yayin verisi ve medya baglantilari",
            "Locale bazli, sadece published kayitlari okuyan vitrin",
          ],
        },
      },
      {
        id: "block-tr-branches-hero",
        pageSlug: "branches",
        blockKey: "hero",
        title: "Branslar",
        subtitle: "Buz sporlarindan genisleyen program evreni.",
        excerpt: "",
        body:
          "Brans sayfasi, ana vitrindeki kartlarin derinlesmis versiyonu gibi davranir ve her programin odagini sade bloklar halinde aciklar.",
        ctaLabel: "Kayit takvimi",
        ctaHref: "/iletisim",
        imageUrl: "/media/facility.jpg",
        imageAlt: "Brans anlatimi icin tesis goruntusu",
        seoTitle: "Branslar | Zeytinburnu Buz Akademi",
        seoDescription: "Brans ve program omurgasinin detay sayfasi.",
        payload: {
          metrics: [
            { value: "5", label: "one cikan alan" },
            { value: "12", label: "haftalik seans" },
            { value: "3", label: "yas segmenti" },
            { value: "1", label: "ortak CMS akisi" },
          ],
          cards: [
            { title: "Buz pateni", copy: "Teknik, akicilik ve temel denge." },
            { title: "Hokey", copy: "Takim oyunu ve karar hizi." },
            { title: "Mini akademi", copy: "Spora giris ve koordinasyon." },
          ],
        },
      },
      {
        id: "block-tr-branches-body-1",
        pageSlug: "branches",
        blockKey: "curation",
        title: "Her program icin bagimsiz icerik karti",
        subtitle: "",
        excerpt: "",
        body:
          "CMS katmaninda brans kayitlari ayri tabloya tasindigi icin, her baslik ve gorsel landing karti gibi yonetilebilir hale gelir.",
        ctaLabel: "",
        ctaHref: "",
        imageUrl: "/media/coach.jpg",
        imageAlt: "Brans ekibi",
        seoTitle: "",
        seoDescription: "",
        payload: {
          list: [
            "Slug bazli yayin akisi",
            "TR ve EN icerik ayri locale satirlari",
            "Ikon ve etiket bazli ribbon kart duzeni",
          ],
        },
      },
      {
        id: "block-tr-media-hero",
        pageSlug: "media",
        blockKey: "hero",
        title: "Medya",
        subtitle: "Haber, galeri ve sponsor alanlari icin tek editoryal hat.",
        excerpt: "",
        body:
          "Medya sayfasi haber ritmini, galeriyi ve sponsor alanlarini ayni tasarim sisteminde toplar.",
        ctaLabel: "Yayin akisina don",
        ctaHref: "/",
        imageUrl: "/media/academy-mark.png",
        imageAlt: "Medya sembolu",
        seoTitle: "Medya | Zeytinburnu Buz Akademi",
        seoDescription: "Haber ve medya bloklarinin vitrini.",
        payload: {
          cards: defaultPayloads.tr.infoCards.slice(0, 3),
        },
      },
      {
        id: "block-tr-media-body-1",
        pageSlug: "media",
        blockKey: "editorial",
        title: "Haberler artik blok temelli",
        subtitle: "",
        excerpt: "",
        body:
          "Ana sayfadaki haber kartlari ve detay sayfa bloklari, panelde ayri CRUD kaynaklari olarak duzenlenecek.",
        ctaLabel: "",
        ctaHref: "",
        imageUrl: "/media/facility.jpg",
        imageAlt: "Medya bolumu icin gorsel",
        seoTitle: "",
        seoDescription: "",
        payload: {
          list: [
            "Kapak gorseli",
            "Kategori ve yayin tarihi",
            "SEO baslik ve aciklamasi",
          ],
        },
      },
      {
        id: "block-tr-contact-hero",
        pageSlug: "contact",
        blockKey: "hero",
        title: "Iletisim",
        subtitle: "Kayit, is birlikleri ve saha programi icin tek temas noktasi.",
        excerpt: "",
        body:
          "Iletisim sayfasi, footer bilgisini tekrar etmez; daha net, operasyonel ve yonlendirici bir kontak deneyimi sunar.",
        ctaLabel: "Kayit formu",
        ctaHref: "/admin-panel",
        imageUrl: "/media/coach.jpg",
        imageAlt: "Iletisim sayfasi gorseli",
        seoTitle: "Iletisim | Zeytinburnu Buz Akademi",
        seoDescription: "Kayit ve iletisim akislari icin kontak sayfasi.",
        payload: {
          cards: [
            { title: "Telefon", copy: "+90 212 000 00 00" },
            { title: "E-posta", copy: "iletisim@zeytinburnubuzakademi.com" },
            { title: "Adres", copy: "Kazlicesme, Zeytinburnu, Istanbul" },
          ],
        },
      },
      {
        id: "block-tr-contact-body-1",
        pageSlug: "contact",
        blockKey: "contact-card",
        title: "Temas bilgileri",
        subtitle: "",
        excerpt: "",
        body:
          "Panelden guncellenen iletisim payload'i ile bu sayfada telefon, e-posta, adres ve sosyal alanlari yonetilebilir.",
        ctaLabel: "",
        ctaHref: "",
        imageUrl: "/media/facility.jpg",
        imageAlt: "Temas bilgileri gorseli",
        seoTitle: "",
        seoDescription: "",
        payload: {
          list: [
            "Telefon: +90 212 000 00 00",
            "Mail: iletisim@zeytinburnubuzakademi.com",
            "Adres: Kazlicesme, Zeytinburnu",
          ],
        },
      },
    ],
  },
  en: {
    locale: "en",
    settings: {
      id: createId("settings", "en"),
      locale: "en",
      title: "Zeytinburnu Ice Academy",
      subtitle: "Saturday, June 13, 2026",
      excerpt:
        "The new public layer for Zeytinburnu Ice Academy combines ice programs, youth development and civic sports energy inside a sharper bilingual brand experience.",
      body:
        "This first rollout keeps the editorial surface, sponsors and navigation under CMS control while preserving the operational WordPress panel.",
      label: "Academy Status",
      href: "/admin-panel",
      ctaLabel: "View programs",
      ctaHref: "/en/branches",
      seoTitle: "Zeytinburnu Ice Academy",
      seoDescription: "Bilingual public website powered by Supabase content models.",
      seoImageUrl: "/media/facility.jpg",
      payload: defaultPayloads.en,
    },
    navigation: [
      { id: "nav-en-home", label: "Home", href: "/en", targetBlank: false },
      { id: "nav-en-about", label: "About", href: "/en/about", targetBlank: false },
      {
        id: "nav-en-branches",
        label: "Branches",
        href: "/en/branches",
        targetBlank: false,
      },
      { id: "nav-en-media", label: "Media", href: "/en/media", targetBlank: false },
      {
        id: "nav-en-contact",
        label: "Contact",
        href: "/en/contact",
        targetBlank: false,
      },
    ],
    heroSlides: [
      {
        id: "hero-en-1",
        badge: "Lead story",
        title: "A sharper civic sports front built for the ice.",
        subtitle: "Zeytinburnu Ice Academy",
        excerpt:
          "The new public shell mirrors the editorial rhythm of the reference designs while pulling all published surface data from a Supabase-first model.",
        imageUrl: "/media/facility.jpg",
        imageAlt: "Sports facility interior",
        ctaLabel: "Discover branches",
        ctaHref: "/en/branches",
        highlights: ["Supabase CMS", "Bilingual landing", "Same-domain admin flow"],
      },
      {
        id: "hero-en-2",
        badge: "Season opening",
        title: "Training programs shaped around age groups and progression",
        subtitle: "Program structure",
        excerpt:
          "Hero slides, headlines and supporting modules are all built as isolated CMS resources for cleaner iteration.",
        imageUrl: "/media/coach.jpg",
        imageAlt: "Academy staff portrait",
        ctaLabel: "See more",
        ctaHref: "/en/about",
        highlights: ["Manual sliders", "Fast editorial updates"],
      },
      {
        id: "hero-en-3",
        badge: "Migration frame",
        title: "The new web layer grows without breaking the existing operations panel.",
        subtitle: "Transition logic",
        excerpt:
          "Public publishing moves to Next.js while finance, school and athlete operations remain on the current WordPress stack.",
        imageUrl: "/media/academy-mark.png",
        imageAlt: "Academy mark",
        ctaLabel: "Admin access",
        ctaHref: "/admin-panel",
        highlights: ["Alias routing", "On-demand revalidation"],
      },
    ],
    news: [
      {
        id: "news-en-1",
        title: "Summer enrollment window now lives inside a manually curated editorial front",
        excerpt:
          "Stories, dates and cover images are rendered from the same content layer that will power the final public rollout.",
        body: "",
        category: "Announcement",
        imageUrl: "/media/facility.jpg",
        imageAlt: "Facility view",
        dateLabel: "June 14, 2026",
        featured: true,
      },
      {
        id: "news-en-2",
        title: "Upcoming schedule modules are now ready for manual fixture group management",
        excerpt:
          "The right rail is designed around editable tabs for programs, matches and quick scoreboard snapshots.",
        body: "",
        category: "System",
        imageUrl: "/media/academy-mark.png",
        imageAlt: "Academy badge",
        dateLabel: "June 12, 2026",
        featured: false,
      },
      {
        id: "news-en-3",
        title: "Locale-driven publishing is already planned for both Turkish and English routes",
        excerpt:
          "Only published rows should ever reach the public surface, keeping each landing page clean and deterministic.",
        body: "",
        category: "Platform",
        imageUrl: "/media/coach.jpg",
        imageAlt: "Staff portrait",
        dateLabel: "June 10, 2026",
        featured: false,
      },
      {
        id: "news-en-4",
        title: "Footer, sponsor belt and navigation are now designed as reusable publishing modules",
        excerpt:
          "The interface avoids dashboard clutter and instead behaves like a deliberate civic poster translated into web form.",
        body: "",
        category: "Design",
        imageUrl: "/media/elite-kids.png",
        imageAlt: "Program logo",
        dateLabel: "June 9, 2026",
        featured: false,
      },
    ],
    branches: [
      {
        id: "branch-en-1",
        title: "Figure skating",
        excerpt: "Foundations, rhythm and ice balance.",
        href: "/en/branches",
        icon: "FS",
        metaLabel: "Ages 5-14",
      },
      {
        id: "branch-en-2",
        title: "Hockey development",
        excerpt: "Decision speed, structure and team play.",
        href: "/en/branches",
        icon: "HK",
        metaLabel: "U12 · U16",
      },
      {
        id: "branch-en-3",
        title: "Strength lab",
        excerpt: "Off-ice performance and athletic balance.",
        href: "/en/branches",
        icon: "SL",
        metaLabel: "Weekdays",
      },
      {
        id: "branch-en-4",
        title: "Mini academy",
        excerpt: "Game-based entry point for younger athletes.",
        href: "/en/branches",
        icon: "MA",
        metaLabel: "Starter path",
      },
      {
        id: "branch-en-5",
        title: "Open sessions",
        excerpt: "Public-facing daily access and guided tours.",
        href: "/en/branches",
        icon: "OS",
        metaLabel: "Daily flow",
      },
    ],
    fixtureGroups: [
      {
        id: "fixture-en-1",
        title: "Weekly schedule",
        tabLabel: "Figure Skating",
        items: [
          {
            id: "en-fx1",
            date: "June 17, 2026",
            time: "18:30",
            home: "Beginner group",
            away: "Speed drills",
            location: "Ice Hall A",
            note: "Registration open",
          },
          {
            id: "en-fx2",
            date: "June 18, 2026",
            time: "19:15",
            home: "Mini academy",
            away: "Free skating",
            location: "Ice Hall B",
          },
        ],
      },
      {
        id: "fixture-en-2",
        title: "Team schedule",
        tabLabel: "Hockey",
        items: [
          {
            id: "en-fx3",
            date: "June 19, 2026",
            time: "20:00",
            home: "U16 tactics",
            away: "Scrimmage",
            location: "Ice Hall A",
            note: "Roster pushed from panel",
          },
          {
            id: "en-fx4",
            date: "June 21, 2026",
            time: "11:30",
            home: "Goalie camp",
            away: "Strength circuit",
            location: "Performance room",
          },
        ],
      },
    ],
    standingGroups: [
      {
        id: "standing-en-1",
        title: "Standings",
        tabLabel: "Figure Skating",
        columns: ["Pos", "Club", "P", "W", "Pts"],
        rows: [
          ["1", "ZIA Elite", "9", "8", "24"],
          ["2", "Galata Youth", "9", "7", "21"],
          ["3", "Istanbul Ice", "9", "5", "15"],
          ["4", "Marmara Stars", "9", "4", "12"],
        ],
      },
      {
        id: "standing-en-2",
        title: "Standings",
        tabLabel: "Hockey",
        columns: ["Pos", "Club", "P", "W", "Pts"],
        rows: [
          ["1", "ZIA U16", "7", "6", "18"],
          ["2", "Anatolia Ice", "7", "5", "15"],
          ["3", "Shore Bulls", "7", "4", "12"],
          ["4", "City Arena", "7", "2", "6"],
        ],
      },
    ],
    sponsors: [
      {
        id: "sponsor-en-1",
        title: "Zeytinburnu Academy",
        logoUrl: "/media/academy-mark.png",
        websiteUrl: "https://zeytinburnubuzakademi.com",
      },
      {
        id: "sponsor-en-2",
        title: "Elite Kids",
        logoUrl: "/media/elite-kids.png",
        websiteUrl: "https://zeytinburnubuzakademi.com",
      },
      {
        id: "sponsor-en-3",
        title: "Istanbul Sports Campus",
        logoUrl: "",
        websiteUrl: "https://zeytinburnubuzakademi.com",
      },
      {
        id: "sponsor-en-4",
        title: "Youth Ice Program",
        logoUrl: "",
        websiteUrl: "https://zeytinburnubuzakademi.com",
      },
    ],
    pageBlocks: [
      {
        id: "block-en-home-about",
        pageSlug: "home",
        blockKey: "about-highlight",
        title: "System posture",
        subtitle: "A civic sports identity translated into a cleaner digital front.",
        excerpt: "",
        body:
          "This poster section ties the reference mood to the actual engineering direction: a deliberate public front, Supabase-backed content and a preserved operations core.",
        ctaLabel: "About the academy",
        ctaHref: "/en/about",
        imageUrl: "/media/facility.jpg",
        imageAlt: "Facility view",
        seoTitle: "",
        seoDescription: "",
        payload: {
          metrics: defaultPayloads.en.metrics.slice(0, 3),
        },
      },
      {
        id: "block-en-home-metrics",
        pageSlug: "home",
        blockKey: "metrics",
        title: "Metrics",
        subtitle: "",
        excerpt: "",
        body: "",
        ctaLabel: "",
        ctaHref: "",
        imageUrl: "",
        imageAlt: "",
        seoTitle: "",
        seoDescription: "",
        payload: {
          metrics: defaultPayloads.en.metrics.slice(0, 3),
        },
      },
      {
        id: "block-en-about-hero",
        pageSlug: "about",
        blockKey: "hero",
        title: "About",
        subtitle: "A new public surface built around the facility, the rhythm and the content backbone.",
        excerpt: "",
        body:
          "The about page explains the transition story: stronger publishing design on the front, stable operational workflows in the background.",
        ctaLabel: "Get in touch",
        ctaHref: "/en/contact",
        imageUrl: "/media/facility.jpg",
        imageAlt: "Facility view",
        seoTitle: "About | Zeytinburnu Ice Academy",
        seoDescription: "Brand story, design direction and systems overview.",
        payload: {
          metrics: defaultPayloads.en.metrics,
          cards: defaultPayloads.en.infoCards,
        },
      },
      {
        id: "block-en-about-body-1",
        pageSlug: "about",
        blockKey: "story",
        title: "Architecture that respects the current operations stack",
        subtitle: "",
        excerpt: "",
        body:
          "The existing athlete, finance and sports school workflows stay where they are. Only the public presentation layer is rebuilt and connected to a new content backend.",
        ctaLabel: "",
        ctaHref: "",
        imageUrl: "/media/academy-mark.png",
        imageAlt: "Academy mark",
        seoTitle: "",
        seoDescription: "",
        payload: {
          list: [
            "Same domain, split responsibilities",
            "Supabase-powered publishing data",
            "Locale-aware, published-only public reads",
          ],
        },
      },
      {
        id: "block-en-branches-hero",
        pageSlug: "branches",
        blockKey: "hero",
        title: "Branches",
        subtitle: "A disciplined program matrix built around ice, strength and youth development.",
        excerpt: "",
        body:
          "The branches page acts as the deeper layer of the homepage ribbon, showing how each discipline can be curated as a separate content unit.",
        ctaLabel: "View schedule",
        ctaHref: "/en/contact",
        imageUrl: "/media/facility.jpg",
        imageAlt: "Branches visual",
        seoTitle: "Branches | Zeytinburnu Ice Academy",
        seoDescription: "Detailed view of the academy program structure.",
        payload: {
          metrics: [
            { value: "5", label: "featured lanes" },
            { value: "12", label: "weekly sessions" },
            { value: "3", label: "age tiers" },
            { value: "1", label: "shared CMS flow" },
          ],
          cards: [
            { title: "Figure skating", copy: "Technique, glide and core balance." },
            { title: "Hockey", copy: "Collective rhythm and competitive speed." },
            { title: "Mini academy", copy: "Play-led first contact with sport." },
          ],
        },
      },
      {
        id: "block-en-branches-body-1",
        pageSlug: "branches",
        blockKey: "curation",
        title: "Each discipline becomes an editable front-page card",
        subtitle: "",
        excerpt: "",
        body:
          "Because branch records now live in a dedicated content table, titles, imagery and supporting labels stay modular and easier to publish.",
        ctaLabel: "",
        ctaHref: "",
        imageUrl: "/media/coach.jpg",
        imageAlt: "Branch staff",
        seoTitle: "",
        seoDescription: "",
        payload: {
          list: [
            "Slug-aware content entries",
            "Separate locale rows for TR and EN",
            "Icon and label driven ribbon cards",
          ],
        },
      },
      {
        id: "block-en-media-hero",
        pageSlug: "media",
        blockKey: "hero",
        title: "Media",
        subtitle: "Editorial cards, galleries and sponsor modules sharing the same system language.",
        excerpt: "",
        body:
          "The media route expands the homepage news layer into a cleaner narrative surface without turning the interface into a portal full of noise.",
        ctaLabel: "Back to stories",
        ctaHref: "/en",
        imageUrl: "/media/academy-mark.png",
        imageAlt: "Media symbol",
        seoTitle: "Media | Zeytinburnu Ice Academy",
        seoDescription: "News and media modules for the public site.",
        payload: {
          cards: defaultPayloads.en.infoCards.slice(0, 3),
        },
      },
      {
        id: "block-en-media-body-1",
        pageSlug: "media",
        blockKey: "editorial",
        title: "Stories are now block-based publishing units",
        subtitle: "",
        excerpt: "",
        body:
          "Homepage cards and supporting page blocks now map directly to CMS resources that can be edited independently.",
        ctaLabel: "",
        ctaHref: "",
        imageUrl: "/media/facility.jpg",
        imageAlt: "Media visual",
        seoTitle: "",
        seoDescription: "",
        payload: {
          list: [
            "Cover media",
            "Category and publish date",
            "SEO title and description",
          ],
        },
      },
      {
        id: "block-en-contact-hero",
        pageSlug: "contact",
        blockKey: "hero",
        title: "Contact",
        subtitle: "One direct channel for enrollment, partnerships and public schedule coordination.",
        excerpt: "",
        body:
          "The contact page is meant to stay practical and operational, separating itself from the footer and acting like a sharper handoff point.",
        ctaLabel: "Registration flow",
        ctaHref: "/admin-panel",
        imageUrl: "/media/coach.jpg",
        imageAlt: "Contact visual",
        seoTitle: "Contact | Zeytinburnu Ice Academy",
        seoDescription: "Contact route for enrollment and coordination flows.",
        payload: {
          cards: [
            { title: "Phone", copy: "+90 212 000 00 00" },
            { title: "Email", copy: "contact@zeytinburnuiceacademy.com" },
            { title: "Address", copy: "Kazlicesme, Zeytinburnu, Istanbul" },
          ],
        },
      },
      {
        id: "block-en-contact-body-1",
        pageSlug: "contact",
        blockKey: "contact-card",
        title: "Contact details",
        subtitle: "",
        excerpt: "",
        body:
          "The panel-managed contact payload is intended to drive phone, email, address and social info from a single publishing source.",
        ctaLabel: "",
        ctaHref: "",
        imageUrl: "/media/facility.jpg",
        imageAlt: "Contact information visual",
        seoTitle: "",
        seoDescription: "",
        payload: {
          list: [
            "Phone: +90 212 000 00 00",
            "Mail: contact@zeytinburnuiceacademy.com",
            "Address: Kazlicesme, Zeytinburnu",
          ],
        },
      },
    ],
  },
};

function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return null;
  }

  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function ensureString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function ensureBoolean(value: unknown, fallback = false) {
  return typeof value === "boolean" ? value : fallback;
}

function parsePayload<T>(value: unknown, fallback: T): T {
  if (!value) {
    return fallback;
  }

  if (typeof value === "string") {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }

  if (typeof value === "object") {
    return value as T;
  }

  return fallback;
}

function formatDateLabel(locale: Locale, value: string | null | undefined) {
  if (!value) {
    return locale === "tr" ? "Planlandi" : "Scheduled";
  }

  const date = new Date(value);

  return new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function rowId(row: CmsRow, prefix: string) {
  return row.id ?? createId(prefix, `${row.slug ?? "row"}-${Math.random().toString(36).slice(2, 7)}`);
}

function mapSettings(row: CmsRow, locale: Locale): SiteSettings {
  const fallback = fallbackBundles[locale].settings;
  const payload = parsePayload<SiteSettingsPayload>(row.payload, fallback.payload);

  return {
    id: rowId(row, "settings"),
    locale,
    title: ensureString(row.title, fallback.title),
    subtitle: ensureString(row.subtitle, fallback.subtitle),
    excerpt: ensureString(row.excerpt, fallback.excerpt),
    body: ensureString(row.body, fallback.body),
    label: ensureString(row.label, fallback.label),
    href: ensureString(row.href, fallback.href),
    ctaLabel: ensureString(row.cta_label, fallback.ctaLabel),
    ctaHref: ensureString(row.cta_href, fallback.ctaHref),
    seoTitle: ensureString(row.seo_title, fallback.seoTitle),
    seoDescription: ensureString(row.seo_description, fallback.seoDescription),
    seoImageUrl: resolvePublicMediaUrl(
      ensureString(row.seo_image_url, fallback.seoImageUrl),
    ),
    payload: {
      ...fallback.payload,
      ...payload,
    },
  };
}

function mapNavigation(rows: CmsRow[], locale: Locale): NavigationItem[] {
  if (!rows.length) {
    return fallbackBundles[locale].navigation;
  }

  return rows.map((row, index) => ({
    id: rowId(row, "nav"),
    label: ensureString(row.label, `Link ${index + 1}`),
    href: ensureString(row.href, getRoute(locale, "home")),
    targetBlank: ensureBoolean(row.target_blank),
  }));
}

function mapHeroSlides(rows: CmsRow[], locale: Locale): HeroSlide[] {
  if (!rows.length) {
    return fallbackBundles[locale].heroSlides;
  }

  return rows.map((row, index) => {
    const fallback = fallbackBundles[locale].heroSlides[index] ?? fallbackBundles[locale].heroSlides[0];
    const payload = parsePayload<{ highlights?: string[] }>(row.payload, {});

    return {
      id: rowId(row, "hero"),
      slug: ensureString(row.slug, fallback.slug ?? `hero-${index + 1}`),
      badge: ensureString(row.label, fallback.badge),
      title: ensureString(row.title, fallback.title),
      subtitle: ensureString(row.subtitle, fallback.subtitle),
      excerpt: ensureString(row.excerpt, fallback.excerpt),
      imageUrl: resolvePublicMediaUrl(ensureString(row.media_url, fallback.imageUrl)),
      imageAlt: ensureString(row.media_alt, fallback.imageAlt),
      ctaLabel: ensureString(row.cta_label, fallback.ctaLabel),
      ctaHref: ensureString(row.cta_href, fallback.ctaHref),
      highlights:
        Array.isArray(payload.highlights) && payload.highlights.length
          ? payload.highlights.map((item) => ensureString(item))
          : fallback.highlights,
    };
  });
}

function mapNews(rows: CmsRow[], locale: Locale): NewsItem[] {
  if (!rows.length) {
    return fallbackBundles[locale].news;
  }

  return rows.map((row, index) => {
    const fallback = fallbackBundles[locale].news[index] ?? fallbackBundles[locale].news[0];

    return {
      id: rowId(row, "news"),
      slug: ensureString(row.slug, fallback.slug ?? `news-${index + 1}`),
      title: ensureString(row.title, fallback.title),
      excerpt: ensureString(row.excerpt, fallback.excerpt),
      body: ensureString(row.body, fallback.body),
      category: ensureString(row.category_name, fallback.category),
      imageUrl: resolvePublicMediaUrl(ensureString(row.media_url, fallback.imageUrl)),
      imageAlt: ensureString(row.media_alt, fallback.imageAlt),
      dateLabel: formatDateLabel(locale, row.published_at),
      featured: ensureBoolean(row.featured, fallback.featured),
    };
  });
}

function mapBranches(rows: CmsRow[], locale: Locale): BranchItem[] {
  if (!rows.length) {
    return fallbackBundles[locale].branches;
  }

  return rows.map((row, index) => {
    const fallback = fallbackBundles[locale].branches[index] ?? fallbackBundles[locale].branches[0];
    const slug = ensureString(row.slug, "branches");

    return {
      id: rowId(row, "branch"),
      title: ensureString(row.title, fallback.title),
      excerpt: ensureString(row.excerpt, fallback.excerpt),
      href: getRoute(locale, "branches") + `#${slug}`,
      icon: ensureString(row.icon_name, fallback.icon),
      metaLabel: ensureString(row.meta_label, fallback.metaLabel),
    };
  });
}

function mapFixtureGroups(rows: CmsRow[], locale: Locale): FixtureGroup[] {
  if (!rows.length) {
    return fallbackBundles[locale].fixtureGroups;
  }

  return rows.map((row, index) => {
    const fallback = fallbackBundles[locale].fixtureGroups[index] ?? fallbackBundles[locale].fixtureGroups[0];
    const payload = parsePayload<{ items?: FixtureItem[] }>(row.payload, {});

    return {
      id: rowId(row, "fixture"),
      title: ensureString(row.title, fallback.title),
      tabLabel: ensureString(row.tab_label, fallback.tabLabel),
      items:
        Array.isArray(payload.items) && payload.items.length
          ? payload.items.map((item, itemIndex) => ({
              id: ensureString(item.id, `${rowId(row, "fixture")}-${itemIndex}`),
              date: ensureString(item.date),
              time: ensureString(item.time),
              home: ensureString(item.home),
              away: ensureString(item.away),
              location: ensureString(item.location),
              note: ensureString(item.note ?? ""),
            }))
          : fallback.items,
    };
  });
}

function mapStandingGroups(rows: CmsRow[], locale: Locale): StandingGroup[] {
  if (!rows.length) {
    return fallbackBundles[locale].standingGroups;
  }

  return rows.map((row, index) => {
    const fallback = fallbackBundles[locale].standingGroups[index] ?? fallbackBundles[locale].standingGroups[0];
    const payload = parsePayload<{ columns?: string[]; rows?: string[][] }>(row.payload, {});

    return {
      id: rowId(row, "standing"),
      title: ensureString(row.title, fallback.title),
      tabLabel: ensureString(row.tab_label, fallback.tabLabel),
      columns:
        Array.isArray(payload.columns) && payload.columns.length
          ? payload.columns.map((column) => ensureString(column))
          : fallback.columns,
      rows:
        Array.isArray(payload.rows) && payload.rows.length
          ? payload.rows.map((line) =>
              Array.isArray(line) ? line.map((item) => ensureString(item)) : [],
            )
          : fallback.rows,
    };
  });
}

function mapSponsors(rows: CmsRow[], locale: Locale): Sponsor[] {
  if (!rows.length) {
    return fallbackBundles[locale].sponsors;
  }

  return rows.map((row, index) => {
    const fallback = fallbackBundles[locale].sponsors[index] ?? fallbackBundles[locale].sponsors[0];

    return {
      id: rowId(row, "sponsor"),
      title: ensureString(row.title, fallback.title),
      logoUrl: resolvePublicMediaUrl(ensureString(row.media_url, fallback.logoUrl)),
      websiteUrl: ensureString(row.website_url, fallback.websiteUrl),
    };
  });
}

function mapPageBlocks(rows: CmsRow[], locale: Locale): PageBlock[] {
  if (!rows.length) {
    return fallbackBundles[locale].pageBlocks;
  }

  return rows
    .map((row, index) => {
      const fallback =
        fallbackBundles[locale].pageBlocks[index] ?? fallbackBundles[locale].pageBlocks[0];
      const pageSlug =
        row.page_slug === "home" ||
        row.page_slug === "about" ||
        row.page_slug === "branches" ||
        row.page_slug === "media" ||
        row.page_slug === "contact"
          ? row.page_slug
          : fallback.pageSlug;

      return {
        id: rowId(row, "page"),
        slug: ensureString(row.slug, fallback.slug ?? `block-${index + 1}`),
        pageSlug,
        blockKey: ensureString(row.block_key, fallback.blockKey),
        title: ensureString(row.title, fallback.title),
        subtitle: ensureString(row.subtitle, fallback.subtitle),
        excerpt: ensureString(row.excerpt, fallback.excerpt),
        body: ensureString(row.body, fallback.body),
        ctaLabel: ensureString(row.cta_label, fallback.ctaLabel),
        ctaHref: ensureString(row.cta_href, fallback.ctaHref),
        imageUrl: resolvePublicMediaUrl(ensureString(row.media_url, fallback.imageUrl)),
        imageAlt: ensureString(row.media_alt, fallback.imageAlt),
        seoTitle: ensureString(row.seo_title, fallback.seoTitle),
        seoDescription: ensureString(row.seo_description, fallback.seoDescription),
        payload: parsePayload<PageBlockPayload>(row.payload, fallback.payload),
      };
    });
}

async function fetchBundle(locale: Locale): Promise<SiteBundle> {
  const client = getSupabaseClient();

  if (!client) {
    return fallbackBundles[locale];
  }

  const [settingsResponse, navResponse, heroResponse, newsResponse, branchResponse, fixtureResponse, standingResponse, sponsorResponse, blockResponse] =
    await Promise.all([
      client
        .from("site_settings")
        .select("*")
        .eq("locale", locale)
        .eq("status", "published")
        .order("sort_order", { ascending: true })
        .limit(1),
      client
        .from("site_navigation_items")
        .select("*")
        .eq("locale", locale)
        .eq("status", "published")
        .order("sort_order", { ascending: true }),
      client
        .from("site_hero_slides")
        .select("*")
        .eq("locale", locale)
        .eq("status", "published")
        .order("sort_order", { ascending: true })
        .order("published_at", { ascending: false }),
      client
        .from("site_news")
        .select("*")
        .eq("locale", locale)
        .eq("status", "published")
        .order("featured", { ascending: false })
        .order("sort_order", { ascending: true })
        .order("published_at", { ascending: false })
        .limit(4),
      client
        .from("site_branches")
        .select("*")
        .eq("locale", locale)
        .eq("status", "published")
        .order("sort_order", { ascending: true }),
      client
        .from("site_fixture_groups")
        .select("*")
        .eq("locale", locale)
        .eq("status", "published")
        .order("sort_order", { ascending: true }),
      client
        .from("site_standings_groups")
        .select("*")
        .eq("locale", locale)
        .eq("status", "published")
        .order("sort_order", { ascending: true }),
      client
        .from("site_sponsors")
        .select("*")
        .eq("locale", locale)
        .eq("status", "published")
        .order("sort_order", { ascending: true }),
      client
        .from("site_page_blocks")
        .select("*")
        .eq("locale", locale)
        .eq("status", "published")
        .order("sort_order", { ascending: true }),
    ]);

  const hasError = [
    settingsResponse.error,
    navResponse.error,
    heroResponse.error,
    newsResponse.error,
    branchResponse.error,
    fixtureResponse.error,
    standingResponse.error,
    sponsorResponse.error,
    blockResponse.error,
  ].some(Boolean);

  if (hasError) {
    return fallbackBundles[locale];
  }

  const settingsRow = settingsResponse.data?.[0] as CmsRow | undefined;

  return {
    locale,
    settings: settingsRow ? mapSettings(settingsRow, locale) : fallbackBundles[locale].settings,
    navigation: mapNavigation((navResponse.data ?? []) as CmsRow[], locale),
    heroSlides: mapHeroSlides((heroResponse.data ?? []) as CmsRow[], locale),
    news: mapNews((newsResponse.data ?? []) as CmsRow[], locale),
    branches: mapBranches((branchResponse.data ?? []) as CmsRow[], locale),
    fixtureGroups: mapFixtureGroups((fixtureResponse.data ?? []) as CmsRow[], locale),
    standingGroups: mapStandingGroups((standingResponse.data ?? []) as CmsRow[], locale),
    sponsors: mapSponsors((sponsorResponse.data ?? []) as CmsRow[], locale),
    pageBlocks: mapPageBlocks((blockResponse.data ?? []) as CmsRow[], locale),
  };
}

export function getRoute(locale: Locale, key: RouteKey) {
  return routes[locale][key];
}

export function isRouteActive(currentRoute: string, href: string) {
  if (href === "/" && currentRoute === "/") {
    return true;
  }

  if (href !== "/" && currentRoute.startsWith(href)) {
    return true;
  }

  return false;
}

export function formatCurrentDateLabel(locale: Locale) {
  return new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
}

export async function getSiteBundle(locale: Locale) {
  return unstable_cache(() => fetchBundle(locale), [`site-bundle-${locale}`], {
    tags: ["site", `site-${locale}`],
    revalidate: 300,
  })();
}

export async function getStaticPage(locale: Locale, slug: RouteKey): Promise<StaticPageData> {
  const bundle = await getSiteBundle(locale);
  const blocks = bundle.pageBlocks.filter((block) => block.pageSlug === slug);
  const hero =
    blocks.find((block) => block.blockKey === "hero") ??
    fallbackBundles[locale].pageBlocks.find(
      (block) => block.pageSlug === slug && block.blockKey === "hero",
    ) ??
    fallbackBundles[locale].pageBlocks[0];
  const seoBlock = blocks.find((block) => block.blockKey === "seo");
  const contentBlocks = blocks.filter((block) => block.id !== hero.id);

  return {
    slug,
    route: getRoute(locale, slug),
    headline:
      locale === "tr"
        ? slug === "about"
          ? "Kurumsal anlatim"
          : slug === "branches"
            ? "Program dili"
            : slug === "media"
              ? "Editorial katman"
              : "Iletisim akisi"
        : slug === "about"
          ? "Brand narrative"
          : slug === "branches"
            ? "Program language"
            : slug === "media"
              ? "Editorial layer"
              : "Contact flow",
    leadTitle:
      locale === "tr"
        ? "Panelde yonetilen bloklar, kamuya acik deneyimde sahici bir ritim uretir."
        : "CMS-managed blocks translate into a public experience with a deliberate civic rhythm.",
    leadCopy:
      locale === "tr"
        ? "Bu icerik akisi; kurumsal, medya, iletisim ve brans sayfalarinin ayni sistem diliyle buyumesini saglar."
        : "The same publishing language now scales across about, media, contact and branches without fragmenting the visual system.",
    hero,
    blocks: contentBlocks,
    seo: {
      title: seoBlock?.seoTitle || hero.seoTitle || bundle.settings.seoTitle,
      description:
        seoBlock?.seoDescription || hero.seoDescription || bundle.settings.seoDescription,
    },
  };
}

export async function generateSiteMetadata(locale: Locale, page: RouteKey): Promise<Metadata> {
  if (page === "home") {
    const bundle = await getSiteBundle(locale);

    return {
      title: bundle.settings.seoTitle,
      description: bundle.settings.seoDescription,
      openGraph: {
        title: bundle.settings.seoTitle,
        description: bundle.settings.seoDescription,
        images: [bundle.settings.seoImageUrl],
      },
      alternates: {
        canonical: getRoute(locale, "home"),
        languages: {
          tr: getRoute("tr", "home"),
          en: getRoute("en", "home"),
        },
      },
    };
  }

  const staticPage = await getStaticPage(locale, page);

  return {
    title: staticPage.seo.title,
    description: staticPage.seo.description,
    alternates: {
      canonical: staticPage.route,
      languages: {
        tr: getRoute("tr", page),
        en: getRoute("en", page),
      },
    },
  };
}
