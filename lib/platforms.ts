export const PLATFORMS = ["linkedin", "twitter", "blog", "email"] as const;
export type Platform = (typeof PLATFORMS)[number];

export const TONES = ["professional", "casual", "funny", "inspirational"] as const;
export type Tone = (typeof TONES)[number];

export const PLATFORM_META: Record<Platform, { label: string; emoji: string; maxChars: number; description: string }> = {
  linkedin: { label: "LinkedIn", emoji: "💼", maxChars: 3000, description: "Professional network post, allow line breaks and hashtags." },
  twitter: { label: "Twitter / X", emoji: "🐦", maxChars: 280, description: "Single tweet, punchy, under 280 characters." },
  blog: { label: "Blog Post", emoji: "📝", maxChars: 8000, description: "Long-form blog post with headings and paragraphs in Markdown." },
  email: { label: "Email", emoji: "✉️", maxChars: 2000, description: "Professional email with subject line and body." },
};

export const TONE_META: Record<Tone, { label: string; emoji: string }> = {
  professional: { label: "Professional", emoji: "🎯" },
  casual: { label: "Casual", emoji: "😎" },
  funny: { label: "Funny", emoji: "😄" },
  inspirational: { label: "Inspirational", emoji: "✨" },
};
