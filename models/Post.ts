import mongoose, { Schema, Model } from "mongoose";
import { PLATFORMS, TONES } from "@/lib/platforms";

export interface IPost {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  title: string;
  prompt: string;
  platform: string;
  tone: string;
  content: string;
  status: "draft" | "final";
  createdAt: Date;
  updatedAt: Date;
}

const PostSchema = new Schema<IPost>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    prompt: { type: String, required: true },
    platform: { type: String, required: true, enum: PLATFORMS },
    tone: { type: String, required: true, enum: TONES },
    content: { type: String, required: true },
    status: { type: String, enum: ["draft", "final"], default: "draft" },
  },
  { timestamps: true }
);

const Post: Model<IPost> = mongoose.models.Post || mongoose.model<IPost>("Post", PostSchema);
export default Post;
