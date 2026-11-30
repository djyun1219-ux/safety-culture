/** 13장 안전 교육 요구 파악 — 점수 계산·대시보드 타일·내보내기 (React 없음) */
import type { AppState } from "@/lib/store";
import { cell, type Level } from "@/lib/util";
import { ADULT6, E7, M136, M_BUNDLE, MG_NT, PT, Q134, Q4, RX4, S15, S15_GRP, T137, Z10, type RxKey } from "./data";
import { BLANK } from "./sample";

export type V = number | null;
/** A: 격차 1건. g 요구 성과 · cur 현재 성과 · cause 원인 · fix 해소 방법 · ign 방치할 때의 결과 (OPM 5요소) */
export type Gap = {
  g: string;
  cur: string;
  cause: string;
  fix: string;
  ign: string;
  /** 수행 유형 S 기술 · R 규칙 · K 지식 */
  ty: "S" | "R" | "K" | null;
  /** 그림 13.2 교육 경로: 기술 결함인가? / 예전에는 할 수 있었나? / 자주 쓰는 기술인가? (1 예, 0 아니오) */
  d: V;
  past: V;
  often: V;
  /** 비교육 경로 4문항 (MG_NT 순서, 1 예, 0 아니오) */
  nt: V[];
};
/** F: 3자 의사소통 기록. rb 되말하기 실시 · ok 되말한 내용이 의도와 일치 */
export type TwRow = { m: string; f: string; t: string; rb: V; ok: V };
/** E: 학습 목표 문장. k 1 결과형 · 0 과정형 */
export type Obj = { t: string; k: V };

export type Ch13State = {
  gaps: Gap[];
  q134: string[];
  z10: V[];
  e7: V[];
  s15: V[];
  t137: V[];
  ad6: V[];
  /** 표 13.6 방법별 시간(분), M136 순서 */
  min: V[];
  /** 부록 13.1 4특징 0 미흡 · 1 부분 · 2 충족 */
  q4: V[];
  obj: Obj[];
  tw: TwRow[];
  sample?: boolean;
};

/** store 초안(draft)에 빠진 필드를 BLANK로 채운다 (예전 저장값 대비, 쓰기 전에 호출) */
export function norm(d: Partial<Ch13State>): Ch13State {
  const b = BLANK as unknown as Ch13State;
  for (const k of Object.keys(b) as (keyof Ch13State)[]) {
    if (d[k] == null) (d as Record<string, unknown>)[k] = JSON.parse(JSON.stringify(b[k]));
  }
  return d as Ch13State;
}

/** 빠진 필드는 BLANK로 채워 예전 저장값도 열리게 한다 */
export const get = (S: AppState): Ch13State => {
  const o = (S.ch13 || {}) as Partial<Ch13State>;
  const b = BLANK as Ch13State;
  return {
    gaps: (o.gaps || b.gaps).map((r) => ({ ...r, nt: r.nt || [] })),
    q134: o.q134 || b.q134,
    z10: o.z10 || b.z10,
    e7: o.e7 || b.e7,
    s15: o.s15 || b.s15,
    t137: o.t137 || b.t137,
    ad6: o.ad6 || b.ad6,
    min: o.min || b.min,
    q4: o.q4 || b.q4,
    obj: o.obj || b.obj,
    tw: o.tw || b.tw,
    sample: o.sample,
  };
};

/** 예/아니오 배열: 앞 n개 중 답한 수와 '예'(1) 수 */
export type YN = { n: number; y: number; p: number };
export function yn(a: V[], n: number): YN | null {
  let c = 0,
    y = 0;
  for (let i = 0; i < n; i++) {
    const v = a[i];
    if (v == null) continue;
    c++;
    if (v === 1) y++;
  }
  return c ? { n: c, y, p: (y / c) * 100 } : null;
}
export const lv = (p: number, good = 75, mid = 50): Level => (p >= good ? "good" : p >= mid ? "mid" : "bad");

/* ───────── A. 그림 13.2 분기 ───────── */
/** 격차 1건의 처방. 아직 판정할 수 없으면 null */
export function rxOf(r: Gap): RxKey | null {
  if (r.d === 1) {
    if (r.past == null) return null;
    if (r.past === 0) return "f";
    if (r.often == null) return null;
    return r.often === 0 ? "p" : "fb";
  }
  if (r.d === 0) return "nt";
  return null;
}
/** 비교육 경로에서 필요한 조치 목록 */
export function ntActs(r: Gap): string[] {
  if (r.d !== 0) return [];
  return MG_NT.filter((q, i) => r.nt[i] != null && r.nt[i] === q[2]).map((q) => q[1]);
}
export const rxLabel = (k: RxKey | null) => (k ? RX4.find((x) => x[0] === k)![1] : "미판정");
export const ptLabel = (t: Gap["ty"]) => (t ? PT.find((x) => x[0] === t)![1] : "");
/** OPM 5요소가 모두 적힌 행인가 */
export const opmFull = (r: Gap) => [r.g, r.cur, r.cause, r.fix, r.ign].every((s) => s && s.trim());

export function gapStats(st: Ch13State) {
  const by: Record<RxKey, number> = { f: 0, p: 0, fb: 0, nt: 0 };
  let dec = 0,
    full = 0,
    typed = 0,
    sr = 0;
  st.gaps.forEach((r) => {
    const k = rxOf(r);
    if (k) {
      by[k]++;
      dec++;
    }
    if (opmFull(r)) full++;
    if (r.ty) typed++;
    /* DOE 경고(p.334): 이미 몸에 밴 기술 기반 작업을 다시 가르치는 것은 시간 낭비 */
    if (r.ty === "S" && k === "f") sr++;
  });
  const n = st.gaps.length;
  return { n, dec, by, full, typed, sr, ntp: dec ? (by.nt / dec) * 100 : null };
}

/* ───────── D. 교육 방법 시간 ───────── */
export function minStats(st: Ch13State) {
  const m = (i: number) => {
    const v = st.min[i];
    return v != null && v > 0 ? v : 0;
  };
  const tot = M136.reduce((s, _, i) => s + m(i), 0);
  const bun = M_BUNDLE.map(([n, idx, part]) => ({ n, part, v: idx.reduce((s, i) => s + m(i), 0) }));
  const part = bun.filter((b) => b.part).reduce((s, b) => s + b.v, 0);
  return { tot, bun, part, pp: tot ? (part / tot) * 100 : null };
}

/* ───────── E. 4특징 (0·1·2) ───────── */
export function q4Score(st: Ch13State) {
  const a: number[] = [];
  for (let i = 0; i < Q4.length; i++) {
    const v = st.q4[i];
    if (v != null) a.push(v);
  }
  if (!a.length) return null;
  const s = a.reduce((x, y) => x + y, 0);
  return { n: a.length, s, p: (s / (a.length * 2)) * 100 };
}

export function scores(S: AppState) {
  const st = get(S);
  const a = gapStats(st);
  const txt = st.q134.filter((s) => s && s.trim()).length;
  /* 표 13.4에서 '리더십'이 들어간 문항을 문장에서 직접 센다 (노트의 '5개'·'3개' 기술이 서로 달라서) */
  const leadIdx = Q134.map((q, i) => (q.includes("리더십") ? i : -1)).filter((i) => i >= 0);
  const leadBlank = leadIdx.filter((i) => !(st.q134[i] && st.q134[i].trim())).length;
  const z = yn(st.z10, Z10.length);
  const e = yn(st.e7, E7.length);
  const s = yn(st.s15, S15.length);
  const t = yn(st.t137, T137.length);
  const ad = yn(st.ad6, ADULT6.length);
  const m = minStats(st);
  const q = q4Score(st);
  const on = st.obj.filter((o) => o.t.trim()).length;
  const oo = st.obj.filter((o) => o.t.trim() && o.k === 1).length;
  const tw = st.tw.length;
  const rb = st.tw.filter((r) => r.rb === 1).length;
  const mis = st.tw.filter((r) => r.rb === 1 && r.ok === 0).length;
  const done = [a.dec > 0, txt > 0 || !!z, !!e || !!s, !!t || !!ad || m.tot > 0, !!q || on > 0, tw > 0].filter(Boolean).length;
  return {
    a,
    b: { txt, lead: leadIdx.length, leadBlank, z },
    c: { e, s },
    d: { t, ad, ...m },
    e: { q, on, oo },
    f: { n: tw, rb, mis },
    done,
  };
}

export function status(S: AppState): "on" | "part" | "" {
  const d = scores(S).done;
  return d >= 4 ? "on" : d >= 2 ? "part" : "";
}
export const isDone = (S: AppState) => scores(S).done >= 4;

/** 15단계 묶음별 YN */
export function s15Groups(st: Ch13State) {
  return S15_GRP.map(([n, a, b]) => {
    let c = 0,
      y = 0;
    for (let i = a; i < b; i++) {
      const v = st.s15[i];
      if (v == null) continue;
      c++;
      if (v === 1) y++;
    }
    return { n, k: b - a, c, y };
  });
}

/** 대시보드 타일 [이름, 값, 설명] */
export function tile(S: AppState): [string, string, string] {
  const { a } = scores(S);
  return [
    "비교육 처방 비율",
    a.ntp == null ? "—" : Math.round(a.ntp) + "%",
    a.dec ? "격차 " + a.dec + "건 중 교육이 해법 아님 · 그림 13.2" : "교육이 해법인가 · 그림 13.2",
  ];
}

export const SOURCE = "13장 — 그림 13.2(노트 보정판), 표 13.1·13.2·13.3·13.4·13.6·13.7, 부록 13.1, p.337·339–340";

/** 결과 내보내기(Markdown) 13장 부분 */
export function md(S: AppState): string[] {
  const st = get(S);
  const c = scores(S);
  const L = ["", "## 13장 안전 교육 요구 파악", "", "| 도구 | 결과 |", "|---|---|"];
  const a = c.a;
  L.push(
    "| A 교육이 해법인가 (그림 13.2) | " +
      (a.dec
        ? "격차 " + a.dec + "건 · 공식 교육 " + a.by.f + " · 실습 " + a.by.p + " · 피드백 " + a.by.fb + " · 비교육 조치 " + a.by.nt
        : "—") +
      " |",
  );
  st.gaps.forEach((r) => {
    const k = rxOf(r);
    const acts = ntActs(r);
    L.push(
      "| · " + cell(r.g) + (r.ty ? " (" + ptLabel(r.ty) + ")" : "") + " | " + rxLabel(k) + (acts.length ? " — " + acts.join(", ") : "") + " |",
    );
  });
  L.push("| B 요구 평가 질문지 (표 13.4) | " + (c.b.txt || c.b.z ? c.b.txt + "/" + Q134.length + " 서술" : "—") + " |");
  L.push("| B Z10 교육·역량 요건 (표 13.1) | " + (c.b.z ? c.b.z.y + "/" + c.b.z.n : "—") + " |");
  L.push("| C 교육 개발 7요소 (표 13.2) | " + (c.c.e ? c.c.e.y + "/" + c.c.e.n : "—") + " |");
  L.push("| C 교육 과정 15단계 (표 13.3) | " + (c.c.s ? c.c.s.y + "/" + c.c.s.n : "—") + " |");
  L.push("| D 성인 학습 설계 (표 13.7) | " + (c.d.t ? c.d.t.y + "/" + c.d.t.n : "—") + " |");
  L.push("| D 참여형 방법 비중 (표 13.6) | " + (c.d.pp == null ? "—" : Math.round(c.d.pp) + "% (총 " + c.d.tot + "분)") + " |");
  L.push("| E 우수 교육 4특징 (부록 13.1) | " + (c.e.q ? Math.round(c.e.q.p) + "%" : "—") + " |");
  L.push("| E 결과형 학습 목표 (p.337) | " + (c.e.on ? c.e.oo + "/" + c.e.on : "—") + " |");
  L.push("| F 3자 의사소통 (p.339–340) | " + (c.f.n ? "되말하기 " + c.f.rb + "/" + c.f.n + " · 불일치 발견 " + c.f.mis + "건" : "—") + " |");
  return L;
}
