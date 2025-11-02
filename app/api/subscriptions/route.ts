import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createSubscriptionSchema = z.object({
  plan: z.enum(["free", "pro", "enterprise"]),
});

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get("x-user-id");
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const subscriptions = await prisma.subscription.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      data: subscriptions,
    });
  } catch (error: any) {
    console.error("Get subscriptions error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get("x-user-id");
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    
    const validation = createSubscriptionSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const { plan } = validation.data;

    // Update user subscription status
    await prisma.user.update({
      where: { id: userId },
      data: { subscriptionStatus: "active" },
    });

    // Create subscription record
    const subscription = await prisma.subscription.create({
      data: {
        userId,
        plan,
        status: "active",
        startDate: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Subscription created successfully",
      data: subscription,
    });
  } catch (error: any) {
    console.error("Create subscription error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
