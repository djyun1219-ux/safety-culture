/** 10장 점수 계산·내보내기 — 원본 def10Score / p3 / cnt / spTop / ch10Scores / exportMd(10장 부분)와 같은 계산 */
import type { AppState } from "@/lib/store";
import { cell } from "@/lib/util";
import { BAR10, DEFQ10, DEPT10, ST10 } from "./data";

type V = number | null | undefined;

export type SpLog = { d: string; n: string; lv: number[]; m: string };
/** 위험 스펙트럼: name·lv·memo = 작성 중인 시나리오, log = 기록 */
export type SpState = { name: string; lv: number[]; memo: string; log: SpLog[] };

export type Ch10State = {
  def: (string | null | undefined)[];
  defq: V[];
  bar: V[];
  st: V[];
  rm: V[];
  sp: SpState;
  sample?: boolean;
};

/** 원본 ch10Init(): 빠진 칸을 빈 값으로 채워 읽는다 */
export const get = (S: AppState): Ch10State => {
  const o = (S.ch10 || {}) as Partial<Ch10State>;
  const sp = (o.sp || {}) as Partial<SpState>;
  return {
    def: o.def || [],
    defq: o.defq || [],
    bar: o.bar || [],
    st: o.st || [],
    rm: o.rm || [],
    sp: { name: sp.name || "", lv: sp.lv || [], memo: sp.memo || "", log: sp.log || [] },
    sample: o.sample,
  };
};

export type Pct3 = { n: number; s: number; p: number };
/** 원본 pct3(arr,n)||{n:0,s:0,p:0} (= p3) */
export function p3(arr: V[], n: number): Pct3 {
  const a: number[] = [];
  for (let i = 0; i < n; i++) {
    const v = arr[i];
    if (v != null) a.push(v);
  }
  if (!a.length) return { n: 0, s: 0, p: 0 };
  const s = a.reduce((x, y) => x + y, 0);
  return { n: a.length, s, p: (s / (a.length * 2)) * 100 };
}

export type Cnt = { n: number; g: number };
/** 원본 cnt(a): 답한 수 n, 1인 수 g */
export function cnt(a: V[]): Cnt {
  const x = a.filter((v): v is number => v != null);
  return { n: x.length, g: x.filter((v) => v === 1).length };
}

/** 원본 def10Score(): DEFQ10[i][1]이 0인 문항은 뒤집어 센다 */
export function def10Score(st: Ch10State): { n: number; g: number; p: number } | null {
  let n = 0,
    g = 0;
  DEFQ10.forEach((q, i) => {
    const v = st.defq[i];
    if (v == null) return;
    n++;
    g += q[1] ? v : 1 - v;
  });
  return n ? { n, g, p: (g / n) * 100 } : null;
}

/** 원본 spTop(lv): 가장 높은(작은) 단계. 3개 이상 결합이고 1단계가 없으면 1단계로 상향 */
export function spTop(lv: number[]): number | null {
  if (!lv.length) return null;
  const m = Math.min(...lv);
  if (lv.length >= 3 && m > 1) return 1;
  return m;
}

/** 원본 r.lv.slice().sort() (기본 문자열 정렬 그대로) */
export const lvSorted = (lv: number[]) => lv.slice().sort();

export function scores(S: AppState) {
  const s = get(S);
  const d = def10Score(s),
    b = p3(s.bar, BAR10.length),
    st = p3(s.st, ST10.length),
    rm = cnt(s.rm);
  const log = s.sp.log;
  const hi = log.filter((r) => {
    const t = spTop(r.lv);
    return t != null && t <= 2;
  }).length;
  const stDone = s.st.filter((v) => v === 2).length;
  const done = [d, b.n ? 1 : null, st.n ? 1 : null, rm.n ? 1 : null, log.length ? 1 : null].filter(
    (v) => v != null,
  ).length;
  return { d, b, st, stDone, rm, log: log.length, hi, done };
}

export function status(S: AppState): "on" | "part" | "" {
  const d = scores(S).done;
  return d >= 4 ? "on" : d >= 2 ? "part" : "";
}
export const isDone = (S: AppState) => scores(S).done >= 4;

/** 결과 내보내기(Markdown) 10장 부분 */
export function md(S: AppState): string[] {
  const s = get(S);
  const c10 = scores(S);
  const L: string[] = ["", "## 10장 위험 관리 원칙", "", "| 도구 | 결과 |", "|---|---|"];
  L.push("| A 위험 정의 정렬 | " + (c10.d ? Math.round(c10.d.p) + "%" : "—") + " |");
  DEPT10.forEach((d, i) => {
    const v = s.def[i];
    if (v) L.push("| · " + cell(d[0]) + " | " + cell(v) + " |");
  });
  L.push("| B 장애물 부담 | " + (c10.b.n ? Math.round(c10.b.p) + "%" : "—") + " |");
  L.push("| C 위험 평가 8단계 | " + (c10.st.n ? c10.stDone + "/8 완료" : "—") + " |");
  L.push("| D 위험 관리 부서 연계 | " + (c10.rm.n ? c10.rm.g + "/" + c10.rm.n : "—") + " |");
  L.push("| E 위험 스펙트럼 | 기록 " + c10.log + "건 · 1~2단계 " + c10.hi + "건 |");
  s.sp.log.forEach((r) => {
    L.push(
      "| · " +
        r.d +
        " " +
        cell(r.n) +
        " | 단계 " +
        lvSorted(r.lv).join("·") +
        " → 최고 " +
        spTop(r.lv) +
        (r.m ? " · " + cell(r.m) : "") +
        " |",
    );
  });
  return L;
}
