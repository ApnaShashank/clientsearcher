"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, LayoutDashboard } from "lucide-react";
import { PublicUser } from "@/types/crm";

function useOptionalSession() {
  const { data } = useQuery<{ user: PublicUser | null }>({
    queryKey: ["optional-session"],
    queryFn: async () => {
      const res = await fetch("/api/auth/me?optional=1");
      if (!res.ok) return { user: null };
      return res.json();
    },
    staleTime: 60_000,
    retry: false,
  });
  return data?.user || null;
}

export function LandingHeaderActions() {
  const user = useOptionalSession();

  if (user) {
    const href = user.role === "admin" ? "/admin" : "/caller";
    const label = user.role === "admin" ? "Admin Panel" : "Caller Panel";
    return (
      <Link
        href={href}
        className="btn-pill-dark px-4 sm:px-5 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
      >
        <LayoutDashboard className="w-3.5 h-3.5" />
        <span>{label}</span>
      </Link>
    );
  }

  return (
    <>
      <Link
        href="/login"
        className="btn-pill-light px-4 py-2 text-xs sm:text-sm"
      >
        Login
      </Link>
      <Link
        href="/apply"
        className="btn-pill-dark px-4 sm:px-5 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
      >
        <span>Apply Now</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </>
  );
}

export function LandingHeroActions() {
  const user = useOptionalSession();

  if (user) {
    const href = user.role === "admin" ? "/admin" : "/caller";
    const label =
      user.role === "admin" ? "Open Admin Panel" : "Open Caller Panel";
    return (
      <div className="flex flex-nowrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3 pt-1">
        <Link
          href={href}
          className="btn-pill-orange px-4 sm:px-7 py-3 sm:py-3.5 text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 shadow-[0_8px_24px_rgba(255,92,28,0.28)]"
        >
          <LayoutDashboard className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span>{label}</span>
        </Link>
        <Link
          href="/apply"
          className="btn-pill-light px-4 sm:px-6 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
        >
          Apply New Caller
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-nowrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3 pt-1">
      <Link
        href="/apply"
        className="btn-pill-orange px-4 sm:px-7 py-3 sm:py-3.5 text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 shadow-[0_8px_24px_rgba(255,92,28,0.28)]"
      >
        <span>Apply Now</span>
        <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
      </Link>
      <Link
        href="/login"
        className="btn-pill-light px-4 sm:px-6 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
      >
        Already Registered? Login
      </Link>
    </div>
  );
}
