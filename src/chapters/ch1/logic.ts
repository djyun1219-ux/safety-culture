/** 1장 점수 계산·내보내기 — 원본 ch1Scores / catScore / exportMd(1장 부분)와 같은 계산 */
import type { AppState } from "@/lib/store";
import { answered, sum, type Level } from "@/lib/util";
import { GAP, POS, QUAD, SURVEY, type SurveyCat } from "./data";

export type TmItem = { n: string; q: number; h: number };
export type Ch1State = {
  survey: Record<string, (number | null)[]>;
  gap: number[];
  brand: (number | null)[];
  tm: TmItem[];
  onb: (number | null)[];
  sample?: boolean;
};

export const get = (S: AppState) => S.ch1 as Ch1State;

/** 영역 평균. 역문항은 6-v */
export function catScore(st: Ch1State, c: SurveyCat): number | null {
  const a = st.survey[c.k] || [];
  const vals: number[] = [];
  c.q.forEach((_, i) => {
    let v = a[i];
    if (!v) return;
    if (c.rev && c.rev.includes(i)) v = 6 - v;
    vals.push(v);
  });
  return vals.length ? sum(vals) / vals.length : null;
}

export const gapExt = (g: number[]) => g.filter((v) => v === 1 || v === 5).length;

export function brandPct(b: (number | null)[]) {
  const ans = answered(b);
  return ans.length ? (sum(ans) / (ans.length * 2)) * 100 : null;
}

export function tmBy(tm: TmItem[]) {
  const by: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  tm.forEach((x) => (by[x.q] += x.h));
  return { by, tot: sum(tm.map((x) => x.h)) };
}

export function onbPct(o: (number | null)[]) {
  const ans = answered(o);
  return ans.length ? (ans.filter((v) => v === 1).length / ans.length) * 100 : null;
}

export function scores(S: AppState) {
  const st = get(S);
  const rows = answered(SURVEY.map((c) => catScore(st, c)));
  const sv = rows.length ? sum(rows) / rows.length : null;
  const ext = gapExt(st.gap);
  const bp = brandPct(st.brand);
  const { by, tot } = tmBy(st.tm);
  const p2 = tot ? (by[2] / tot) * 100 : null;
  const op = onbPct(st.onb);
  const done = [sv, bp, p2, op].filter((v) => v != null).length + 1;
  return { sv, ext, bp, p2, op, done };
}

export function status(S: AppState): "on" | "part" | "" {
  const d = scores(S).done;
  return d >= 5 ? "on" : d >= 2 ? "part" : "";
}
export const isDone = (S: AppState) => scores(S).done >= 5;

export const lvSurvey = (v: number): Level => (v >= 3.8 ? "good" : v >= 3 ? "mid" : "bad");

/** 결과 내보내기(Markdown) 1장 부분 */
export function md(S: AppState): string[] {
  const st = get(S);
  const c = scores(S);
  const L = ["## 1장 안전 인식 진단", "", "| 도구 | 결과 |", "|---|---|"];
  L.push("| A 인식 설문 평균 | " + (c.sv == null ? "—" : c.sv.toFixed(2) + " / 5") + " |");
  SURVEY.forEach((x) => {
    const v = catScore(st, x);
    L.push("| · " + x.n + " | " + (v == null ? "—" : v.toFixed(2)) + " |");
  });
  L.push("| B 양극단 쟁점 | " + c.ext + " / 6 |");
  GAP.forEach((x, i) => L.push("| · " + x.t + " | " + POS[st.gap[i] - 1] + " |"));
  L.push("| C 안전 브랜드 | " + (c.bp == null ? "—" : Math.round(c.bp) + " / 100") + " |");
  L.push("| D 제2사분면 비중 | " + (c.p2 == null ? "—" : Math.round(c.p2) + "%") + " |");
  st.tm.forEach((x) => L.push("| · " + QUAD[x.q].n + " " + x.n + " | " + x.h + "h |"));
  L.push("| E 온보딩 성격 | " + (c.op == null ? "—" : Math.round(c.op) + "%") + " |");
  return L;
}

