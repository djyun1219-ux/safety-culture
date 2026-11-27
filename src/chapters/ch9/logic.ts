/** 9장 점수 계산·내보내기 — 원본 cnt / acc9Score / ch9Scores / exportMd(9장 부분)와 같은 계산 */
import type { AppState } from "@/lib/store";
import { cell } from "@/lib/util";
import { ACC9, ACC9_BAD, PN9, SN9 } from "./data";

type V = number | null | undefined;

export type RgLog = { d: string; t: string; h: string; p: number; s: number; c: number; m: string };
export type RgField = "rgTask" | "rgHazard" | "rgCtrl" | "rgFreq" | "rgMemo";
/** 위험 지침 카드: p·s = 진행 중인 가능성·심각도 선택, f = 입력칸 값, log = 평가 기록 */
export type RgState = { p: number | null; s: number | null; f: Partial<Record<RgField, string>>; log: RgLog[] };
export type ErRow = { n: string; d: number; f: number };

export type Ch9State = {
  qa: V[];
  rg: RgState;
  er: ErRow[];
  acc: V[];
  sample?: boolean;
};

/** 원본 ch9Init(): 빠진 칸을 빈 값으로 채워 읽는다 */
export const get = (S: AppState): Ch9State => {
  const o = (S.ch9 || {}) as Partial<Ch9State>;
  const rg = (o.rg || {}) as Partial<RgState>;
  return {
    qa: o.qa || [],
    rg: { p: rg.p ?? null, s: rg.s ?? null, f: rg.f || {}, log: rg.log || [] },
    er: o.er || [],
    acc: o.acc || [],
    sample: o.sample,
  };
};

export type Cnt = { n: number; g: number };
/** 원본 cnt(a): 답한 수 n, 1인 수 g */
export function cnt(a: V[]): Cnt {
  const x = a.filter((v): v is number => v != null);
  return { n: x.length, g: x.filter((v) => v === 1).length };
}

/** 원본 acc9Score(): '아니오가 좋음' 문항은 뒤집어 센다 */
export function acc9Score(st: Ch9State): { n: number; g: number; p: number } | null {
  let n = 0,
    g = 0;
  ACC9.forEach((_, i) => {
    let v = st.acc[i];
    if (v == null) return;
    n++;
    if (ACC9_BAD.indexOf(i) >= 0) v = 1 - v;
    g += v;
  });
  return n ? { n, g, p: (g / n) * 100 } : null;
}

export const erTotal = (r: ErRow) => r.d * r.f;
/** 총점 내림차순 (원본 sort(b.d*b.f-a.d*a.f)) */
export const erSorted = (R: ErRow[]) => R.slice().sort((a, b) => b.d * b.f - a.d * a.f);

export function scores(S: AppState) {
  const st = get(S);
  const qa = cnt(st.qa),
    ac = acc9Score(st);
  const log = st.rg.log;
  const red = log.filter((r) => r.c === 3).length;
  const done = [qa.n ? 1 : null, log.length ? 1 : null, st.er.length ? 1 : null, ac].filter((v) => v != null).length;
  return { qa, ac, log: log.length, red, er: st.er.length, done };
}

export function status(S: AppState): "on" | "part" | "" {
  const d = scores(S).done;
  return d >= 3 ? "on" : d >= 1 ? "part" : "";
}
export const isDone = (S: AppState) => scores(S).done >= 3;

/** 결과 내보내기(Markdown) 9장 부분 */
export function md(S: AppState): string[] {
  const st = get(S);
  const c9 = scores(S);
  const L: string[] = ["", "## 9장 위험 인식·평가", "", "| 도구 | 결과 |", "|---|---|"];
  L.push("| A 의문 제기 태도 | " + (c9.qa.n ? c9.qa.g + "/" + c9.qa.n : "—") + " |");
  L.push("| B 위험 지침 카드 | 기록 " + c9.log + "건 · 등급 3: " + c9.red + "건 |");
  st.rg.log.forEach((r) => {
    L.push(
      "| · " +
        r.d +
        " " +
        cell(r.t) +
        (r.h ? " — " + cell(r.h) : "") +
        " | " +
        PN9[r.p].split(" (")[0] +
        " × " +
        SN9[r.s].split(" (")[0] +
        " → 등급 " +
        r.c +
        (r.m ? " · " + cell(r.m) : "") +
        " |",
    );
  });
  erSorted(st.er).forEach((r) => {
    L.push("| C " + cell(r.n) + " | " + r.d + " × " + r.f + " = " + r.d * r.f + " |");
  });
  L.push("| D 위험 수용 수준 | " + (c9.ac ? Math.round(c9.ac.p) + "%" : "—") + " |");
  return L;
}
