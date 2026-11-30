/** 15장 안전관리시스템을 위한 큐레이션 — 점수 계산·내보내기 (React 없음) */
import type { AppState } from "@/lib/store";
import { cell, type Level } from "@/lib/util";
import { CRIT, CYCLE, D1, D2, GROUPS, Q7 } from "./data";
import { BLANK } from "./sample";

export type Qa15 = { n: string; v: (number | null)[] };
export type Doc15 = { n: string; dept: string; date: string; c: (number | null)[]; reg: number | null; act: string };
export type Req15 = { d: string; who: string; t: string; loc: string; ver: number | null; out: string; nf: boolean };
export type Ch15State = {
  qa: Qa15[];
  docs: Doc15[];
  pre: string[];
  why: string[];
  d1: (number | null)[];
  d1m: string[];
  d2: (number | null)[];
  d2m: string[];
  req: Req15[];
  cyc: (number | null)[];
  sample?: boolean;
};

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

/** 빠진 필드는 BLANK로 채워 예전 저장값도 열리게 한다 */
export const get = (S: AppState): Ch15State => {
  const s = (S.ch15 || {}) as Partial<Ch15State>;
  const b = clone(BLANK) as unknown as Ch15State;
  const out = b as unknown as Record<string, unknown>;
  for (const [k, v] of Object.entries(s)) if (v != null) out[k] = v;
  return out as unknown as Ch15State;
};

/** store 초안(draft)에 빠진 필드를 BLANK로 채운다 (예전 저장값 대비, 쓰기 전에 호출) */
export function norm(d: Record<string, unknown>) {
  const b = clone(BLANK) as unknown as Record<string, unknown>;
  for (const k of Object.keys(b)) if (d[k] == null) d[k] = b[k];
}

/* ───────── A ───────── */
/** 자료 1건 판정 (플랫폼 해석): 7차원 모두 '그렇다'면 사용 가능, 하나라도 아니다·모름이면 보류 */
export function qaVerdict(q: Qa15): "ok" | "hold" | "wip" {
  const v = Q7.map((_, i) => q.v[i]);
  if (v.some((x) => x === 0 || x === 2)) return "hold";
  if (v.every((x) => x === 1)) return "ok";
  return "wip";
}
export function qaStats(st: Ch15State) {
  const n = st.qa.length;
  const ok = st.qa.filter((q) => qaVerdict(q) === "ok").length;
  const hold = st.qa.filter((q) => qaVerdict(q) === "hold").length;
  /** 차원별 '그렇다' 비율 (답한 자료 기준) */
  const dim = Q7.map((_, i) => {
    const a = st.qa.map((q) => q.v[i]).filter((x) => x != null);
    return a.length ? (a.filter((x) => x === 1).length / a.length) * 100 : null;
  });
  return { n, ok, hold, dim };
}

/* ───────── B ───────── */
export const docMet = (d: Doc15) => d.c.filter((v) => v === 1).length;
export function docStats(st: Ch15State) {
  const D = st.docs;
  const n = D.length;
  const full = D.filter((d) => docMet(d) === CRIT.length).length;
  const reg = D.filter((d) => d.reg === 1).length;
  /** 중복·폐기 대상 = 처리가 '통합' 또는 '폐기' (KPI K04 산식 재사용) */
  const drop = D.filter((d) => d.act === "통합" || d.act === "폐기").length;
  const crit = CRIT.map((_, k) => (n ? (D.filter((d) => d.c[k] === 1).length / n) * 100 : 0));
  return { n, full, reg, drop, crit };
}

/* ───────── C ───────── */
export const filled = (a: string[]) => a.filter((v) => v && v.trim()).length;
export function cwStats(st: Ch15State) {
  const pre = filled(st.pre);
  const why = filled(st.why);
  return { pre, why, n: pre + why, q6: !!(st.pre[5] || "").trim() };
}

/* ───────── D·E ───────── */
export function planStats(st: Ch15State) {
  const d1 = D1.map((_, i) => st.d1[i]).filter((v) => v === 1).length;
  const d1a = D1.map((_, i) => st.d1[i]).filter((v) => v != null).length;
  const d2 = D2.map((_, i) => st.d2[i]).filter((v) => v === 1).length;
  const d2a = D2.map((_, i) => st.d2[i]).filter((v) => v != null).length;
  const tot = D1.length + D2.length;
  const pct = ((d1 + d2) / tot) * 100;
  /** 묶음별 답을 정한 비율 (묶음은 노트의 분류) */
  const groups = GROUPS.map((g) => {
    const a = [...g.d1.map((k) => st.d1[k - 1]), ...g.d2.map((k) => st.d2[k - 1])];
    const a1 = g.d1.map((k) => st.d1[k - 1]);
    return {
      n: g.n,
      k: g.k,
      all: a.length ? (a.filter((v) => v === 1).length / a.length) * 100 : 0,
      allTxt: a.filter((v) => v === 1).length + "/" + a.length,
      d1: a1.length ? (a1.filter((v) => v === 1).length / a1.length) * 100 : 0,
      d1Txt: a1.filter((v) => v === 1).length + "/" + a1.length,
    };
  });
  return { d1, d1a, d2, d2a, tot, pct, groups };
}

/* ───────── F ───────── */
const toDate = (s: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : null;
};
/** 요청일 다음 날부터 전달일까지의 업무일(토·일 제외, 공휴일 미반영). 같은 날 = 0 */
export function bizDays(a: string, b: string): number | null {
  const x = toDate(a),
    y = toDate(b);
  if (x == null || y == null || y < x) return null;
  let n = 0;
  for (let t = x + 864e5; t <= y; t += 864e5) {
    const w = new Date(t).getUTCDay();
    if (w !== 0 && w !== 6) n++;
  }
  return n;
}
export const median = (a: number[]): number | null => {
  if (!a.length) return null;
  const s = [...a].sort((p, q) => p - q);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
export function reqStats(st: Ch15State) {
  const R = st.req;
  const days = R.filter((r) => !r.nf)
    .map((r) => bizDays(r.d, r.out))
    .filter((v): v is number => v != null);
  const done = R.filter((r) => !r.nf && bizDays(r.d, r.out) != null);
  const ver = done.filter((r) => r.ver === 1).length;
  const nf = R.filter((r) => r.nf).length;
  const cyc = CYCLE.map((_, i) => st.cyc[i]).filter((v) => v === 1).length;
  const cycA = CYCLE.map((_, i) => st.cyc[i]).filter((v) => v != null).length;
  return { n: R.length, med: median(days), done: done.length, ver, nf, cyc, cycA };
}
/** 응답 중앙값 판정선 (플랫폼 해석 — 원서는 '가능한 한 빨리'만 말한다) */
export const lvMed = (m: number): Level => (m <= 2 ? "good" : m <= 5 ? "mid" : "bad");

/* ───────── 대시보드·내보내기 ───────── */
export function scores(S: AppState) {
  const st = get(S);
  const qa = qaStats(st);
  const docs = docStats(st);
  const cw = cwStats(st);
  const plan = planStats(st);
  const req = reqStats(st);
  const done = [
    st.qa.some((q) => q.v.some((v) => v != null)),
    docs.n > 0,
    cw.n > 0,
    plan.d1a > 0,
    plan.d2a > 0,
    req.n > 0 || req.cycA > 0,
  ].filter(Boolean).length;
  return { qa, docs, cw, plan, req, done };
}

export function status(S: AppState): "on" | "part" | "" {
  const d = scores(S).done;
  return d >= 4 ? "on" : d >= 2 ? "part" : "";
}
export const isDone = (S: AppState) => scores(S).done >= 4;

/** 대시보드 타일 — B의 원서 3기준(일관·최신·포괄) 모두 충족한 문서 */
export function tile(S: AppState): [string, string, string] {
  const d = scores(S).docs;
  return ["안전 문서 정합", d.n ? d.full + "/" + d.n : "—", "일관·최신·포괄 모두 충족 · 15장 관찰 1"];
}

export const SOURCE = "15장 — 데이터 품질 7차원(p.379), 관찰 1·2(pp.380–382), 큐레이션 시작 전·Why 질문(p.382), 에든버러 지침 1·2단계(pp.383–385), 그림 15.4(p.386)";

export function md(S: AppState): string[] {
  const st = get(S);
  const c = scores(S);
  const L: string[] = ["", "## 15장 안전관리시스템을 위한 큐레이션", "", "| 도구 | 결과 |", "|---|---|"];
  L.push("| A 쓰기 전 품질 점검 | " + (c.qa.n ? "사용 가능 " + c.qa.ok + " · 보류 " + c.qa.hold + " / " + c.qa.n + "건" : "—") + " |");
  st.qa.forEach((q) => {
    const v = qaVerdict(q);
    L.push("| · " + cell(q.n) + " | " + (v === "ok" ? "사용 가능" : v === "hold" ? "보류" : "점검 중") + " |");
  });
  L.push(
    "| B 안전 문서 대조 대장 | " +
      (c.docs.n
        ? "3기준 충족 " + c.docs.full + "/" + c.docs.n + " · 등록 " + c.docs.reg + "/" + c.docs.n + " · 통합·폐기 " + c.docs.drop
        : "—") +
      " |",
  );
  st.docs.forEach((d) =>
    L.push("| · " + cell(d.n) + " (" + cell(d.dept) + ") | " + (CRIT.filter((_, k) => d.c[k] === 1).join("·") || "충족 없음") + " " + docMet(d) + "/3 · " + (d.act || "—") + " |"),
  );
  L.push("| C 시작 전·Why 질문 | " + c.cw.n + " / 9 답함 |");
  L.push("| D 1단계 데이터 요구 평가 | " + c.plan.d1 + " / " + D1.length + " |");
  L.push("| E 2단계 계획 수립 | " + c.plan.d2 + " / " + D2.length + " |");
  L.push("| D+E 데이터 관리 계획 완성도 | " + Math.round(c.plan.pct) + "% |");
  L.push(
    "| F 정보 요청 응답 | " +
      (c.req.n
        ? "중앙값 " + (c.req.med == null ? "—" : c.req.med + "업무일") + " · 검증 후 전달 " + c.req.ver + "/" + c.req.done + " · 못 찾음 " + c.req.nf
        : "—") +
      " |",
  );
  L.push("| F 그림 15.4 순환 단계 | " + c.req.cyc + " / " + CYCLE.length + " |");
  return L;
}
