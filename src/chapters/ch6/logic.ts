/** 6장 점수 계산·내보내기 — 원본 pdcaStage / stdScore / ch6Scores / exportMd(6장 부분)와 같은 계산 */
import type { AppState } from "@/lib/store";
import { cell } from "@/lib/util";
import { APF, PDCA, STD_ORDER, STDS, type ApKey, type StdKey } from "./data";

type V = number | null | undefined;
export type ApStep = { w: string; who: string; when: string; ob: string };
export type ApForm = Partial<Record<ApKey, string>> & { steps: ApStep[] };
export type Ch6State = {
  pdca: V[];
  dmaic: V[];
  std: StdKey;
  stdv: Partial<Record<StdKey, V[]>>;
  cons: V[];
  need: string;
  tools: V[];
  ap: ApForm;
  sample?: boolean;
};

/** 원본 ch6Init()과 같은 기본값을 채워서 돌려준다 */
export const get = (S: AppState): Ch6State => {
  const c = (S.ch6 || {}) as Partial<Ch6State>;
  const ap = (c.ap || { steps: [] }) as ApForm;
  return {
    pdca: c.pdca || [],
    dmaic: c.dmaic || [],
    std: c.std || "z10",
    stdv: c.stdv || {},
    cons: c.cons || [],
    need: c.need || "root",
    tools: c.tools || [],
    ap: { ...ap, steps: ap.steps || [] },
    sample: c.sample,
  };
};

export const PDCA_STAGES = ["Plan", "Do", "Check", "Act"] as const;

/** 원본 pdcaStage(): 앞 단계가 2/2일 때만 다음 단계로 */
export function pdcaStage(st: Ch6State) {
  const a = st.pdca;
  const names: string[] = [...PDCA_STAGES];
  const done = [0, 0, 0, 0];
  PDCA.forEach((x, i) => {
    if (a[i] === 1) done[names.indexOf(x[0])]++;
  });
  let stage = 0;
  for (let k = 0; k < 4; k++) {
    if (done[k] === 2) stage = k + 1;
    else break;
  }
  return { done, stage, ans: a.filter((v) => v != null).length };
}

export type StdScore = { n: number; s: number; p: number; tot: number };

/** 원본 stdScore(k) */
export function stdScore(st: Ch6State, k: StdKey): StdScore | null {
  const s = STDS[k];
  const v = st.stdv[k] || [];
  const a: number[] = [];
  s.rows.forEach((_, i) => {
    const x = v[i];
    if (x != null) a.push(x);
  });
  if (!a.length) return null;
  const sm = a.reduce((x, y) => x + y, 0);
  return { n: a.length, s: sm, p: (sm / (a.length * 2)) * 100, tot: s.rows.length };
}

/** 표준 이름에서 괄호 앞부분 (원본 STDS[k].n.split(" (")[0]) */
export const stdShort = (k: StdKey) => STDS[k].n.split(" (")[0];

export const STAGE_NAMES = ["Plan 전", "Plan 완료", "Do 완료", "Check 완료", "완주"];

export function scores(S: AppState) {
  const st = get(S);
  const pd = pdcaStage(st);
  const dm = st.dmaic.filter((v) => v === 1).length;
  const dma = st.dmaic.filter((v) => v != null).length;
  let best: (StdScore & { k: StdKey }) | null = null;
  STD_ORDER.forEach((k) => {
    const x = stdScore(st, k);
    if (x && (!best || x.p > best.p)) best = { ...x, k };
  });
  const ca = st.cons.filter((v) => v != null).length;
  const cn = st.cons.filter((v) => v === 1).length;
  const tu = st.tools.filter((v) => v === 1).length;
  const ap = st.ap;
  const apf = APF.filter((f) => {
    const v = ap[f[0]];
    return v && v.trim();
  }).length;
  const done = [pd.ans ? 1 : null, best, ca ? 1 : null, apf ? 1 : null].filter((v) => v != null).length;
  return {
    pd,
    dm,
    dma,
    best: best as (StdScore & { k: StdKey }) | null,
    ca,
    cn,
    tu,
    apf,
    aps: ap.steps.length,
    done,
  };
}

export function status(S: AppState): "on" | "part" | "" {
  const d = scores(S).done;
  return d >= 3 ? "on" : d >= 1 ? "part" : "";
}
export const isDone = (S: AppState) => scores(S).done >= 3;

/** 결과 내보내기(Markdown) 6장 부분 */
export function md(S: AppState): string[] {
  const st = get(S);
  const c6 = scores(S);
  const L: string[] = ["", "## 6장 프로세스 도구함", "", "| 도구 | 결과 |", "|---|---|"];
  L.push("| A PDCA 단계 | " + (c6.pd.ans ? STAGE_NAMES[c6.pd.stage] : "—") + " |");
  L.push("| B DMAIC | " + (c6.dma ? c6.dm + "/15" : "—") + " |");
  STD_ORDER.forEach((k) => {
    const x = stdScore(st, k);
    if (x) L.push("| C " + stdShort(k) + " | " + Math.round(x.p) + "% |");
  });
  L.push("| D 문제 경우 | " + (c6.ca ? c6.cn + "/6" : "—") + " |");
  L.push("| E 사용 도구 | " + c6.tu + "/19 |");
  APF.forEach((f) => {
    const v = st.ap[f[0]];
    if (v && v.trim()) L.push("| F " + f[1] + " | " + cell(v) + " |");
  });
  st.ap.steps.forEach((s, i) => {
    L.push("| F 실행 단계 " + (i + 1) + " | " + cell([s.w, s.who, s.when, s.ob].join(" / ")) + " |");
  });
  return L;
}
