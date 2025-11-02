import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export function calculateTrialEndDate(): Date {
  const trialDays = parseInt(process.env.TRIAL_DAYS || "14", 10);
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + trialDays);
  return endDate;
}

export async function createUserWithTrial(email: string, password: string, name?: string) {
  const hashedPassword = await hashPassword(password);
  const trialEndsAt = calculateTrialEndDate();

  try {
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        trialEndsAt,
        subscriptionStatus: "trial",
      },
    });

    return { success: true, user };
  } catch (error: any) {
    if (error.code === "P2002") {
      return { success: false, error: "Email already exists" };
    }
    return { success: false, error: "Failed to create user" };
  }
}

export async function getUserByEmail(email: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });
    return user;
  } catch (error) {
    return null;
  }
}

export async function checkTrialStatus(userId: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        trialEndsAt: true,
        subscriptionStatus: true,
      },
    });

    if (!user) return { isValid: false, daysRemaining: 0 };

    if (user.subscriptionStatus === "active") {
      return { isValid: true, daysRemaining: null, status: "active" };
    }

    if (!user.trialEndsAt) {
      return { isValid: false, daysRemaining: 0, status: "expired" };
    }

    const now = new Date();
    const trialEnd = new Date(user.trialEndsAt);
    const daysRemaining = Math.ceil((trialEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (daysRemaining <= 0) {
      await prisma.user.update({
        where: { id: userId },
        data: { subscriptionStatus: "expired" },
      });
      return { isValid: false, daysRemaining: 0, status: "expired" };
    }

    return { isValid: true, daysRemaining, status: "trial" };
  } catch (error) {
    return { isValid: false, daysRemaining: 0, status: "error" };
  }
}
