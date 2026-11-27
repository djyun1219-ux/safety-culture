/** 5장 점수 계산·내보내기 — 원본 pct3 / cyc5Pos / ch5Scores / exportMd(5장 부분)와 같은 계산 */
import type { AppState } from "@/lib/store";
import { cell } from "@/lib/util";
import { CYC5, GAP5, IMP5, PTD5, SA5, T51 } from "./data";

type V = number | null | undefined;
export type Ch5State = {
  sa: V[];
  t51: V[];
  /** 1 = 갖춤, 0 = 미흡 (화면에서는 갖춤 버튼 값 2를 1로 저장) */
  gap: V[];
  cyc: V[];
  imp: V[];
  ptd: (string | null | undefined)[];
  sample?: boolean;
};

/** 원본 ch5Init()과 같은 기본값을 채워서 돌려준다 */
export const get = (S: AppState): Ch5State => {
  const c = (S.ch5 || {}) as Partial<Ch5State>;
  return {
    sa: c.sa || [],
    t51: c.t51 || [],
    gap: c.gap || [],
    cyc: c.cyc || [],
    imp: c.imp || [],
    ptd: c.ptd || [],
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

/** 원본 cyc5Pos(): 처음으로 '예'가 아닌 단계의 인덱스 */
export function cyc5Pos(st: Ch5State): number {
  const a = st.cyc;
  for (let i = 0; i < CYC5.length; i++) if (a[i] !== 1) return i;
  return CYC5.length;
}

export function scores(S: AppState) {
  const st = get(S);
  const sa = pct3(st.sa, SA5.length);
  const t = pct3(st.t51, T51.length);
  const ga = st.gap;
  let gn = 0,
    gm = 0;
  GAP5.forEach((_, i) => {
    if (ga[i] != null) {
      gn++;
      if (ga[i] === 0) gm++;
    }
  });
  const pos = cyc5Pos(st);
  const cn = st.cyc.filter((v) => v != null).length;
  const ia = st.imp;
  let inn = 0,
    io = 0;
  IMP5.forEach((_, i) => {
    if (ia[i] != null) {
      inn++;
      if (ia[i] === 1) io++;
    }
  });
  const pt = st.ptd.filter((v) => v && v.trim()).length;
  const done = [sa, t, gn ? 1 : null, cn ? 1 : null, inn ? 1 : null].filter((v) => v != null).length;
  return { sa, t, gn, gm, pos, cn, inn, io, pt, done };
}

export function status(S: AppState): "on" | "part" | "" {
  const d = scores(S).done;
  return d >= 4 ? "on" : d >= 2 ? "part" : "";
}
export const isDone = (S: AppState) => scores(S).done >= 4;

/** 결과 내보내기(Markdown) 5장 부분 */
export function md(S: AppState): string[] {
  const st = get(S);
  const c5 = scores(S);
  const L: string[] = ["", "## 5장 SMS 구조 진단", "", "| 도구 | 결과 |", "|---|---|"];
  L.push("| A 자가평가 | " + (c5.sa ? Math.round(c5.sa.p) + "%" : "—") + " |");
  L.push("| B 표 5.1 편입 | " + (c5.t ? Math.round(c5.t.p) + "%" : "—") + " |");
  L.push("| C 여섯 요소 공백 | " + (c5.gn ? c5.gm + "/" + c5.gn : "—") + " |");
  GAP5.forEach((g, i) => {
    const v = st.gap[i];
    L.push("| · " + g[0] + " | " + (v == null ? "—" : v === 1 ? "갖춤" : "미흡 — " + g[1]) + " |");
  });
  L.push("| D 검토 주기 위치 | " + (c5.cn ? c5.pos + "/9" : "—") + " |");
  L.push("| E 참여·위험관리 이행 | " + (c5.inn ? c5.io + "/" + c5.inn : "—") + " |");
  PTD5.forEach((x, i) => {
    const v = st.ptd[i];
    if (v && v.trim()) L.push("| F " + x[0] + " | " + cell(v) + " |");
  });
  return L;
}
