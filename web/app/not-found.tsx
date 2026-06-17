import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-950 px-6 text-white">
      <div className="grid max-w-2xl gap-6 text-center">
        <p className="font-[family-name:var(--font-display)] text-lg uppercase tracking-[0.22em] text-primary">
          404
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-6xl uppercase leading-none tracking-[0.04em] sm:text-7xl">
          Sayfa su anda sahada degil.
        </h1>
        <p className="text-base leading-8 text-slate-300">
          Istediginiz icerik bu rotada gorunmuyor. Anasayfaya donup guncel
          navigasyondan devam edebilirsiniz.
        </p>
        <div className="flex justify-center">
          <Button asChild size="lg">
            <Link href="/">Anasayfaya don</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
