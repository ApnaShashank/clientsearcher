"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Users,
  PhoneCall,
  Layers,
  Upload,
  History,
  FileBarChart2,
  CheckSquare,
  Settings,
  Briefcase,
  BookOpen,
  LogOut,
  Plus,
  Menu,
  X,
  Search,
} from "lucide-react";
import { PublicUser } from "@/types/crm";
import { NotificationBell } from "@/components/ui/NotificationBell";
import { DownloadAppButton } from "@/components/ui/DownloadAppButton";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/leads", label: "Leads", icon: Users },
  { href: "/admin/import", label: "Import", icon: Upload },
  { href: "/admin/batches", label: "Assign", icon: Layers },
  { href: "/admin/callers", label: "Callers", icon: PhoneCall },
  { href: "/admin/history", label: "History", icon: History },
  { href: "/admin/reports", label: "Reports", icon: FileBarChart2 },
  { href: "/admin/showcase", label: "Showcase", icon: Briefcase },
  { href: "/admin/guide", label: "Guide & Pricing", icon: BookOpen },
  { href: "/admin/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({
  user,
  children,
}: {
  user: PublicUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchText, setSearchText] = useState("");

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    queryClient.clear();
    router.push("/login");
    router.refresh();
  }

  function handleGlobalSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchText.trim()) {
      router.push(`/admin/leads?q=${encodeURIComponent(searchText.trim())}`);
    }
  }

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen flex bg-[#F5F5F3] text-[#111111]">
      {/* Desktop Slim Icon + Label Sidebar */}
      <aside className="hidden lg:flex flex-col w-20 hover:w-56 transition-all duration-200 group bg-white border-r border-[#EBEBE7] py-5 px-3 sticky top-0 h-screen z-30 shrink-0">
        <Link
          href="/admin"
          className="flex items-center gap-3 px-2.5 mb-7 overflow-hidden"
        >
          <BrandLogo size="md" />
          <span className="font-bold text-base tracking-tight whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
            Creightweb
          </span>
        </Link>

        <nav className="flex-1 flex flex-col gap-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium transition-colors overflow-hidden ${
                  active
                    ? "bg-[#111111] text-white"
                    : "text-[#737370] hover:bg-[#F5F5F3] hover:text-[#111111]"
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1.5 mt-2">
          <div className="px-1 overflow-hidden">
            <DownloadAppButton className="w-full flex items-center gap-3 px-2 py-2 rounded-2xl text-xs font-medium text-[#111111] bg-[#F5F5F3] hover:bg-[#EBEBE7] transition-colors overflow-hidden whitespace-nowrap" />
          </div>
          <button
            onClick={handleLogout}
            title="Logout"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium text-[#737370] hover:bg-[#FEECEC] hover:text-[#C92A2A] transition-colors overflow-hidden"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span className="whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
              Logout
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/30"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 bg-white h-full p-5 flex flex-col z-10 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <BrandLogo size="md" />
                <span className="font-bold text-base">Creightweb</span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-full hover:bg-[#F5F5F3]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 flex flex-col gap-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium ${
                      active
                        ? "bg-[#111111] text-white"
                        : "text-[#737370] hover:bg-[#F5F5F3] hover:text-[#111111]"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="space-y-2 mt-4">
              <DownloadAppButton className="w-full btn-pill-light py-2.5 text-xs inline-flex items-center justify-center gap-2" />
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium text-[#C92A2A] hover:bg-[#FEECEC]"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-[#F5F5F3]/90 backdrop-blur-md border-b border-[#EBEBE7] px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white border border-[#EBEBE7]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <form onSubmit={handleGlobalSearch} className="relative flex-1">
              <Search className="w-4 h-4 text-[#737370] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search leads by name or phone..."
                className="w-full bg-white border border-[#EBEBE7] rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[#111111]"
              />
            </form>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <DownloadAppButton className="hidden sm:inline-flex btn-pill-light px-3.5 py-2 text-xs items-center gap-1.5" />
            <ThemeToggle />
            <NotificationBell />
            <Link
              href="/admin/leads/new"
              className="btn-pill-dark px-3 sm:px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
              title="Add New Lead"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Lead</span>
            </Link>
            <Link
              href="/admin/batches"
              className="btn-pill-orange px-4 py-2 text-sm hidden md:inline-flex items-center gap-1.5"
            >
              <Layers className="w-4 h-4" />
              <span>Assign Batch</span>
            </Link>
            <div className="hidden md:flex items-center gap-2.5 pl-2 border-l border-[#E2E2DC]">
              <div className="w-8 h-8 rounded-full bg-[#111111] text-white flex items-center justify-center text-xs font-bold">
                {user.name.slice(0, 1).toUpperCase()}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-semibold">{user.name}</p>
                <p className="text-[11px] text-[#737370]">Admin</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Floating Round Pill Mobile Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-3.5 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-md rounded-full bg-[#111111] dark:bg-[#16161A] border border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.32)] px-2 py-2 flex items-center justify-around z-30"
      >
        {[
          { href: "/admin", label: "Overview", icon: LayoutDashboard },
          { href: "/admin/leads", label: "Leads", icon: Users },
          { href: "/admin/batches", label: "Assign", icon: Layers },
          { href: "/admin/callers", label: "Callers", icon: PhoneCall },
        ].map((t) => {
          const Icon = t.icon;
          const active = isActive(t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-label={t.label}
              className={`flex items-center justify-center rounded-full transition-all duration-200 ${
                active
                  ? "gap-1.5 px-3.5 py-2.5 bg-white text-[#111111] font-bold text-xs shadow-sm"
                  : "w-10 h-10 text-white/70 hover:text-white hover:bg-white/10"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {active && <span className="whitespace-nowrap">{t.label}</span>}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="More"
          className={`flex items-center justify-center rounded-full transition-all duration-200 ${
            mobileOpen
              ? "gap-1.5 px-3.5 py-2.5 bg-white text-[#111111] font-bold text-xs shadow-sm"
              : "w-10 h-10 text-white/70 hover:text-white hover:bg-white/10"
          }`}
        >
          <Menu className="w-4 h-4 shrink-0" />
          {mobileOpen && <span className="whitespace-nowrap">More</span>}
        </button>
      </nav>
    </div>
  );
}
