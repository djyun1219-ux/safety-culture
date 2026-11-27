/** 7장 점수 계산·내보내기 — 원본 vis7Score / rwStats / ly7Score / ch7Scores / exportMd(7장 부분)와 같은 계산 */
import type { AppState } from "@/lib/store";
import { cell } from "@/lib/util";
import { LY7, MSG7, type LyKey } from "./data";

type V = number | null | undefined;
export type RwRow = { t: string; who: string; acc: string; lim: string; r: V; a: V; s: V };
export type Ch7State = {
  msg: V[];
  mbwa: V[];
  rows: RwRow[];
  ly: LyKey;
  lyv: Partial<Record<LyKey, V[]>>;
  acc: V[];
  cons: V[];
  exp: V[];
  sample?: boolean;
};

export const LY_KEYS: LyKey[] = ["L", "M", "S", "E"];

/** 원본 ch7Init()과 같은 기본값을 채워서 돌려준다 */
export const get = (S: AppState): Ch7State => {
  const c = (S.ch7 || {}) as Partial<Ch7State>;
  return {
    msg: c.msg || [],
    mbwa: c.mbwa || [],
    rows: c.rows || [],
    ly: c.ly || "L",
    lyv: c.lyv || {},
    acc: c.acc || [],
    cons: c.cons || [],
    exp: c.exp || [],
    sample: c.sample,
  };
};

export type P3 = { n: number; s: number; p: number };

/** 원본 pct3(arr, n): 앞 n개 중 답한 값의 합과 비율(2점 만점) */
export function pct3(arr: V[], n: number): P3 | null {
  const a: number[] = [];
  for (let i = 0; i < n; i++) if (arr[i] != null) a.push(arr[i] as number);
  if (!a.length) return null;
  const s = a.reduce((x, y) => x + y, 0);
  return { n: a.length, s, p: (s / (a.length * 2)) * 100 };
}

/** 원본 vis7Score() */
export function vis7Score(st: Ch7State) {
  const m = pct3(st.msg, MSG7.length);
  const b = st.mbwa.filter((v) => v != null);
  const bp = b.length ? (b.filter((v) => v === 1).length / b.length) * 100 : null;
  return { m, bp, bn: b.length };
}

/** 원본 rwStats() */
export function rwStats(st: Ch7State) {
  const R = st.rows;
  let al = 0,
    noAuth = 0,
    noAcc = 0,
    noRes = 0;
  R.forEach((r) => {
    if (r.r === 1 && r.a === 1 && r.s === 1 && r.acc) al++;
    if (r.r === 1 && r.a === 0) noAuth++;
    if (!r.acc) noAcc++;
    if (r.r === 1 && r.s === 0) noRes++;
  });
  return { n: R.length, al, noAuth, noAcc, noRes };
}

/** 원본 ly7Score(k) */
export function ly7Score(st: Ch7State, k: LyKey): P3 | null {
  const v = st.lyv[k] || [];
  return pct3(v, LY7[k].items.length);
}

/** 계층 이름에서 괄호 앞부분 (원본 LY7[k].n.split(" (")[0]) */
export const lyShort = (k: LyKey) => LY7[k].n.split(" (")[0];

export function scores(S: AppState) {
  const st = get(S);
  const v = vis7Score(st);
  const rw = rwStats(st);
  const ac = st.acc.filter((x): x is number => x != null);
  const cs = st.cons.filter((x): x is number => x != null);
  const ex = st.exp.filter((x): x is number => x != null);
  const acT = ac.reduce((x, y) => x + y, 0);
  const lys = LY_KEYS.map((k) => ly7Score(st, k)).filter((x): x is P3 => !!x);
  const lyAvg = lys.length ? lys.reduce((x, y) => x + y.p, 0) / lys.length : null;
  const done = [v.m, rw.n ? 1 : null, lys.length ? 1 : null, ac.length ? 1 : null, cs.length ? 1 : null].filter(
    (x) => x != null,
  ).length;
  return {
    v,
    rw,
    acN: ac.length,
    acT,
    csG: cs.filter((x) => x === 1).length,
    csN: cs.length,
    exAvg: ex.length ? ex.reduce((x, y) => x + y, 0) / ex.length : null,
    lyAvg,
    lyN: lys.length,
    done,
  };
}

export function status(S: AppState): "on" | "part" | "" {
  const d = scores(S).done;
  return d >= 4 ? "on" : d >= 2 ? "part" : "";
}
export const isDone = (S: AppState) => scores(S).done >= 4;

/** 결과 내보내기(Markdown) 7장 부분 */
export function md(S: AppState): string[] {
  const st = get(S);
  const c7 = scores(S);
  const L: string[] = ["", "## 7장 책임·권한·책임성", "", "| 도구 | 결과 |", "|---|---|"];
  L.push(
    "| A 리더십 가시성 | " +
      (c7.v.m ? Math.round(c7.v.m.p) + "%" : "—") +
      (c7.v.bp != null ? " · MBWA " + Math.round(c7.v.bp) + "%" : "") +
      " |",
  );
  L.push(
    "| B 삼위일체 정렬 | " +
      (c7.rw.n ? c7.rw.al + "/" + c7.rw.n + " · 권한 없는 책임 " + c7.rw.noAuth + " · 책임성 미정 " + c7.rw.noAcc : "—") +
      " |",
  );
  st.rows.forEach((r) => {
    L.push(
      "| · " +
        cell(r.t) +
        " (" +
        r.who +
        ") | 책임 " +
        (r.r === 1 ? "○" : "×") +
        " 권한 " +
        (r.a === 1 ? "○" : "×") +
        " 자원 " +
        (r.s === 1 ? "○" : "×") +
        " 책임성 " +
        (r.acc || "미정") +
        " |",
    );
  });
  LY_KEYS.forEach((k) => {
    const x = ly7Score(st, k);
    if (x) L.push("| C " + lyShort(k) + " | " + Math.round(x.p) + "% |");
  });
  L.push("| D 책임 체계 5요소 | " + (c7.acN ? c7.acT + "/15" : "—") + " |");
  L.push("| E 결과 설정 | " + (c7.csN ? "균형 " + c7.csG + "/" + c7.csN : "—") + " |");
  L.push("| F 리더십 기대 | " + (c7.exAvg == null ? "—" : c7.exAvg.toFixed(1) + "/5") + " |");
  return L;
}
