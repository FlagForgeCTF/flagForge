import { NextRequest, NextResponse } from "next/server";
import connect from "@/utils/db";
import UserSchema from "@/models/userSchema";
import { requireAdmin } from "@/lib/requireAdmin";
import UserQuestionModel from "@/models/userQuestionSchema";

export const runtime = "nodejs";

// Helper function to create error responses
function createErrorResponse(message: string, status: number) {
  return NextResponse.json({ success: false, message }, { status });
}

async function getUserCompletionStats(user: any) {
  try {
    const completedCount = await UserQuestionModel.countDocuments({
      userId: user._id,
    });

    return {
      ...user,
      completedQuestions: completedCount,
      customBadges: user.customBadges || [],
    };
  } catch (error) {
    console.error(`Error getting stats for user ${user._id}:`, error);
    return {
      ...user,
      completedQuestions: 0,
      customBadges: user.customBadges || [],
    };
  }
}

export async function GET(req: NextRequest) {
  try {
    const adminCheck = await requireAdmin();
    if (adminCheck) return adminCheck;

    await connect();

    const users = await UserSchema.find({})
      .select("name email image totalScore customBadges createdAt")
      .sort({ totalScore: -1 })
      .lean();

    const usersWithStats = await Promise.all(users.map(getUserCompletionStats));

    return NextResponse.json({
      success: true,
      users: usersWithStats,
      total: usersWithStats.length,
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    return createErrorResponse("Failed to fetch users", 500);
  }
}
