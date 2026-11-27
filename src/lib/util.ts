/** 순수 계산 도우미 (원본과 같은 계산). logic.ts에서 쓴다. */
export const avg = (a: number[]): number | null => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
export const sum = (a: number[]): number => a.reduce((x, y) => x + y, 0);
/** Markdown 표 칸 안의 | 를 / 로 바꾼다 (원본 .replace(/\|/g,"/")) */
export const cell = (s: unknown): string => String(s ?? "").replace(/\|/g, "/");
/** null/undefined가 아닌 값만 */
export const answered = <T,>(a: (T | null | undefined)[]): T[] => a.filter((v): v is T => v != null);
export type Level = "good" | "mid" | "bad" | "";
