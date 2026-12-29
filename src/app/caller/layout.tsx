import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { CallerGate } from "@/components/caller/CallerGate";

export default async function CallerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role === "admin") {
    redirect("/admin");
  }
  if (user.role !== "caller") {
    redirect("/login");
  }

  return <CallerGate user={user}>{children}</CallerGate>;
}
