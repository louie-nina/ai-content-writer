import Anthropic from "@anthropic-ai/sdk";
import type { Platform, Tone } from "./platforms";
import { PLATFORM_META, TONE_META } from "./platforms";

let client: Anthropic | null = null;

export function getAnthropic(): Anthropic {
  if (!client) {
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) throw new Error("Please define ANTHROPIC_API_KEY in .env.local");
    client = new Anthropic({ apiKey: key });
  }
  return client;
}

export const CLAUDE_MODEL = "claude-haiku-4-5-20251001";

export function buildSystemPrompt(platform: Platform, tone: Tone): string {
  const p = PLATFORM_META[platform];
  const t = TONE_META[tone];
  return [
    `You are an expert content writer. You produce high-quality ${p.label} content in a ${t.label.toLowerCase()} tone.`,
    `Guidelines for ${p.label}: ${p.description}`,
    `Hard limit: ${p.maxChars} characters.`,
    `Output ONLY the content itself — no preface like "Here is your post:" and no closing remarks. The first character of your response is the first character of the post.`,
  ].join("\n");
}

export type GenerateMode = "create" | "refine";

export function buildUserPrompt(mode: GenerateMode, prompt: string, existing?: string): string {
  if (mode === "refine" && existing) {
    return `Existing draft:\n---\n${existing}\n---\n\nApply this change and return the full updated post:\n${prompt}`;
  }
  return prompt;
}
