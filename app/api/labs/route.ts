import { NextResponse } from "next/server";
import connect from "@/utils/db";
import LabModel, { type SavedLab } from "@/models/labSchema";
import { tabsOf } from "@/lib/labs/written";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// GET /api/labs - published labs from the admin form, for the list of labs
export async function GET() {
  try {
    await connect();
    const labs = await LabModel.find({ published: true }).sort({ createdAt: 1 }).select("slug title about steps.title").lean<SavedLab[]>();
    return NextResponse.json({ success: true, labs: labs.map((l) => ({ id: l.slug, title: l.title, about: l.about, tabs: tabsOf(l.steps) })) });
  } catch (error) {
    console.error("Error fetching labs:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch labs" }, { status: 500 });
  }
}
