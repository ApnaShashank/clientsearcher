import { NextRequest, NextResponse, after } from "next/server";
import { requireApprovedCaller } from "@/lib/auth";
import { createNotification } from "@/lib/notifications";
import { logActivity } from "@/lib/activity";

const lastRequestByCaller = new Map<string, number>();

export async function POST(request: NextRequest) {
  const auth = await requireApprovedCaller();
  if (auth.error) return auth.error;

  const now = Date.now();
  const last = lastRequestByCaller.get(auth.user.id) || 0;
  if (now - last < 5 * 60_000) {
    return NextResponse.json(
      { error: "Request already sent! Admin ko notification mil chuki hai." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const requestedCount = Math.max(5, Math.min(500, Number(body.count || 30)));
    const note = String(body.note || "").trim();

    lastRequestByCaller.set(auth.user.id, now);

    await createNotification({
      recipientId: "admin",
      title: "Caller Requested More Leads",
      message: `${auth.user.name} (@${auth.user.username}) ne aur ${requestedCount} leads request kiye hain.${note ? ` Note: ${note}` : ""}`,
      type: "alert",
      entityId: auth.user.id,
    });

    after(async () => {
      await logActivity({
        actorId: auth.user.id,
        actorName: auth.user.name,
        actorRole: "caller",
        action: `Requested ${requestedCount} more leads`,
        entityType: "caller",
        entityId: auth.user.id,
      });
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Request leads error:", err);
    return NextResponse.json(
      { error: "Failed to send lead request." },
      { status: 500 }
    );
  }
}
