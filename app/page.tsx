"use client";

import { useState } from "react";
import type { ScriptLength, ScriptLine } from "@/lib/types";

export default function Home() {
  const [theme, setTheme] = useState("");
  const [length, setLength] = useState<ScriptLength>("1min");
  const [lines, setLines] = useState<ScriptLine[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const canGenerate = theme.trim() !== "" && !loading;

  async function handleGenerate() {
    if (!canGenerate) return;
    setLoading(true);
    setError("");
    setLines([]);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: theme.trim(), length }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "生成に失敗しました。");
        return;
      }
      setLines(data.lines as ScriptLine[]);
    } catch {
      setError("通信エラーが発生しました。ネットワークを確認してください。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-8 px-5 py-12">
      {/* タイトル */}
      <header className="text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          🎤 漫才台本ジェネレーター
        </h1>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          テーマを入力すると、AI がボケ・ツッコミの掛け合い台本を作ります。
        </p>
      </header>

      {/* 入力フォーム */}
      <section className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-col gap-2">
          <label htmlFor="theme" className="text-sm font-medium">
            テーマ・キーワード
          </label>
          <input
            id="theme"
            type="text"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleGenerate();
            }}
            placeholder="例: コンビニ、宇宙旅行、犬の散歩"
            maxLength={100}
            className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-base outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:ring-zinc-800"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="length" className="text-sm font-medium">
            長さ
          </label>
          <select
            id="length"
            value={length}
            onChange={(e) => setLength(e.target.value as ScriptLength)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-base outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:ring-zinc-800"
          >
            <option value="1min">1分（ショート）</option>
            <option value="3min">3分（じっくり）</option>
          </select>
        </div>

        <button
          onClick={handleGenerate}
          disabled={!canGenerate}
          className="mt-2 inline-flex items-center justify-center rounded-lg bg-zinc-900 px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {loading ? "生成中…" : "台本を生成する"}
        </button>
      </section>

      {/* エラー表示 */}
      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      {/* ローディング中のプレースホルダー */}
      {loading && (
        <div className="flex flex-col items-center gap-3 py-10 text-zinc-500">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-700" />
          <p className="text-sm">AI が台本を考えています…</p>
        </div>
      )}

      {/* 生成結果（掛け合い表示） */}
      {lines.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">生成された台本</h2>
          <div className="flex flex-col gap-3">
            {lines.map((line, i) => {
              const isBoke = line.role === "A";
              return (
                <div
                  key={i}
                  className={`flex ${isBoke ? "justify-start" : "justify-end"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-base leading-relaxed ${
                      isBoke
                        ? "rounded-tl-sm bg-amber-100 text-amber-950 dark:bg-amber-950/60 dark:text-amber-100"
                        : "rounded-tr-sm bg-sky-100 text-sky-950 dark:bg-sky-950/60 dark:text-sky-100"
                    }`}
                  >
                    <span className="mb-0.5 block text-xs font-bold opacity-60">
                      {isBoke ? "A（ボケ）" : "B（ツッコミ）"}
                    </span>
                    {line.text}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
