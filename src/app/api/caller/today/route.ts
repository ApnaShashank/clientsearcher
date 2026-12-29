import { NextResponse } from "next/server";
import { requireApprovedCaller } from "@/lib/auth";
import { getCallerCallsTodayCount, getLeadsForCaller } from "@/lib/repo";
import { generatePitchHint } from "@/lib/pitchHint";

export async function GET() {
  const auth = await requireApprovedCaller();
  if (auth.error) return auth.error;

  const nowIso = new Date().toISOString();
  const todayStr = nowIso.slice(0, 10);

  const [assignedLeads, callsDoneToday] = await Promise.all([
    getLeadsForCaller(auth.user.id, {
      status: "Assigned",
      visibleOnly: true,
      nowIso,
    }),
    getCallerCallsTodayCount(auth.user.id, todayStr),
  ]);

  const queue = assignedLeads.map((l) => ({
    ...l,
    pitchHint: generatePitchHint(l),
  }));

  const totalToday = queue.length + callsDoneToday;

  return NextResponse.json({
    queue,
    progress: {
      doneToday: callsDoneToday,
      remaining: queue.length,
      totalToday,
    },
  });
}
