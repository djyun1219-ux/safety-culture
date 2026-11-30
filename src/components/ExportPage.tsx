"use client";
/** 결과 내보내기(Markdown)·인쇄·백업(JSON) */
import { useRef } from "react";
import { exportMd } from "@/lib/export";
import { getState, loadSamples, replaceAll, useAppState, type AppState } from "@/lib/store";
import { ModHead, Tool, useToast } from "./ui";

function Backup() {
  const toast = useToast();
  const file = useRef<HTMLInputElement>(null);
  const save = () => {
    const blob = new Blob([JSON.stringify(getState(), null, 1)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `안전문화진단_백업_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const load = (f: File) => {
    f.text()
      .then((t) => {
        const o = JSON.parse(t) as AppState;
        if (!o || typeof o !== "object" || !o.ch1) throw new Error("bad");
        replaceAll(o);
        toast("백업을 불러왔습니다");
      })
      .catch(() => toast("이 앱의 백업 파일이 아닙니다"));
  };
  return (
    <Tool
      id="ex-2"
      title="백업·옮기기"
      src="JSON 파일 · 다른 브라우저나 기기로 입력 옮기기"
      lead="입력은 이 브라우저에만 저장됩니다. 다른 컴퓨터로 옮기거나 보관하려면 백업 파일로 저장했다가 불러오세요. 원본 단일 HTML 플랫폼과 저장 형식이 같아서 그쪽 입력도 같은 방식으로 옮길 수 있습니다."
    >
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button className="btn primary" type="button" onClick={save}>
          백업 파일 저장
        </button>
        <button className="btn" type="button" onClick={() => file.current?.click()}>
          백업 불러오기
        </button>
        <button
          className="btn"
          type="button"
          onClick={() => {
            loadSamples();
            toast("예시 데이터를 다시 채웠습니다");
          }}
        >
          예시 데이터 다시 채우기
        </button>
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) load(f);
            e.target.value = "";
          }}
        />
      </div>
    </Tool>
  );
}

export default function ExportPage() {
  const S = useAppState();
  const toast = useToast();
  const box = useRef<HTMLTextAreaElement>(null);
  const copy = () => {
    const el = box.current;
    if (!el) return;
    const fb = () => {
      el.select();
      toast("복사가 막혀 있어 내용을 선택했습니다. Ctrl+C / ⌘C");
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(el.value).then(() => toast("복사했습니다"), fb);
    else fb();
  };
  return (
    <>
      <ModHead
        pg="EXPORT"
        title="결과 내보내기·백업"
        steps={[
          ["#ex-1", "진단 결과 (Markdown)"],
          ["#ex-2", "백업·옮기기"],
        ]}
      >
        <p>1~16장 도구에 입력한 현재 결과를 한 번에 모았습니다. 복사해서 내부 보고서·문서에 붙이거나 브라우저 인쇄로 PDF를 만드세요.</p>
      </ModHead>
      <Tool id="ex-1" title="진단 결과" src="Markdown · 장별 도구 결과 + 원서 근거">
        <textarea className="out" style={{ minHeight: 360 }} readOnly aria-label="진단 결과 내보내기" ref={box} value={exportMd(S)} />
        <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="btn primary" type="button" onClick={copy}>
            결과 복사
          </button>
          <button className="btn" type="button" onClick={() => window.print()}>
            인쇄 / PDF
          </button>
        </div>
      </Tool>
      <Backup />
    </>
  );
}
