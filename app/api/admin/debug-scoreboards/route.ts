import { NextRequest, NextResponse } from "next/server";
import connect from "@/utils/db";
import { requireAdmin } from "@/lib/requireAdmin";
import EventScoreboard from "@/models/eventScoreboardSchema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET - Debug scoreboards data
export async function GET(req: NextRequest) {
  try {
    const adminCheck = await requireAdmin();
    if (adminCheck) return adminCheck;

    await connect();

    // Get raw data from database
    const rawScoreboards = await EventScoreboard.find({}).lean();
    
    const debugInfo = {
      totalScoreboards: rawScoreboards.length,
      scoreboards: rawScoreboards.map(scoreboard => ({
        _id: scoreboard._id,
        title: scoreboard.title,
        eventName: scoreboard.eventName,
        winnersCount: scoreboard.winners?.length || 0,
        winners: scoreboard.winners?.map((winner: any, index: number) => ({
          index,
          rank: winner.rank,
          teamName: winner.teamName,
          playerName: winner.playerName, // Check if old field exists
          totalScore: winner.totalScore,
          score: winner.score, // Check if old field exists
          solvedChallenges: winner.solvedChallenges,
          hasOldFormat: !!(winner.playerName || winner.score !== undefined)
        })) || []
      }))
    };

    return NextResponse.json({
      success: true,
      data: debugInfo
    });

  } catch (error) {
    console.error("Error debugging scoreboards:", error);
    return NextResponse.json(
      { 
        success: false, 
        message: "Failed to debug scoreboards", 
        error: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}