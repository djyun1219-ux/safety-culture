/** 14장 안전관리시스템 평가 — 점수 계산·대시보드 타일·내보내기 (React 없음) */
import type { AppState } from "@/lib/store";
import { cell, type Level } from "@/lib/util";
import { ACT4, ATTR, CYC14, INTV4, NEWELL5, OPEN6, PRE8, SHARE4, SHARP, SPEAR5, STRAT, TEAM5 } from "./data";
import { BLANK } from "./sample";

export type V = number | null;
/** 부록 14.1 등급 0·1·2·3 또는 NA */
export type Sc = number | "NA" | null;
/** D: 실행계획 1행. p = 표 14.1 원칙 인덱스 */
export type ActRow = { gap: string; ev: string; act: string; who: string; due: string; p: number | null };
/** E: 지표 1개. ax[i] = SPEAR5[i]의 0 한쪽 · 1 다른 쪽 */
export type Metric = { n: string; ax: V[] };

export type Ch14State = {
  /** A 요소 탭 (화면 전환용) */
  ae: number;
  /** A 58문항 (SHARP 순서로 이어 붙인 배열) */
  a: Sc[];
  /** A NA 사유 (문항 인덱스별) */
  na: string[];
  /** B 묶음 탭 (화면 전환용) */
  be: number;
  /** B 131문항 1 예 · 0 아니오 */
  b: V[];
  obs: string[];
  team: V[];
  pre: V[];
  open: V[];
  av: V[];
  intv: V[];
  cyc: V[];
  /** 제3자 평가로 자체평가를 검증했나 */
  tp: V;
  acts: ActRow[];
  share: V[];
  mets: Metric[];
  nw: V[];
  /** F 묶음 탭 (화면 전환용) */
  sg: number;
  /** F 부록 14.4 157항목 (STRAT 순서로 이어 붙인 배열) 2 완료 · 1 진행 · 0 미착수 · NA 해당 없음(프로그램만) */
  s: Sc[];
  sample?: boolean;
};

/** store 초안(draft)에 빠진 필드를 BLANK로 채운다 (예전 저장값 대비, 쓰기 전에 호출) */
export function norm(d: Partial<Ch14State>): Ch14State {
  const b = BLANK as Ch14State;
  for (const k of Object.keys(b) as (keyof Ch14State)[]) {
    if (d[k] == null) (d as Record<string, unknown>)[k] = JSON.parse(JSON.stringify(b[k]));
  }
  return d as Ch14State;
}

/** 빠진 필드는 BLANK로 채워 예전 저장값도 열리게 한다 */
export const get = (S: AppState): Ch14State => {
  const o = (S.ch14 || {}) as Partial<Ch14State>;
  const b = BLANK as Ch14State;
  return {
    ae: o.ae ?? b.ae,
    a: o.a || b.a,
    na: o.na || b.na,
    be: o.be ?? b.be,
    b: o.b || b.b,
    obs: o.obs || b.obs,
    team: o.team || b.team,
    pre: o.pre || b.pre,
    open: o.open || b.open,
    av: o.av || b.av,
    intv: o.intv || b.intv,
    cyc: o.cyc || b.cyc,
    tp: o.tp ?? b.tp,
    acts: o.acts || b.acts,
    share: o.share || b.share,
    mets: (o.mets || b.mets).map((m) => ({ ...m, ax: m.ax || [] })),
    nw: o.nw || b.nw,
    sg: o.sg ?? b.sg,
    // 0·1·2 숫자와 "NA"만 응답으로 받는다 (손으로 고친 백업의 다른 값은 미응답)
    s: (Array.isArray(o.s) ? o.s : b.s).map((v) => (v === "NA" || v === 0 || v === 1 || v === 2 ? v : null)),
    sample: o.sample,
  };
};

/** 묶음 탭 번호를 0..n-1 정수로 맞춘다 (저장값이 음수·소수·문자여도 화면이 깨지지 않게) */
export const tab = (v: unknown, n: number) => {
  const i = Math.floor(Number(v));
  return Number.isFinite(i) ? Math.max(0, Math.min(i, n - 1)) : 0;
};
/** 고위험 통제 프로그램 검토 현황 문구 — 모두 '해당 없음'이면 0/0 대신 그렇게 적는다 */
export const progTxt = (done: number, n: number, na: number) =>
  n ? done + "/" + n + (na ? " (해당 없음 " + na + ")" : "") : na ? "해당 프로그램 없음 (해당 없음 " + na + ")" : "—";

export const lv = (p: number, good = 75, mid = 50): Level => (p >= good ? "good" : p >= mid ? "mid" : "bad");
export type YN = { n: number; y: number; p: number };
export function yn(a: V[], n: number, from = 0): YN | null {
  let c = 0,
    y = 0;
  for (let i = from; i < from + n; i++) {
    const v = a[i];
    if (v == null) continue;
    c++;
    if (v === 1) y++;
  }
  return c ? { n: c, y, p: (y / c) * 100 } : null;
}

/* ───────── A. 부록 14.1 ───────── */
/** SHARP 요소별 시작 인덱스 */
export const A_OFF: number[] = SHARP.reduce<number[]>((acc, g, i) => (acc.push(i ? acc[i - 1] + SHARP[i - 1].items.length : 0), acc), []);
export const A_N = SHARP.reduce((s, g) => s + g.items.length, 0);

export type ElScore = { n: string; k: number; sc: number; na: number; avg: number | null; hi: number };
export function aEls(st: Ch14State): ElScore[] {
  return SHARP.map((g, gi) => {
    let s = 0,
      sc = 0,
      na = 0,
      hi = 0;
    g.items.forEach((_, j) => {
      const v = st.a[A_OFF[gi] + j];
      if (v === "NA") na++;
      else if (typeof v === "number") {
        sc++;
        s += v;
        if (v >= 2) hi++;
      }
    });
    return { n: g.n, k: g.items.length, sc, na, avg: sc ? s / sc : null, hi };
  });
}
export function aStats(st: Ch14State) {
  const els = aEls(st);
  const sc = els.reduce((s, e) => s + e.sc, 0);
  const sum = els.reduce((s, e) => s + (e.avg ?? 0) * e.sc, 0);
  const na = els.reduce((s, e) => s + e.na, 0);
  const hi = els.reduce((s, e) => s + e.hi, 0);
  let naNo = 0;
  st.a.forEach((v, i) => {
    if (v === "NA" && !(st.na[i] && st.na[i].trim())) naNo++;
  });
  const rated = els.filter((e) => e.avg != null);
  const weak = rated.length ? [...rated].sort((x, y) => x.avg! - y.avg!)[0] : null;
  return { els, sc, na, naNo, hi, avg: sc ? sum / sc : null, hip: sc ? (hi / sc) * 100 : null, weak };
}
/** 평균을 원서 등급 정의(p.357)에 대응 — 구간 자체는 플랫폼 해석 */
export const aLv = (avg: number): Level => (avg >= 2 ? "good" : avg >= 1 ? "mid" : "bad");
export const aWord = (avg: number) =>
  avg >= 2 ? "대체로 갖춰져 있고 작은 개선만 필요(2) 쪽" : avg >= 1 ? "일부 있으나 큰 개선이 필요(1) 쪽" : "의미 있는 징후가 없음(0) 쪽";

/* ───────── B. 부록 14.2 ───────── */
export const B_OFF: number[] = ATTR.reduce<number[]>((acc, g, i) => (acc.push(i ? acc[i - 1] + ATTR[i - 1].items.length : 0), acc), []);
export const B_N = ATTR.reduce((s, g) => s + g.items.length, 0);
export function bGroups(st: Ch14State) {
  return ATTR.map((g, gi) => ({ n: g.n, k: g.items.length, r: yn(st.b, g.items.length, B_OFF[gi]) }));
}
export function bStats(st: Ch14State) {
  const all = yn(st.b, B_N);
  const gs = bGroups(st);
  const weak = gs.filter((g) => g.r && g.r.p < 75).sort((x, y) => x.r!.p - y.r!.p).slice(0, 3);
  return { all, gs, weak };
}

/* ───────── C. 준비·진행 ───────── */
export const C_PARTS: [keyof Ch14State, string, string[]][] = [
  ["team", "표 14.2 팀 구성 (p.351)", TEAM5],
  ["pre", "사전 평가 활동 (p.352)", PRE8],
  ["open", "개회 회의 의제 (p.352)", OPEN6],
  ["av", "SMS 평가 활동 (p.353)", ACT4],
  ["intv", "면담의 순서 (p.354)", INTV4],
];
export function cStats(st: Ch14State) {
  const parts = C_PARTS.map(([k, n, items]) => ({ k, n, items, r: yn(st[k] as V[], items.length) }));
  const y = parts.reduce((s, p) => s + (p.r ? p.r.y : 0), 0);
  const n = parts.reduce((s, p) => s + (p.r ? p.r.n : 0), 0);
  const tot = parts.reduce((s, p) => s + p.items.length, 0);
  const obs = st.obs.filter((s) => s && s.trim()).length;
  return { parts, y, n, tot, obs, team: parts[0].r ? parts[0].r.y : 0 };
}

/* ───────── D. 순환·실행계획·전달 ───────── */
export function cycPos(st: Ch14State): number {
  for (let i = 0; i < CYC14.length; i++) if (st.cyc[i] !== 1) return i;
  return CYC14.length;
}
export const full3 = (r: ActRow) => !!(r.act.trim() && r.who.trim() && r.due.trim());
export function eStats(st: Ch14State) {
  const n = st.acts.length;
  const f3 = st.acts.filter(full3).length;
  const ev = st.acts.filter((r) => r.ev.trim()).length;
  const sh = yn(st.share, SHARE4.length);
  const cn = st.cyc.filter((v) => v != null).length;
  return { n, f3, ev, sh, pos: cycPos(st), cn };
}

/* ───────── E. 지표 균형 ───────── */
export function fStats(st: Ch14State) {
  const n = st.mets.length;
  const axes = SPEAR5.map((ax, i) => {
    const vals = st.mets.map((m) => m.ax[i]).filter((v): v is number => v != null);
    const o = vals.filter((v) => v === 1).length;
    return { n: ax[0], l: ax[1], r: ax[2], c: vals.length, o, both: o > 0 && o < vals.length };
  });
  const both = axes.filter((a) => a.both).length;
  const nw = yn(st.nw, NEWELL5.length);
  return { n, axes, both, lead: axes[0], nw };
}

/* ───────── F. 부록 14.4 평가·실행계획 전략 ───────── */
export const S_OFF: number[] = STRAT.reduce<number[]>((acc, g, i) => (acc.push(i ? acc[i - 1] + STRAT[i - 1].items.length : 0), acc), []);
export const S_N = STRAT.reduce((s, g) => s + g.items.length, 0);
export function sGroups(st: Ch14State) {
  return STRAT.map((g, gi) => {
    let ans = 0,
      done = 0,
      prog = 0,
      na = 0;
    g.items.forEach((_, j) => {
      const v = st.s[S_OFF[gi] + j];
      if (v == null) return;
      ans++;
      if (v === "NA") na++;
      else if (v === 2) done++;
      else if (v === 1) prog++;
    });
    return { n: g.n, kind: g.kind, k: g.items.length, ans, done, prog, na };
  });
}
/** 로드맵 진행률은 완료 항목 ÷ 전체 단계 항목 (답하지 않은 항목은 미완료로 셈) — 플랫폼 해석 */
export function sStats(st: Ch14State) {
  const gs = sGroups(st);
  const of = (kind: string) => gs.filter((g) => g.kind === kind);
  const sum = (a: typeof gs, k: "k" | "ans" | "done" | "prog" | "na") => a.reduce((x, g) => x + g[k], 0);
  const step = of("step"),
    prg = of("prog"),
    tool = of("tool");
  const stepN = sum(step, "k");
  const stepDone = sum(step, "done");
  const next = step.find((g) => g.done < g.k) || null;
  return {
    gs,
    ans: sum(gs, "ans"),
    stepN,
    stepDone,
    stepProg: sum(step, "prog"),
    pct: stepN ? (stepDone / stepN) * 100 : 0,
    next,
    progN: sum(prg, "k") - sum(prg, "na"),
    progDone: sum(prg, "done"),
    progNa: sum(prg, "na"),
    toolN: sum(tool, "k"),
    toolUse: sum(tool, "done"),
    tools: tool.map((g) => ({ n: g.n, k: g.k, use: g.done })),
  };
}

export function scores(S: AppState) {
  const st = get(S);
  const a = aStats(st);
  const b = bStats(st);
  const c = cStats(st);
  const e = eStats(st);
  const f = fStats(st);
  const sg = sStats(st);
  const done = [a.sc > 0, !!b.all, c.n > 0 || c.obs > 0, e.n > 0 || !!e.sh || e.cn > 0, f.n > 0 || !!f.nw, sg.ans > 0].filter(Boolean).length;
  return {
    a: { avg: a.avg, sc: a.sc, na: a.na, naNo: a.naNo, hip: a.hip, weak: a.weak ? a.weak.n : null, els: a.els },
    b: { all: b.all, weak: b.weak.map((g) => g.n) },
    c: { y: c.y, n: c.n, tot: c.tot, team: c.team, obs: c.obs },
    e,
    f: { n: f.n, both: f.both, lead: f.lead.c ? f.lead.o : null, nw: f.nw },
    s: {
      ans: sg.ans,
      stepDone: sg.stepDone,
      stepProg: sg.stepProg,
      stepN: sg.stepN,
      pct: sg.pct,
      next: sg.next ? sg.next.n : null,
      progDone: sg.progDone,
      progN: sg.progN,
      progNa: sg.progNa,
      toolUse: sg.toolUse,
      toolN: sg.toolN,
    },
    done,
  };
}

export function status(S: AppState): "on" | "part" | "" {
  const d = scores(S).done;
  return d >= 4 ? "on" : d >= 2 ? "part" : "";
}
export const isDone = (S: AppState) => scores(S).done >= 4;

/** 대시보드 타일 [이름, 값, 설명] */
export function tile(S: AppState): [string, string, string] {
  const { a } = scores(S);
  return [
    "SMS 평가 평균",
    a.avg == null ? "—" : a.avg.toFixed(1) + " / 3",
    a.weak ? "부록 14.1 0–3 · 최약 요소: " + a.weak : "부록 14.1 0–3 등급",
  ];
}

export const SOURCE = "14장 — 부록 14.1·14.2·14.4, 표 14.1·14.2, 그림 14.3, p.348–355 (Spear·Newell)";

/** 결과 내보내기(Markdown) 14장 부분 */
export function md(S: AppState): string[] {
  const st = get(S);
  const c = scores(S);
  const L = ["", "## 14장 안전관리시스템 평가", "", "| 도구 | 결과 |", "|---|---|"];
  L.push("| A SMS 평가 워크시트 (부록 14.1) | " + (c.a.avg == null ? "—" : c.a.avg.toFixed(2) + " / 3 · 2–3점 " + Math.round(c.a.hip ?? 0) + "% · NA " + c.a.na) + " |");
  c.a.els.forEach((e) => L.push("| · " + e.n + " | " + (e.avg == null ? "—" : e.avg.toFixed(2)) + " |"));
  L.push("| B 우수 특성 (부록 14.2) | " + (c.b.all ? c.b.all.y + "/" + c.b.all.n + " (" + Math.round(c.b.all.p) + "%)" : "—") + " |");
  if (c.b.weak.length) L.push("| · 약한 묶음 | " + cell(c.b.weak.join(", ")) + " |");
  L.push("| C 평가 준비·진행 | " + (c.c.n ? c.c.y + "/" + c.c.tot + " · 팀 " + c.c.team + "/5 유형" : "—") + " |");
  L.push("| D 평가 순환 위치 (그림 14.3) | " + (c.e.cn ? c.e.pos + "/" + CYC14.length : "—") + " |");
  L.push("| D 실행계획 3요소 | " + (c.e.n ? c.e.f3 + "/" + c.e.n + " · 근거 " + c.e.ev + "/" + c.e.n : "—") + " |");
  st.acts.forEach((r) => L.push("| · " + cell(r.act || r.gap) + " | " + cell(r.who || "책임자 미정") + " · " + cell(r.due || "기한 미정") + " |"));
  L.push("| D 결과 전달 4방법 | " + (c.e.sh ? c.e.sh.y + "/4" : "—") + " |");
  L.push("| E 측정 지표 균형 (Spear) | " + (c.f.n ? "지표 " + c.f.n + "개 · 양쪽 갖춘 축 " + c.f.both + "/5" : "—") + " |");
  L.push("| E Newell 문제점 해당 | " + (c.f.nw ? c.f.nw.y + "/" + c.f.nw.n : "—") + " |");
  L.push("| F 평가 전략 로드맵 (부록 14.4) | " + (c.s.ans ? "단계 완료 " + c.s.stepDone + "/" + c.s.stepN + " · 진행 중 " + c.s.stepProg : "—") + " |");
  if (c.s.ans && c.s.next) L.push("| · 다음 단계 | " + cell(c.s.next) + " |");
  L.push("| F 고위험 통제 프로그램 검토 | " + (c.s.ans ? progTxt(c.s.progDone, c.s.progN, c.s.progNa) : "—") + " |");
  L.push("| F 인적 성과 도구 사용 | " + (c.s.ans ? c.s.toolUse + "/" + c.s.toolN : "—") + " |");
  return L;
}
