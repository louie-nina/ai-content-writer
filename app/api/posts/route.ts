import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Post from "@/models/Post";
import { PLATFORMS, TONES } from "@/lib/platforms";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const posts = await Post.find({ userId: session.user.id }).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ posts });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { title, prompt, platform, tone, content, status } = body ?? {};

  if (!title || !prompt || !content) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  if (!PLATFORMS.includes(platform)) {
    return NextResponse.json({ error: "Invalid platform" }, { status: 400 });
  }
  if (!TONES.includes(tone)) {
    return NextResponse.json({ error: "Invalid tone" }, { status: 400 });
  }

  await connectDB();
  const post = await Post.create({
    userId: session.user.id,
    title: String(title).slice(0, 200),
    prompt: String(prompt),
    platform,
    tone,
    content: String(content),
    status: status === "final" ? "final" : "draft",
  });
  return NextResponse.json({ post }, { status: 201 });
}
