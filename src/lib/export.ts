/** 결과 내보내기(Markdown) — 원본 exportMd(): 머리말 + 장별 md() + 근거 줄 */
import { CHAPTER_DEFS } from "@/chapters/registry";
import { REVIEW } from "./review";
import type { AppState } from "./store";

const SOURCES =
  "근거: Roughton 외 (2019) 1장 — 부록 1.3, 표 1.1·1.2·1.3·1.4·1.5 / 2장 — 부록 2.1·2.2, 표 2.2·2.3·2.4, 9가지 경고 신호 / 3장 — 조직도 분석, 그림 3.4~3.9, 밈·SUCCESs, 자가진단 / 4장 — 그림 4.2, 부록 4.1·4.2, 표 4.1·4.2, SMART / 5장 — 표 5.1, 그림 5.1·5.2·5.4·5.5, 부록 5.1 / 6장 — PDCA·DMAIC, 표 6.1~6.4, 부록 6.1·6.5 / 7장 — 표 7.1·7.2·7.3, 부록 7.1~7.5 / 8장 — 참여 13요소, 부록 8.1·8.2 / 9장 — 표 9.1~9.7, 그림 9.1·9.3 / 10장 — 표 10.1, 그림 10.1~10.4";

/** 복습 질문 가운데 답을 적은 문항만 싣는다 (답이 없으면 빈 배열) */
function reviewMd(S: AppState, ch: string, no: number): string[] {
  const set = REVIEW[ch];
  const rv: unknown = S[ch as keyof AppState]?.rv;
  if (!set || !Array.isArray(rv)) return [];
  const rows = set.q.flatMap((q, i) => {
    const a = typeof rv[i] === "string" ? rv[i].trim() : "";
    return a ? ["", "**" + (i + 1) + ". " + q + "**", "", a] : [];
  });
  return rows.length ? ["", "### " + no + "장 복습 질문 (번역본 p." + set.pg + ")", ...rows] : [];
}

export function exportMd(S: AppState): string {
  const d = new Date();
  const L = ["# 안전문화 진단·개선 플랫폼 — 진단 결과", "", "생성: " + d.toISOString().slice(0, 10) + (S.ch1?.sample ? " (예시 데이터)" : ""), ""];
  CHAPTER_DEFS.forEach((c, i) => {
    const part = c.mod.md(S);
    // 원본: 1장은 머리말 바로 뒤, 2장부터는 앞에 빈 줄. 장 md()가 빈 줄로 시작하면 그대로 둔다.
    if (i > 0 && part.length && part[0] !== "") L.push("");
    L.push(...part);
    L.push(...reviewMd(S, c.key, c.no));
  });
  const extra = CHAPTER_DEFS.flatMap((c) => (c.mod.SOURCE ? [c.mod.SOURCE] : []));
  L.push("", [SOURCES, ...extra].join(" / "));
  return L.join("\n");
}
