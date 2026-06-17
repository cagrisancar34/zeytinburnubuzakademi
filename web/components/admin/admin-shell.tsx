import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, LayoutGrid, LogOut, Shield, Wallet } from "lucide-react";

import type { AppProfile } from "@/lib/auth";
import { getVisibleResources } from "@/lib/operations/config";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type AdminShellProps = {
  children: ReactNode;
  currentPath: string;
  error?: string;
  message?: string;
  profile: AppProfile;
};

function isActive(currentPath: string, href: string) {
  if (href === "/admin-panel") {
    return currentPath === href;
  }

  return currentPath === href || currentPath.startsWith(`${href}/`);
}

function roleLabel(profile: AppProfile) {
  switch (profile.role) {
    case "admin":
      return "Admin";
    case "antrenor":
      return "Antrenor";
    default:
      return "Sporcu";
  }
}

export function AdminShell({
  children,
  currentPath,
  error,
  message,
  profile,
}: AdminShellProps) {
  const resourceLinks = getVisibleResources(profile);
  const financeLinks = resourceLinks.filter((resource) => resource.requiresFinanceRead);
  const operationsLinks = resourceLinks.filter((resource) => !resource.requiresFinanceRead);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(17,94,168,0.12),_transparent_28rem),linear-gradient(180deg,#f6f8fb_0%,#eef2f6_100%)]">
      <div className="mx-auto grid min-h-screen w-[min(1520px,100%)] gap-0 xl:grid-cols-[18.5rem_minmax(0,1fr)]">
        <aside className="border-b border-border/70 bg-slate-950 px-4 py-6 text-slate-100 xl:border-b-0 xl:border-r xl:px-5">
          <div className="grid gap-6">
            <div className="grid gap-4 rounded-[30px] border border-white/10 bg-white/6 p-5">
              <div className="flex items-center justify-between gap-4">
                <Badge className="border-white/10 bg-white/10 text-white" variant="outline">
                  Admin Panel
                </Badge>
                <Shield className="size-4 text-primary" />
              </div>
              <div className="grid gap-1">
                <p className="font-[family-name:var(--font-display)] text-3xl uppercase tracking-[0.06em]">
                  {profile.fullName}
                </p>
                <p className="text-sm text-slate-300">{profile.email}</p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <Badge className="border-white/10 bg-white/10 text-white" variant="outline">
                  {roleLabel(profile)}
                </Badge>
                <Badge className="border-white/10 bg-white/10 text-white" variant="outline">
                  Finans: {profile.financeAccess}
                </Badge>
              </div>
            </div>

            <nav className="grid gap-6">
              <div className="grid gap-2">
                <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">
                  Genel
                </p>
                <NavLink active={isActive(currentPath, "/admin-panel")} href="/admin-panel" icon={<LayoutGrid className="size-4" />}>
                  Dashboard
                </NavLink>
                {profile.role === "admin" ? (
                  <NavLink active={isActive(currentPath, "/admin-panel/site")} href="/admin-panel/site" icon={<ArrowUpRight className="size-4" />}>
                    Public CMS
                  </NavLink>
                ) : null}
              </div>

              <div className="grid gap-2">
                <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">
                  Operasyon
                </p>
                {operationsLinks.map((resource) => (
                  <NavLink
                    active={isActive(currentPath, `/admin-panel/${resource.key}`)}
                    href={`/admin-panel/${resource.key}`}
                    icon={<Shield className="size-4" />}
                    key={resource.key}
                  >
                    {resource.pluralLabel}
                  </NavLink>
                ))}
              </div>

              {financeLinks.length ? (
                <div className="grid gap-2">
                  <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">
                    Finans
                  </p>
                  {financeLinks.map((resource) => (
                    <NavLink
                      active={isActive(currentPath, `/admin-panel/${resource.key}`)}
                      href={`/admin-panel/${resource.key}`}
                      icon={<Wallet className="size-4" />}
                      key={resource.key}
                    >
                      {resource.pluralLabel}
                    </NavLink>
                  ))}
                </div>
              ) : null}
            </nav>

            <div className="mt-auto grid gap-3 rounded-[28px] border border-white/10 bg-white/6 p-4">
              <Button asChild className="justify-start" variant="outline">
                <Link href="/">Public siteyi ac</Link>
              </Button>
              <Button asChild className="justify-start" variant="ghost">
                <Link href="/logout">
                  <LogOut className="size-4" />
                  Oturumu kapat
                </Link>
              </Button>
            </div>
          </div>
        </aside>

        <div className="grid min-h-screen content-start gap-6 px-4 py-6 sm:px-6 xl:px-8">
          {(message || error) ? (
            <div className="grid gap-3">
              {message ? (
                <div className="rounded-[24px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                  {message}
                </div>
              ) : null}
              {error ? (
                <div className="rounded-[24px] border border-destructive/15 bg-destructive/8 px-4 py-3 text-sm text-destructive">
                  {error}
                </div>
              ) : null}
            </div>
          ) : null}

          {children}
        </div>
      </div>
    </div>
  );
}

function NavLink({
  active,
  href,
  icon,
  children,
}: {
  active: boolean;
  href: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <Link
      className={[
        "inline-flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold transition",
        active ? "bg-white text-slate-950" : "text-slate-200 hover:bg-white/8 hover:text-white",
      ].join(" ")}
      href={href}
    >
      {icon}
      <span>{children}</span>
    </Link>
  );
}
