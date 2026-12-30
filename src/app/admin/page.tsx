"use client";

import React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useQuery } from "@tanstack/react-query";
import {
  Users,
  Inbox,
  Send,
  PhoneCall,
  Sparkles,
  CalendarClock,
  Trophy,
  ArrowUpRight,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";

const CallsBarChart = dynamic(
  () => import("@/components/charts/CallsBarChart"),
  {
    ssr: false,
    loading: () => <Skeleton className="h-72 w-full" />,
  }
);

interface MetricsResponse {
  kpis: {
    totalLeads: number;
    unassigned: number;
    assignedToday: number;
    callsToday: number;
    interestedToday: number;
    followUpsDueToday: number;
    wonThisMonth: number;
  };
  chart14Days: {
    date: string;
    label: string;
    calls: number;
    interested: number;
  }[];
  callerToday: {
    id: string;
    name: string;
    username: string;
    homeCity: string;
    isActive: boolean;
    assigned: number;
    called: number;
    remaining: number;
    interested: number;
    wonCount?: number;
    wonRevenue?: number;
    firstCallAt?: string | null;
    lastCallAt?: string | null;
  }[];
}

export default function AdminDashboardPage() {
  const { data, isLoading } = useQuery<MetricsResponse>({
    queryKey: ["admin-metrics"],
    queryFn: async () => {
      const res = await fetch("/api/admin/metrics");
      if (!res.ok) throw new Error("Failed to load metrics");
      return res.json();
    },
    staleTime: 30_000,
  });

  const kpis = data?.kpis;

  const cards = [
    {
      label: "Total Leads",
      hint: "All leads in pool",
      value: kpis?.totalLeads ?? 0,
      icon: Users,
      accent: false,
      href: "/admin/leads",
    },
    {
      label: "Unassigned",
      hint: "Ready to assign",
      value: kpis?.unassigned ?? 0,
      icon: Inbox,
      accent: false,
      href: "/admin/batches",
    },
    {
      label: "Assigned Today",
      hint: "Sent to callers",
      value: kpis?.assignedToday ?? 0,
      icon: Send,
      accent: false,
      href: "/admin/batches",
    },
    {
      label: "Calls Today",
      hint: "Completed today",
      value: kpis?.callsToday ?? 0,
      icon: PhoneCall,
      accent: true,
      href: "/admin/history",
    },
    {
      label: "Interested Today",
      hint: "Positive / Meetings",
      value: kpis?.interestedToday ?? 0,
      icon: Sparkles,
      accent: false,
      href: "/admin/history",
    },
    {
      label: "Follow-ups Due",
      hint: "Callbacks due today",
      value: kpis?.followUpsDueToday ?? 0,
      icon: CalendarClock,
      accent: false,
      href: "/admin/leads?status=Callback",
    },
    {
      label: "Won This Month",
      hint: "Closed deals",
      value: kpis?.wonThisMonth ?? 0,
      icon: Trophy,
      accent: false,
      href: "/admin/reports",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Agency Overview
          </h1>
          <p className="text-sm text-[#737370]">
            Live calling pipeline, lead pool, and team performance today.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin/import" className="btn-pill-light px-4 py-2 text-xs sm:text-sm">
            Import CSV / Excel
          </Link>
          <Link href="/admin/batches" className="btn-pill-dark px-4 py-2 text-xs sm:text-sm">
            Assign Today&apos;s Batches
          </Link>
        </div>
      </div>

      {/* Quick 3-Step Daily Workflow Guide */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          {
            step: "Step 1",
            title: "Add or Import Leads",
            desc: "Upload Excel/CSV or add single business leads to your pool.",
            href: "/admin/import",
            cta: "Import Leads",
          },
          {
            step: "Step 2",
            title: "Assign Daily Batches",
            desc: "Distribute unassigned leads to active callers for today.",
            href: "/admin/batches",
            cta: "Assign Batch",
          },
          {
            step: "Step 3",
            title: "Review Calls & Reports",
            desc: "Check interested leads, follow-ups, and export daily reports.",
            href: "/admin/reports",
            cta: "View Reports",
          },
        ].map((w) => (
          <Link
            key={w.step}
            href={w.href}
            className="crm-card p-4 flex items-center justify-between gap-3 hover:border-[#FF5C1C] transition-colors group"
          >
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF5C1C]">
                {w.step}
              </div>
              <div className="text-sm font-bold mt-0.5 truncate">{w.title}</div>
              <p className="text-xs text-[#737370] mt-0.5 line-clamp-1">
                {w.desc}
              </p>
            </div>
            <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#F9F9F7] border border-[#EBEBE7] shrink-0 group-hover:border-[#FF5C1C]">
              {w.cta}
            </span>
          </Link>
        ))}
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3 sm:gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              href={c.href}
              className={`rounded-3xl p-4 sm:p-5 transition-transform hover:-translate-y-0.5 ${
                c.accent
                  ? "bg-[#FF5C1C] text-white shadow-[0_6px_20px_rgba(255,92,28,0.25)]"
                  : "crm-card"
              }`}
            >
              <div className="flex items-center justify-between mb-2.5 gap-1">
                <span
                  className={`text-xs font-semibold leading-tight ${
                    c.accent ? "text-white/90" : "text-[#737370]"
                  }`}
                >
                  {c.label}
                </span>
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    c.accent ? "text-white" : "text-[#737370]"
                  }`}
                />
              </div>
              {isLoading ? (
                <Skeleton
                  className={`h-8 w-16 ${c.accent ? "bg-white/25" : ""}`}
                />
              ) : (
                <>
                  <div className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums">
                    {c.value}
                  </div>
                  <div
                    className={`text-[11px] mt-1 ${
                      c.accent ? "text-white/80" : "text-[#737370]"
                    }`}
                  >
                    {c.hint}
                  </div>
                </>
              )}
            </Link>
          );
        })}
      </div>

      {/* Chart + Per-caller today table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 crm-card p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold">Calls Per Day (Last 14 Days)</h2>
              <p className="text-xs text-[#737370]">
                Total call attempts vs positive outcomes
              </p>
            </div>
            <Link
              href="/admin/reports"
              className="text-xs font-medium text-[#111111] inline-flex items-center gap-1 hover:underline"
            >
              Full Report <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {isLoading ? (
            <Skeleton className="h-72 w-full" />
          ) : (
            <div className="h-72 w-full">
              <CallsBarChart data={data?.chart14Days || []} />
            </div>
          )}
        </div>

        {/* Per-caller table for today */}
        <div className="lg:col-span-5 crm-card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold">Telecallers Today</h2>
              <p className="text-xs text-[#737370]">
                Assigned, called, remaining &amp; interested
              </p>
            </div>
            <Link
              href="/admin/callers"
              className="text-xs font-medium text-[#FF5C1C] hover:underline"
            >
              Manage Callers
            </Link>
          </div>

          <div className="overflow-x-auto flex-1">
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : !data?.callerToday || data.callerToday.length === 0 ? (
              <div className="py-12 text-center text-sm text-[#737370]">
                No callers added yet.{" "}
                <Link href="/admin/callers" className="text-[#FF5C1C] font-medium underline">
                  Create your first caller
                </Link>
              </div>
            ) : (
              <>
                {/* Mobile Card View */}
                <div className="sm:hidden space-y-2.5">
                  {data.callerToday.map((c) => {
                    const targetPct = Math.min(100, Math.round((c.called / 40) * 100));
                    const fmtTime = (iso?: string | null) =>
                      iso
                        ? new Date(iso).toLocaleTimeString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "—";
                    return (
                      <div
                        key={c.id}
                        className="rounded-2xl bg-[#F9F9F7] border border-[#EBEBE7] p-3.5 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="font-semibold text-sm text-[#111111] flex items-center gap-1.5">
                              <span>{c.name}</span>
                              {!c.isActive && <StatusBadge label="Inactive" />}
                            </div>
                            <div className="text-xs text-[#737370]">
                              {c.homeCity}
                              {c.firstCallAt
                                ? ` · ${fmtTime(c.firstCallAt)}–${fmtTime(c.lastCallAt)}`
                                : ""}
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-bold text-[#FF5C1C] tabular-nums block">
                              {c.interested} Interested
                            </span>
                            {(c.wonCount || 0) > 0 && (
                              <span className="text-[11px] font-semibold text-[#12804A] tabular-nums">
                                {c.wonCount} Won
                                {c.wonRevenue
                                  ? ` (₹${c.wonRevenue.toLocaleString("en-IN")})`
                                  : ""}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="w-full h-1.5 bg-[#EBEBE7] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#FF5C1C] rounded-full"
                            style={{ width: `${targetPct}%` }}
                          />
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1 border-t border-[#EBEBE7]">
                          <div>
                            <div className="text-[#737370]">Assigned</div>
                            <div className="font-bold tabular-nums">{c.assigned}</div>
                          </div>
                          <div>
                            <div className="text-[#737370]">Called</div>
                            <div className="font-bold tabular-nums">{c.called}/40</div>
                          </div>
                          <div>
                            <div className="text-[#737370]">Pending</div>
                            <div className="font-bold tabular-nums">{c.remaining}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop / Tablet Table View */}
                <table className="hidden sm:table w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-[#737370] border-b border-[#EBEBE7]">
                      <th className="pb-2.5 font-medium">Caller</th>
                      <th className="pb-2.5 font-medium text-right">Assigned</th>
                      <th className="pb-2.5 font-medium text-right">Called</th>
                      <th className="pb-2.5 font-medium text-right">Pending</th>
                      <th className="pb-2.5 font-medium text-right">Int / Won</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2F2EE]">
                    {data.callerToday.map((c) => {
                      const fmtTime = (iso?: string | null) =>
                        iso
                          ? new Date(iso).toLocaleTimeString("en-IN", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "";
                      return (
                        <tr key={c.id}>
                          <td className="py-3 pr-2">
                            <div className="font-semibold text-[#111111] flex items-center gap-2">
                              <span>{c.name}</span>
                              {!c.isActive && <StatusBadge label="Inactive" />}
                            </div>
                            <div className="text-xs text-[#737370]">
                              {c.homeCity}
                              {c.firstCallAt
                                ? ` · ${fmtTime(c.firstCallAt)}–${fmtTime(c.lastCallAt)}`
                                : ""}
                            </div>
                          </td>
                          <td className="py-3 text-right font-medium tabular-nums">
                            {c.assigned}
                          </td>
                          <td className="py-3 text-right font-semibold text-[#111111] tabular-nums">
                            {c.called}
                            <span className="text-[11px] font-normal text-[#737370]">
                              /40
                            </span>
                          </td>
                          <td className="py-3 text-right text-[#737370] tabular-nums">
                            {c.remaining}
                          </td>
                          <td className="py-3 text-right tabular-nums">
                            <span className="font-semibold text-[#FF5C1C]">
                              {c.interested}
                            </span>
                            {(c.wonCount || 0) > 0 && (
                              <span className="block text-[11px] font-semibold text-[#12804A]">
                                {c.wonCount} Won
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
