import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function Home() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/dashboard");

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="max-w-3xl text-center space-y-10">
        <div className="space-y-4">
          <div className="text-6xl">✍️</div>
          <h1 className="text-5xl font-bold tracking-tight">AI Content Writer</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Generate platform-tailored posts in seconds. LinkedIn, Twitter, Blog, and Email —
            written in your tone of choice by Claude.
          </p>
        </div>

        <div className="flex justify-center gap-3">
          <Link
            href="/register"
            className="px-6 py-3 rounded-full bg-gray-900 text-white font-medium hover:bg-gray-800 transition-colors"
          >
            Get started
          </Link>
          <Link
            href="/login"
            className="px-6 py-3 rounded-full border border-gray-300 font-medium hover:bg-white transition-colors"
          >
            Sign in
          </Link>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 pt-10 text-left">
          <Feature emoji="🎯" title="Platform-tuned" body="Posts respect the length and style of each platform." />
          <Feature emoji="🎨" title="Pick a tone" body="Professional, casual, funny, or inspirational." />
          <Feature emoji="📚" title="History" body="Every draft is saved so you can come back and refine." />
        </div>
      </div>
    </main>
  );
}

function Feature({ emoji, title, body }: { emoji: string; title: string; body: string }) {
  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200">
      <div className="text-2xl">{emoji}</div>
      <div className="font-semibold mt-2">{title}</div>
      <div className="text-sm text-gray-500 mt-1">{body}</div>
    </div>
  );
}
