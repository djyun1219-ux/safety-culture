/** 16장 콘텐츠 제작 전략 수립하기 — 점수 계산·내보내기 (React 없음) */
import type { AppState } from "@/lib/store";
import { cell } from "@/lib/util";
import { A_Q, C_ITEMS, F_CHECK, IPO_FIELDS, OFFICIAL_KINDS, ROLE_SHORT, TARGETS } from "./data";
import { BLANK } from "./sample";

export type Topic16 = { t: string; a: string[] };
export type Share16 = { d: string; t: string; to: string; ty: number; ch: string; link: number; xc: number };
export type Vc16 = { n: string; v: (number | null)[] };
export type Src16 = { n: string; k: string; nc: number | null; m: string; out: string };
export type Ex16 = {
  auth: number | null;
  cp: (number | null)[];
  qual: number | null;
  sme: (number | null)[];
  rowse: (number | null)[];
  hpw: number;
  wpy: number;
  yrs: number;
};
export type Rp16 = { n: string; v: (number | null)[]; wiki: number | null };
export type Ch16State = {
  st: Topic16[];
  sh: Share16[];
  vc: Vc16[];
  ipo: string[];
  src: Src16[];
  ex: Ex16;
  rp: Rp16[];
  sample?: boolean;
};

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

/** 빠진 필드는 BLANK로 채워 예전 저장값도 열리게 한다 */
export const get = (S: AppState): Ch16State => {
  const s = (S.ch16 || {}) as Partial<Ch16State>;
  const b = clone(BLANK) as unknown as Ch16State;
  const out = b as unknown as Record<string, unknown>;
  for (const [k, v] of Object.entries(s)) if (v != null && k !== "ex") out[k] = v;
  const ex = b.ex as unknown as Record<string, unknown>;
  for (const [k, v] of Object.entries(s.ex || {})) if (v != null) ex[k] = v;
  return out as unknown as Ch16State;
};

/** store 초안(draft)에 빠진 필드를 BLANK로 채운다 (쓰기 전에 호출) */
export function norm(d: Record<string, unknown>) {
  const b = clone(BLANK) as unknown as Record<string, unknown>;
  for (const k of Object.keys(b)) if (d[k] == null) d[k] = b[k];
  const ex = d.ex as Record<string, unknown>;
  const bex = b.ex as Record<string, unknown>;
  for (const k of Object.keys(bex)) if (ex[k] == null) ex[k] = bex[k];
}

const has = (s: string | undefined) => !!(s && s.trim());

/* ───────── A ───────── */
/** 반론(4)·반론자(5)·검토자(6) — 비면 경고 (인덱스 3·4·5) */
export const A_WARN = [3, 4, 5];
export const topicFilled = (t: Topic16) => A_Q.filter((_, i) => has(t.a[i])).length;
export function stStats(st: Ch16State) {
  const n = st.st.length;
  const full = st.st.filter((t) => topicFilled(t) === A_Q.length).length;
  const gap = st.st.filter((t) => A_WARN.some((i) => !has(t.a[i]))).length;
  const perQ = A_Q.map((_, i) => (n ? (st.st.filter((t) => has(t.a[i])).length / n) * 100 : 0));
  return { n, full, gap, perQ };
}

/* ───────── B ───────── */
export function shStats(st: Ch16State) {
  const S = st.sh;
  const n = S.length;
  const link = S.filter((s) => s.link === 1).length;
  const xc2 = S.filter((s) => s.xc >= 2).length;
  /** 원서 규칙(p.393): ③·④는 늘 원문 링크 */
  const viol = S.filter((s) => s.ty >= 3 && s.link !== 1).length;
  const personal = S.filter((s) => s.ch === "개인").length;
  const byType = ROLE_SHORT.map((_, k) => S.filter((s) => s.ty === k + 1).length);
  const byTo = TARGETS.map((t) => S.filter((s) => s.to === t).length);
  return { n, link, xc2, viol, personal, byType, byTo };
}

/* ───────── C ───────── */
export const CORE = [0, 1, 2];
export function vcVerdict(v: Vc16): "ok" | "hold" {
  return CORE.every((i) => v.v[i] === 1) ? "ok" : "hold";
}
export const vcMet = (v: Vc16) => C_ITEMS.filter((_, i) => v.v[i] === 1).length;
export function vcStats(st: Ch16State) {
  const n = st.vc.length;
  const hold = st.vc.filter((v) => vcVerdict(v) === "hold").length;
  const per = C_ITEMS.map((_, i) => (n ? (st.vc.filter((v) => v.v[i] === 1).length / n) * 100 : 0));
  const rate = n ? (st.vc.reduce((a, v) => a + vcMet(v), 0) / (n * C_ITEMS.length)) * 100 : 0;
  return { n, hold, ok: n - hold, per, rate };
}

/* ───────── D ───────── */
export function srcStats(st: Ch16State) {
  const n = st.src.length;
  const off = st.src.filter((s) => OFFICIAL_KINDS.includes(s.k)).length;
  const nc = st.src.filter((s) => s.nc === 1).length;
  const ipo = IPO_FIELDS.filter((_, i) => has(st.ipo[i])).length;
  return { n, off, nc, ipo };
}

/* ───────── E ───────── */
export function exStats(st: Ch16State) {
  const e = st.ex;
  const comp = e.cp[0] === 1 && e.cp[1] === 1;
  const defs = [e.auth === 1, comp, e.qual === 1].filter(Boolean).length;
  const perYr = (+e.hpw || 0) * (+e.wpy || 0);
  const hrs = perYr * (+e.yrs || 0);
  const pct = Math.min(100, (hrs / 10000) * 100);
  const left = perYr ? Math.max(0, (10000 - hrs) / perYr) : null;
  const toTenK = perYr ? 10000 / perYr : null;
  const answered = [e.auth, e.qual, ...e.cp, ...e.sme, ...e.rowse].some((v) => v != null) || hrs > 0;
  return { comp, defs, perYr, hrs, pct, left, toTenK, answered };
}

/* ───────── F ───────── */
export const rpMet = (r: Rp16) => F_CHECK.filter((_, i) => r.v[i] === 1).length;
export function rpStats(st: Ch16State) {
  const n = st.rp.length;
  const full = st.rp.filter((r) => rpMet(r) === F_CHECK.length && r.wiki !== 1).length;
  const fix = st.rp.filter((r) => r.wiki === 1).length;
  const rate = n ? (st.rp.reduce((a, r) => a + rpMet(r), 0) / (n * F_CHECK.length)) * 100 : 0;
  return { n, full, fix, rate };
}

/* ───────── 대시보드·내보내기 ───────── */
export function scores(S: AppState) {
  const st = get(S);
  const a = stStats(st);
  const b = shStats(st);
  const c = vcStats(st);
  const d = srcStats(st);
  const e = exStats(st);
  const f = rpStats(st);
  const done = [a.n > 0, b.n > 0, c.n > 0, d.n > 0 || d.ipo > 0, e.answered, f.n > 0].filter(Boolean).length;
  return { a, b, c, d, e, f, done };
}

export function status(S: AppState): "on" | "part" | "" {
  const d = scores(S).done;
  return d >= 4 ? "on" : d >= 2 ? "part" : "";
}
export const isDone = (S: AppState) => scores(S).done >= 4;

/** 대시보드 타일 — B 공유 기록의 원문 링크 첨부율 (③·④는 늘 원문 링크, p.393) */
export function tile(S: AppState): [string, string, string] {
  const b = scores(S).b;
  return ["원문 링크 첨부율", b.n ? Math.round((b.link / b.n) * 100) + "%" : "—", "공유 기록 · 큐레이션 역할 4유형 · 16장"];
}

export const SOURCE = "16장 — 콘텐츠 제작 전략 7문항(p.394), 큐레이션 역할 4유형(pp.392–393), 입력·처리·출력 모델·그림 16.2(pp.396–398), OSHA 세 정의·SME·1만 시간(pp.393–396), 인용·표절(p.396, 398), 부록 16.2 표 16.3(번역본 p.414)";

export function md(S: AppState): string[] {
  const st = get(S);
  const c = scores(S);
  const L: string[] = ["", "## 16장 콘텐츠 제작 전략", "", "| 도구 | 결과 |", "|---|---|"];
  L.push("| A 콘텐츠 제작 전략 | " + (c.a.n ? "7문항 모두 답한 주제 " + c.a.full + "/" + c.a.n + " · 반론·검토자 공백 " + c.a.gap : "—") + " |");
  st.st.forEach((t) => L.push("| · " + cell(t.t) + " | " + topicFilled(t) + "/7 |"));
  L.push(
    "| B 큐레이션 공유 기록 | " +
      (c.b.n ? "원문 링크 " + c.b.link + "/" + c.b.n + " · 교차확인 2개 이상 " + c.b.xc2 + "/" + c.b.n + " · ③④ 링크 누락 " + c.b.viol : "—") +
      " |",
  );
  L.push("| C 공유 전 검증 | " + (c.c.n ? "공유 가능 " + c.c.ok + " · 공유 보류 " + c.c.hold + " / " + c.c.n + " · 8문항 충족률 " + Math.round(c.c.rate) + "%" : "—") + " |");
  L.push("| D 입력 채널 | " + (c.d.n ? "공식 출처 " + c.d.off + "/" + c.d.n : "—") + " · 기록지 " + c.d.ipo + "/9 |");
  L.push(
    "| E 전문성 | OSHA 정의 충족 " + c.e.defs + "/3 · 누적 " + c.e.hrs.toLocaleString("ko-KR") + "시간 (" + Math.round(c.e.pct) + "% / 1만 시간) |",
  );
  L.push("| F 인용·표절 점검 | " + (c.f.n ? "7문항 충족 " + c.f.full + "/" + c.f.n + " · 위키백과 인용(수정 필요) " + c.f.fix : "—") + " |");
  st.rp.forEach((r) => L.push("| · " + cell(r.n) + " | " + rpMet(r) + "/7" + (r.wiki === 1 ? " · 수정 필요" : "") + " |"));
  return L;
}
