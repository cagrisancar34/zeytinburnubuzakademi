# Website Rollout

Bu repo artik ayni domainde hem public siteyi hem de Supabase-auth'lu yeni admin paneli calistirir:

- `https://zeytinburnubuzakademi.com/` Next.js public site
- `https://zeytinburnubuzakademi.com/admin-panel` Next.js + Supabase operasyon paneli
- `https://zeytinburnubuzakademi.com/akademi-panel` legacy alias, 308 ile `/admin-panel` rotasina duser

WordPress origin gecis suresince yalnizca acikca izin verilen `/wp-*` endpoint'leri icin tutulur. Public CMS ve yeni operasyon yazma akisi WordPress uzerinden degil, `web/` uygulamasi uzerinden calisir.

## 1. Supabase kurulumu

Migration'lari proje ortaminda uygula:

```bash
supabase db push
```

Beklenen ana tablo gruplari:

- Public CMS: `site_settings`, `site_navigation_items`, `site_hero_slides`, `site_news`, `site_branches`, `site_fixture_groups`, `site_standings_groups`, `site_sponsors`, `site_page_blocks`
- Operasyon: `clubs`, `program_categories`, `staff`, `athletes`, `profiles`, `lessons`, `sessions`, `attendance`, `fee_items`, `payments`, `revenues`, `expenses`, `legacy_import_map`

Beklenen bucket'lar:

- `website-media`
- `operations-media`

CMS seed verisi migration ile gelir; baslangic icerigi olarak korunur.

## 2. Web env ayarlari

`/Users/spor/Local Sites/zeytinburnu-buz-akademi2/web/.env.local`

```env
NEXT_PUBLIC_SITE_URL=https://zeytinburnubuzakademi.com
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
WEBSITE_REVALIDATE_SECRET=LONG_RANDOM_SECRET

# Sadece import, medya tasima ve profil yukseltme scriptleri icin:
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
```

Uretim build dogrulamasi:

```bash
cd web
npm install
npm run lint
npm run build
```

## 3. Supabase Auth ayarlari

Supabase dashboard icinde:

- `Authentication -> URL Configuration -> Site URL`
  `https://zeytinburnubuzakademi.com`
- `Redirect URLs`
  `https://zeytinburnubuzakademi.com/auth/callback`
- Local gelistirme icin:
  `http://localhost:3000/**`

Ilk yonetici hesabi icin iki yol vardir:

1. Kullanici Supabase Auth tarafinda metadata ile olusturulur:

```json
{
  "role": "admin",
  "finance_access": "write",
  "locale": "tr"
}
```

2. Kullanici once normal sekilde olusturulur, sonra profil yukseltilir:

```bash
cd web
npm run promote:admin -- --email yonetim@alanadi.com
```

Dry-run:

```bash
cd web
npm run promote:admin -- --email yonetim@alanadi.com --dry-run
```

`profiles` kaydi `handle_new_auth_user()` trigger'i ile otomatik acilir; promote script'i bu kaydi `admin/write` seviyesine cikarir.

## 4. Legacy veri aktarimi

WordPress verisini Supabase'e tek seferlik aktar:

```bash
cd web
npm run import:wordpress:dry
npm run import:wordpress
```

WordPress upload medyasini tasimak icin:

```bash
cd web
npm run migrate:media -- --dry-run
npm run migrate:media -- --source-dir ../app/public/wp-content/uploads
```

Import sonrasi karsilastirilacak ana alanlar:

- kulup sayisi
- personel sayisi
- sporcu sayisi
- ders ve seans toplamlari
- yoklama kayitlari
- odeme, gelir ve gider toplamlari
- bucket altindaki medya URL'lerinin erisilebilir olmasi

## 5. Same-domain routing

Ornek reverse proxy:

- [production-split-proxy.conf.example](/Users/spor/Local%20Sites/zeytinburnu-buz-akademi2/conf/nginx/production-split-proxy.conf.example)

Beklenen trafik akisi:

- `/`, `/en`, `/kurumsal`, `/branslar`, `/medya`, `/iletisim`, `/admin-panel`, `/login`, `/logout`, `/reset-password`, `/auth/callback`, `/api/revalidate`, `/studio` Next.js uygulamasina gider
- yalnizca `/wp-admin`, `/wp-login.php`, `/wp-cron.php`, `/wp-json`, `/wp-content`, `/wp-includes`, `/xmlrpc.php` WordPress origin'ine gider
- `/akademi-panel` ve alt yollar 308 ile `/admin-panel` altina tasinir

Cloudflare Workers dagitimi:

- `web/` icindeki `zeytinburnu-buz-akademi-public` Worker public site ve admin paneli servis eder
- `gateway/` icindeki `zeytinburnu-buz-akademi-gateway` Worker zone'a gelen trafigi ayristirir
- `gateway` yalnizca acikca tanimli WordPress yollarinda `fetch(request)` ile origin'e gider
- diger tum rotalarda service binding ile `PUBLIC_SITE` Worker'ini cagirir

Cutover oncesi Cloudflare tarafinda:

- apex ve `www` DNS kayitlari proxied olmali
- zone durumu `active` olmali
- nameserver delegasyonu Cloudflare'a donmus olmali

## 6. Deploy sirasi

1. `web` Worker'i deploy et
2. `gateway` Worker'i deploy et
3. smoke testleri calistir

Ornek komutlar:

```bash
cd web
npm run deploy
```

```bash
cd gateway
npx wrangler deploy
```

Rollback gerekiyorsa `gateway/src/index.ts` icinde `/admin-panel` davranisini tekrar WordPress passthrough modeline al ve `gateway` Worker'ini yeniden deploy et.

## 7. Publish sonrasi kontrol

- `/` Turkce published icerigi gosteriyor mu
- `/en` Ingilizce published icerigi gosteriyor mu
- anonim kullanici `/admin-panel` isteginde `/login?next=%2Fadmin-panel` akisina dusuyor mu
- admin rolu `/admin-panel/site` ekranini acabiliyor mu
- admin olmayan kullanici `/admin-panel/site` icin yetki hatasi veya redirect aliyor mu
- operasyon ekranlari RLS'e uygun veri gosterebiliyor mu
- CMS kaydi sonrasi public rota icerigi guncelleniyor mu
- `/akademi-panel` 308 ile yeni panele gidiyor mu
- yalnizca tanimli `/wp-*` yollar WordPress origin'ine dusuyor mu
