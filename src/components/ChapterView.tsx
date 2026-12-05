"use client";
import { byKey } from "@/chapters/registry";
import { PROMPTS } from "@/data/report";
import ReviewQuestions from "./ReviewQuestions";

export default function ChapterView({ ch }: { ch: string }) {
  const def = byKey(ch);
  if (!def) return null;
  const View = def.mod.View;
  return (
    <>
      <View />
      {PROMPTS[ch] && (
        <details id={ch + "-p"} style={{ margin: "-8px 0 20px" }}>
          <summary className="small muted">이 모듈을 만든 프롬프트 보기 ({PROMPTS[ch].date})</summary>
          <pre className="prompt">{PROMPTS[ch].prompt}</pre>
        </details>
      )}
      <ReviewQuestions ch={ch} />
    </>
  );
}
