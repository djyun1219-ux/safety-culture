/** 2장 점수 계산·내보내기 — 원본 chk2Score / flagsScore / ch2Scores / exportMd(2장 부분)와 같은 계산 */
import type { AppState } from "@/lib/store";
import { cell } from "@/lib/util";
import { CHK2, CHK2_REV, CTYPE_N, FL, FLAGS, GAPQ } from "./data";

export type LvRow = { a: string; v: string; m: number | null; s: string };
export type Ch2State = {
  chk: (number | null)[];
  lv: LvRow[];
  ctype: number | null;
  flags: (number | null)[];
  pn: (number | null)[];
  nrc: (number | null)[];
  gapq: (string | null)[];
  sample?: boolean;
};

export const get = (S: AppState) => S.ch2 as Ch2State;

/** A. 체크리스트 — 역문항은 1-v */
export function chk2Score(st: Ch2State): { n: number; g: number; p: number } | null {
  const a = st.chk;
  let n = 0,
    g = 0;
  CHK2.forEach((_, i) => {
    let v = a[i];
    if (v == null) return;
    n++;
    if (CHK2_REV.indexOf(i) >= 0) v = 1 - v;
    g += v;
  });
  return n ? { n, g, p: (g / n) * 100 } : null;
}

/** D. 경고 신호 */
export function flagsScore(st: Ch2State): { n: number; s: number; max: number; p: number } | null {
  const a = st.flags;
  let n = 0,
    s = 0;
  FLAGS.forEach((_, i) => {
    const v = a[i];
    if (v == null) return;
    n++;
    s += v;
  });
  return n ? { n, s, max: n * 2, p: (s / (n * 2)) * 100 } : null;
}

export function scores(S: AppState) {
  const st = get(S);
  const c = chk2Score(st),
    f = flagsScore(st);
  const lv = st.lv;
  const mis = lv.filter((r) => r.m == 1).length;
  const pn = st.pn.filter((v): v is number => v != null);
  const pnp = pn.length ? (pn.filter((v) => v === 1).length / pn.length) * 100 : null;
  const nr = st.nrc.filter((v): v is number => v != null);
  const nrp = nr.length ? (nr.reduce((x, y) => x + y, 0) / (nr.length * 2)) * 100 : null;
  const done = [c, f, lv.length ? 1 : null, st.ctype, pnp, nrp].filter((v) => v != null).length;
  return {
    chk: c ? c.p : null,
    flags: f ? f.p : null,
    flagsRaw: f,
    lvN: lv.length,
    lvMis: mis,
    ctype: st.ctype,
    pn: pnp,
    nrc: nrp,
    done,
  };
}

export function status(S: AppState): "on" | "part" | "" {
  const d = scores(S).done;
  return d >= 5 ? "on" : d >= 2 ? "part" : "";
}
export const isDone = (S: AppState) => scores(S).done >= 5;

/** 결과 내보내기(Markdown) 2장 부분 */
export function md(S: AppState): string[] {
  const st = get(S);
  const c2 = scores(S);
  const L: string[] = ["", "## 2장 조직문화 격차분석", "", "| 도구 | 결과 |", "|---|---|"];
  L.push("| A 기본 체크리스트 긍정 비율 | " + (c2.chk == null ? "—" : Math.round(c2.chk) + "%") + " |");
  L.push("| B 3수준 불일치 | " + (c2.lvN ? c2.lvMis + "/" + c2.lvN + "건" : "—") + " |");
  st.lv.forEach((r) => L.push("| · " + r.a + " / " + r.v + " | " + (r.m == 1 ? "불일치" : "일치") + " — " + r.s + " |"));
  L.push("| C 문화 유형 | " + (c2.ctype == null ? "—" : CTYPE_N[c2.ctype]) + " |");
  L.push("| D 경고 신호 | " + (c2.flagsRaw ? c2.flagsRaw.s + "/" + c2.flagsRaw.max : "—") + " |");
  FLAGS.forEach((f, i) => {
    const v = st.flags[i];
    L.push("| · " + (i + 1) + ". " + f[0] + " | " + (v == null ? "—" : FL[v][1]) + " |");
  });
  L.push("| E 긍정 문화 비율 | " + (c2.pn == null ? "—" : Math.round(c2.pn) + "%") + " |");
  L.push("| F NRC 9특성 충족 | " + (c2.nrc == null ? "—" : Math.round(c2.nrc) + "%") + " |");
  GAPQ.forEach((q, i) => {
    const v = st.gapq[i];
    if (v && v.trim()) L.push("| G " + q + " | " + cell(v) + " |");
  });
  return L;
}
