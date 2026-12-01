import { requireAdmin } from "@/lib/adminGuard";
import { dbConnect } from "@/lib/dbConnect";
import { guardDemoMutation } from "@/lib/security/demoGuard";
import { toSafeObjectId } from "@/lib/security/sanitize";
import { NextRequest, NextResponse } from "next/server";

export const PATCH = async (req: NextRequest) => {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response!;

  const demoBlocked = guardDemoMutation(auth.session?.user?.email);
  if (demoBlocked) return demoBlocked;

  try {
    const body = await req.json();
    const safeId = toSafeObjectId(body.id);
    if (!safeId || !body.status) {
      return NextResponse.json(
        { success: false, message: "Invalid coach ID or status" },
        { status: 400 }
      );
    }

    const coaches = await dbConnect("coaches");
    await coaches.updateOne(
      { _id: safeId },
      { $set: { status: body.status, updatedAt: new Date() } }
    );

    return NextResponse.json({ success: true }, { status: 200 });
  } catch {
    return NextResponse.json(
      { success: false, message: "Failed to update coach status" },
      { status: 500 }
    );
  }
};
