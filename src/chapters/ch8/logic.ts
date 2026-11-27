/** 8장 점수 계산·내보내기 — 원본 base8Score / pct3 / cnt / charterCount / ch8Scores / exportMd(8장 부분)와 같은 계산 */
import type { AppState } from "@/lib/store";
import { CH8, EL8 } from "./data";

type V = number | null | undefined;

export type Ch8State = {
  lead: V[];
  base: V[];
  el: V[];
  talk: number | null;
  we: number | null;
  ask: number | null;
  hasCom: number | null;
  prob: V[];
  role: V[];
  charter: Record<string, string>;
  sub: V[];
  fu: V[];
  wi: V[];
  sample?: boolean;
};

/** 원본 ch8Init(): 빠진 칸을 빈 값으로 채워 읽는다 */
export const get = (S: AppState): Ch8State => {
  const o = (S.ch8 || {}) as Partial<Ch8State>;
  return {
    lead: o.lead || [],
    base: o.base || [],
    el: o.el || [],
    talk: o.talk ?? null,
    we: o.we ?? null,
    ask: o.ask ?? null,
    hasCom: o.hasCom ?? null,
    prob: o.prob || [],
    role: o.role || [],
    charter: o.charter || {},
    sub: o.sub || [],
    fu: o.fu || [],
    wi: o.wi || [],
    sample: o.sample,
  };
};

export type Pct3 = { n: number; s: number; p: number };
/** 원본 pct3(arr,n): 앞 n칸 중 답한 값의 합 / (답한 수×2) */
export function pct3(arr: V[], n: number): Pct3 | null {
  const a: number[] = [];
  for (let i = 0; i < n; i++) {
    const v = arr[i];
    if (v != null) a.push(v);
  }
  if (!a.length) return null;
  const s = a.reduce((x, y) => x + y, 0);
  return { n: a.length, s, p: (s / (a.length * 2)) * 100 };
}

export type Cnt = { n: number; g: number };
/** 원본 cnt(a): 답한 수 n, 1인 수 g */
export function cnt(a: V[]): Cnt {
  const x = a.filter((v): v is number => v != null);
  return { n: x.length, g: x.filter((v) => v === 1).length };
}

/** 원본 base8Score(): 리더십 조치 + 기본 조치 */
export function base8Score(st: Ch8State): Cnt | null {
  const a = st.lead.concat(st.base).filter((v): v is number => v != null);
  return a.length ? { n: a.length, g: a.filter((v) => v === 1).length } : null;
}

export function charterCount(st: Ch8State): number {
  let n = 0;
  CH8.forEach((_, i) => {
    const v = st.charter[i];
    if (v && String(v).trim()) n++;
  });
  return n;
}

export function scores(S: AppState) {
  const st = get(S);
  const b = base8Score(st),
    e = pct3(st.el, EL8.length),
    pa = cnt(st.prob),
    ra = cnt(st.role),
    sb = cnt(st.sub),
    fu = cnt(st.fu),
    wi = cnt(st.wi);
  const cc = charterCount(st);
  const done = [
    b,
    e,
    st.talk != null || st.we != null ? 1 : null,
    st.hasCom != null ? 1 : null,
    cc ? 1 : null,
    sb.n || fu.n ? 1 : null,
  ].filter((v) => v != null).length;
  return { b, e, pa, ra, sb, fu, wi, cc, talk: st.talk, we: st.we, hasCom: st.hasCom, done };
}

export function status(S: AppState): "on" | "part" | "" {
  const d = scores(S).done;
  return d >= 4 ? "on" : d >= 2 ? "part" : "";
}
export const isDone = (S: AppState) => scores(S).done >= 4;

export const WE8 = ["그들", "섞임", "우리"];

/** 결과 내보내기(Markdown) 8장 부분 */
export function md(S: AppState): string[] {
  const st = get(S);
  const c8 = scores(S);
  const L: string[] = ["", "## 8장 직원 참여·안전위원회", "", "| 도구 | 결과 |", "|---|---|"];
  L.push("| A 참여 기반 | " + (c8.b ? c8.b.g + "/" + c8.b.n : "—") + " |");
  L.push("| B 참여 13요소 | " + (c8.e ? Math.round(c8.e.p) + "%" : "—") + " |");
  L.push(
    "| C 경청 | " +
      (c8.talk == null ? "—" : "리더 발언 " + c8.talk + "%") +
      (c8.we != null ? " · " + WE8[c8.we] : "") +
      " |",
  );
  L.push(
    "| D 안전위원회 | " +
      (c8.hasCom === 0 ? "없음" : c8.pa.n ? "문제 " + c8.pa.g + "/9 · 역할 " + c8.ra.g + "/3" : "—") +
      " |",
  );
  L.push("| F 소위원회·후속·기능 | " + c8.sb.g + "/8 · " + c8.fu.g + "/4 · " + c8.wi.g + "/7 |");
  if (c8.cc) {
    L.push("", "### 안전위원회 팀 헌장 (부록 8.1)", "");
    CH8.forEach((f, i) => {
      const v = st.charter[i];
      if (v && String(v).trim()) L.push("- **" + f.split(" (")[0] + "**: " + String(v).replace(/\n/g, " "));
    });
  }
  return L;
}
