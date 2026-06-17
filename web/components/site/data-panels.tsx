"use client";

import { Trophy } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { FixtureGroup, StandingGroup } from "@/lib/site-content";

type DataPanelsProps = {
  fixtureGroups: FixtureGroup[];
  standingGroups: StandingGroup[];
  fixtureLabel: string;
  standingLabel: string;
};

export function DataPanels({
  fixtureGroups,
  standingGroups,
  fixtureLabel,
  standingLabel,
}: DataPanelsProps) {
  const fixtureDefault = fixtureGroups[0]?.id ?? "fixture-empty";
  const standingDefault = standingGroups[0]?.id ?? "standing-empty";

  return (
    <div className="grid gap-5">
      <Card className="bg-slate-950 text-white">
        <CardHeader className="pb-4">
          <Badge className="w-fit border-white/10 bg-white/10 text-white" variant="outline">
            Canli Akis
          </Badge>
          <CardTitle className="font-[family-name:var(--font-display)] text-3xl uppercase tracking-[0.08em] text-white">
            {fixtureLabel}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs className="gap-5" defaultValue={fixtureDefault}>
            {fixtureGroups.length > 1 ? (
              <TabsList className="border-white/12 bg-white/6 text-slate-300">
                {fixtureGroups.map((group) => (
                  <TabsTrigger
                    className="data-[state=active]:bg-white data-[state=active]:text-slate-950"
                    key={group.id}
                    value={group.id}
                  >
                    {group.tabLabel}
                  </TabsTrigger>
                ))}
              </TabsList>
            ) : null}

            {fixtureGroups.map((group) => (
              <TabsContent className="grid gap-3" key={group.id} value={group.id}>
                {group.items.map((item) => (
                  <article
                    className="grid gap-2 rounded-[24px] border border-white/10 bg-white/6 p-4"
                    key={`${group.id}-${item.id}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <strong className="text-base text-white">
                        {item.home} vs {item.away}
                      </strong>
                      <Trophy className="size-4 text-primary" />
                    </div>
                    <p className="text-sm text-slate-300">
                      {item.date} · {item.time}
                    </p>
                    <p className="text-sm text-slate-400">{item.location}</p>
                    {item.note ? <p className="text-xs uppercase tracking-[0.18em] text-primary">{item.note}</p> : null}
                  </article>
                ))}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-4">
          <Badge className="w-fit" variant="outline">
            Skor
          </Badge>
          <CardTitle className="font-[family-name:var(--font-display)] text-3xl uppercase tracking-[0.08em]">
            {standingLabel}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs className="gap-5" defaultValue={standingDefault}>
            {standingGroups.length > 1 ? (
              <TabsList>
                {standingGroups.map((group) => (
                  <TabsTrigger key={group.id} value={group.id}>
                    {group.tabLabel}
                  </TabsTrigger>
                ))}
              </TabsList>
            ) : null}

            {standingGroups.map((group) => (
              <TabsContent key={group.id} value={group.id}>
                <div className="overflow-hidden rounded-[24px] border border-border/60">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="bg-secondary/85">
                      <tr>
                        {group.columns.map((column) => (
                          <th
                            className="px-4 py-3 font-semibold uppercase tracking-[0.16em] text-slate-500"
                            key={`${group.id}-${column}`}
                          >
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60 bg-white/80">
                      {group.rows.map((row, rowIndex) => (
                        <tr className="odd:bg-white even:bg-slate-50/70" key={`${group.id}-row-${rowIndex}`}>
                          {row.map((cell, cellIndex) => (
                            <td
                              className={[
                                "px-4 py-3",
                                cellIndex === 0
                                  ? "font-[family-name:var(--font-display)] text-xl uppercase tracking-[0.04em] text-slate-950"
                                  : "text-slate-600",
                              ].join(" ")}
                              key={`${group.id}-${rowIndex}-${cellIndex}`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
