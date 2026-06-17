import Link from "next/link";
import { ArrowLeft, Mail, RefreshCcw } from "lucide-react";

import {
  requestPasswordResetAction,
  updatePasswordAction,
} from "@/app/auth/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getCurrentAuthContext } from "@/lib/auth";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function getSingleValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [{ user }, resolvedSearchParams] = await Promise.all([
    getCurrentAuthContext(),
    searchParams,
  ]);
  const error = getSingleValue(resolvedSearchParams.error);
  const message = getSingleValue(resolvedSearchParams.message);
  const isUpdateMode = Boolean(user);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(13,71,161,0.16),_transparent_26rem),linear-gradient(180deg,#0c1726_0%,#13243b_36%,#eff4f8_36%,#eff4f8_100%)] px-4 py-10 sm:px-6">
      <div className="mx-auto grid w-[min(940px,100%)] gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(340px,0.7fr)]">
        <section className="grid content-start gap-5 text-white lg:pt-10">
          <Badge className="w-fit border-white/10 bg-white/10 text-white" variant="outline">
            Sifre akisi
          </Badge>
          <h1 className="max-w-3xl font-[family-name:var(--font-display)] text-6xl uppercase leading-[0.9] tracking-[0.04em] sm:text-7xl">
            {isUpdateMode ? "Yeni sifreyi simdi belirleyin." : "Sifre sifirlama baglantisini isteyin."}
          </h1>
          <p className="max-w-2xl text-base leading-8 text-slate-300">
            {isUpdateMode
              ? "Dogrulama baglantisi ile oturum acildi. Yeni sifre kaydedildiginde /admin-panel oturumu devam eder."
              : "Supabase, e-posta adresinize callback linki gonderir ve sizi bu sayfaya geri getirir."}
          </p>

          <Link className="inline-flex items-center gap-2 text-sm font-semibold text-slate-200 hover:text-white" href="/login">
            <ArrowLeft className="size-4" />
            Giris ekranina don
          </Link>
        </section>

        <Card className="rounded-[34px] border border-border/70 bg-white/92 shadow-[0_34px_90px_-48px_rgba(15,23,42,0.45)]">
          <CardHeader className="gap-3">
            <Badge className="w-fit" variant="outline">
              {isUpdateMode ? "Guncelle" : "Talep et"}
            </Badge>
            <CardTitle className="font-[family-name:var(--font-display)] text-4xl uppercase tracking-[0.05em]">
              {isUpdateMode ? "Yeni sifre" : "Reset linki"}
            </CardTitle>
            <CardDescription>
              {isUpdateMode
                ? "En az 8 karakterlik yeni sifrenizi iki kez girin."
                : "Yetkili hesabinizin e-posta adresi uzerinden sifre yenileyin."}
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

            {isUpdateMode ? (
              <form action={updatePasswordAction} className="grid gap-5">
                <div className="grid gap-2">
                  <Label htmlFor="password">Yeni sifre</Label>
                  <Input id="password" minLength={8} name="password" required type="password" />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="password_confirm">Yeni sifre tekrar</Label>
                  <Input
                    id="password_confirm"
                    minLength={8}
                    name="password_confirm"
                    required
                    type="password"
                  />
                </div>

                <Button size="lg" type="submit">
                  <RefreshCcw className="size-4" />
                  Sifreyi guncelle
                </Button>
              </form>
            ) : (
              <form action={requestPasswordResetAction} className="grid gap-5">
                <div className="grid gap-2">
                  <Label htmlFor="email">E-posta</Label>
                  <Input
                    autoComplete="email"
                    id="email"
                    name="email"
                    placeholder="yonetim@alanadi.com"
                    required
                    type="email"
                  />
                </div>

                <Button size="lg" type="submit">
                  <Mail className="size-4" />
                  Reset baglantisi gonder
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
