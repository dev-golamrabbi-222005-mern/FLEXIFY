import { authOptions } from "@/lib/authOptions";
import { dbConnect } from "@/lib/dbConnect";
import { guardDemoMutation } from "@/lib/security/demoGuard";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

export const PATCH = async (req: NextRequest) => {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const demoBlocked = guardDemoMutation(session.user.email);
    if (demoBlocked) return demoBlocked;

    const body = await req.json();
    const result = await dbConnect("users").updateOne(
      {
        email: session.user.email,
      },
      {
        $set: {
          fullName: body.fullName,
          name: body.fullName,
          imageUrl: body.imageUrl,
          updatedAt: new Date(),
        },
      }
    );
    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json(
      { message: "Failed to update coach profile" },
      { status: 500 }
    );
  }
};
