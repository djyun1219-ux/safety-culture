"use client";
/**
 * 장별 복습 질문 — 각 장 화면 맨 아래에 붙는 공용 도구.
 * 답은 그 장 상태의 rv 배열(문항 순서)에 저장한다. 진단 도구가 아니므로
 * 완료 판정·대시보드에는 넣지 않고 예시 데이터 표시(sample)도 끄지 않는다.
 */
import { REVIEW } from "@/lib/review";
import { update, useAppState, type ChKey } from "@/lib/store";
import { Tool } from "./ui";

const fieldStyle = {
  width: "100%",
  border: "1px solid var(--line)",
  borderRadius: 6,
  padding: "6px 9px",
  background: "var(--sheet)",
  marginTop: 4,
} as const;

/** 저장된 답 배열을 읽는다 (없거나 모양이 다르면 빈 배열) */
export function reviewAnswers(S: Record<string, unknown>, ch: string): string[] {
  const rv = (S[ch] as { rv?: unknown } | undefined)?.rv;
  return Array.isArray(rv) ? rv.map((v) => (typeof v === "string" ? v : "")) : [];
}

export default function ReviewQuestions({ ch }: { ch: string }) {
  const S = useAppState();
  const set = REVIEW[ch];
  if (!set) return null;
  const no = ch.replace("ch", "");
  const ans = reviewAnswers(S, ch);
  const done = set.q.filter((_, i) => (ans[i] || "").trim()).length;
  const write = (i: number, v: string) =>
    update(
      ch as ChKey,
      (d) => {
        if (!Array.isArray(d.rv)) d.rv = [];
        for (let k = 0; k < i; k++) if (typeof d.rv[k] !== "string") d.rv[k] = "";
        d.rv[i] = v;
      },
      { keepSample: true },
    );
  return (
    <Tool
      id={ch + "-q"}
      title={no + "장 복습 질문"}
      src={"원서 장별 복습 문제 · 번역본 p." + set.pg + " · " + set.q.length + "문항"}
      lead="원서가 장 끝에 둔 복습 질문입니다. 위 도구를 채운 뒤 자기 말로 답을 적어 보세요. 답은 이 브라우저에 저장되고 결과 내보내기에 함께 실립니다."
    >
      <p className="small muted" style={{ margin: "0 0 8px" }}>
        답을 적은 문항 {done} / {set.q.length}
      </p>
      <ol style={{ margin: 0, paddingLeft: 22 }}>
        {set.q.map((q, i) => (
          <li key={i} style={{ marginBottom: 12 }}>
            <label htmlFor={ch + "-q" + i} style={{ fontSize: 14 }}>
              {q}
            </label>
            <textarea
              id={ch + "-q" + i}
              rows={2}
              style={fieldStyle}
              placeholder="내 답"
              value={ans[i] || ""}
              onChange={(e) => write(i, e.target.value)}
            />
          </li>
        ))}
      </ol>
      {set.note && <p className="small muted">{set.note}</p>}
      <p className="small muted">
        복습 질문은 진단 점수와 모듈 완료 판정에 들어가지 않습니다. 원서는 모범 답을 싣지 않았습니다.
      </p>
    </Tool>
  );
}
