import Link from "next/link";
import { ArrowLeft, KeyRound, ShieldCheck } from "lucide-react";

import { loginAction } from "@/app/auth/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { sanitizeNextPath } from "@/lib/auth";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function getSingleValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const resolvedSearchParams = await searchParams;
  const next = sanitizeNextPath(getSingleValue(resolvedSearchParams.next), "/admin-panel");
  const error = getSingleValue(resolvedSearchParams.error);
  const message = getSingleValue(resolvedSearchParams.message);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(13,71,161,0.16),_transparent_28rem),linear-gradient(180deg,#07111d_0%,#0a1728_38%,#eef2f7_38%,#eef2f7_100%)] px-4 py-10 sm:px-6">
      <div className="mx-auto grid w-[min(1080px,100%)] gap-8 lg:grid-cols-[minmax(0,0.94fr)_minmax(360px,0.7fr)]">
        <section className="grid content-start gap-6 text-white lg:pt-8">
          <Badge className="w-fit border-white/10 bg-white/10 text-white" variant="outline">
            Supabase Auth
          </Badge>
          <div className="grid gap-4">
            <h1 className="max-w-3xl font-[family-name:var(--font-display)] text-6xl uppercase leading-[0.9] tracking-[0.04em] sm:text-7xl">
              /admin-panel artik korumali girisle calisiyor.
            </h1>
            <p className="max-w-2xl text-base leading-8 text-slate-300">
              WordPress paneline acik baglanti yerine, Next.js icindeki Supabase session akisi
              devrede. Roller `admin`, `antrenor` ve `sporcu` olarak ayriliyor.
            </p>
          </div>

          <div className="grid gap-4 rounded-[30px] border border-white/10 bg-white/8 p-5 backdrop-blur">
            <div className="flex items-start gap-4">
              <ShieldCheck className="mt-1 size-5 text-primary" />
              <div>
                <p className="font-semibold text-white">RLS tabanli veri erisimi</p>
                <p className="mt-1 text-sm leading-7 text-slate-300">
                  Yazma islemleri browser’dan service role kullanmadan, session dogrulayan server
                  action uzerinden ilerler.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <KeyRound className="mt-1 size-5 text-primary" />
              <div>
                <p className="font-semibold text-white">Sifre sifirlama ve logout akisi hazir</p>
                <p className="mt-1 text-sm leading-7 text-slate-300">
                  Supabase Auth callback’i `/auth/callback` uzerinden oturumu devam ettirir.
                </p>
              </div>
            </div>
          </div>

          <Link className="inline-flex items-center gap-2 text-sm font-semibold text-slate-200 hover:text-white" href="/">
            <ArrowLeft className="size-4" />
            Public siteye don
          </Link>
        </section>

        <Card className="rounded-[34px] border border-border/70 bg-white/92 shadow-[0_34px_90px_-48px_rgba(15,23,42,0.45)]">
          <CardHeader className="gap-3">
            <Badge className="w-fit" variant="outline">
              Giris
            </Badge>
            <CardTitle className="font-[family-name:var(--font-display)] text-4xl uppercase tracking-[0.05em]">
              Yonetim oturumu
            </CardTitle>
            <CardDescription>
              Yetkili hesap ile giris yapin. Giris sonrasi yonlendirme: <code>{next}</code>
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            {error ? (
              <div className="rounded-[22px] border border-destructive/20 bg-destructive/8 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            ) : null}
            {message ? (
              <div className="rounded-[22px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                {message}
              </div>
            ) : null}

            <form action={loginAction} className="grid gap-5">
              <input name="next" type="hidden" value={next} />

              <div className="grid gap-2">
                <Label htmlFor="email">E-posta</Label>
                <Input autoComplete="email" id="email" name="email" placeholder="yonetim@alanadi.com" required type="email" />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="password">Sifre</Label>
                <Input autoComplete="current-password" id="password" name="password" required type="password" />
              </div>

              <Button size="lg" type="submit">
                Giris yap
              </Button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
              <span>Supabase email + sifre modeli kullaniliyor.</span>
              <Link className="font-semibold text-primary hover:text-primary/80" href="/reset-password">
                Sifremi unuttum
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
