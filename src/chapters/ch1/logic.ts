/** 1장 점수 계산·내보내기 — 원본 ch1Scores / catScore / exportMd(1장 부분)와 같은 계산 */
import type { AppState } from "@/lib/store";
import { answered, sum, type Level } from "@/lib/util";
import { GAP, POS, QUAD, SOURCES14, SRC_OPTS, SURVEY, type SurveyCat } from "./data";

export type TmItem = { n: string; q: number; h: number };
export type Ch1State = {
  survey: Record<string, (number | null)[]>;
  gap: number[];
  brand: (number | null)[];
  tm: TmItem[];
  onb: (number | null)[];
  /** F 표 1.4 정보원 8개: 2 뚜렷이 보임 · 1 약하게 보임 · 0 보이지 않음 (예전 저장값에는 없을 수 있다) */
  src?: (number | null)[];
  /** F 정보원별 메모 */
  srcMemo?: string[];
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

/** F 정보원 점검: 확인한 정보원 수와 안전 가시성(합계 ÷ 확인한 수 × 2) — 가시성 계산은 플랫폼 해석 */
export function srcStats(st: Ch1State) {
  const raw: unknown[] = Array.isArray(st.src) ? st.src : [];
  // 0·1·2 숫자만 응답으로 센다 (손으로 고친 백업의 문자열·범위 밖 값은 미확인으로 본다)
  const a = SOURCES14.map((_, i) => (raw[i] === 0 || raw[i] === 1 || raw[i] === 2 ? (raw[i] as number) : null));
  const ans = answered(a);
  return { n: ans.length, k: SOURCES14.length, pct: ans.length ? (sum(ans) / (ans.length * 2)) * 100 : null, none: a.flatMap((v, i) => (v === 0 ? [SOURCES14[i][0]] : [])) };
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
  const sr = srcStats(st);
  const done = [sv, bp, p2, op, sr.pct].filter((v) => v != null).length + 1;
  return { sv, ext, bp, p2, op, sr, done };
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
  L.push("| F 정보원 점검 (표 1.4) | " + (c.sr.pct == null ? "—" : "확인 " + c.sr.n + "/" + c.sr.k + " · 안전 가시성 " + Math.round(c.sr.pct) + "%") + " |");
  SOURCES14.forEach((x, i) => {
    const v = Array.isArray(st.src) ? st.src[i] : null;
    const m0 = Array.isArray(st.srcMemo) ? st.srcMemo[i] : "";
    const m = typeof m0 === "string" ? m0.trim() : "";
    if (v == null && !m) return;
    const w = SRC_OPTS.find((o) => o[0] === v);
    L.push("| · " + x[0] + " | " + (w ? w[1] : "미확인") + (m ? " — " + m.replace(/\|/g, "/").replace(/\n/g, " ") : "") + " |");
  });
  return L;
}

