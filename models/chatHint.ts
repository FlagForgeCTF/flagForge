import mongoose from "mongoose";

const chatHintSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Question",
    required: true,
  },
  hintRequests: [
    {
      timestamp: { type: Date, default: Date.now },
      message: String,
      hintLevel: String,
      pointsDeducted: { type: Number, default: 0 },
    },
  ],
  totalPointsDeducted: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

chatHintSchema.index({ userId: 1, questionId: 1 }, { unique: true });

const ChatHintModel =
  mongoose.models.ChatHint || mongoose.model("ChatHint", chatHintSchema);

export default ChatHintModel;
