// 漫才台本ジェネレーターで共有する型定義

/** 発話者の役割。A=ボケ / B=ツッコミ */
export type Role = "A" | "B";

/** 台本の1発話（誰がどのセリフを言うか） */
export type ScriptLine = {
  role: Role;
  text: string;
};

/** 生成する台本の長さ */
export type ScriptLength = "1min" | "3min";

/** /api/generate へのリクエストボディ */
export type GenerateRequest = {
  theme: string;
  length: ScriptLength;
};

/** /api/generate からのレスポンス（成功時） */
export type GenerateResponse = {
  lines: ScriptLine[];
};

/** API エラーレスポンス */
export type ErrorResponse = {
  error: string;
};
