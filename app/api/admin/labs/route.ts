import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import connect from "@/utils/db";
import LabModel, { type SavedLab } from "@/models/labSchema";
import { authOptions } from "@/lib/authOptions";
import { requireAdmin } from "@/lib/requireAdmin";
import { parseLabInput, refreshLab, SAME_TITLE } from "@/lib/labs/save";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// GET /api/admin/labs - drafts and published labs
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await connect();
    const labs = await LabModel.find({}).sort({ createdAt: 1 }).select("type title slug published steps.title").lean<SavedLab[]>();
    return NextResponse.json({ success: true, labs: labs.map(({ _id, type, title, slug, published, steps }) => ({ _id, type, title, slug, published, steps: steps.length })) });
  } catch (error) {
    console.error("Error fetching labs:", error);
    return NextResponse.json({ success: false, message: "The labs didn't load. Try again." }, { status: 500 });
  }
}

// POST /api/admin/labs - save a new lab, as a draft or published
export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await connect();
    const { data, error } = parseLabInput(await req.json().catch(() => null));
    if (!data) return NextResponse.json({ success: false, message: error }, { status: 400 });
    const session = await getServerSession(authOptions);
    const lab = await LabModel.create({ ...data, createdBy: session!.user!.email });
    refreshLab(data.slug);
    return NextResponse.json({ success: true, lab: { _id: lab._id, slug: data.slug } }, { status: 201 });
  } catch (error: any) {
    if (error?.code === 11000) return NextResponse.json({ success: false, message: SAME_TITLE }, { status: 409 });
    console.error("Error creating lab:", error);
    return NextResponse.json({ success: false, message: "The lab was not saved. Try again." }, { status: 500 });
  }
}
