import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import { SYSTEM_PROMPT, buildUserPrompt } from "@/lib/prompt";
import type { ScriptLine } from "@/lib/types";

export const runtime = "nodejs";

const MODEL = "llama-3.3-70b-versatile";

export async function POST(req: Request) {
  if (!process.env.GROQ_API_KEY) {
    return NextResponse.json(
      { error: "サーバーに GROQ_API_KEY が設定されていません。" },
      { status: 500 },
    );
  }

  const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

  const body = await req.json().catch(() => null);
  const theme: string =
    typeof body?.theme === "string" ? body.theme.trim() : "";
  const length: unknown = body?.length;

  if (!theme) {
    return NextResponse.json(
      { error: "テーマを入力してください。" },
      { status: 400 },
    );
  }
  if (theme.length > 100) {
    return NextResponse.json(
      { error: "テーマは100文字以内で入力してください。" },
      { status: 400 },
    );
  }
  if (length !== "1min" && length !== "3min") {
    return NextResponse.json(
      { error: "長さの指定が不正です。" },
      { status: 400 },
    );
  }

  try {
    const completion = await client.chat.completions.create({
      model: MODEL,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            SYSTEM_PROMPT +
            "\n\n必ず以下のJSON形式のみで出力してください。説明文は不要です。\n" +
            '{"lines": [{"role": "A", "text": "セリフ"}, {"role": "B", "text": "セリフ"}, ...]}',
        },
        {
          role: "user",
          content: buildUserPrompt(theme, length),
        },
      ],
      max_tokens: 4096,
    });

    const text = completion.choices[0]?.message?.content ?? "";
    const parsed = JSON.parse(text) as { lines?: unknown };

    const lines: ScriptLine[] = Array.isArray(parsed?.lines)
      ? parsed.lines.filter((l): l is ScriptLine => {
          if (typeof l !== "object" || l === null) return false;
          const obj = l as Record<string, unknown>;
          return (
            (obj.role === "A" || obj.role === "B") &&
            typeof obj.text === "string" &&
            obj.text.trim() !== ""
          );
        })
      : [];

    if (lines.length === 0) {
      return NextResponse.json(
        {
          error:
            "台本を生成できませんでした。テーマを変えて再度お試しください。",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({ lines });
  } catch (error) {
    console.error("Groq API error:", error);
    return NextResponse.json(
      { error: "AI の呼び出し中にエラーが発生しました。" },
      { status: 502 },
    );
  }
}
