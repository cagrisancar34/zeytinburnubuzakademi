import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAuthenticatedProfile } from "@/lib/auth";
import { getDashboardSnapshot } from "@/lib/operations/repository";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function getSingleValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [auth, resolvedSearchParams] = await Promise.all([
    requireAuthenticatedProfile("/admin-panel"),
    searchParams,
  ]);
  const snapshot = await getDashboardSnapshot(auth.profile);

  const error = getSingleValue(resolvedSearchParams.error);
  const message = getSingleValue(resolvedSearchParams.message);

  return (
    <AdminShell currentPath="/admin-panel" error={error} message={message} profile={auth.profile}>
      <section className="grid gap-6">
        <Card className="rounded-[34px] border-border/70 bg-[linear-gradient(135deg,rgba(7,17,29,0.96),rgba(15,38,64,0.94))] text-white">
          <CardHeader className="gap-3">
            <Badge className="w-fit border-white/10 bg-white/10 text-white" variant="outline">
              Dashboard
            </Badge>
            <CardTitle className="font-[family-name:var(--font-display)] text-6xl uppercase tracking-[0.05em]">
              Supabase merkezli operasyon paneli.
            </CardTitle>
            <CardDescription className="max-w-3xl text-sm leading-7 text-slate-300">
              Public site artik Next.js runtime’inda, operasyon katmani ise ayni codebase icinde
              `/admin-panel` altinda yasiyor. Rol ve finans izinleri RLS uzerinden ayriliyor.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild size="lg" variant="outline">
              <Link href={auth.profile.role === "admin" ? "/admin-panel/site" : "/admin-panel/sessions"}>
                Hemen devam et
                <ArrowUpRight className="size-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <div className="grid gap-4 xl:grid-cols-3">
          {snapshot.cards.map((card) => (
            <Card className="rounded-[28px]" key={card.title}>
              <CardContent className="grid gap-2 p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                  {card.title}
                </p>
                <p className="font-[family-name:var(--font-display)] text-4xl uppercase tracking-[0.05em] text-slate-950">
                  {card.value}
                </p>
                <p className="text-sm leading-7 text-slate-600">{card.detail}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-4 xl:grid-cols-3">
          {snapshot.actions.map((action) => (
            <Card className="rounded-[28px]" key={action.href}>
              <CardHeader className="gap-3">
                <Badge className="w-fit" variant="outline">
                  Hızlı rota
                </Badge>
                <CardTitle className="font-[family-name:var(--font-display)] text-3xl uppercase tracking-[0.04em]">
                  {action.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <p className="text-sm leading-7 text-slate-600">{action.copy}</p>
                <Button asChild variant="outline">
                  <Link href={action.href}>Ekrani ac</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </AdminShell>
  );
}
