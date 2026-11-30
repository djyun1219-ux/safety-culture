"use client";
/** 프롬프트 실행 보고서 — 원본 view-report + reportRender / reportMd / exportMd */
import { useEffect, useRef, useState } from "react";
import { APPURL, COMMON, DEV9, INTERP, LOGS } from "@/data/report";
import { exportMd } from "@/lib/export";
import { getState, loadSamples, replaceAll, useAppState, type AppState } from "@/lib/store";
import { ModHead, Tool, Two, useToast } from "./ui";

const TOOL_N = DEV9.reduce((a, r) => a + r[2], 0);
/** 장별 실행 기록 일자. 11~16장은 한 번에 만든 기록("11~16장") */
const logDate = (ch: string) => {
  const hit = LOGS.find((l) => l.ch === ch);
  if (hit) return hit.date;
  const n = parseInt(ch, 10);
  return n >= 11 ? (LOGS.find((l) => l.ch === "11~16장")?.date ?? "") : "";
};

function reportMd(appUrl: string) {
  const L = [
    "# 안전관리 플랫폼(앱) 개발 — 전체 프롬프트 실행 보고서",
    "",
    "앱 주소: " + appUrl,
    "생성: " + new Date().toISOString().slice(0, 10),
    "",
    "## ① 개요",
    "",
    "- 과제명: 공공기관 안전문화 진단·개선 플랫폼",
    "- 원서: Roughton, Crutchfield & Waite (2019) Safety Culture, 2nd ed. — 한국어 번역본 1~16장",
    "- 범위: 1~16장 (10장은 당초 제외했다가 교수 지시로 추가, 11~16장은 Next.js 앱으로 옮긴 뒤 리서치 서브노트를 바탕으로 추가)",
    "- 사용 대상: 공공기관 안전 담당자",
    "- 형태: Next.js 웹앱(처음에는 단일 HTML), 모듈 " + DEV9.length + "개 · 도구 " + TOOL_N + "개, 입력은 브라우저 저장, 결과 3층(점수·판정·처방) + 대시보드 + Markdown 내보내기",
    "- 개발 방식: AI(Claude)에 공통 지침 1건 + 장별 프롬프트 10건 → 검토 → 수정",
    "- 용어: risk=위험, hazard=재해요인",
    "",
    "## ② 개발 과정",
    "",
    "| 장 | 모듈 | 도구 수 | 원서 근거 | 일자 |",
    "|---|---|---|---|---|",
  ];
  DEV9.forEach((r, i) => L.push("| " + r[0] + " | " + r[1] + " | " + r[2] + " | " + r[3] + " | " + logDate(r[0]) + " |"));
  L.push("", "## ③ 공통 지침", "", "```", COMMON, "```", "", "## ④ 장별 실행 기록", "");
  LOGS.forEach((l) =>
    L.push("### " + l.ch + " " + l.title + " (" + l.date + ")", "", "**프롬프트**", "", "```", l.prompt, "```", "", "**결과**: " + l.result, "", "**수정**: " + l.fix, ""),
  );
  L.push("## ⑤ 플랫폼이 붙인 해석", "");
  INTERP.forEach((x) => L.push("- " + x));
  return L.join("\n");
}

function useCopy() {
  const toast = useToast();
  return (ref: React.RefObject<HTMLTextAreaElement | null>, okMsg: string) => {
    const el = ref.current;
    if (!el) return;
    const fb = () => {
      el.select();
      toast("복사가 막혀 있어 내용을 선택했습니다. Ctrl+C / ⌘C");
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(el.value).then(() => toast(okMsg), fb);
    else fb();
  };
}

/** 백업: 전체 입력을 JSON 파일로 저장·불러오기 (원본 단일 HTML에는 없던 Next.js 앱 추가 기능) */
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
    <div className="tool" id="rp-7">
      <div className="tool-h">
        <h3>⑦ 백업·옮기기</h3>
        <span className="src">JSON 파일 · 다른 브라우저나 기기로 입력 옮기기</span>
      </div>
      <p className="lead">
        입력은 이 브라우저에만 저장됩니다. 다른 컴퓨터로 옮기거나 보관하려면 백업 파일로 저장했다가 불러오세요. 원본 단일
        HTML 플랫폼과 저장 형식이 같아서 그쪽 입력도 같은 방식으로 옮길 수 있습니다.
      </p>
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
    </div>
  );
}

export default function Report() {
  const S = useAppState();
  const [appUrl, setAppUrl] = useState(APPURL);
  useEffect(() => setAppUrl(window.location.origin), []);
  const exportRef = useRef<HTMLTextAreaElement>(null);
  const reportRef = useRef<HTMLTextAreaElement>(null);
  const copy = useCopy();

  return (
    <>
      <ModHead
        pg="REPORT · 안전관리 플랫폼(앱) 개발 — 전체 프롬프트 실행 보고서"
        title="프롬프트 실행 보고서"
        steps={[
          ["#rp-1", "① 개요"],
          ["#rp-2", "② 개발 과정"],
          ["#rp-3", "③ 공통 지침"],
          ["#rp-4", "④ 장별 실행 기록"],
          ["#rp-5", "⑤ 플랫폼 해석"],
          ["#rp-6", "⑥ 내보내기"],
          ["#rp-7", "⑦ 백업"],
        ]}
      >
        <p>
          이 플랫폼은 Roughton·Crutchfield·Waite의 <i>Safety Culture</i>(2019) 1~16장을 장마다 AI에게 프롬프트로 지시해
          &apos;입력하면 결과가 나오는&apos; 도구로 바꾼 것입니다. 이 페이지가 제출 보고서 본문입니다 — ① 개요 ② 개발 과정
          ③ 공통 지침 ④ 장별 프롬프트·결과·수정 ⑤ 플랫폼이 붙인 해석 ⑥ 내보내기. 브라우저 인쇄(Ctrl/⌘+P)로 PDF를 만들면
          그대로 제출본이 됩니다.
        </p>
      </ModHead>

      <Tool id="rp-1" title="① 개요" src="주제 · 범위 · 사용 대상 · 앱 주소">
        <div className="tbl">
          <table className="cmp">
            <tbody>
              <tr>
                <th className="l" style={{ width: 160 }}>
                  과제명
                </th>
                <td>안전관리 플랫폼(앱) 개발 — 공공기관 안전문화 진단·개선 플랫폼</td>
              </tr>
              <tr>
                <th className="l">앱 주소</th>
                <td>
                  <span className="mono">{appUrl}</span>{" "}
                  <span className="small muted">(이 페이지의 주소 · 설치·로그인 없음)</span>
                </td>
              </tr>
              <tr>
                <th className="l">원서</th>
                <td>
                  James Roughton, Nathan Crutchfield, Michael Waite (2019). <i>Safety Culture: An Innovative Leadership Approach</i>,
                  2nd ed. — 한국어 번역본 장별 PDF 1~16장
                </td>
              </tr>
              <tr>
                <th className="l">범위</th>
                <td>
                  1~10장. 장 순서 = 진단 순서: 인식(1) → 문화·네트워크(2·3) → 방향·실행 체계(4·5·6) → 사람(7·8) → 위험(9·10) → 운영 도구(11·12) → 교육·평가(13·14) → 지식·콘텐츠(15·16).
                  10장은 당초 제외했다가 교수 지시로 추가
                </td>
              </tr>
              <tr>
                <th className="l">사용 대상</th>
                <td>
                  공공기관 안전 담당자(1인 또는 소규모 팀). 가상 공공기관의 예시 데이터가 채워져 있어 평가자는 바로 결과 화면을 볼
                  수 있음
                </td>
              </tr>
              <tr>
                <th className="l">형태</th>
                <td>
                  장별 모듈 {DEV9.length}개 × 도구 4~7개 = 도구 <b>{TOOL_N}</b>개. 입력은 사용자 브라우저에만 저장(서버 없음). 결과는
                  점수·판정·처방(원서 근거) 3층 + 대시보드 타일 + Markdown 내보내기
                </td>
              </tr>
              <tr>
                <th className="l">개발 방식</th>
                <td>
                  AI(Claude)에게 공통 지침 1건 + 장별 프롬프트 10건으로 지시 → 결과 검토 → 수정 지시. 각 모듈 끝의 &apos;이 모듈을
                  만든 프롬프트 보기&apos;와 ④가 그 기록
                </td>
              </tr>
              <tr>
                <th className="l">용어</th>
                <td>risk = 위험, hazard = 재해요인. 원문에 없는 수치·기준은 모두 &apos;플랫폼 해석&apos;으로 표시(⑤)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h4 style={{ marginTop: 12 }}>사용 순서</h4>
        <ol className="small">
          <li>대시보드에서 전체 상태를 보고 &apos;전체 초기화&apos;로 예시 데이터를 지운다.</li>
          <li>1장부터 순서대로 각 도구에 우리 기관 상태를 입력한다 — 입력 즉시 판정과 처방이 바뀐다.</li>
          <li>각 장 &apos;종합&apos;에서 처방을 읽고, 대시보드 타일로 전체 격차를 확인한다.</li>
          <li>&apos;결과 내보내기&apos;로 Markdown을 복사해 내부 보고서에 붙인다.</li>
        </ol>
      </Tool>

      <Tool id="rp-2" title="② 개발 과정" src="장별 모듈 구성 · 원서 근거">
        <div className="tbl">
          <table>
            <thead>
              <tr>
                <th>장</th>
                <th>모듈</th>
                <th>도구</th>
                <th>원서 근거</th>
                <th>일자</th>
              </tr>
            </thead>
            <tbody>
              {DEV9.map((r, i) => (
                <tr key={i}>
                  <td>{r[0]}</td>
                  <td>{r[1]}</td>
                  <td className="mono">{r[2]}</td>
                  <td className="small">{r[3]}</td>
                  <td className="mono small">{logDate(r[0])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="note">
          주제 선정: 후보 3안(A 공공기관 안전문화 진단·개선 플랫폼 / B 안전 담당자 학습·코칭 앱 / C 교회·행사 현장 안전 점검
          앱) 중, 평가자가 외부(학교·과제)라는 점과 원서 9장 전체를 한 흐름으로 쓸 수 있다는 점에서 A를 택했습니다. 장별 모듈은
          공통 뼈대를 먼저 만든 뒤(1단계) 한 장씩 추가해 같은 주소로 9차례 갱신했습니다.
        </p>
      </Tool>

      <Tool id="rp-3" title="③ 공통 지침 (모든 장에 적용)" src="1회 작성 · 9장 공통">
        <pre className="prompt">{COMMON}</pre>
      </Tool>

      <Tool id="rp-4" title="④ 장별 실행 기록" src={`프롬프트 → 결과 → 수정 · ${LOGS.length}건`}>
        {LOGS.map((l, i) => (
          <div className="log" key={i}>
            <div className="lh">
              {l.date} · {l.ch} · {l.title}
            </div>
            <h4 style={{ marginTop: 4 }}>프롬프트</h4>
            <pre className="prompt">{l.prompt}</pre>
            <h4 style={{ marginTop: 10 }}>결과</h4>
            <p className="small">{l.result}</p>
            <h4>수정</h4>
            <p className="small">{l.fix}</p>
          </div>
        ))}
      </Tool>

      <Tool
        id="rp-5"
        title="⑤ 플랫폼이 붙인 해석 (원서에 없는 것)"
        src="정직성 표시 · 평가 시 참고"
        lead="원서는 대부분 체크리스트와 질문만 제시하고 점수화 기준을 주지 않습니다. 아래는 플랫폼이 사용을 위해 덧붙인 장치이며, 본문 각 도구에도 같은 표시가 있습니다."
      >
        <ul className="small">
          {INTERP.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      </Tool>

      <Tool
        id="rp-6"
        title="⑥ 내보내기"
        src="Markdown · 복사해서 보고서·문서에 붙이기"
        lead="왼쪽은 현재 입력 기준 진단 결과, 오른쪽은 이 보고서 전체(①~⑤)입니다. 복사하거나 브라우저 인쇄로 PDF를 만드세요."
      >
        <Two>
          <div>
            <h4>진단 결과</h4>
            <textarea className="out" readOnly aria-label="진단 결과 내보내기" ref={exportRef} value={exportMd(S)} />
            <div style={{ marginTop: 8 }}>
              <button className="btn primary" type="button" onClick={() => copy(exportRef, "복사했습니다")}>
                결과 복사
              </button>
            </div>
          </div>
          <div>
            <h4>실행 보고서</h4>
            <textarea className="out" readOnly aria-label="실행 보고서 내보내기" ref={reportRef} value={reportMd(appUrl)} />
            <div style={{ marginTop: 8 }}>
              <button className="btn primary" type="button" onClick={() => copy(reportRef, "보고서를 복사했습니다")}>
                보고서 복사
              </button>{" "}
              <button className="btn" type="button" onClick={() => window.print()}>
                인쇄 / PDF
              </button>
            </div>
          </div>
        </Two>
      </Tool>

      <Backup />
    </>
  );
}
