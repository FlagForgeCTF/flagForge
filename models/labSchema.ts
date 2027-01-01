import mongoose, { Schema, model } from "mongoose";
import type { WrittenLab } from "@/lib/labs/written";

/** A lab written in the admin form. lib/labs/written.ts checks its content before every save. */
export interface SavedLab extends WrittenLab {
  _id: string;
  slug: string;
  published: boolean;
  createdBy: string;
}

const labSchema = new Schema(
  {
    type: { type: String, required: true },
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    about: { type: String, default: "" },
    challenge: { type: String, default: "" },
    people: [Schema.Types.Mixed],
    steps: [Schema.Types.Mixed],
    takeaways: [String],
    published: { type: Boolean, default: false },
    createdBy: { type: String, required: true },
  },
  { timestamps: true }
);

const LabModel = mongoose.models.Lab || model("Lab", labSchema);

export default LabModel;
