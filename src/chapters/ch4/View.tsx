"use client";
/** 4장 방향 설정 — 원본 view-ch4 섹션과 dirRender~ch4Summary를 React로 옮김 */
import { useState } from "react";
import { update, useAppState } from "@/lib/store";
import {
  Bar,
  Bars,
  ModHead,
  Panel,
  PromptView,
  Rx,
  SampleNote,
  Seg,
  SummaryTable,
  Tool,
  Two,
  Verdict,
  useToast,
} from "@/components/ui";
import { DRIFT, INJ, MCHK, ORGA, POLCHK, SMART, SUGG, T42 } from "./data";
import { get, goalStats, polText, scores, words, type Ch4State } from "./logic";

const up = (fn: (d: Ch4State) => void) => update("ch4", fn);
const inputStyle = {
  width: "100%",
  border: "1px solid var(--line)",
  borderRadius: 6,
  padding: "7px 10px",
  background: "var(--sheet)",
} as const;

/* ───────── A. 방향 ───────── */
function Direction() {
  const st = get(useAppState());
  const d = st.dir;
  const n = st.orga.filter((v) => v && v.trim()).length;
  return (
    <Two>
      <div>
        <div className="q">
          <span className="t">우리 기관의 안전 사명은 어느 쪽에 가까운가</span>
          <Seg
            name="우리 기관의 안전 사명은 어느 쪽에 가까운가"
            opts={[
              [0, "규제 준수 초점"],
              [1, "지속 가능한 문화"],
            ]}
            value={d}
            onChange={(v) => up((dd) => void (dd.dir = +v))}
          />
        </div>
        <h4 style={{ marginTop: 12 }}>조직 평가 (p.75, 『안전 및 보건 관리 기초』 모듈 8)</h4>
        <div id="orgAssess">
          {ORGA.map((q, i) => (
            <div style={{ marginBottom: 8 }} key={i}>
              <label htmlFor={"oa" + i} className="small" style={{ display: "block", marginBottom: 2 }}>
                {i + 1}. {q}
              </label>
              <input
                id={"oa" + i}
                style={{ width: "100%", border: "1px solid var(--line)", borderRadius: 6, padding: "5px 9px", background: "var(--sheet)" }}
                value={st.orga[i] || ""}
                placeholder="한 줄로"
                onChange={(e) => {
                  const v = e.target.value;
                  up((dd) => void (dd.orga[i] = v));
                }}
              />
            </div>
          ))}
        </div>
      </div>
      <Panel id="dirOut">
        <h4>방향 판정</h4>
        {d == null ? (
          <p className="note">사명의 초점을 고르세요.</p>
        ) : (
          <>
            <Verdict level={d ? "good" : "mid"}>{d ? "지속 가능한 문화 지향" : "규제 준수 초점"}</Verdict>
            <p className="note">
              {d
                ? "명확히 정의된 비전과 사명이 기준점이 되어 바람직한 안전문화라는 목표 지점으로 꾸준히 나아가게 한다(p.76)."
                : "규제 준수에 중점을 둔 비전은 OSHA 최소 요건을 충족하는 독립 프로그램에 머물기 쉽다. 원서는 이를 '극복해야 할 잠재적 장애물'로 본다(p.76)."}
            </p>
          </>
        )}
        <p className="note">
          조직 평가 {n}/{ORGA.length}개 작성. 원서(p.75): 비전·사명을 쓰기 전에 조직 평가부터 시작한다. 경영진이 운영 위험의
          본질을 완전히 이해하지 못할 수 있으므로 경영진의 지식 수준 평가를 반드시 포함한다.
        </p>
      </Panel>
    </Two>
  );
}

/* ───────── B. 비전·사명·정책 ───────── */
function Vision() {
  const st = get(useAppState());
  const w = words(st.v || "");
  const mc = st.mchk.filter((v) => v === 1).length;
  const pc = st.pol.filter((v) => v === 1).length,
    pn = st.pol.filter((v) => v != null).length;
  return (
    <Two>
      <div>
        <label htmlFor="vText" className="small" style={{ display: "block", marginBottom: 3 }}>
          비전 선언문 (한 문장)
        </label>
        <textarea
          id="vText"
          rows={2}
          style={inputStyle}
          placeholder="예: 모든 직원과 이용자가 다치지 않고 돌아가는 기관"
          value={st.v || ""}
          onChange={(e) => {
            const v = e.target.value;
            up((d) => void (d.v = v));
          }}
        />
        <label htmlFor="mText" className="small" style={{ display: "block", margin: "10px 0 3px" }}>
          사명 선언문
        </label>
        <textarea
          id="mText"
          rows={3}
          style={inputStyle}
          placeholder="무엇을 · 누구를 위해 · 왜"
          value={st.m || ""}
          onChange={(e) => {
            const v = e.target.value;
            up((d) => void (d.m = v));
          }}
        />
        <div id="mChecks">
          <div className="chips plain" style={{ marginTop: 6 }}>
            {MCHK.map((x, i) => (
              <span key={i}>
                <Seg
                  name={x[0]}
                  opts={[
                    [1, x[0] + " ✓"],
                    [0, x[0] + " ✗"],
                  ]}
                  value={st.mchk[i]}
                  cls="mc"
                  onChange={(v) => up((d) => void (d.mchk[i] = +v))}
                />
              </span>
            ))}
          </div>
        </div>
        <label htmlFor="orgName" className="small" style={{ display: "block", margin: "10px 0 3px" }}>
          기관명 (부록 4.1 양식에 넣습니다)
        </label>
        <input
          id="orgName"
          style={inputStyle}
          placeholder="예: ○○공단"
          value={st.org || ""}
          onChange={(e) => {
            const v = e.target.value;
            up((d) => void (d.org = v));
          }}
        />
        <div id="polChecks">
          <h4 style={{ marginTop: 12 }}>우리 안전정책 선언문에 들어 있는 요소 (부록 4.1 기준)</h4>
          {POLCHK.map((x, i) => (
            <div className="q" key={i}>
              <span className="t">
                <b>{x[0]}</b> <span className="small muted">{x[1]}</span>
              </span>
              <Seg
                name={x[0]}
                opts={[
                  [1, "있음"],
                  [0, "없음"],
                ]}
                value={st.pol[i]}
                onChange={(v) => up((d) => void (d.pol[i] = +v))}
              />
            </div>
          ))}
        </div>
      </div>
      <Panel id="visOut">
        <h4>비전</h4>
        {w ? (
          <Verdict level={w <= 15 ? "good" : w <= 25 ? "mid" : "bad"}>
            {w + "단어 · " + (w <= 15 ? "간결함 (평균 14.56단어 이내)" : w <= 25 ? "다소 길다" : "너무 길다 — 가장 긴 예도 32단어")}
          </Verdict>
        ) : (
          <p className="note">비전을 적으면 길이를 기준과 비교합니다.</p>
        )}
        <h4 style={{ marginTop: 10 }}>사명</h4>
        <Verdict level={mc === 3 ? "good" : mc >= 1 ? "mid" : "bad"}>{"무엇을·누구를 위해·왜 — " + mc + "/3"}</Verdict>
        <h4 style={{ marginTop: 10 }}>안전정책 선언문</h4>
        {pn ? (
          <Verdict level={pc >= 5 ? "good" : pc >= 3 ? "mid" : "bad"}>{pc + "/" + POLCHK.length + " 요소"}</Verdict>
        ) : (
          <p className="note">요소를 점검하세요.</p>
        )}
        <details style={{ marginTop: 8 }}>
          <summary className="small">부록 4.1 양식으로 만든 선언문 보기 (기관명 반영)</summary>
          <pre className="prompt" style={{ maxHeight: "none" }}>
            {polText(st)}
          </pre>
        </details>
        <p className="note">
          원서(p.78): 안전정책 선언문은 비전이 세워졌다는 증거이며, 전달은 &quot;행동으로 소통하기&quot;다. 기존 조직 정책과
          정렬되어야 하고, 진짜 정책은 태도다(p.79).
        </p>
      </Panel>
    </Two>
  );
}

/* ───────── C. 범위 이탈 ───────── */
function Drift() {
  const drift = get(useAppState()).drift;
  const a = drift.filter((v) => v != null);
  const n = a.filter((v) => v === 1).length;
  return (
    <Two>
      <div id="drift">
        {DRIFT.map((x, i) => (
          <div className="q" key={i}>
            <span className="t">
              {i + 1}. {x}
            </span>
            <Seg
              name={x}
              opts={[
                [1, "해당"],
                [0, "아님"],
              ]}
              value={drift[i]}
              cls="tri"
              onChange={(v) => up((d) => void (d.drift[i] = +v))}
            />
          </div>
        ))}
      </div>
      <Panel id="driftOut">
        <h4>판정</h4>
        {!a.length ? (
          <p className="note">세 원인을 점검하세요.</p>
        ) : (
          <>
            <Verdict level={n === 0 ? "good" : n === 1 ? "mid" : "bad"}>{"범위 이탈 원인 " + n + "/3 해당"}</Verdict>
            <p className="note">
              처방(p.76·83): 아무리 단순해도 서면 계획을 두고, 새 프로젝트마다 &quot;이 프로젝트가 안전문화와 SMS에 가치를
              더하는가?&quot;를 묻는다. 교훈 2의 &quot;충돌 캘린더&quot;처럼 부서 간 일정 겹침을 미리 찾는다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── D. 목표 ───────── */
function Goals() {
  const st = get(useAppState());
  const toast = useToast();
  const G = st.goals;
  const [text, setText] = useState("");
  const add = () => {
    const t = text.trim();
    if (!t) return toast("목표를 입력하세요");
    up((d) => void d.goals.push({ t, s: [], w: [], num: null }));
    setText("");
  };
  const gs = goalStats(st);
  const p = gs.n ? (gs.full / gs.n) * 100 : 0;
  return (
    <>
      <div className="addrow g2">
        <input
          id="goalText"
          placeholder="목표 (예: X부서 각 관리자는 1월 31일까지 지정 직무 2개의 JHA를 완료한다)"
          aria-label="목표"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="btn primary" id="goalAdd" type="button" onClick={add}>
          목표 추가
        </button>
      </div>
      <div id="goals">
        {G.length ? (
          G.map((g, i) => {
            const inj = INJ.test(g.t);
            return (
              <div className="cat" data-g={i} key={i}>
                <div className="q">
                  <span className="t">
                    <b>
                      {i + 1}. {g.t}
                    </b>
                    {inj && (
                      <>
                        {" "}
                        <span className="small" style={{ color: "var(--warn)" }}>
                          부상률·사고 건수 기반 목표 (부록 4.2 경고)
                        </span>
                      </>
                    )}
                  </span>
                  <button type="button" className="btn small" onClick={() => up((d) => void d.goals.splice(i, 1))}>
                    삭제
                  </button>
                </div>
                <div className="small muted" style={{ margin: "4px 0" }}>
                  SMART
                </div>
                <div className="chips plain">
                  {SMART.map((x, k) => (
                    <span title={x[1]} key={k}>
                      <Seg
                        name={x[0]}
                        opts={[
                          [1, x[0].slice(0, 1) + " ✓"],
                          [0, x[0].slice(0, 1) + " ✗"],
                        ]}
                        value={g.s[k]}
                        cls="gs"
                        onChange={(v) => up((d) => void (d.goals[i].s[k] = +v))}
                      />
                    </span>
                  ))}
                </div>
                <div className="small muted" style={{ margin: "6px 0 2px" }}>
                  표 4.2 작성 지침
                </div>
                {T42.map((x, k) => (
                  <div className="q" style={{ padding: "2px 0" }} key={k}>
                    <span className="t small">{x}</span>
                    <Seg
                      name={x}
                      opts={[
                        [1, "예"],
                        [0, "아니오"],
                      ]}
                      value={g.w[k]}
                      cls="gw"
                      onChange={(v) => up((d) => void (d.goals[i].w[k] = +v))}
                    />
                  </div>
                ))}
                <div className="q" style={{ padding: "4px 0" }}>
                  <span className="t small">목표 유형 (부록 4.2)</span>
                  <Seg
                    name="유형"
                    opts={[
                      [1, "수치 목표"],
                      [0, "서술 목표"],
                    ]}
                    value={g.num}
                    cls="gn"
                    onChange={(v) => up((d) => void (d.goals[i].num = +v))}
                  />
                </div>
              </div>
            );
          })
        ) : (
          <p className="note">목표를 추가하세요.</p>
        )}
      </div>
      <Panel id="goalOut" style={{ marginTop: 12 }}>
        <h4>목표 점검</h4>
        {!gs.n ? (
          <p className="note">목표를 넣고 SMART와 작성 지침을 점검하면 결과가 나옵니다.</p>
        ) : (
          <>
            <Verdict level={p >= 70 ? "good" : p >= 40 ? "mid" : "bad"}>
              {"SMART 5요소 모두 충족 " + gs.full + "/" + gs.n + " (" + Math.round(p) + "%)"}
            </Verdict>
            <Bars>
              <Bar label="SMART 충족" pct={p} warn={p < 40} txt={gs.full + "/" + gs.n} />
              <Bar label="수치 목표" pct={gs.n ? (gs.num / gs.n) * 100 : 0} warn={false} txt={gs.num + "/" + gs.n} />
            </Bars>
            {gs.inj > 0 && (
              <p className="note" style={{ color: "var(--warn)" }}>
                부상률·사고 건수 기반 목표 {gs.inj}개. 부록 4.2: TCIR은 근무시간과 부상 건수로 계산되어 인력 구성 변화만으로도
                달라지고, 아직 부상으로 이어지지 않은 아차사고를 놓친다. 교훈 3의 5년치 TCIR 분석도 어디에 집중할지 알려 주지
                못했다(p.84). 활동(점검·JHA·회의) 기반 목표로 바꿀 것.
              </p>
            )}
            <p className="note">
              원서 예(p.87): &quot;X부서의 각 관리자는 1월 31일까지 지정된 두 직무의 JHA를 완료한다&quot; + 세부목표 ①위험
              심각도·면담으로 직무 2개 선정 ②감독자와 방법·시간·자원 협의. 잘 쓴 세부목표는 행동 동사로 시작하고, 핵심
              결과·수치·기한을 담는다(p.88).
            </p>
          </>
        )}
      </Panel>
      <h4 style={{ marginTop: 16 }}>표 4.1 구체적인 목표에 대한 제안 (p.87)</h4>
      <p className="small muted">원서가 제안한 일곱 가지. 우리 기관 목표에 이미 들어 있는지 표시하세요.</p>
      <div id="sugg">
        {SUGG.map((x, i) => (
          <div className="q" key={i}>
            <span className="t small">{x}</span>
            <Seg
              name={x}
              opts={[
                [1, "포함"],
                [0, "없음"],
              ]}
              value={st.sugg[i]}
              onChange={(v) => up((d) => void (d.sugg[i] = +v))}
            />
          </div>
        ))}
      </div>
    </>
  );
}

/* ───────── 4장 종합 ───────── */
function Summary() {
  const S = useAppState();
  const c = scores(S);
  const items: [string, string, string][] = [
    ["A 방향", c.dir == null ? "—" : c.dir ? "지속 가능한 문화" : "규제 준수 초점", c.dir == null ? "" : c.dir ? "기준점 있음" : "장애물"],
    ["B 비전·사명", c.vw ? c.vw + "단어 · 사명 " + c.mc + "/3" : "—", c.vw ? (c.vw <= 15 && c.mc === 3 ? "기준 충족" : "보완") : ""],
    ["B 안전정책 선언문", c.pn ? c.pc + "/" + POLCHK.length : "—", c.pn ? (c.pc >= 5 ? "갖춤" : "보완") : ""],
    ["C 범위 이탈", c.dn ? c.dr + "/3 해당" : "—", c.dn ? (c.dr === 0 ? "없음" : "있음") : ""],
    [
      "D 목표 SMART",
      c.g.n ? c.g.full + "/" + c.g.n + " 충족 · 부상률 기반 " + c.g.inj : "—",
      c.g.n ? (c.g.full / c.g.n >= 0.7 ? "양호" : "다시 쓰기") : "",
    ],
    ["D 표 4.1 제안", c.g.sugg + "/7 포함", ""],
  ];
  const rx: string[] = [];
  if (c.dir === 0) rx.push("사명을 규제 준수에서 지속 가능한 문화로 옮긴다 — 비전·사명이 기준점이 되어야 범위 이탈을 막는다(p.76).");
  if (c.vw > 15) rx.push("비전을 15단어 안으로 줄인다. 영감·명확·기억·간결(p.75).");
  if (c.mc < 3) rx.push("사명에 '무엇을·누구를 위해·왜'를 모두 넣는다(p.75).");
  if (c.pn && c.pc < 5) rx.push("안전정책 선언문에 빠진 요소를 부록 4.1 양식으로 보완하고 최고 경영진이 서명한다(p.92).");
  if (c.g.inj) rx.push("부상률·사고 건수 목표 " + c.g.inj + "개를 표 4.1의 활동 목표(점검·JHA·일대일 소통)로 바꾼다(부록 4.2).");
  if (c.g.n && c.g.full / c.g.n < 0.7) rx.push("SMART 미충족 목표는 5W1H로 다시 쓰고 세부목표를 행동 동사로 시작한다(pp.83–88).");
  if (c.dr >= 1) rx.push("새 프로젝트마다 '안전문화에 가치를 더하는가'를 묻고, 충돌 캘린더로 일정 겹침을 찾는다(p.76, 교훈 2).");
  return (
    <div id="ch4Summary">
      <SummaryTable rows={items} />
      <Rx title="4장 처방 (원서 근거)" items={rx} empty="모든 도구에서 양호합니다. 5장 SMS 구조 진단으로 넘어가세요." />
      <p className="note">
        4장 요약(p.91): 목표는 조직의 전반적 전략 계획에 가치를 더해야 하고, 경영진은 신중히 세운 SMS 목표·세부목표의 지침에
        의존한다. 그림 4.4 &quot;다트판 효과&quot; — 해결책을 던져 보고 하나쯤 맞기를 바라는 방식을 피한다.
        <SampleNote sample={get(S).sample} />
      </p>
    </div>
  );
}

export default function Ch4View() {
  return (
    <>
      <ModHead
        pg="CHAPTER 4 · 안전 문화의 방향 설정 · 번역본 pp.71–93"
        title="방향 설정"
        steps={[
          ["#ch4-a", "A 어느 방향으로 (그림 4.2·조직 평가)"],
          ["#ch4-b", "B 비전·사명·안전정책 작성기 (부록 4.1)"],
          ["#ch4-c", "C 범위 이탈 점검"],
          ["#ch4-d", "D 목표·세부목표 SMART 점검 (표 4.1·4.2)"],
          ["#ch4-r", "종합"],
        ]}
      >
        <p>
          4장의 명제: 안전관리시스템의 1차 목표는 비전·사명·안전정책 선언문·목표와 목적을{" "}
          <b>조직의 모든 구성원에게 명확히 전달</b>하는 것이다(요약 p.91). 이 모듈은 비전·사명·정책문을 쓰고, 목표를 SMART와
          표 4.2 작성 지침으로 점검합니다. 오리건 OSHA의 말대로 &quot;목표는 쓰기 쉽다. 행동 계획이 없으면 목표는 소원에
          불과하다&quot;(p.83).
        </p>
      </ModHead>

      <Tool
        id="ch4-a"
        title="A. 어느 방향으로 나아가고 싶은가"
        src="그림 4.2 · 비전·사명 수립을 위한 조직 평가 9질문 · pp.75–76"
        lead={
          <>
            비전과 사명이 서면 뒤 내려야 할 첫 결정: 사명이 <b>규제 요건 준수</b>에 머무는가, 아니면 규제를 넘어{" "}
            <b>지속 가능한 안전문화</b>를 만드는가. 저자들은 많은 경영진이 규제 준수를 &apos;최소 수용 기준&apos;으로 본다고
            지적합니다.
          </>
        }
      >
        <Direction />
      </Tool>

      <Tool
        id="ch4-b"
        title="B. 비전·사명·안전정책 선언문 작성기"
        src="비전 선언문 기준 (p.74–75) · 사명 선언문 (p.75) · 부록 4.1 안전 정책 예시 (p.92)"
        lead={
          <>
            원서의 기준: 가장 훌륭한 비전은 <b>영감을 주고, 명확하며, 기억에 남고, 간결</b>하다(30개 조직 평균 14.56단어).
            사명은 &quot;무엇을, 누구를 위해, 왜&quot;를 담는다(미 육군 군악대 예). 안전정책 선언문은 부록 4.1 양식을 기관명만
            바꿔 쓸 수 있습니다.
          </>
        }
      >
        <Vision />
      </Tool>

      <Tool
        id="ch4-c"
        title="C. 범위 이탈(Scope Drift) 점검"
        src="본문 '조직의 범위 이탈' · p.76 · 원인 3가지"
        lead='원서: 범위 이탈은 집중된 활동을 산만한 활동으로 흐트러뜨려 "바쁘게만 보이는 일"과 활동의 덫에 빠지게 한다(p.83). 세 원인이 우리 기관에 있는지 보세요.'
      >
        <Drift />
      </Tool>

      <Tool
        id="ch4-d"
        title="D. 목표·세부목표 작성과 SMART 점검"
        src="SMART (Meyer, 2003) · 5W1H · 표 4.1 구체적 목표 제안 · 표 4.2 작성 지침 · 부록 4.2 수치·서술 목표 · pp.83–90"
        lead="목표를 적고 아래 세 가지로 점검합니다. ① SMART 5요소, ② 표 4.2 작성 지침 7항목, ③ 수치 목표인지 서술 목표인지. 부록 4.2의 경고: 부상률·TCIR을 줄이겠다는 수치 목표는 근무시간·인력 구성 변화만으로도 달라지고, 아차사고를 놓치게 한다."
      >
        <Goals />
      </Tool>

      <Tool id="ch4-r" title="4장 종합: 방향 설정 결과" src="A~D 결과를 한 장으로">
        <Summary />
        <PromptView idx={3} />
      </Tool>
    </>
  );
}
