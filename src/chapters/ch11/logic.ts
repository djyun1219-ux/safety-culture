/** 11장 점수 계산·내보내기 — 활동 기반 안전 시스템(ABSS). 1~10장과 같은 형식으로 새로 만든 모듈 */
import type { AppState } from "@/lib/store";
import { cell } from "@/lib/util";
import {
  ABSS6,
  DAILY11,
  DUTY11,
  EQ11_ITEM,
  INV11_ACT,
  INV11_CA,
  INV11_COND,
  INV11_QA,
  INV11_START,
  INV11_TALK,
  INV11_TREE,
  INV11_TYPE,
  KPI11_1,
  KPI11_3,
  LOOP11,
  RANK11,
  TIP11,
  WEEK11,
} from "./data";
import { BLANK } from "./sample";

export type V = number | null | undefined;

export type DailyHead = { m: string; d: string; dept: string; name: string };
export type EqSheet = { hd: string; eq: string; gen: V[]; it: V[]; cm: string[] };
export type EqLog = { d: string; eq: string; r3: number; r2: number; m: string };
export type Inv = {
  title: string;
  start: V[];
  talk: V[];
  tree: string[];
  cond: number[];
  act: number[];
  type: number[];
  ca: V[];
  qa: V[];
};
/** 부록 11.3 지표 행: k = 0 미채택 · 1 선행 · 2 후행, n = #, p = %, m = 메모 */
export type Kpi3 = { k: V; n: string; p: string; m: string };

export type Ch11State = {
  /** A: 6요소 — 2 정해진 주기로 운영 · 1 일부·비정기 · 0 없음 */
  el: V[];
  /** A: 그림 11.1 정보 고리 (예/아니오) */
  loop: V[];
  /** B: 지금 보는 직급 (화면 전환용) */
  rank: number;
  /** B: 직급별 활동 이행 [직급][활동] */
  rk: V[][];
  /** B: 부록 11.2 [묶음][문항] */
  duty: V[][];
  /** B: 요령 5 — 2 늘 함 · 1 가끔 · 0 안 함 */
  tip: V[];
  /** C: 부록 11.4 머리 칸 */
  hd: DailyHead;
  /** C: 부록 11.4 [활동 6][일 7] */
  log: string[][];
  /** C: 부록 11.6 칸 (WEEK11 순번과 같음, 0번은 머리 칸이라 hd로 받음) */
  wk: string[];
  /** C: 부록 11.6 예/아니오 (WEEK11 순번) */
  wkyn: V[];
  /** D: 부록 11.7 오늘 점검표 */
  eq: EqSheet;
  /** D: 점검 기록 */
  eqLog: EqLog[];
  /** E: 부록 11.8 사고 조사 1건 */
  inv: Inv;
  /** F: 부록 11.1 [묶음][항목] — 0 미채택 · 1 선행 · 2 후행 */
  kpi1: V[][];
  /** F: 부록 11.3 [묶음][지표] */
  kpi3: (Kpi3 | null | undefined)[][];
  sample?: boolean;
};

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

/** 빠진 칸을 BLANK로 채워 읽는다 (예전 저장값도 열리게) */
export const get = (S: AppState): Ch11State => {
  const o = (S.ch11 || {}) as Partial<Ch11State>;
  const b = clone(BLANK) as Ch11State;
  return {
    el: o.el || b.el,
    loop: o.loop || b.loop,
    rank: typeof o.rank === "number" ? o.rank : b.rank,
    rk: o.rk || b.rk,
    duty: o.duty || b.duty,
    tip: o.tip || b.tip,
    hd: { ...b.hd, ...(o.hd || {}) },
    log: o.log || b.log,
    wk: o.wk || b.wk,
    wkyn: o.wkyn || b.wkyn,
    eq: { ...b.eq, ...(o.eq || {}) },
    eqLog: o.eqLog || b.eqLog,
    inv: { ...b.inv, ...(o.inv || {}) },
    kpi1: o.kpi1 || b.kpi1,
    kpi3: o.kpi3 || b.kpi3,
    sample: o.sample,
  };
};

export type Cnt = { n: number; g: number };
/** 답한 수 n, 1(예)인 수 g */
export function cnt(a: V[], len?: number): Cnt {
  const x: number[] = [];
  const L = len ?? a.length;
  for (let i = 0; i < L; i++) {
    const v = a[i];
    if (v != null) x.push(v);
  }
  return { n: x.length, g: x.filter((v) => v === 1).length };
}
export type Pct3 = { n: number; s: number; p: number };
/** 0·1·2 척도 합계 비율 (10장 p3와 같은 계산) */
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
const filled = (s: string | undefined | null) => !!(s && s.trim());

/* ───────── A ───────── */
export function absA(st: Ch11State) {
  const el = p3(st.el, ABSS6.length);
  const run = st.el.filter((v) => v === 2).length;
  const none = ABSS6.filter((_, i) => st.el[i] === 0);
  const lp = cnt(st.loop, LOOP11.length);
  let brk: number | null = null;
  for (let i = 0; i < LOOP11.length; i++) {
    if (st.loop[i] === 0) {
      brk = i;
      break;
    }
  }
  return { el, run, none, lp, brk };
}
export const lvRun = (run: number) => (run >= 5 ? "good" : run >= 3 ? "mid" : "bad") as "good" | "mid" | "bad";

/* ───────── B ───────── */
export function rankCnt(st: Ch11State, r: number): Cnt {
  return cnt(st.rk[r] || [], RANK11[r].a.length);
}
export function absB(st: Ch11State) {
  let rn = 0,
    rg = 0;
  RANK11.forEach((_, r) => {
    const c = rankCnt(st, r);
    rn += c.n;
    rg += c.g;
  });
  let n = 0,
    g = 0;
  DUTY11.forEach((grp, gi) => {
    const c = cnt(st.duty[gi] || [], grp.items.length);
    n += c.n;
    g += c.g;
  });
  const duty = n ? { n, g, p: (g / n) * 100 } : null;
  const tip = p3(st.tip, TIP11.length);
  return { rk: { n: rn, g: rg }, duty, tip };
}

/* ───────── C ───────── */
export function absC(st: Ch11State) {
  let f = 0;
  const rows = DAILY11.map((_, r) => {
    const k = (st.log[r] || []).filter(filled).length;
    f += k;
    return k;
  });
  const total = DAILY11.length * 7;
  const miss = DAILY11.filter((_, r) => rows[r] === 0);
  const wk = WEEK11.filter((_, i) => i > 0 && filled(st.wk[i])).length;
  return { f, total, pct: f ? (f / total) * 100 : null, rows, miss, wk, late: st.wkyn[9] === 0, stop: st.wkyn[5] };
}

/* ───────── D ───────── */
export function absD(st: Ch11State) {
  const it = st.eq.it;
  const n = EQ11_ITEM.filter((_, i) => it[i] != null).length;
  const r3 = EQ11_ITEM.filter((_, i) => it[i] === 3).length;
  const r2 = EQ11_ITEM.filter((_, i) => it[i] === 2).length;
  const gen = cnt(st.eq.gen, 2);
  return { n, r3, r2, gen };
}

/* ───────── E ───────── */
export function absE(st: Ch11State) {
  const v = st.inv;
  const start = cnt(v.start, INV11_START.length);
  const talk = cnt(v.talk, INV11_TALK.length);
  const tree = INV11_TREE.filter((_, i) => filled(v.tree[i])).length;
  const ca = cnt(v.ca, INV11_CA.length);
  const qa = cnt(v.qa, INV11_QA.length);
  const any = start.n + talk.n + tree + ca.n + qa.n + v.cond.length + v.act.length + v.type.length > 0;
  const tot = INV11_START.length + INV11_TALK.length + INV11_TREE.length + INV11_CA.length + INV11_QA.length;
  const prog = ((start.g + talk.g + tree + ca.g + qa.g) / tot) * 100;
  return { start, talk, tree, ca, qa, any, prog, link: v.ca[0] };
}

/* ───────── F ───────── */
export function absF(st: Ch11State) {
  let lead = 0,
    lag = 0,
    rec = 0;
  KPI11_1.forEach((grp, gi) =>
    grp.items.forEach((_, i) => {
      const k = (st.kpi1[gi] || [])[i];
      if (k === 1) lead++;
      if (k === 2) lag++;
    }),
  );
  KPI11_3.forEach((grp, gi) =>
    grp.items.forEach((_, i) => {
      const r = (st.kpi3[gi] || [])[i];
      if (!r) return;
      if (r.k === 1) lead++;
      if (r.k === 2) lag++;
      if (r.k && (filled(r.n) || filled(r.p))) rec++;
    }),
  );
  const n = lead + lag;
  return { n, lead, lag, rec, p: n ? (lead / n) * 100 : null };
}

export function scores(S: AppState) {
  const st = get(S);
  const a = absA(st),
    b = absB(st),
    c = absC(st),
    d = absD(st),
    e = absE(st),
    f = absF(st);
  const done = [a.el.n ? 1 : null, b.duty || b.rk.n ? 1 : null, c.f ? 1 : null, d.n || st.eqLog.length ? 1 : null, e.any ? 1 : null, f.n ? 1 : null].filter(
    (v) => v != null,
  ).length;
  return {
    run: a.run,
    elN: a.el.n,
    brk: a.brk,
    loopN: a.lp.n,
    rk: b.rk,
    duty: b.duty,
    tip: b.tip,
    fill: c.pct,
    wk: c.wk,
    late: c.late,
    eq: d,
    eqLog: st.eqLog.length,
    qa: e.qa,
    inv: e.any,
    link: e.link,
    lead: f,
    done,
  };
}

export function status(S: AppState): "on" | "part" | "" {
  const d = scores(S).done;
  return d >= 5 ? "on" : d >= 2 ? "part" : "";
}
export const isDone = (S: AppState) => scores(S).done >= 5;

export function tile(S: AppState): [string, string, string] {
  const c = scores(S);
  return [
    "ABSS 운영 요소",
    c.elN ? c.run + " / 6" : "—",
    "정해진 주기로 운영 · 그림 11.1·p.222 · 11장" + (c.duty ? " · 직급별 이행 " + Math.round(c.duty.p) + "%" : ""),
  ];
}

export const SOURCE = "11장 — 그림 11.1·11.4, 부록 11.1·11.2·11.3·11.4·11.6·11.7·11.8, 표 11.2~11.5, pp.222·227·234";

const yn = (v: V) => (v === 1 ? "예" : v === 0 ? "아니오" : "—");
const EL3 = ["없음", "일부·비정기", "정해진 주기로 운영"];

/** 결과 내보내기(Markdown) 11장 부분 */
export function md(S: AppState): string[] {
  const st = get(S);
  const c = scores(S);
  const L: string[] = ["", "## 11장 활동 기반 안전 시스템(ABSS)", "", "| 도구 | 결과 |", "|---|---|"];
  L.push("| A ABSS 6요소 운영 | " + (c.elN ? c.run + "/6 정해진 주기로 운영" : "—") + " |");
  ABSS6.forEach((x, i) => {
    const v = st.el[i];
    if (v != null) L.push("| · " + cell(x) + " | " + EL3[v] + " |");
  });
  if (c.loopN) L.push("| · 그림 11.1 정보 고리 | " + (c.brk == null ? "끊긴 곳 없음" : "끊긴 지점: " + cell(LOOP11[c.brk])) + " |");
  L.push("| B 부록 11.2 의무·책임 이행 | " + (c.duty ? c.duty.g + "/" + c.duty.n + " (" + Math.round(c.duty.p) + "%)" : "—") + " |");
  RANK11.forEach((r, i) => {
    const k = rankCnt(st, i);
    if (k.n) L.push("| · " + r.r + " 최소 활동 | " + k.g + "/" + r.a.length + " |");
  });
  L.push("| · 도입·활용 요령 5 | " + (c.tip.n ? Math.round(c.tip.p) + "%" : "—") + " |");
  L.push("| C 리더십 활동 일지 | " + (c.fill == null && !c.wk ? "—" : (c.fill == null ? "—" : Math.round(c.fill) + "%") + " 칸 채움 · 주간 질문 " + c.wk + "/10") + " |");
  if (st.wkyn[9] != null) L.push("| · 사고 보고서 24시간 이내 | " + yn(st.wkyn[9]) + " |");
  L.push(
    "| D 기계/장비별 일일 점검 | " +
      (c.eq.n ? cell(st.eq.eq || "장비") + " · 평가 3: " + c.eq.r3 + " · 평가 2: " + c.eq.r2 : "—") +
      " · 기록 " +
      c.eqLog +
      "건 |",
  );
  st.eqLog.forEach((r) => L.push("| · " + r.d + " " + cell(r.eq) + " | 평가 3: " + r.r3 + " · 평가 2: " + r.r2 + (r.m ? " · " + cell(r.m) : "") + " |"));
  L.push("| E 사고 조사 품질 7항목 | " + (c.qa.n ? c.qa.g + "/7" : "—") + (st.inv.title ? " · " + cell(st.inv.title) : "") + " |");
  if (st.inv.cond.length) L.push("| · 기여 조건 (표 11.3) | " + st.inv.cond.map((i) => cell(INV11_COND[i])).join(", ") + " |");
  if (st.inv.act.length) L.push("| · 기여 행동 (표 11.4) | " + st.inv.act.map((i) => cell(INV11_ACT[i])).join(", ") + " |");
  if (st.inv.type.length) L.push("| · 사고 유형 (표 11.5) | " + st.inv.type.map((i) => cell(INV11_TYPE[i])).join(", ") + " |");
  if (c.link != null) L.push("| · 근본 원인마다 시정 조치 | " + yn(c.link) + " |");
  L.push(
    "| F 선행 지표 비중 | " +
      (c.lead.p == null ? "—" : Math.round(c.lead.p) + "% (선행 " + c.lead.lead + " · 후행 " + c.lead.lag + ")") +
      " |",
  );
  return L;
}
