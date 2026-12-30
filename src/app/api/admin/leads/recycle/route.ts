import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getCollection } from "@/lib/db";
import { logActivity } from "@/lib/activity";
import { Lead } from "@/types/crm";

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await request.json().catch(() => ({}));
    const minCallCount = Math.max(1, Number(body.minCallCount || 2));
    const statuses: string[] = Array.isArray(body.statuses)
      ? body.statuses.map(String)
      : ["No Answer", "Busy"];

    const { col, memory } = await getCollection<Lead>("leads");
    const updatedAt = new Date().toISOString();
    let recycledCount = 0;

    if (col) {
      const res = await col.updateMany(
        {
          status: { $in: statuses as Lead["status"][] },
          callCount: { $gte: minCallCount },
        },
        {
          $set: {
            status: "Unassigned",
            assignedTo: null,
            assignedToName: null,
            batchId: null,
            assignedAt: null,
            visibleFrom: null,
            followUpDate: null,
            updatedAt,
          },
        }
      );
      recycledCount = res.modifiedCount;
    } else {
      const statusSet = new Set(statuses);
      memory.leads = memory.leads.map((l) => {
        if (statusSet.has(l.status) && l.callCount >= minCallCount) {
          recycledCount++;
          return {
            ...l,
            status: "Unassigned",
            assignedTo: null,
            assignedToName: null,
            batchId: null,
            assignedAt: null,
            visibleFrom: null,
            followUpDate: null,
            updatedAt,
          };
        }
        return l;
      });
    }

    if (recycledCount > 0) {
      await logActivity({
        actorId: auth.user.id,
        actorName: auth.user.name,
        actorRole: "admin",
        action: `Recycled ${recycledCount} unanswered leads back to Unassigned pool`,
        entityType: "lead",
      });
    }

    return NextResponse.json({ recycledCount });
  } catch (err) {
    console.error("Bulk recycle error:", err);
    return NextResponse.json(
      { error: "Failed to recycle leads." },
      { status: 500 }
    );
  }
}
