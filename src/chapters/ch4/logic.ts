/** 4장 점수 계산·내보내기 — 원본 goalStats / ch4Scores / polText / exportMd(4장 부분)와 같은 계산 */
import type { AppState } from "@/lib/store";
import { cell } from "@/lib/util";
import { INJ, POLCHK } from "./data";

/** t 목표문, s SMART 5요소, w 표 4.2 지침 7항목, num 1 수치·0 서술 */
export type Goal4 = { t: string; s: (number | null)[]; w: (number | null)[]; num: number | null };
export type Ch4State = {
  dir: number | null;
  orga: (string | null)[];
  v: string;
  m: string;
  mchk: (number | null)[];
  org: string;
  pol: (number | null)[];
  drift: (number | null)[];
  goals: Goal4[];
  sugg: (number | null)[];
  sample?: boolean;
};

export const get = (S: AppState) => S.ch4 as Ch4State;

/** 원본 words(): 공백 기준 단어 수 */
export const words = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

export function goalStats(st: Ch4State) {
  const G = st.goals;
  let full = 0,
    inj = 0,
    num = 0;
  G.forEach((g) => {
    if (g.s.filter((v) => v === 1).length === 5) full++;
    if (INJ.test(g.t)) inj++;
    if (g.num === 1) num++;
  });
  const sg = st.sugg.filter((v) => v === 1).length;
  return { n: G.length, full, inj, num, sugg: sg };
}

/** 부록 4.1 양식 안전정책 선언문 (기관명 반영) */
export function polText(st: Ch4State) {
  const o = st.org || "[기관명]";
  return (
    o +
    "은(는) 직원, 계약업체 및 방문객을 보호하는 안전 관리 시스템을 확고히 실천합니다.\n\n조직의 모든 계층에 속한 직원은 자신의 안전에 대해 책임과 의무를 집니다. 성공적인 안전 시스템을 위해서는 모든 직원이 항상, 모든 업무에서 적극적으로 참여해야 합니다.\n\n경영진은 안전 정책 및 절차, 적절한 수준의 교육, 장비, 그리고 업무를 안전하게 수행하는 데 필요한 자원을 마련함으로써 모범을 보이고 안전에 필요한 리더십을 발휘할 것입니다.\n\n모든 직원은 전 사내 안전 규칙, 정책 및 절차를 준수하고, 조직 내 안전 개선을 위해 경영진과 협력해야 합니다.\n\n우리의 목표는 모든 직원을 위한 부상 없는 작업장입니다. 함께 노력함으로써 우리는 이 목표를 달성할 수 있습니다.\n\n이름 ________  직책 ________  최고 경영진  날짜 ________"
  );
}

export function scores(S: AppState) {
  const s4 = get(S);
  const st = goalStats(s4);
  const mc = s4.mchk.filter((v) => v === 1).length;
  const pc = s4.pol.filter((v) => v === 1).length,
    pn = s4.pol.filter((v) => v != null).length;
  const dr = s4.drift.filter((v) => v === 1).length,
    dn = s4.drift.filter((v) => v != null).length;
  const done = [s4.dir, (s4.v || "").trim() ? 1 : null, pn ? 1 : null, dn ? 1 : null, st.n ? 1 : null].filter(
    (v) => v != null,
  ).length;
  return { dir: s4.dir, vw: words(s4.v || ""), mc, pc, pn, dr, dn, g: st, done };
}

export function status(S: AppState): "on" | "part" | "" {
  const d = scores(S).done;
  return d >= 4 ? "on" : d >= 2 ? "part" : "";
}
export const isDone = (S: AppState) => scores(S).done >= 4;

/** 결과 내보내기(Markdown) 4장 부분 */
export function md(S: AppState): string[] {
  const s4 = get(S);
  const c4 = scores(S);
  const L: string[] = ["", "## 4장 방향 설정", "", "| 도구 | 결과 |", "|---|---|"];
  L.push("| A 방향 | " + (c4.dir == null ? "—" : c4.dir ? "지속 가능한 문화" : "규제 준수 초점") + " |");
  L.push("| B 비전 | " + cell(s4.v || "—") + " (" + c4.vw + "단어) |");
  L.push("| B 사명 | " + cell(s4.m || "—") + " · 3요소 " + c4.mc + "/3 |");
  L.push("| B 안전정책 선언문 요소 | " + (c4.pn ? c4.pc + "/" + POLCHK.length : "—") + " |");
  L.push("| C 범위 이탈 | " + (c4.dn ? c4.dr + "/3" : "—") + " |");
  L.push("| D 목표 | SMART 충족 " + c4.g.full + "/" + c4.g.n + " · 부상률 기반 " + c4.g.inj + " · 표 4.1 제안 포함 " + c4.g.sugg + "/7 |");
  s4.goals.forEach((g) =>
    L.push(
      "| · " + cell(g.t) + " | SMART " + g.s.filter((v) => v === 1).length + "/5 · " + (g.num === 1 ? "수치" : g.num === 0 ? "서술" : "—") + " |",
    ),
  );
  return L;
}
