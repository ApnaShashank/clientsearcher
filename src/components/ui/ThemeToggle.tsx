"use client";

import React, { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

function subscribeTheme(callback: () => void) {
  window.addEventListener("creightweb-theme-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("creightweb-theme-change", callback);
    window.removeEventListener("storage", callback);
  };
}

function getThemeSnapshot() {
  return document.documentElement.classList.contains("dark");
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const dark = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    () => false
  );

  function toggle() {
    const next = !dark;
    if (next) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("creightweb_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("creightweb_theme", "light");
    }
    window.dispatchEvent(new Event("creightweb-theme-change"));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light Mode" : "Dark Mode"}
      className={`p-2 rounded-full bg-white border border-[#EBEBE7] hover:bg-[#F5F5F3] transition-colors ${className}`}
    >
      {dark ? (
        <Sun className="w-4 h-4 text-[#FF5C1C]" />
      ) : (
        <Moon className="w-4 h-4 text-[#111111]" />
      )}
    </button>
  );
}
