import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connect from "@/utils/db";
import LabModel, { type SavedLab } from "@/models/labSchema";
import { requireAdmin } from "@/lib/requireAdmin";
import { parseLabInput, refreshLab, SAME_TITLE } from "@/lib/labs/save";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

const gone = () => NextResponse.json({ success: false, message: "This lab doesn't exist any more." }, { status: 404 });

// GET /api/admin/labs/[id] - one lab with all its steps
export async function GET(_: NextRequest, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await connect();
    const { id } = await params;
    const lab = mongoose.isValidObjectId(id) && (await LabModel.findById(id).lean<SavedLab>());
    if (!lab) return gone();
    const { type, title, about, challenge, people, steps, takeaways, slug, published } = lab;
    return NextResponse.json({ success: true, lab: { type, title, about, challenge, people, steps, takeaways }, slug, published });
  } catch (error) {
    console.error("Error fetching lab:", error);
    return NextResponse.json({ success: false, message: "The lab didn't load. Try again." }, { status: 500 });
  }
}

// PUT /api/admin/labs/[id] - save changes, publish or take offline (the address follows the title)
export async function PUT(req: NextRequest, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await connect();
    const { id } = await params;
    const { data, error } = parseLabInput(await req.json().catch(() => null));
    if (!data) return NextResponse.json({ success: false, message: error }, { status: 400 });
    const before = mongoose.isValidObjectId(id) && (await LabModel.findByIdAndUpdate(id, { $set: data }).lean<SavedLab>());
    if (!before) return gone();
    refreshLab(before.slug, data.slug);
    return NextResponse.json({ success: true, lab: { _id: id, slug: data.slug } });
  } catch (error: any) {
    if (error?.code === 11000) return NextResponse.json({ success: false, message: SAME_TITLE }, { status: 409 });
    console.error("Error updating lab:", error);
    return NextResponse.json({ success: false, message: "The lab was not saved. Try again." }, { status: 500 });
  }
}

// DELETE /api/admin/labs/[id]
export async function DELETE(_: NextRequest, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await connect();
    const { id } = await params;
    const lab = mongoose.isValidObjectId(id) && (await LabModel.findByIdAndDelete(id).lean<SavedLab>());
    if (!lab) return gone();
    refreshLab(lab.slug);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting lab:", error);
    return NextResponse.json({ success: false, message: "The lab was not deleted. Try again." }, { status: 500 });
  }
}
