"use client";
/** 대시보드 — 원본 view-home + homeRender() */
import Link from "next/link";
import { CHAPTER_DEFS, ch1, ch10, ch2, ch3, ch4, ch5, ch6, ch7, ch8, ch9, doneMods } from "@/chapters/registry";
import { useAppState } from "@/lib/store";
import { ModHead } from "./ui";

const PDCA_STAGE = ["Plan 전", "Plan 완료", "Do 완료", "Check 완료", "완주"];

export default function Dashboard() {
  const S = useAppState();
  const c = ch1.scores(S);
  const c2 = ch2.scores(S);
  const c3 = ch3.scores(S);
  const c4 = ch4.scores(S);
  const c5 = ch5.scores(S);
  const c6 = ch6.scores(S);
  const c7 = ch7.scores(S);
  const c8 = ch8.scores(S);
  const c9 = ch9.scores(S);
  const c10 = ch10.scores(S);

  const tiles: [string, string | number, string][] = [
    ["안전 인식 평균", c.sv == null ? "—" : c.sv.toFixed(1), "5점 만점 · 1장 설문 9영역"],
    ["신념 격차", c.ext + "/6", "양극단에 놓인 쟁점 수 · 표 1.1"],
    ["안전 브랜드", c.bp == null ? "—" : Math.round(c.bp), "100점 만점 · 표 1.2"],
    ["예방 활동 시간", c.p2 == null ? "—" : Math.round(c.p2) + "%", "제2사분면 비중 · 표 1.3"],
    ["문화 체크리스트", c2.chk == null ? "—" : Math.round(c2.chk) + "%", "긍정 답변 비율 · 부록 2.2"],
    ["경고 신호", c2.flagsRaw ? c2.flagsRaw.s + "/" + c2.flagsRaw.max : "—", "INPO 9가지 · 2장"],
    ["리더십 3단계 이내", c3.st.n >= 2 ? c3.st.lead3 + "/" + c3.st.leaders : "—", "네트워크 맵 · 3장"],
    ["위험 정보 도달률", c3.f == null ? "—" : Math.round(c3.f) + "%", "소통 파이프라인 · 그림 3.9"],
    ["SMART 목표", c4.g.n ? c4.g.full + "/" + c4.g.n : "—", "5요소 충족 목표 · 4장"],
    ["SMS 여섯 요소 공백", c5.gn ? c5.gm + "/" + c5.gn : "—", "그림 5.5 · 5장"],
    ["PDCA 단계", c6.pd.ans ? PDCA_STAGE[c6.pd.stage] : "—", "공통 뼈대 · 6장"],
    ["책임·권한 정렬", c7.rw.n ? c7.rw.al + "/" + c7.rw.n : "—", "삼위일체 워크시트 · 7장"],
    ["직원 참여 13요소", c8.e ? Math.round(c8.e.p) + "%" : "—", "참여 지침 · 8장"],
    ["위험 등급 3 기록", c9.log ? c9.red + " / " + c9.log : "—", "위험 지침 카드 · 9장"],
    ["위험 평가 8단계", c10.st.n ? c10.stDone + " / 8" : "—", "표 10.1 · 10장"],
    ...CHAPTER_DEFS.flatMap((d) => (d.mod.tile ? [d.mod.tile(S)] : [])),
    ["완료 모듈", doneMods(S) + " / " + CHAPTER_DEFS.length, "입력이 절반 이상 찬 모듈 수"],
  ];

  return (
    <>
      <ModHead pg="DASHBOARD" title="우리 기관의 안전문화, 어디까지 진단했나">
        <p>
          원서의 장 순서가 곧 진단 순서입니다. 인식(1장)에서 시작해 문화·네트워크를 읽고, 방향과 실행 체계를 세운 뒤, 참여,
          위험 인식과 위험 관리 원칙을 다룹니다. 이어서 활동 기반 안전 시스템·직무재해분석(11·12장), 교육 요구와 SMS 평가(13·14장), 큐레이션과 콘텐츠 전략(15·16장)으로 운영 체계를 점검합니다. 1~16장 모듈 16개가 모두 열려 있고, 각 모듈의 입력은 이 브라우저에만
          저장됩니다. 결과는 <Link href="/export">결과 내보내기·백업</Link>에서 Markdown으로 복사하거나 백업 파일로 저장할 수 있습니다.
        </p>
      </ModHead>
      <div className="tiles">
        {tiles.map((t) => (
          <div className="tile" key={t[0]}>
            <div className="k">{t[0]}</div>
            <div className="v">{t[1]}</div>
            <div className="s">{t[2]}</div>
          </div>
        ))}
      </div>
      <h3 style={{ marginBottom: 10 }}>모듈 진행 상황</h3>
      <div className="map">
        {CHAPTER_DEFS.map((m) => {
          const v = m.mod.status(S);
          return (
            <Link className="m" href={`/${m.key}`} key={m.key} style={{ textDecoration: "none", color: "inherit" }}>
              <div className="no">{m.key.toUpperCase()}</div>
              {m.full}
              <br />
              <span className={`st ${v}`}>{v === "on" ? "입력 완료" : v === "part" ? "입력 중" : "시작 전"}</span>
            </Link>
          );
        })}
      </div>
      <p className="note" style={{ marginTop: 14 }}>
        예시 데이터: 모든 모듈은 처음 열면 가상의 공공기관 안전 담당자 입력이 채워져 있습니다. &apos;전체 초기화&apos;로 지우고
        직접 입력하세요.
      </p>
    </>
  );
}
