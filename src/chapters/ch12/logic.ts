/** 12장 점수 계산·내보내기 — 직무재해분석(JHA). 1~10장과 같은 형식으로 새로 만든 모듈 */
import type { AppState } from "@/lib/store";
import { cell } from "@/lib/util";
import { BODY12, HTYPE12, MODE12, MX12_RAW, PPE12_FU, PPE12_STEP, PREC12, PRI12, REV12, W5H12 } from "./data";
import { BLANK } from "./sample";

export type V = number | null | undefined;
export type HML = "" | "H" | "M" | "L";

/** A: 작업 목록 — c = 표 12.9 해당 기준 순번, rg = 9장 위험 등급(1~3), jha = JHA 작성(1/0) */
export type Task = { n: string; c: number[]; rg: V; jha: V };
/** B: 부록 12.1 머리 칸 */
export type WsHead = { pg: string; no: string; job: string; ppe: string; own: string; ana: string; rev: string };
/** B: 부록 12.1 단계 행 */
export type WsRow = { t: string; ra: HML; nr: boolean; hz: string; ev: string; pc: string; ppe: string; rr: HML };
/** E: 부록 12.11 머리 칸 */
export type PpeHead = { job: string; loc: string; by: string; date: string };
/** E: 부록 12.11 단계 행 — ty = 위험 유형 순번, sv = 중대성 0(I)~3(IV), pr = 발생 확률 0(A)~4(E) */
export type PpeRow = { st: string; ty: number; src: string; bp: string; sv: number; pr: number; ctl: string };
/** F: 부록 12.10 부위 — x = 노출 있음(1/0), el = PPE 없이 제거 가능(1/0), ppe = 필요한 PPE */
export type Body = { x: V; el: V; ppe: string };

export type Ch12State = {
  tasks: Task[];
  rev: V[];
  ws: WsHead;
  rows: WsRow[];
  notes: V[];
  w5name: string;
  w5: V[][];
  prName: string;
  prec: V[][];
  mode: V;
  ppeHd: PpeHead;
  ppe: PpeRow[];
  pst: V[];
  fu: V[];
  body: (Body | null | undefined)[];
  sample?: boolean;
};

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

/** 빠진 칸을 BLANK로 채워 읽는다 (예전 저장값도 열리게) */
export const get = (S: AppState): Ch12State => {
  const o = (S.ch12 || {}) as Partial<Ch12State>;
  const b = clone(BLANK) as Ch12State;
  return {
    tasks: o.tasks || b.tasks,
    rev: o.rev || b.rev,
    ws: { ...b.ws, ...(o.ws || {}) },
    rows: o.rows || b.rows,
    notes: o.notes || b.notes,
    w5name: o.w5name ?? b.w5name,
    w5: o.w5 || b.w5,
    prName: o.prName ?? b.prName,
    prec: o.prec || b.prec,
    mode: o.mode ?? null,
    ppeHd: { ...b.ppeHd, ...(o.ppeHd || {}) },
    ppe: o.ppe || b.ppe,
    pst: o.pst || b.pst,
    fu: o.fu || b.fu,
    body: o.body || b.body,
    sample: o.sample,
  };
};

export type Cnt = { n: number; g: number };
export function cnt(a: V[], len: number): Cnt {
  const x: number[] = [];
  for (let i = 0; i < len; i++) {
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
/** 우선순위 작업: 9장 등급 3이거나 표 12.9 기준 3개 이상 (기준 수 컷은 플랫폼 해석) */
export const isPri = (t: Task) => t.rg === 3 || t.c.length >= 3;
/** 위험 높은 순 정렬 (원서 p.291–292): 9장 등급 → 표 12.9 기준 수 */
export const taskSorted = (T: Task[]) =>
  T.map((t, i) => ({ t, i })).sort((a, b) => (b.t.rg ?? 0) - (a.t.rg ?? 0) || b.t.c.length - a.t.c.length);
export function jhaA(st: Ch12State) {
  const pri = st.tasks.filter(isPri);
  const priJha = pri.filter((t) => t.jha === 1).length;
  const rev = cnt(st.rev, REV12.length);
  return { n: st.tasks.length, pri: pri.length, priJha, cov: pri.length ? (priJha / pri.length) * 100 : null, rev };
}

/* ───────── B ───────── */
export const HML_RANK: Record<string, number> = { H: 3, M: 2, L: 1 };
export function jhaB(st: Ch12State) {
  const R = st.rows;
  const rated = R.filter((r) => r.ra && r.rr);
  const red = rated.filter((r) => HML_RANK[r.ra] > HML_RANK[r.rr]).length;
  const up = rated.filter((r) => HML_RANK[r.ra] < HML_RANK[r.rr]).length;
  const hi = R.filter((r) => r.rr === "H");
  const noPc = R.filter((r) => !filled(r.pc));
  const noPpe = R.filter((r) => !filled(r.ppe));
  const nr = R.filter((r) => r.nr).length;
  const signed = filled(st.ws.rev);
  const notes = cnt(st.notes, 8);
  return { n: R.length, rated: rated.length, red, up, hi, noPc, noPpe, nr, signed, notes };
}

/* ───────── C ───────── */
export function jhaC(st: Ch12State) {
  const g = W5H12.map((grp, gi) => p3(st.w5[gi] || [], grp.items.length));
  let n = 0,
    s = 0;
  g.forEach((x) => {
    n += x.n;
    s += x.s;
  });
  const all = n ? (s / (n * 2)) * 100 : null;
  const weak = W5H12.filter((_, gi) => g[gi].n > 0 && g[gi].p < 50).map((x) => x.g);
  const blank = W5H12.filter((_, gi) => g[gi].n === 0).map((x) => x.g);
  return { g, n, all, weak, blank };
}
/** '표 12.2 누가(WHO)' → 'WHO' */
export const axis = (g: string) => (g.match(/\(([A-Z]+)\)/) || [])[1] || g;

/* ───────── D ───────── */
/** 범주 → HPI 수준 순번 (0 개인 · 1 작업 팀 · 2 관리) — 원서에 대응 규칙이 없어 플랫폼 해석 */
export const CAT_TO_HPI = [1, 0, 2, 0];
export function jhaD(st: Ch12State) {
  const by = PREC12.map((grp, gi) => grp.items.filter((_, i) => (st.prec[gi] || [])[i] === 1).length);
  const total = by.reduce((x, y) => x + y, 0);
  const mx = Math.max(...by);
  const top = total ? by.indexOf(mx) : null;
  return { by, total, top, mode: st.mode };
}
export const modeName = (m: number) => MODE12[0][m + 1];

/* ───────── E ───────── */
/** 직무재해분석 매트릭스 (부록 12.11) — III–C 칸 원문 "2–3"은 2로 씀(플랫폼 해석) */
export const MX12: number[][] = MX12_RAW.map((r) => r.slice(1).map((v) => (v.includes("–") ? 2 : +v)));
export const isRangeCell = (sv: number, pr: number) => MX12_RAW[sv][pr + 1].includes("–");
export const code12 = (sv: number, pr: number) => MX12[sv][pr];
export const SV12 = ["I", "II", "III", "IV"];
export const PR12 = ["A", "B", "C", "D", "E"];
export function jhaE(st: Ch12State) {
  const by: Record<number, number> = { 1: 0, 2: 0, 3: 0 };
  st.ppe.forEach((r) => (by[code12(r.sv, r.pr)] += 1));
  return { n: st.ppe.length, by, noCtl: st.ppe.filter((r) => code12(r.sv, r.pr) <= 2 && !filled(r.ctl)).length };
}

/* ───────── F ───────── */
export function jhaF(st: Ch12State) {
  const steps = p3(st.pst, PPE12_STEP.length);
  const stDone = st.pst.filter((v) => v === 2).length;
  const fu = cnt(st.fu, PPE12_FU.length);
  const fuNo = PPE12_FU.filter((_, i) => st.fu[i] === 0).length;
  const parts = BODY12.map((b, i) => ({ b, v: st.body[i] }));
  const exposed = parts.filter((p) => p.v?.x === 1);
  const need = exposed.filter((p) => p.v?.el === 0);
  const needBlank = need.filter((p) => !filled(p.v?.ppe));
  const bodyN = parts.filter((p) => p.v?.x != null).length;
  return { steps, stDone, fu, fuNo, exposed: exposed.length, need, needBlank, bodyN };
}

export function scores(S: AppState) {
  const st = get(S);
  const a = jhaA(st),
    b = jhaB(st),
    c = jhaC(st),
    d = jhaD(st),
    e = jhaE(st),
    f = jhaF(st);
  const done = [a.n ? 1 : null, b.n ? 1 : null, c.n ? 1 : null, d.total || d.mode != null ? 1 : null, e.n ? 1 : null, f.steps.n || f.fu.n || f.bodyN ? 1 : null].filter(
    (v) => v != null,
  ).length;
  return {
    tasks: a.n,
    pri: a.pri,
    priJha: a.priJha,
    cov: a.cov,
    steps: b.n,
    red: b.red,
    hi: b.hi.length,
    w5: c.all,
    weak: c.weak,
    prec: d.total,
    top: d.top,
    mode: d.mode,
    codes: e.by,
    ppeN: e.n,
    pst: f.stDone,
    fuNo: f.fuNo,
    fuN: f.fu.n,
    need: f.need.length,
    bodyN: f.bodyN,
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
    "우선순위 작업 JHA",
    c.cov == null ? "—" : Math.round(c.cov) + "%",
    "표 12.9 우선순위 작업 중 JHA 작성 · 12장" + (c.ppeN ? " · 위험 코드 1: " + c.codes[1] + "건" : ""),
  ];
}

export const SOURCE = "12장 — 표 12.2~12.11, 부록 12.1·12.2·12.9·12.10·12.11, pp.292·305";

const yn = (v: V) => (v === 1 ? "예" : v === 0 ? "아니오" : "—");

/** 결과 내보내기(Markdown) 12장 부분 */
export function md(S: AppState): string[] {
  const st = get(S);
  const c = scores(S);
  const L: string[] = ["", "## 12장 직무재해분석(JHA)", "", "| 도구 | 결과 |", "|---|---|"];
  L.push("| A 우선순위 작업 JHA 작성 | " + (c.cov == null ? (c.tasks ? "작업 " + c.tasks + "개 · 우선순위 작업 없음" : "—") : c.priJha + "/" + c.pri + " (" + Math.round(c.cov) + "%)") + " |");
  taskSorted(st.tasks).forEach(({ t }) =>
    L.push("| · " + cell(t.n) + " | 9장 등급 " + (t.rg ?? "—") + " · 표 12.9 기준 " + t.c.length + "개 · JHA " + yn(t.jha) + " |"),
  );
  L.push("| B JHA 워크시트 | " + (c.steps ? "단계 " + c.steps + " · 위험 감소 " + c.red + " · RR H " + c.hi : "—") + (st.ws.job ? " · " + cell(st.ws.job) : "") + " |");
  st.rows.forEach((r, i) => L.push("| · " + (i + 1) + ". " + cell(r.t) + " | RA " + (r.ra || "—") + " → RR " + (r.rr || "—") + (r.nr ? " · NR" : "") + " |"));
  L.push("| C 5W1H 충실도 | " + (c.w5 == null ? "—" : Math.round(c.w5) + "%" + (st.w5name ? " · " + cell(st.w5name) : "")) + " |");
  const cc = jhaC(st);
  W5H12.forEach((g, gi) => {
    if (cc.g[gi].n) L.push("| · " + axis(g.g) + " | " + Math.round(cc.g[gi].p) + "% |");
  });
  L.push(
    "| D 인적 오류 전조 | " +
      (c.prec || c.mode != null
        ? c.prec + "개" + (c.top != null ? " · 최다 " + PREC12[c.top].g : "") + (c.mode != null ? " · " + modeName(c.mode) : "")
        : "—") +
      " |",
  );
  L.push("| E PPE 위험 코드 | " + (c.ppeN ? "코드 1: " + c.codes[1] + " · 2: " + c.codes[2] + " · 3: " + c.codes[3] : "—") + " |");
  st.ppe.forEach((r) =>
    L.push(
      "| · " +
        cell(r.st) +
        " | " +
        HTYPE12[r.ty][0] +
        " · " +
        SV12[r.sv] +
        "–" +
        PR12[r.pr] +
        " → 코드 " +
        code12(r.sv, r.pr) +
        (r.ctl ? " · " + cell(r.ctl) : "") +
        " |",
    ),
  );
  L.push("| F PPE 평가 6단계 | " + (c.pst || c.fuN || c.bodyN ? c.pst + "/6 완료 · 후속 조치 '아니요' " + c.fuNo + " · PPE 필요 부위 " + c.need : "—") + " |");
  return L;
}
