import { NextRequest, NextResponse } from "next/server";
import { checkTrialStatus } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get("x-user-id");
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const trialStatus = await checkTrialStatus(userId);

    return NextResponse.json({
      success: true,
      data: trialStatus,
    });
  } catch (error: any) {
    console.error("Trial status error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
