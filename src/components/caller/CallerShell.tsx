"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  PhoneCall,
  CalendarClock,
  BarChart3,
  FileText,
  Briefcase,
  BookOpen,
  LogOut,
} from "lucide-react";
import { PublicUser } from "@/types/crm";
import { NotificationBell } from "@/components/ui/NotificationBell";
import { DownloadAppButton } from "@/components/ui/DownloadAppButton";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const TABS = [
  { href: "/caller", label: "Today", icon: PhoneCall },
  { href: "/caller/followups", label: "Follow-ups", icon: CalendarClock },
  { href: "/caller/guide", label: "Guide", icon: BookOpen },
  { href: "/caller/work", label: "Our Work", icon: Briefcase },
  { href: "/caller/stats", label: "Stats", icon: BarChart3 },
  { href: "/caller/report", label: "Report", icon: FileText },
];

export function CallerShell({
  user,
  children,
}: {
  user: PublicUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    queryClient.clear();
    router.push("/login");
    router.refresh();
  }

  const isActive = (href: string) => {
    if (href === "/caller") return pathname === "/caller";
    return pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F3] text-[#111111] flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-20 bg-[#F5F5F3]/95 backdrop-blur-md border-b border-[#EBEBE7]">
        <div className="max-w-md lg:max-w-6xl mx-auto px-4 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BrandLogo size="sm" />
            <div className="leading-tight">
              <div className="text-sm font-bold">{user.name}</div>
              <div className="text-[11px] text-[#737370]">Creightweb Caller</div>
            </div>
          </div>

          {/* Desktop Horizontal Nav Pills */}
          <nav className="hidden lg:flex items-center gap-1 bg-white border border-[#EBEBE7] rounded-full p-1">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = isActive(t.href);
              return (
                <Link
                  key={t.href}
                  href={t.href}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#111111] text-white"
                      : "text-[#737370] hover:text-[#111111]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <DownloadAppButton
              compact
              className="lg:hidden p-2 rounded-full bg-white border border-[#EBEBE7] text-[#111111]"
            />
            <DownloadAppButton className="hidden lg:inline-flex btn-pill-light px-3.5 py-1.5 text-xs items-center gap-1.5" />
            <ThemeToggle />
            <NotificationBell />
            <button
              onClick={handleLogout}
              className="p-2 rounded-full bg-white border border-[#EBEBE7] text-[#737370] hover:text-[#C92A2A]"
              aria-label="Logout"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-md lg:max-w-6xl mx-auto px-4 lg:px-8 pt-4 lg:pt-6 pb-24 lg:pb-10">
        {children}
      </main>

      {/* Floating Round Pill Mobile Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-3.5 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-md rounded-full bg-[#111111] dark:bg-[#16161A] border border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.32)] px-2 py-2 flex items-center justify-around z-30"
      >
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = isActive(t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-label={t.label}
              className={`flex items-center justify-center rounded-full transition-all duration-200 ${
                active
                  ? "gap-1.5 px-3 py-2.5 bg-white text-[#111111] font-bold text-xs shadow-sm"
                  : "w-9 h-9 text-white/70 hover:text-white hover:bg-white/10"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {active && <span className="whitespace-nowrap">{t.label}</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
