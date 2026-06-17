insert into public.site_settings (
  locale,
  slug,
  status,
  sort_order,
  title,
  subtitle,
  excerpt,
  body,
  label,
  href,
  cta_label,
  cta_href,
  seo_title,
  seo_description,
  seo_image_url,
  payload,
  published_at
)
values
  (
    'tr',
    'global',
    'published',
    0,
    'Zeytinburnu Buz Akademi',
    '13 Haziran 2026 Cumartesi',
    'Zeytinburnu Buz Akademi, ilcenin buz sporlarini, salon programlarini ve genc sporcu gelisimini tek bir kurumsal vitrinde bulusturan yeni nesil belediye spor deneyimidir.',
    'Yeni web yapisi; vitrin icerigi, haberler, sponsorlar ve tanimlari panel uzerinden yonetilecek sekilde tasarlandi.',
    'Akademi Durumu',
    '/admin-panel',
    'Kayit takvimi',
    '/iletisim',
    'Zeytinburnu Buz Akademi',
    'Cift dilli, Supabase destekli Zeytinburnu Buz Akademi vitrin sitesi.',
    '/media/facility.jpg',
    '{
      "announcement": "2026 yaz sezonu acik · Programlar ve tanimlar panelden tek noktadan guncellenir.",
      "brandLabel": "Belediye spor merkezi",
      "secondaryCtaLabel": "Iletisime gec",
      "secondaryCtaHref": "/iletisim",
      "socialLinks": [
        { "label": "Instagram", "href": "https://instagram.com/zeytinburnubuzakademi" },
        { "label": "YouTube", "href": "https://youtube.com" },
        { "label": "Facebook", "href": "https://facebook.com" }
      ],
      "footerColumns": [
        {
          "title": "Adres",
          "type": "text",
          "lines": [
            { "label": "Zeytinburnu Buz Adasi ve Spor Merkezi" },
            { "label": "Kazlicesme Mah. 10. Yil Cad. Istanbul" }
          ]
        },
        {
          "title": "Baglantilar",
          "type": "link",
          "lines": [
            { "label": "Kurumsal", "href": "/kurumsal" },
            { "label": "Branslar", "href": "/branslar" },
            { "label": "Iletisim", "href": "/iletisim" }
          ]
        }
      ],
      "metrics": [
        { "value": "14+", "label": "aktif program" },
        { "value": "280+", "label": "ogrenci kapasitesi" },
        { "value": "7/7", "label": "gunluk operasyon" },
        { "value": "2", "label": "dil destegi" }
      ],
      "infoCards": [
        { "title": "Yonetilebilir vitrin", "copy": "Slider, haber ve tablolar panelden manuel kurulur." },
        { "title": "Ayni domain yapisi", "copy": "Public site kokte, yonetim paneli /admin-panel altinda kurgulanir." },
        { "title": "Supabase merkezli icerik", "copy": "Tum yayin verisi ve medya baglantilari yeni CMS tabanindan beslenir." },
        { "title": "Operasyon paneli korunur", "copy": "Spor okulu, finans ve sporcu ekranlari etkilenmeden calismaya devam eder." }
      ],
      "copyright": "© 2026 Zeytinburnu Buz Akademi. Tum haklari saklidir."
    }'::jsonb,
    timezone('utc', now())
  ),
  (
    'en',
    'global',
    'published',
    0,
    'Zeytinburnu Ice Academy',
    'Saturday, June 13, 2026',
    'The new public layer for Zeytinburnu Ice Academy combines ice programs, youth development and civic sports energy inside a sharper bilingual brand experience.',
    'This first rollout keeps the editorial surface, sponsors and navigation under CMS control while preserving the operational WordPress panel.',
    'Academy Status',
    '/admin-panel',
    'View programs',
    '/en/branches',
    'Zeytinburnu Ice Academy',
    'Bilingual public website powered by Supabase content models.',
    '/media/facility.jpg',
    '{
      "announcement": "Summer 2026 is live · Schedules and front-page modules are edited from a single CMS.",
      "brandLabel": "Municipal sports campus",
      "secondaryCtaLabel": "Contact us",
      "secondaryCtaHref": "/en/contact",
      "socialLinks": [
        { "label": "Instagram", "href": "https://instagram.com/zeytinburnubuzakademi" },
        { "label": "YouTube", "href": "https://youtube.com" },
        { "label": "Facebook", "href": "https://facebook.com" }
      ],
      "footerColumns": [
        {
          "title": "Address",
          "type": "text",
          "lines": [
            { "label": "Zeytinburnu Ice Island and Sports Center" },
            { "label": "Kazlicesme District, 10. Yil Avenue, Istanbul" }
          ]
        },
        {
          "title": "Navigation",
          "type": "link",
          "lines": [
            { "label": "About", "href": "/en/about" },
            { "label": "Branches", "href": "/en/branches" },
            { "label": "Contact", "href": "/en/contact" }
          ]
        }
      ],
      "metrics": [
        { "value": "14+", "label": "active programs" },
        { "value": "280+", "label": "student capacity" },
        { "value": "7/7", "label": "operational rhythm" },
        { "value": "2", "label": "language layers" }
      ],
      "infoCards": [
        { "title": "CMS-controlled front page", "copy": "Hero slides, editorial cards and standings are all manually curated." },
        { "title": "Same-domain setup", "copy": "The public site sits at root while operations stay under /admin-panel." },
        { "title": "Supabase-first content", "copy": "Every published layer is planned to flow from the new content backend." },
        { "title": "Operations remain intact", "copy": "Sports school, finance and athlete workflows keep their current admin logic." }
      ],
      "copyright": "© 2026 Zeytinburnu Ice Academy. All rights reserved."
    }'::jsonb,
    timezone('utc', now())
  )
on conflict (locale, slug) do update
set
  status = excluded.status,
  title = excluded.title,
  subtitle = excluded.subtitle,
  excerpt = excluded.excerpt,
  body = excluded.body,
  label = excluded.label,
  href = excluded.href,
  cta_label = excluded.cta_label,
  cta_href = excluded.cta_href,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description,
  seo_image_url = excluded.seo_image_url,
  payload = excluded.payload,
  published_at = excluded.published_at;

insert into public.site_navigation_items (locale, group_name, label, href, target_blank, status, sort_order, published_at)
values
  ('tr', 'primary', 'Anasayfa', '/', false, 'published', 1, timezone('utc', now())),
  ('tr', 'primary', 'Kurumsal', '/kurumsal', false, 'published', 2, timezone('utc', now())),
  ('tr', 'primary', 'Branslar', '/branslar', false, 'published', 3, timezone('utc', now())),
  ('tr', 'primary', 'Medya', '/medya', false, 'published', 4, timezone('utc', now())),
  ('tr', 'primary', 'Iletisim', '/iletisim', false, 'published', 5, timezone('utc', now())),
  ('en', 'primary', 'Home', '/en', false, 'published', 1, timezone('utc', now())),
  ('en', 'primary', 'About', '/en/about', false, 'published', 2, timezone('utc', now())),
  ('en', 'primary', 'Branches', '/en/branches', false, 'published', 3, timezone('utc', now())),
  ('en', 'primary', 'Media', '/en/media', false, 'published', 4, timezone('utc', now())),
  ('en', 'primary', 'Contact', '/en/contact', false, 'published', 5, timezone('utc', now()))
on conflict (locale, group_name, label) do update
set
  href = excluded.href,
  target_blank = excluded.target_blank,
  status = excluded.status,
  sort_order = excluded.sort_order,
  published_at = excluded.published_at;

insert into public.site_hero_slides (locale, slug, status, sort_order, title, subtitle, excerpt, label, cta_label, cta_href, media_url, media_alt, payload, published_at)
values
  (
    'tr',
    'ana-manset',
    'published',
    1,
    'Buzun temposu, sehrin yeni spor vitrini.',
    'Zeytinburnu Buz Akademi',
    'Referans ekran goruntulerindeki kurumsal ritmi koruyan bu ilk surum, gundem, puan tablosu ve program verisini tek katmanda toplar.',
    'Ana manset',
    'Programlari incele',
    '/branslar',
    '/media/facility.jpg',
    'Zeytinburnu spor tesisinden gorunum',
    '{ "highlights": ["Supabase CMS", "Cift dilli vitrin", "Ayni domain altinda panel"] }'::jsonb,
    timezone('utc', now())
  ),
  (
    'tr',
    'kis-kampi',
    'published',
    2,
    'Yas gruplarina ozel ritim ve program akisi',
    'Program omurgasi',
    'Brans, haber ve landing bloklari panelden ayri ayri yonetilmek uzere parcali hale getirildi.',
    'Kis kampi',
    'Detaylar',
    '/kurumsal',
    '/media/coach.jpg',
    'Akademi ekibinden portre',
    '{ "highlights": ["Manuel slider", "Kisa form icerik akisi"] }'::jsonb,
    timezone('utc', now())
  ),
  (
    'en',
    'lead-story',
    'published',
    1,
    'A sharper civic sports front built for the ice.',
    'Zeytinburnu Ice Academy',
    'The new public shell mirrors the editorial rhythm of the reference designs while pulling all published surface data from a Supabase-first model.',
    'Lead story',
    'Discover branches',
    '/en/branches',
    '/media/facility.jpg',
    'Sports facility interior',
    '{ "highlights": ["Supabase CMS", "Bilingual landing", "Same-domain admin flow"] }'::jsonb,
    timezone('utc', now())
  ),
  (
    'en',
    'season-opening',
    'published',
    2,
    'Training programs shaped around age groups and progression',
    'Program structure',
    'Hero slides, headlines and supporting modules are all built as isolated CMS resources for cleaner iteration.',
    'Season opening',
    'See more',
    '/en/about',
    '/media/coach.jpg',
    'Academy staff portrait',
    '{ "highlights": ["Manual sliders", "Fast editorial updates"] }'::jsonb,
    timezone('utc', now())
  )
on conflict (locale, slug) do update
set
  status = excluded.status,
  sort_order = excluded.sort_order,
  title = excluded.title,
  subtitle = excluded.subtitle,
  excerpt = excluded.excerpt,
  label = excluded.label,
  cta_label = excluded.cta_label,
  cta_href = excluded.cta_href,
  media_url = excluded.media_url,
  media_alt = excluded.media_alt,
  payload = excluded.payload,
  published_at = excluded.published_at;

insert into public.site_news (locale, slug, status, sort_order, category_name, featured, title, excerpt, body, media_url, media_alt, seo_title, seo_description, published_at)
values
  ('tr', 'yaz-kayit-akisi', 'published', 1, 'Duyuru', true, 'Yaz sezonu kayit akisi icin yeni program penceresi acildi', 'Ana sayfa artik haberleri editorial kart yapisiyla sunuyor; tarih, kategori ve ozet alanlari Supabase kaydindan geliyor.', '', '/media/facility.jpg', 'Spor tesisinden gorunum', 'Yaz sezonu kayit akisi', 'Yaz donemi duyurusu ve yeni editorial akıs.', timezone('utc', now())),
  ('tr', 'manuel-program-bloklari', 'published', 2, 'Yonetim', false, 'Buz sporlarinda haftalik takvim artik manuel bloklar uzerinden yonetiliyor', 'Yaklasan program alaninda istendigi kadar tablo ve fixture grubu panelden eklenebilecek.', '', '/media/academy-mark.png', 'Akademi amblemi', '', '', timezone('utc', now() - interval '2 day')),
  ('tr', 'cift-dilli-site-yapisi', 'published', 3, 'Teknoloji', false, 'Cift dilli site yapisi ile uluslararasi etkinlik akisi hazir', 'TR ve EN icerikler ayni CMS katmanindan locale bazli okunuyor; yayin filtresi sadece published kayitlari gosterecek.', '', '/media/coach.jpg', 'Akademi ekibinden portre', '', '', timezone('utc', now() - interval '4 day')),
  ('tr', 'sponsor-seridi-ve-footer', 'published', 4, 'Arayuz', false, 'Sponsor seridi ve footer yapisi artik bagimsiz bilesenler olarak tasarlandi', 'Karanlik footer, adres, baglantilar ve yonetim paneline hizli gecis icin yeniden duzenlendi.', '', '/media/elite-kids.png', 'Program logosu', '', '', timezone('utc', now() - interval '5 day')),
  ('en', 'summer-enrollment-window', 'published', 1, 'Announcement', true, 'Summer enrollment window now lives inside a manually curated editorial front', 'Stories, dates and cover images are rendered from the same content layer that will power the final public rollout.', '', '/media/facility.jpg', 'Facility view', 'Summer enrollment window', 'Editorial front and enrollment announcement.', timezone('utc', now())),
  ('en', 'schedule-modules-ready', 'published', 2, 'System', false, 'Upcoming schedule modules are now ready for manual fixture group management', 'The right rail is designed around editable tabs for programs, matches and quick scoreboard snapshots.', '', '/media/academy-mark.png', 'Academy badge', '', '', timezone('utc', now() - interval '2 day')),
  ('en', 'locale-driven-publishing', 'published', 3, 'Platform', false, 'Locale-driven publishing is already planned for both Turkish and English routes', 'Only published rows should ever reach the public surface, keeping each landing page clean and deterministic.', '', '/media/coach.jpg', 'Staff portrait', '', '', timezone('utc', now() - interval '4 day')),
  ('en', 'footer-navigation-modules', 'published', 4, 'Design', false, 'Footer, sponsor belt and navigation are now designed as reusable publishing modules', 'The interface avoids dashboard clutter and instead behaves like a deliberate civic poster translated into web form.', '', '/media/elite-kids.png', 'Program logo', '', '', timezone('utc', now() - interval '5 day'))
on conflict (locale, slug) do update
set
  status = excluded.status,
  sort_order = excluded.sort_order,
  category_name = excluded.category_name,
  featured = excluded.featured,
  title = excluded.title,
  excerpt = excluded.excerpt,
  body = excluded.body,
  media_url = excluded.media_url,
  media_alt = excluded.media_alt,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description,
  published_at = excluded.published_at;

insert into public.site_branches (locale, slug, status, sort_order, title, excerpt, body, icon_name, meta_label, cta_label, cta_href, media_url, media_alt, published_at)
values
  ('tr', 'buz-pateni', 'published', 1, 'Buz pateni', 'Temel kayma, ritim ve buz ustu koordinasyon.', '', 'BP', '5-14 yas', 'Incele', '/branslar', '/media/facility.jpg', 'Brans gorseli', timezone('utc', now())),
  ('tr', 'hokey-gelisim', 'published', 2, 'Hokey gelisim', 'Yetenek gelisimi, hizli karar ve takim oyunu.', '', 'HK', 'U12 · U16', 'Incele', '/branslar', '/media/academy-mark.png', 'Brans gorseli', timezone('utc', now())),
  ('tr', 'kuvvet-kondisyon', 'published', 3, 'Kuvvet & kondisyon', 'Buz disi performans ve dengeli fiziksel hazirlik.', '', 'KC', 'Hafta ici', 'Incele', '/branslar', '/media/facility.jpg', 'Brans gorseli', timezone('utc', now())),
  ('tr', 'mini-akademi', 'published', 4, 'Mini akademi', 'Cocuklar icin oyun tabanli spora giris kurgusu.', '', 'MA', 'Baslangic', 'Incele', '/branslar', '/media/coach.jpg', 'Brans gorseli', timezone('utc', now())),
  ('en', 'figure-skating', 'published', 1, 'Figure skating', 'Foundations, rhythm and ice balance.', '', 'FS', 'Ages 5-14', 'Explore', '/en/branches', '/media/facility.jpg', 'Branch visual', timezone('utc', now())),
  ('en', 'hockey-development', 'published', 2, 'Hockey development', 'Decision speed, structure and team play.', '', 'HK', 'U12 · U16', 'Explore', '/en/branches', '/media/academy-mark.png', 'Branch visual', timezone('utc', now())),
  ('en', 'strength-lab', 'published', 3, 'Strength lab', 'Off-ice performance and athletic balance.', '', 'SL', 'Weekdays', 'Explore', '/en/branches', '/media/facility.jpg', 'Branch visual', timezone('utc', now())),
  ('en', 'mini-academy', 'published', 4, 'Mini academy', 'Game-based entry point for younger athletes.', '', 'MA', 'Starter path', 'Explore', '/en/branches', '/media/coach.jpg', 'Branch visual', timezone('utc', now()))
on conflict (locale, slug) do update
set
  status = excluded.status,
  sort_order = excluded.sort_order,
  title = excluded.title,
  excerpt = excluded.excerpt,
  icon_name = excluded.icon_name,
  meta_label = excluded.meta_label,
  cta_label = excluded.cta_label,
  cta_href = excluded.cta_href,
  media_url = excluded.media_url,
  media_alt = excluded.media_alt,
  published_at = excluded.published_at;

insert into public.site_fixture_groups (locale, slug, status, sort_order, title, tab_label, season_label, body, payload, published_at)
values
  ('tr', 'haftalik-program', 'published', 1, 'Haftalik program', 'Buz Pateni', '2026 yaz', '', '{ "items": [ { "id": "fx1", "date": "17 Haziran 2026", "time": "18:30", "home": "Baslangic grubu", "away": "Hiz calismasi", "location": "Buz pisti A", "note": "Kayit acik" }, { "id": "fx2", "date": "18 Haziran 2026", "time": "19:15", "home": "Mini akademi", "away": "Serbest kayis", "location": "Buz pisti B" } ] }'::jsonb, timezone('utc', now())),
  ('tr', 'takim-programi', 'published', 2, 'Takim programi', 'Hokey', '2026 yaz', '', '{ "items": [ { "id": "fx3", "date": "19 Haziran 2026", "time": "20:00", "home": "U16 taktik", "away": "Scrimmage", "location": "Buz pisti A", "note": "Kadro duyurusu panelden" }, { "id": "fx4", "date": "21 Haziran 2026", "time": "11:30", "home": "Kaleci kampi", "away": "Kuvvet devresi", "location": "Kondisyon salonu" } ] }'::jsonb, timezone('utc', now())),
  ('en', 'weekly-schedule', 'published', 1, 'Weekly schedule', 'Figure Skating', 'Summer 2026', '', '{ "items": [ { "id": "en-fx1", "date": "June 17, 2026", "time": "18:30", "home": "Beginner group", "away": "Speed drills", "location": "Ice Hall A", "note": "Registration open" }, { "id": "en-fx2", "date": "June 18, 2026", "time": "19:15", "home": "Mini academy", "away": "Free skating", "location": "Ice Hall B" } ] }'::jsonb, timezone('utc', now())),
  ('en', 'team-schedule', 'published', 2, 'Team schedule', 'Hockey', 'Summer 2026', '', '{ "items": [ { "id": "en-fx3", "date": "June 19, 2026", "time": "20:00", "home": "U16 tactics", "away": "Scrimmage", "location": "Ice Hall A", "note": "Roster pushed from panel" }, { "id": "en-fx4", "date": "June 21, 2026", "time": "11:30", "home": "Goalie camp", "away": "Strength circuit", "location": "Performance room" } ] }'::jsonb, timezone('utc', now()))
on conflict (locale, slug) do update
set
  status = excluded.status,
  sort_order = excluded.sort_order,
  title = excluded.title,
  tab_label = excluded.tab_label,
  season_label = excluded.season_label,
  payload = excluded.payload,
  published_at = excluded.published_at;

insert into public.site_standings_groups (locale, slug, status, sort_order, title, tab_label, season_label, body, payload, published_at)
values
  ('tr', 'puan-buz-pateni', 'published', 1, 'Puan durumu', 'Buz Pateni', '2026 yaz', '', '{ "columns": ["Sira", "Takim", "O", "G", "P"], "rows": [ ["1", "ZBA Elite", "9", "8", "24"], ["2", "Galata Genclik", "9", "7", "21"], ["3", "Istanbul Buz", "9", "5", "15"], ["4", "Marmara Stars", "9", "4", "12"] ] }'::jsonb, timezone('utc', now())),
  ('tr', 'puan-hokey', 'published', 2, 'Puan durumu', 'Hokey', '2026 yaz', '', '{ "columns": ["Sira", "Takim", "O", "G", "P"], "rows": [ ["1", "ZBA U16", "7", "6", "18"], ["2", "Anadolu Ice", "7", "5", "15"], ["3", "Sahil Bulls", "7", "4", "12"], ["4", "Kent Arena", "7", "2", "6"] ] }'::jsonb, timezone('utc', now())),
  ('en', 'standings-figure-skating', 'published', 1, 'Standings', 'Figure Skating', 'Summer 2026', '', '{ "columns": ["Pos", "Club", "P", "W", "Pts"], "rows": [ ["1", "ZIA Elite", "9", "8", "24"], ["2", "Galata Youth", "9", "7", "21"], ["3", "Istanbul Ice", "9", "5", "15"], ["4", "Marmara Stars", "9", "4", "12"] ] }'::jsonb, timezone('utc', now())),
  ('en', 'standings-hockey', 'published', 2, 'Standings', 'Hockey', 'Summer 2026', '', '{ "columns": ["Pos", "Club", "P", "W", "Pts"], "rows": [ ["1", "ZIA U16", "7", "6", "18"], ["2", "Anatolia Ice", "7", "5", "15"], ["3", "Shore Bulls", "7", "4", "12"], ["4", "City Arena", "7", "2", "6"] ] }'::jsonb, timezone('utc', now()))
on conflict (locale, slug) do update
set
  status = excluded.status,
  sort_order = excluded.sort_order,
  title = excluded.title,
  tab_label = excluded.tab_label,
  season_label = excluded.season_label,
  payload = excluded.payload,
  published_at = excluded.published_at;

insert into public.site_sponsors (locale, slug, status, sort_order, title, website_url, media_url, media_alt, published_at)
values
  ('tr', 'zeytinburnu-akademi', 'published', 1, 'Zeytinburnu Akademi', 'https://zeytinburnubuzakademi.com', '/media/academy-mark.png', 'Akademi isareti', timezone('utc', now())),
  ('tr', 'elite-kids', 'published', 2, 'Elite Kids', 'https://zeytinburnubuzakademi.com', '/media/elite-kids.png', 'Elite Kids logosu', timezone('utc', now())),
  ('tr', 'istanbul-spor-kampusu', 'published', 3, 'Istanbul Spor Kampusu', 'https://zeytinburnubuzakademi.com', '', 'Metin sponsor', timezone('utc', now())),
  ('en', 'zeytinburnu-academy', 'published', 1, 'Zeytinburnu Academy', 'https://zeytinburnubuzakademi.com', '/media/academy-mark.png', 'Academy mark', timezone('utc', now())),
  ('en', 'elite-kids', 'published', 2, 'Elite Kids', 'https://zeytinburnubuzakademi.com', '/media/elite-kids.png', 'Elite Kids logo', timezone('utc', now())),
  ('en', 'istanbul-sports-campus', 'published', 3, 'Istanbul Sports Campus', 'https://zeytinburnubuzakademi.com', '', 'Text sponsor', timezone('utc', now()))
on conflict (locale, slug) do update
set
  status = excluded.status,
  sort_order = excluded.sort_order,
  title = excluded.title,
  website_url = excluded.website_url,
  media_url = excluded.media_url,
  media_alt = excluded.media_alt,
  published_at = excluded.published_at;

insert into public.site_page_blocks (locale, page_slug, slug, block_key, status, sort_order, title, subtitle, excerpt, body, cta_label, cta_href, media_url, media_alt, seo_title, seo_description, payload, published_at)
values
  ('tr', 'home', 'about-highlight', 'about-highlight', 'published', 1, 'Mimari vurgu', 'Kurum hafizasini tasiyan yeni dijital cephe.', '', 'Bu poster bolumu, referans sitelerdeki kurumsal agirligi korurken; yeni frontend, Supabase schema ve panel entegrasyonunu tek hikayede birlestirir.', 'Kurumsal detay', '/kurumsal', '/media/facility.jpg', 'Tesis goruntusu', '', '', '{ "metrics": [ { "value": "14+", "label": "aktif program" }, { "value": "280+", "label": "ogrenci kapasitesi" }, { "value": "7/7", "label": "gunluk operasyon" } ] }'::jsonb, timezone('utc', now())),
  ('tr', 'about', 'hero', 'hero', 'published', 1, 'Kurumsal', 'Tesis, ritim ve icerik altyapisini ayni anlatida birlestiren yeni vitrin.', '', 'Kurumsal sayfa; kurum dili, spor merkezi anlatisi ve yonetim paneli ile olan iliskiyi daha net bir ritimle aciklar.', 'Iletisime gec', '/iletisim', '/media/facility.jpg', 'Kurumsal tesis goruntusu', 'Kurumsal | Zeytinburnu Buz Akademi', 'Kurumsal hikaye, tasarim ve sistem altyapisi.', '{ "metrics": [ { "value": "14+", "label": "aktif program" }, { "value": "280+", "label": "ogrenci kapasitesi" }, { "value": "7/7", "label": "gunluk operasyon" }, { "value": "2", "label": "dil destegi" } ], "cards": [ { "title": "Yonetilebilir vitrin", "copy": "Slider, haber ve tablolar panelden manuel kurulur." }, { "title": "Ayni domain yapisi", "copy": "Public site kokte, yonetim paneli /admin-panel altinda kurgulanir." }, { "title": "Supabase merkezli icerik", "copy": "Tum yayin verisi ve medya baglantilari yeni CMS tabanindan beslenir." }, { "title": "Operasyon paneli korunur", "copy": "Spor okulu, finans ve sporcu ekranlari etkilenmeden calismaya devam eder." } ] }'::jsonb, timezone('utc', now())),
  ('tr', 'about', 'story', 'story', 'published', 2, 'Yeni yapinin omurgasi', 'Tasarim, operasyon paneline saygili bir gecisle kuruluyor.', '', 'WordPress icindeki mevcut sporcu, finans ve okul operasyonlari aynen korunurken; public katman Next.js uzerine tasinacak sekilde parcali ve kontrollu bir yapida tasarlandi.', '', '', '/media/academy-mark.png', 'Marka isareti', '', '', '{ "list": [ "Ayni domainde kok site + /admin-panel kurgusu", "Supabase tabanli yayin verisi ve medya baglantilari", "Locale bazli, sadece published kayitlari okuyan vitrin" ] }'::jsonb, timezone('utc', now())),
  ('tr', 'branches', 'hero', 'hero', 'published', 1, 'Branslar', 'Buz sporlarindan genisleyen program evreni.', '', 'Brans sayfasi, ana vitrindeki kartlarin derinlesmis versiyonu gibi davranir ve her programin odagini sade bloklar halinde aciklar.', 'Kayit takvimi', '/iletisim', '/media/facility.jpg', 'Brans anlatimi icin tesis goruntusu', 'Branslar | Zeytinburnu Buz Akademi', 'Brans ve program omurgasinin detay sayfasi.', '{ "metrics": [ { "value": "5", "label": "one cikan alan" }, { "value": "12", "label": "haftalik seans" }, { "value": "3", "label": "yas segmenti" }, { "value": "1", "label": "ortak CMS akisi" } ], "cards": [ { "title": "Buz pateni", "copy": "Teknik, akicilik ve temel denge." }, { "title": "Hokey", "copy": "Takim oyunu ve karar hizi." }, { "title": "Mini akademi", "copy": "Spora giris ve koordinasyon." } ] }'::jsonb, timezone('utc', now())),
  ('tr', 'media', 'hero', 'hero', 'published', 1, 'Medya', 'Haber, galeri ve sponsor alanlari icin tek editoryal hat.', '', 'Medya sayfasi haber ritmini, galeriyi ve sponsor alanlarini ayni tasarim sisteminde toplar.', 'Yayin akisina don', '/', '/media/academy-mark.png', 'Medya sembolu', 'Medya | Zeytinburnu Buz Akademi', 'Haber ve medya bloklarinin vitrini.', '{ "cards": [ { "title": "Yonetilebilir vitrin", "copy": "Slider, haber ve tablolar panelden manuel kurulur." }, { "title": "Ayni domain yapisi", "copy": "Public site kokte, yonetim paneli /admin-panel altinda kurgulanir." }, { "title": "Supabase merkezli icerik", "copy": "Tum yayin verisi ve medya baglantilari yeni CMS tabanindan beslenir." } ] }'::jsonb, timezone('utc', now())),
  ('tr', 'contact', 'hero', 'hero', 'published', 1, 'Iletisim', 'Kayit, is birlikleri ve saha programi icin tek temas noktasi.', '', 'Iletisim sayfasi, footer bilgisini tekrar etmez; daha net, operasyonel ve yonlendirici bir kontak deneyimi sunar.', 'Kayit formu', '/admin-panel', '/media/coach.jpg', 'Iletisim sayfasi gorseli', 'Iletisim | Zeytinburnu Buz Akademi', 'Kayit ve iletisim akislari icin kontak sayfasi.', '{ "cards": [ { "title": "Telefon", "copy": "+90 212 000 00 00" }, { "title": "E-posta", "copy": "iletisim@zeytinburnubuzakademi.com" }, { "title": "Adres", "copy": "Kazlicesme, Zeytinburnu, Istanbul" } ] }'::jsonb, timezone('utc', now())),
  ('en', 'home', 'about-highlight', 'about-highlight', 'published', 1, 'System posture', 'A civic sports identity translated into a cleaner digital front.', '', 'This poster section ties the reference mood to the actual engineering direction: a deliberate public front, Supabase-backed content and a preserved operations core.', 'About the academy', '/en/about', '/media/facility.jpg', 'Facility view', '', '', '{ "metrics": [ { "value": "14+", "label": "active programs" }, { "value": "280+", "label": "student capacity" }, { "value": "7/7", "label": "operational rhythm" } ] }'::jsonb, timezone('utc', now())),
  ('en', 'about', 'hero', 'hero', 'published', 1, 'About', 'A new public surface built around the facility, the rhythm and the content backbone.', '', 'The about page explains the transition story: stronger publishing design on the front, stable operational workflows in the background.', 'Get in touch', '/en/contact', '/media/facility.jpg', 'Facility view', 'About | Zeytinburnu Ice Academy', 'Brand story, design direction and systems overview.', '{ "metrics": [ { "value": "14+", "label": "active programs" }, { "value": "280+", "label": "student capacity" }, { "value": "7/7", "label": "operational rhythm" }, { "value": "2", "label": "language layers" } ], "cards": [ { "title": "CMS-controlled front page", "copy": "Hero slides, editorial cards and standings are all manually curated." }, { "title": "Same-domain setup", "copy": "The public site sits at root while operations stay under /admin-panel." }, { "title": "Supabase-first content", "copy": "Every published layer is planned to flow from the new content backend." }, { "title": "Operations remain intact", "copy": "Sports school, finance and athlete workflows keep their current admin logic." } ] }'::jsonb, timezone('utc', now())),
  ('en', 'about', 'story', 'story', 'published', 2, 'Architecture that respects the current operations stack', '', '', 'The existing athlete, finance and sports school workflows stay where they are. Only the public presentation layer is rebuilt and connected to a new content backend.', '', '', '/media/academy-mark.png', 'Academy mark', '', '', '{ "list": [ "Same domain, split responsibilities", "Supabase-powered publishing data", "Locale-aware, published-only public reads" ] }'::jsonb, timezone('utc', now())),
  ('en', 'branches', 'hero', 'hero', 'published', 1, 'Branches', 'A disciplined program matrix built around ice, strength and youth development.', '', 'The branches page acts as the deeper layer of the homepage ribbon, showing how each discipline can be curated as a separate content unit.', 'View schedule', '/en/contact', '/media/facility.jpg', 'Branches visual', 'Branches | Zeytinburnu Ice Academy', 'Detailed view of the academy program structure.', '{ "metrics": [ { "value": "5", "label": "featured lanes" }, { "value": "12", "label": "weekly sessions" }, { "value": "3", "label": "age tiers" }, { "value": "1", "label": "shared CMS flow" } ], "cards": [ { "title": "Figure skating", "copy": "Technique, glide and core balance." }, { "title": "Hockey", "copy": "Collective rhythm and competitive speed." }, { "title": "Mini academy", "copy": "Play-led first contact with sport." } ] }'::jsonb, timezone('utc', now())),
  ('en', 'media', 'hero', 'hero', 'published', 1, 'Media', 'Editorial cards, galleries and sponsor modules sharing the same system language.', '', 'The media route expands the homepage news layer into a cleaner narrative surface without turning the interface into a portal full of noise.', 'Back to stories', '/en', '/media/academy-mark.png', 'Media symbol', 'Media | Zeytinburnu Ice Academy', 'News and media modules for the public site.', '{ "cards": [ { "title": "CMS-controlled front page", "copy": "Hero slides, editorial cards and standings are all manually curated." }, { "title": "Same-domain setup", "copy": "The public site sits at root while operations stay under /admin-panel." }, { "title": "Supabase-first content", "copy": "Every published layer is planned to flow from the new content backend." } ] }'::jsonb, timezone('utc', now())),
  ('en', 'contact', 'hero', 'hero', 'published', 1, 'Contact', 'One direct channel for enrollment, partnerships and public schedule coordination.', '', 'The contact page is meant to stay practical and operational, separating itself from the footer and acting like a sharper handoff point.', 'Registration flow', '/admin-panel', '/media/coach.jpg', 'Contact visual', 'Contact | Zeytinburnu Ice Academy', 'Contact route for enrollment and coordination flows.', '{ "cards": [ { "title": "Phone", "copy": "+90 212 000 00 00" }, { "title": "Email", "copy": "contact@zeytinburnuiceacademy.com" }, { "title": "Address", "copy": "Kazlicesme, Zeytinburnu, Istanbul" } ] }'::jsonb, timezone('utc', now()))
on conflict (locale, page_slug, slug) do update
set
  block_key = excluded.block_key,
  status = excluded.status,
  sort_order = excluded.sort_order,
  title = excluded.title,
  subtitle = excluded.subtitle,
  excerpt = excluded.excerpt,
  body = excluded.body,
  cta_label = excluded.cta_label,
  cta_href = excluded.cta_href,
  media_url = excluded.media_url,
  media_alt = excluded.media_alt,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description,
  payload = excluded.payload,
  published_at = excluded.published_at;
