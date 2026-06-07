# 🎤 漫才台本ジェネレーター

テーマを入力すると、AI（Claude）が漫才の台本（ボケ・ツッコミ形式）を生成する Web アプリです。芸人・お笑い志望者向け。

## 機能

- テーマ・キーワードを入力
- 台本の長さを選択（1分 / 3分）
- 「生成」ボタンで漫才台本を出力
- ボケ(A) / ツッコミ(B) の掛け合い形式で表示

## 技術スタック

- [Next.js 16](https://nextjs.org/)（App Router）+ TypeScript
- Tailwind CSS v4
- [Anthropic Claude API](https://www.anthropic.com/)（`claude-sonnet-4-6`）/ `@anthropic-ai/sdk`

## セットアップ

前提: Node.js 18 以上

### 1. 依存をインストール

```bash
npm install
```

### 2. 環境変数を設定

`.env.example` をコピーして `.env.local` を作成し、Anthropic API キーを設定します。

```bash
cp .env.example .env.local
```

`.env.local` を編集:

```
ANTHROPIC_API_KEY=sk-ant-xxxxxxxx...
```

> API キーは [Anthropic Console](https://console.anthropic.com/) で発行できます。
> `.env.local` は Git にコミットされません（API キーがブラウザや GitHub に漏れません）。

### 3. 開発サーバーを起動

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000) を開きます。

## 使い方

1. テーマを入力（例: `コンビニ`）
2. 長さを選択（1分 / 3分）
3. 「台本を生成する」をクリック
4. ボケ・ツッコミの掛け合い台本が表示されます

<!-- ここにスクリーンショットを貼るとポートフォリオとして見栄えします -->
<!-- ![スクリーンショット](docs/screenshot.png) -->

## アーキテクチャ

- フロント（[app/page.tsx](app/page.tsx)）から `POST /api/generate` を呼び出す
- API ルート（[app/api/generate/route.ts](app/api/generate/route.ts)）が **サーバー側で** Claude API を呼ぶ
- API キーはサーバーの環境変数のみで保持し、**ブラウザには露出しない**
- Claude の **tool use** で構造化出力を強制し、台本を `{ role, text }` の配列として安全に受け取る
- システムプロンプト + tool 定義に **プロンプトキャッシュ**（`cache_control`）を適用

## デプロイ（Vercel）

1. GitHub にリポジトリを push
2. [Vercel](https://vercel.com/new) で New Project → リポジトリを import
3. **Environment Variables** に `ANTHROPIC_API_KEY` を設定
4. Deploy

## MVP の範囲外（今後の拡張候補）

- 台本の保存・編集
- 漫才スタイルの選択
- ログイン機能
- 「もっとボケを強く」などの微調整指示
