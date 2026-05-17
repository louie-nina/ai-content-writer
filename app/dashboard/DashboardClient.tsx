"use client";

import { useEffect, useMemo, useState } from "react";
import { signOut } from "next-auth/react";
import { PLATFORMS, TONES, PLATFORM_META, TONE_META, type Platform, type Tone } from "@/lib/platforms";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

type Post = {
  _id: string;
  title: string;
  prompt: string;
  platform: Platform;
  tone: Tone;
  content: string;
  status: "draft" | "final";
  createdAt: string;
  updatedAt: string;
};

export default function DashboardClient({ userName }: { userName: string }) {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [filter, setFilter] = useState<"all" | Platform>("all");

  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [platform, setPlatform] = useState<Platform>("linkedin");
  const [tone, setTone] = useState<Tone>("professional");
  const [draft, setDraft] = useState("");
  const [generating, setGenerating] = useState(false);
  const [refining, setRefining] = useState(false);
  const [refinePrompt, setRefinePrompt] = useState("");
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void loadPosts();
  }, []);

  async function loadPosts() {
    const res = await fetch("/api/posts");
    if (!res.ok) return;
    const data = await res.json();
    setPosts(data.posts);
  }

  async function streamGenerate(mode: "create" | "refine", refineInstruction?: string) {
    setError(null);
    if (mode === "create") {
      if (!prompt.trim()) {
        setError("Write a prompt first");
        return;
      }
      setGenerating(true);
      setDraft("");
    } else {
      if (!refineInstruction?.trim()) return;
      setRefining(true);
    }

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: mode === "create" ? prompt : refineInstruction,
          platform,
          tone,
          mode,
          existing: mode === "refine" ? draft : undefined,
        }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Generation failed");
        return;
      }

      if (mode === "refine") setDraft("");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setDraft((prev) => prev + chunk);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setGenerating(false);
      setRefining(false);
      if (mode === "refine") setRefinePrompt("");
    }
  }

  async function savePost(status: "draft" | "final") {
    if (!draft.trim()) {
      setError("Generate content first");
      return;
    }
    setSaveStatus("Saving…");
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim() || prompt.slice(0, 60),
        prompt,
        platform,
        tone,
        content: draft,
        status,
      }),
    });
    if (!res.ok) {
      setSaveStatus(null);
      setError("Failed to save");
      return;
    }
    setSaveStatus("Saved ✓");
    setTimeout(() => setSaveStatus(null), 2000);
    void loadPosts();
  }

  async function deletePost(id: string) {
    if (!confirm("Delete this post?")) return;
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    if (res.ok) void loadPosts();
  }

  async function copyContent(content: string) {
    await navigator.clipboard.writeText(content);
    setSaveStatus("Copied ✓");
    setTimeout(() => setSaveStatus(null), 1500);
  }

  const filtered = useMemo(() => {
    if (!posts) return null;
    return filter === "all" ? posts : posts.filter((p) => p.platform === filter);
  }, [posts, filter]);

  const stats = useMemo(() => {
    if (!posts) return null;
    const byPlatform = PLATFORMS.map((p) => ({
      platform: p,
      label: PLATFORM_META[p].label,
      emoji: PLATFORM_META[p].emoji,
      count: posts.filter((post) => post.platform === p).length,
    }));
    const finals = posts.filter((p) => p.status === "final").length;
    return { total: posts.length, finals, byPlatform };
  }, [posts]);

  return (
    <div className="flex flex-col flex-1">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">✍️</span>
            <span className="font-semibold">AI Content Writer</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-gray-500">Hi, {userName}</span>
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto w-full px-6 py-8 space-y-8">
        {stats && (
          <section className="grid sm:grid-cols-3 gap-4">
            <StatCard label="Total drafts" value={stats.total} emoji="📝" />
            <StatCard label="Finalized" value={stats.finals} emoji="✅" />
            <StatCard
              label="Top platform"
              value={stats.byPlatform.slice().sort((a, b) => b.count - a.count)[0]?.label ?? "—"}
              emoji={stats.byPlatform.slice().sort((a, b) => b.count - a.count)[0]?.emoji ?? "📊"}
            />
          </section>
        )}

        <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">New post</h2>
            {saveStatus && <span className="text-sm text-green-600">{saveStatus}</span>}
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Platform</span>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as Platform)}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white"
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {PLATFORM_META[p].emoji} {PLATFORM_META[p].label}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Tone</span>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value as Tone)}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white"
              >
                {TONES.map((t) => (
                  <option key={t} value={t}>
                    {TONE_META[t].emoji} {TONE_META[t].label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="space-y-1 block">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Title (optional)</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Internal title to find this draft later"
              className="w-full px-3 py-2 rounded-lg border border-gray-300"
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">What should the post be about?</span>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., Announce that our team just shipped a new pricing page with a focus on developer experience"
              rows={3}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 resize-y"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => streamGenerate("create")}
              disabled={generating}
              className="px-4 py-2 rounded-lg bg-gray-900 text-white font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
              {generating ? "Generating…" : "✨ Generate"}
            </button>
            {draft && (
              <>
                <button
                  onClick={() => savePost("draft")}
                  className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
                >
                  Save draft
                </button>
                <button
                  onClick={() => savePost("final")}
                  className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
                >
                  Save as final
                </button>
                <button
                  onClick={() => copyContent(draft)}
                  className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
                >
                  Copy
                </button>
              </>
            )}
          </div>

          {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</div>}

          {(draft || generating) && (
            <div className="space-y-3">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">Draft</div>
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={Math.min(20, Math.max(8, draft.split("\n").length + 1))}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono text-sm resize-y"
              />
              <div className="text-xs text-gray-500">
                {draft.length} chars / {PLATFORM_META[platform].maxChars} for {PLATFORM_META[platform].label}
              </div>

              <div className="flex gap-2">
                <input
                  value={refinePrompt}
                  onChange={(e) => setRefinePrompt(e.target.value)}
                  placeholder='e.g., "make it shorter", "add a CTA", "more casual"'
                  className="flex-1 px-3 py-2 rounded-lg border border-gray-300"
                />
                <button
                  onClick={() => streamGenerate("refine", refinePrompt)}
                  disabled={refining || !refinePrompt.trim()}
                  className="px-4 py-2 rounded-lg bg-gray-900 text-white font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
                >
                  {refining ? "Refining…" : "Refine"}
                </button>
              </div>
            </div>
          )}
        </section>

        {stats && stats.total > 0 && (
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold mb-4">Posts by platform</h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.byPlatform}>
                  <XAxis dataKey="label" stroke="#6b7280" fontSize={12} />
                  <YAxis allowDecimals={false} stroke="#6b7280" fontSize={12} />
                  <Tooltip formatter={(value) => `${Number(value)} posts`} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {stats.byPlatform.map((_, i) => (
                      <Cell key={i} fill={["#111827", "#374151", "#6b7280", "#9ca3af"][i % 4]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

        <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">History</h2>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as "all" | Platform)}
              className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-sm"
            >
              <option value="all">All platforms</option>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {PLATFORM_META[p].emoji} {PLATFORM_META[p].label}
                </option>
              ))}
            </select>
          </div>

          {filtered === null ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse bg-gray-100 rounded-xl h-24" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <div className="text-4xl mb-2">📭</div>
              <div>No posts yet — generate your first one above.</div>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((p) => (
                <div key={p._id} className="border border-gray-200 rounded-xl p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100">
                          {PLATFORM_META[p.platform].emoji} {PLATFORM_META[p.platform].label}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100">
                          {TONE_META[p.tone].emoji} {TONE_META[p.tone].label}
                        </span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ${
                            p.status === "final" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {p.status}
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(p.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                        </span>
                      </div>
                      <div className="font-medium mt-1.5 truncate">{p.title}</div>
                      <div className="text-sm text-gray-600 mt-1 line-clamp-2 whitespace-pre-wrap">{p.content}</div>
                    </div>
                    <div className="flex flex-col gap-1.5 shrink-0">
                      <button
                        onClick={() => copyContent(p.content)}
                        className="text-xs px-2.5 py-1 rounded border border-gray-300 hover:bg-white transition-colors"
                      >
                        Copy
                      </button>
                      <button
                        onClick={() => deletePost(p._id)}
                        className="text-xs px-2.5 py-1 rounded border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function StatCard({ label, value, emoji }: { label: string; value: string | number; emoji: string }) {
  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200">
      <div className="flex items-center gap-2 text-gray-500 text-sm">
        <span>{emoji}</span>
        <span>{label}</span>
      </div>
      <div className="text-2xl font-semibold mt-1">{value}</div>
    </div>
  );
}
