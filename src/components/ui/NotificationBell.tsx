"use client";

import React, { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, BellRing, CheckCheck } from "lucide-react";
import { AppNotification } from "@/types/crm";
import { useToast } from "./Toast";

function showNativeNotification(title: string, message: string) {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.ready
      .then((reg) => {
        reg.showNotification(title, {
          body: message,
          icon: "/creightweb-logo.png",
          badge: "/creightweb-logo.png",
          tag: `cw-${Date.now()}`,
        });
      })
      .catch(() => {
        try {
          new Notification(title, { body: message, icon: "/creightweb-logo.png" });
        } catch {
          // Ignore environments blocking Notification constructor
        }
      });
  } else {
    try {
      new Notification(title, { body: message, icon: "/creightweb-logo.png" });
    } catch {
      // Ignore
    }
  }
}

function playNotificationSound() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq: number, start: number, dur: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur);
    };

    playTone(784, now, 0.16);
    playTone(1046.5, now + 0.12, 0.24);
  } catch {
    // Ignore autoplay-blocked audio errors
  }
}

export function NotificationBell() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [perm, setPerm] = useState<NotificationPermission | "unsupported">(
    "unsupported"
  );
  const initializedRef = useRef(false);
  const seenIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPerm(Notification.permission);
    }
  }, []);

  const { data } = useQuery<{
    notifications: AppNotification[];
    unreadCount: number;
  }>({
    queryKey: ["notifications"],
    queryFn: async () => {
      const res = await fetch("/api/notifications");
      if (!res.ok) return { notifications: [], unreadCount: 0 };
      return res.json();
    },
    staleTime: 10_000,
    refetchInterval: 15_000,
    refetchOnWindowFocus: true,
  });

  const notifications = data?.notifications || [];
  const unreadCount = data?.unreadCount || 0;

  useEffect(() => {
    if (!data?.notifications) return;
    if (!initializedRef.current) {
      for (const n of data.notifications) {
        seenIdsRef.current.add(n.id);
      }
      initializedRef.current = true;
      return;
    }

    let played = false;
    for (const n of data.notifications) {
      if (!seenIdsRef.current.has(n.id)) {
        seenIdsRef.current.add(n.id);
        if (!n.isRead) {
          showNativeNotification(n.title, n.message);
          if (!played) {
            playNotificationSound();
            played = true;
          }
        }
      }
    }
  }, [data]);

  async function requestPushPermission() {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    try {
      const res = await Notification.requestPermission();
      setPerm(res);
      if (res === "granted") {
        toast.success("Notification bar alerts enabled!");
        showNativeNotification(
          "Creightweb Alerts Enabled",
          "Ab aapko naye leads aur updates seedha notification bar me milenge."
        );
      } else {
        toast.error("Notification permission denied");
      }
    } catch {
      toast.error("Notifications not supported on this browser");
    }
  }

  async function markRead(id: string) {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }

  async function markAllRead() {
    setMarkingAll(true);
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true }),
      });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.success("All notifications marked read");
    } finally {
      setMarkingAll(false);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative p-2 rounded-full bg-white border border-[#EBEBE7] hover:bg-[#F5F5F3] transition-colors"
        aria-label="Notifications"
      >
        <Bell className="w-4 h-4 text-[#111111]" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF5C1C] text-white text-[10px] font-bold flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#EBEBE7] rounded-3xl shadow-xl z-50 overflow-hidden">
            <div className="px-4 py-3 border-b border-[#EBEBE7] flex items-center justify-between gap-2">
              <span className="text-sm font-bold">
                Notifications {unreadCount > 0 ? `(${unreadCount})` : ""}
              </span>
              <div className="flex items-center gap-2">
                {perm === "default" && (
                  <button
                    type="button"
                    onClick={requestPushPermission}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#FFF0EA] text-[#FF5C1C] hover:opacity-90 inline-flex items-center gap-1"
                  >
                    <BellRing className="w-3 h-3" />
                    Enable Alerts
                  </button>
                )}
                {unreadCount > 0 && (
                  <button
                    type="button"
                    disabled={markingAll}
                    onClick={markAllRead}
                    className="text-xs font-semibold text-[#FF5C1C] hover:underline inline-flex items-center gap-1 disabled:opacity-50"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    {markingAll ? "Marking..." : "Mark all"}
                  </button>
                )}
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-[#F2F2EE]">
              {notifications.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#737370]">
                  No notifications yet.
                </div>
              ) : (
                notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      if (!n.isRead) markRead(n.id);
                    }}
                    className={`w-full text-left px-4 py-3 transition-colors ${
                      n.isRead ? "bg-white" : "bg-[#FFF8F5] hover:bg-[#FFF0EA]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-[#111111]">
                        {n.title}
                      </span>
                      {!n.isRead && (
                        <span className="w-2 h-2 rounded-full bg-[#FF5C1C] shrink-0 mt-1" />
                      )}
                    </div>
                    <p className="text-xs text-[#737370] mt-0.5 leading-relaxed">
                      {n.message}
                    </p>
                    <div className="text-[10px] text-[#9A9A95] mt-1">
                      {new Date(n.createdAt).toLocaleString("en-IN")}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
