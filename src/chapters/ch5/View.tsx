"use client";
/** 5장 SMS 구조 진단 — 원본 view-ch5 섹션과 sa5Render~ch5Summary를 React로 옮김 */
import { update, useAppState } from "@/lib/store";
import { Bar, Bars, ModHead, Panel, PromptView, Rx, SampleNote, Seg, SummaryTable, Tool, Two, Verdict } from "@/components/ui";
import { CYC5, GAP5, IMP5, PTD5, SA5, T51, TRI3 } from "./data";
import { cyc5Pos, get, pct3, scores, type Ch5State } from "./logic";

const up = (fn: (d: Ch5State) => void) => update("ch5", fn);
type ArrKey = "sa" | "t51" | "gap" | "cyc" | "imp";
const setAt = (k: ArrKey, i: number, v: number) =>
  up((d) => {
    if (!d[k]) d[k] = [];
    d[k][i] = v;
  });

/* ───────── A. 자가평가 ───────── */
function Sa5() {
  const st = get(useAppState());
  const r = pct3(st.sa, SA5.length);
  const no: string[] = [];
  st.sa.forEach((v, i) => {
    if (v === 0) no.push(i + 1 + ". " + SA5[i]);
  });
  return (
    <Two>
      <div>
        {SA5.map((q, i) => (
          <div className="q" key={i}>
            <span className="t">
              {i + 1}. {q}
            </span>
            <Seg name={q} opts={TRI3} value={st.sa[i]} cls="tri" onChange={(v) => setAt("sa", i, +v)} />
          </div>
        ))}
      </div>
      <Panel>
        {!r ? (
          <>
            <h4>결과</h4>
            <p className="note">문항에 답하세요.</p>
          </>
        ) : (
          <>
            <h4>자가평가</h4>
            <Verdict level={r.p >= 75 ? "good" : r.p >= 50 ? "mid" : "bad"}>
              {r.s + "/" + r.n * 2 + " · " + Math.round(r.p) + "%"}
            </Verdict>
            <Bars>
              <Bar label="충족" pct={r.p} warn={r.p < 50} txt={Math.round(r.p) + "%"} />
            </Bars>
            {no.length > 0 && (
              <>
                <p className="note">
                  <b>{"'아니오'"} 항목</b>
                </p>
                <ul className="small">
                  {no.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </>
            )}
            <p className="note">
              1~4번은 4장 B의 안전정책 선언문과 같은 내용입니다. 원서(p.100): 이 평가는 &quot;검사관에서 멘토로&quot; 역할을
              바꾸는 출발점이며, 그림 5.3의 오른쪽 경로(유해·위험요인 평가와 통합된 SMS → 지속 가능한 프로세스)로 가는 첫
              단계입니다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── B. 표 5.1 편입 ───────── */
const GRP_RANGE: Record<string, string> = { 방향: "1–3", "규칙·점검": "4–5", 실행: "6", 학습: "7–9" };
function T51View() {
  const st = get(useAppState());
  const r = pct3(st.t51, T51.length);
  const grp: Record<string, number[]> = { 방향: [], "규칙·점검": [], 실행: [], 학습: [] };
  T51.forEach((x, i) => {
    const v = st.t51[i];
    if (v != null) grp[x[2]].push(v);
  });
  return (
    <Two>
      <div>
        <div className="tbl">
          <table className="cmp">
            <thead>
              <tr>
                <th>행</th>
                <th className="l">일반 경영</th>
                <th className="r">안전관리시스템</th>
                <th>우리</th>
              </tr>
            </thead>
            <tbody>
              {T51.map((row, i) => (
                <tr key={i}>
                  <td className="mono">{i + 1}</td>
                  <td>{row[0]}</td>
                  <td>{row[1]}</td>
                  <td>
                    <Seg
                      name={row[1]}
                      opts={[
                        [0, "없음"],
                        [1, "부분"],
                        [2, "있음"],
                      ]}
                      value={st.t51[i]}
                      cls="tri"
                      onChange={(v) => setAt("t51", i, +v)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Panel>
        <h4>편입 정도</h4>
        {!r ? (
          <p className="note">행마다 있음/부분/없음을 고르세요.</p>
        ) : (
          <>
            <Verdict level={r.p >= 75 ? "good" : r.p >= 45 ? "mid" : "bad"}>
              {r.s +
                "/" +
                r.n * 2 +
                " · " +
                Math.round(r.p) +
                "% · " +
                (r.p >= 75 ? "경영 과정에 편입됨" : r.p >= 45 ? "부분 편입" : "안전이 별도 프로그램으로 떠 있음")}
            </Verdict>
            <Bars>
              {Object.keys(grp).map((k) => {
                const a = grp[k];
                const p = a.length ? (a.reduce((x, y) => x + y, 0) / (a.length * 2)) * 100 : 0;
                return (
                  <Bar
                    key={k}
                    label={k + " (" + GRP_RANGE[k] + "행)"}
                    pct={p}
                    warn={!!a.length && p < 50}
                    txt={a.length ? Math.round(p) + "%" : "—"}
                  />
                );
              })}
            </Bars>
            <p className="note">
              원서(p.96): SMS는 리더십의 안전 의지를 표현하고 방침·목표·요구사항을 밝히며, 구조와 핵심 인물의 책임·권한을
              정하고, 각 요소를 정하고, 기대와 목표를 모든 직원에게 전달해야 한다. 4장에서 쓴 비전·사명·정책문이 1~4행에
              들어갑니다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── C. 여섯 요소 공백 ───────── */
function Gap5() {
  const a = get(useAppState()).gap;
  const ans: number[] = [];
  GAP5.forEach((_, i) => {
    const v = a[i];
    if (v != null) ans.push(v);
  });
  const miss = GAP5.filter((_, i) => a[i] === 0);
  const ok = ans.filter((v) => v === 1).length;
  const full = miss.length === 0 && ans.length === 6;
  return (
    <Two>
      <div>
        {GAP5.map((g, i) => (
          <div className="q" key={i}>
            <span className="t">
              <b>
                {i + 1}. {g[0]}
              </b>
              <br />
              <span className="small muted">빠지면: {g[1]}</span>
            </span>
            <Seg
              name={g[0]}
              opts={[
                [0, "미흡"],
                [2, "갖춤"],
              ]}
              value={a[i] === 1 ? 2 : a[i]}
              cls="tri"
              onChange={(v) => setAt("gap", i, +v === 2 ? 1 : 0)}
            />
          </div>
        ))}
      </div>
      <Panel>
        <h4>공백 진단</h4>
        {!ans.length ? (
          <p className="note">요소마다 갖춤/미흡을 고르세요.</p>
        ) : (
          <>
            <Verdict level={full ? "good" : miss.length <= 2 ? "mid" : "bad"}>
              {full
                ? "여섯 요소 모두 갖춤 → 지속 가능한 안전문화 (그림 5.5 마지막 줄)"
                : "갖춤 " + ok + "/" + ans.length + " · 공백 " + miss.length}
            </Verdict>
            {miss.length > 0 && (
              <div className="tbl">
                <table>
                  <thead>
                    <tr>
                      <th>빠진 요소</th>
                      <th>원서가 말하는 결과</th>
                    </tr>
                  </thead>
                  <tbody>
                    {miss.map((g) => (
                      <tr key={g[0]}>
                        <td>{g[0]}</td>
                        <td>{g[1]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="note">
              그림 5.5: 요소 하나가 빠지면 화살표가 거기서 끊긴다. 그림 5.1·5.2의 비유 — 리더십이라는 이맛돌이 빠지면 아치
              전체가 무너진다(p.98). 2장의 경고 신호 8번(비효율적 리더십)과 같은 자리입니다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── D. 관리 검토 주기 ───────── */
function Cyc5() {
  const st = get(useAppState());
  const pos = cyc5Pos(st);
  const ans = st.cyc.filter((v) => v != null).length;
  const msg =
    pos < 3
      ? "관문 " + (pos + 1) + "에서 멈춤 — 원서 흐름대로라면 SMS 평가로 돌아가 '" + CYC5[pos][1] + "'부터 갖춘다. 4장 모듈에서 바로 만들 수 있다."
      : pos < 6
        ? "세 관문 통과. 다음 할 일: " + CYC5[pos][1]
        : pos < 9
          ? "평가 3단계 완료. 다음: " + CYC5[pos][1]
          : "주기를 한 바퀴 완주 — SMS 평가로 돌아가 다시 시작";
  return (
    <Two>
      <div>
        {CYC5.map((c, i) => (
          <div className="q" key={i}>
            <span className="t">
              {c[0] === "gate" ? (
                <span className="mono small" style={{ color: "var(--warn)" }}>
                  관문 {i + 1}
                </span>
              ) : (
                <span className="mono small muted">단계 {i + 1}</span>
              )}{" "}
              {c[1]}
            </span>
            <Seg
              name={c[1]}
              opts={[
                [1, "예"],
                [0, "아니오"],
              ]}
              value={st.cyc[i]}
              onChange={(v) => setAt("cyc", i, +v)}
            />
          </div>
        ))}
      </div>
      <Panel>
        <h4>현재 위치</h4>
        {!ans ? (
          <p className="note">위에서부터 차례로 답하세요.</p>
        ) : (
          <>
            <Verdict level={pos >= 6 ? "good" : pos >= 3 ? "mid" : "bad"}>{pos >= 9 ? "주기 완주" : "단계 " + pos + "/9"}</Verdict>
            <Bars>
              <Bar label="진행" pct={(pos / 9) * 100} warn={pos < 3} txt={pos + "/9"} />
            </Bars>
            <p className="note">{msg}</p>
            <p className="note">
              그림 5.4: 교훈·관찰이 없으면 {"'수정 및 적절한 조치'"}로 가서 여섯 핵심요소를 거쳐 SMS 평가로 돌아간다. 원서는 이
              주기가 리더십팀에 통제 상태를 알리는 피드백 루프라고 설명한다(p.107).
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── E. 참여·위험관리 이행 ───────── */
function Imp5() {
  const a = get(useAppState()).imp;
  const g: Record<string, [number, number]> = { 참여: [0, 0], 위험관리: [0, 0] };
  IMP5.forEach((x, i) => {
    if (a[i] == null) return;
    g[x[0]][1]++;
    if (a[i] === 1) g[x[0]][0]++;
  });
  const n = g.참여[1] + g.위험관리[1];
  const tot = g.참여[0] + g.위험관리[0];
  const gb = (k: string, label: string) => {
    const [y, m] = g[k];
    return <Bar label={label} pct={m ? (y / m) * 100 : 0} warn={!!m && y / m < 0.5} txt={y + "/" + m} />;
  };
  return (
    <Two>
      <div>
        {["참여", "위험관리"].map((grp) => (
          <div className="cat" key={grp}>
            <h4>
              {grp} ({grp === "참여" ? "p.103" : "p.104"})
            </h4>
            {IMP5.map((x, i) =>
              x[0] === grp ? (
                <div className="q" key={i}>
                  <span className="t">{x[1]}</span>
                  <Seg
                    name={x[1]}
                    opts={[
                      [1, "있음"],
                      [0, "없음"],
                    ]}
                    value={a[i]}
                    onChange={(v) => setAt("imp", i, +v)}
                  />
                </div>
              ) : null,
            )}
          </div>
        ))}
      </div>
      <Panel>
        <h4>이행 점검</h4>
        {!n ? (
          <p className="note">항목에 답하세요.</p>
        ) : (
          <>
            <Verdict level={tot / n >= 0.75 ? "good" : tot / n >= 0.5 ? "mid" : "bad"}>{tot + "/" + n}</Verdict>
            <Bars>
              {gb("참여", "참여 (p.103)")}
              {gb("위험관리", "위험관리 (p.104)")}
            </Bars>
            <p className="note">
              원서(p.107): 근로자가 SMS 개발에 참여하면 주인의식과 수용이 생기고 SMS가 기존 조직문화 안에 맞게 만들어진다.
              유해·위험요인 파악·분석은 SMS의 핵심 기능이며, 기술·시설·장비는 끊임없이 바뀌므로 계속되는 과제다. 8장(참여)·9장(위험
              인식)에서 더 깊이 다룹니다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── F. PtD 서식 ───────── */
function Ptd5() {
  const ptd = get(useAppState()).ptd;
  return (
    <div>
      {PTD5.map((x, i) => (
        <div style={{ marginBottom: 10 }} key={i}>
          <label htmlFor={"ptd" + i} style={{ display: "block", fontSize: 14, marginBottom: 3 }}>
            <b>{x[0]}</b> <span className="small muted">{x[1]}</span>
          </label>
          <input
            id={"ptd" + i}
            style={{ width: "100%", border: "1px solid var(--line)", borderRadius: 6, padding: "6px 9px", background: "var(--sheet)" }}
            value={ptd[i] || ""}
            placeholder="한 줄로"
            onChange={(e) =>
              up((d) => {
                if (!d.ptd) d.ptd = [];
                d.ptd[i] = e.target.value;
              })
            }
          />
        </div>
      ))}
    </div>
  );
}

/* ───────── 5장 종합 ───────── */
function Summary() {
  const S = useAppState();
  const st = get(S);
  const c = scores(S);
  const items: [string, string, string][] = [
    ["A 자가평가", c.sa ? Math.round(c.sa.p) + "%" : "—", c.sa ? (c.sa.p >= 75 ? "양호" : c.sa.p >= 50 ? "보완" : "기초 부족") : ""],
    ["B 표 5.1 편입", c.t ? Math.round(c.t.p) + "%" : "—", c.t ? (c.t.p >= 75 ? "편입됨" : c.t.p >= 45 ? "부분" : "별도 프로그램") : ""],
    ["C 여섯 요소 공백", c.gn ? "공백 " + c.gm + "/" + c.gn : "—", c.gn ? (c.gm === 0 ? "지속 가능" : c.gm <= 2 ? "끊긴 지점 있음" : "구조 미완") : ""],
    ["D 검토 주기 위치", c.cn ? c.pos + "/9" : "—", c.cn ? (c.pos >= 6 ? "평가 완료" : c.pos >= 3 ? "관문 통과" : "관문에서 멈춤") : ""],
    ["E 참여·위험관리 이행", c.inn ? c.io + "/" + c.inn : "—", ""],
    ["F PtD 서식", c.pt + "/5 작성", ""],
  ];
  const rx: string[] = [];
  if (c.gn && c.gm) {
    const ms: string[] = [];
    GAP5.forEach((g, i) => {
      if (st.gap[i] === 0) ms.push(g[0]);
    });
    rx.push("빠진 요소(" + ms.join(", ") + ")부터 채운다 — 그림 5.5의 결과 문구가 지금 기관에서 보이는 증상이다.");
  }
  if (c.cn && c.pos < 3) rx.push("관문 " + (c.pos + 1) + "('" + CYC5[c.pos][1] + "')을 먼저 갖춘다. 4장 모듈의 작성기를 쓴다.");
  if (c.t && c.t.p < 45)
    rx.push(
      "안전 비전·목표·정책을 경영 문서와 같은 형식으로 고쳐 편입한다(표 5.1 1–4행). 안전 기능은 실행이 아니라 조언·지원 역할임을 분명히 한다(6행).",
    );
  if (c.sa && c.sa.p < 50) rx.push("자가평가 '아니오' 항목 중 리더십 서명·현장 순회·자원 제공을 먼저 — 리더십은 아치의 이맛돌이다(그림 5.1).");
  if (c.inn && c.io / c.inn < 0.5) rx.push("보고·제안에 회신하는 통로와 JHA 일상화부터 — 참여와 위험관리는 8·9장에서 도구로 이어진다.");
  return (
    <>
      <SummaryTable rows={items} />
      <Rx title="5장 처방 (원서 근거)" items={rx} empty="모든 도구에서 양호합니다. 6장 프로세스 도구함으로 넘어가세요." />
      <p className="note">
        5장 요약(p.106–107): SMS는 경영 리더십·근로자 참여·파악·평가·예방·통제·교육·훈련·성과와 측정의 여섯 핵심요소를
        포함하며, 여러 SMS에 공통된 형식은 Deming의 Plan-Do-Check-Act다(6장으로 이어짐).
        <SampleNote sample={st.sample} />
      </p>
      <PromptView idx={4} />
    </>
  );
}

export default function Ch5View() {
  return (
    <>
      <ModHead
        pg="CHAPTER 5 · 기본 안전관리시스템 개관 · 번역본 pp.95–107"
        title="SMS 구조 진단"
        steps={[
          ["#ch5-a", "A 안전문화 기본 자가평가 (p.100)"],
          ["#ch5-b", "B 경영 접근 편입 점검 (표 5.1)"],
          ["#ch5-c", "C 여섯 요소 공백 진단 (그림 5.5)"],
          ["#ch5-d", "D 관리 검토 주기 (그림 5.4)"],
          ["#ch5-e", "E 참여·위험관리 이행 점검"],
          ["#ch5-f", "F PtD 계획 서식 (부록 5.1)"],
          ["#ch5-r", "종합"],
        ]}
      >
        <p>
          5장의 명제: 안전관리시스템(SMS)은 유해·위험요인과 위험을 파악·통제하는 구성요소를 관리하는 <b>구조화된 접근</b>이며,
          일반 경영과 같은 형식으로 경영 과정에 편입되어야 한다(표 5.1). 리더십은 아치를 붙드는 <b>이맛돌</b>(그림 5.1)이고,
          여섯 핵심요소 중 하나라도 빠지면 흐름이 거기서 끊긴다(그림 5.5).
        </p>
      </ModHead>

      <Tool
        id="ch5-a"
        title="A. 안전문화 기본 자가평가"
        src="본문 자가평가 질문 11개 · p.100 (Building an Effective Health and Safety Management System, 2015 인용)"
        lead="원서는 이 질문 목록 끝에서 그림 5.4 관리 검토 주기를 가리킵니다. 자가평가 → 인식 설문 → 독립 검토의 첫 단계입니다."
      >
        <Sa5 />
      </Tool>

      <Tool
        id="ch5-b"
        title="B. 일반 경영 접근을 SMS에 적용하기"
        src="표 5.1 (Safety Management System Toolkit, 2007) · p.97 · 9행"
        lead={
          <>
            표의 오른쪽 열에서 반복되는 말은 <b>정렬(aligned)·편입(incorporated)·비슷한 형식(similar format)</b>입니다. 6행만
            동사가 &apos;실행&apos;에서 &apos;조언·지원&apos;으로 바뀝니다 — 해결책을 실행하는 주체는 현업이고 안전 기능은 돕는다는
            뜻입니다.
          </>
        }
      >
        <T51View />
      </Tool>

      <Tool
        id="ch5-c"
        title="C. 여섯 핵심요소 공백 진단"
        src="그림 5.5 안전관리시스템의 공백 개요 · p.106 · 여섯 기본 핵심원칙 (p.97)"
        lead="여러 SMS를 나란히 비교하면 여섯 가지 핵심원칙이 남습니다. 그림 5.5는 한 요소가 빠질 때 조직이 어떤 상태가 되는지 한 줄씩 보여 줍니다. 우리 기관에 갖춰진 요소를 표시하세요."
      >
        <Gap5 />
      </Tool>

      <Tool
        id="ch5-d"
        title="D. 안전관리 검토 주기에서 우리는 어디에 있나"
        src="그림 5.4 · p.102"
        lead="그림 5.4의 흐름: SMS 평가 → 세 관문(안전방침 선언문 → 미션 선언문 → 목표·세부목표) → 자가평가 → 인식 설문 → 독립 검토 → 교훈·관찰 → 개선 실행계획 → 후속 조치 → 안전문화 영향 재평가. 관문 하나라도 '아니오'면 SMS 평가로 돌아갑니다."
      >
        <Cyc5 />
      </Tool>

      <Tool
        id="ch5-e"
        title="E. 참여와 위험관리 이행 점검"
        src="양방향 소통과 참여를 넓히는 조치 (p.103) · 이행의 깊이와 범위 검토 항목 (p.104)"
      >
        <Imp5 />
      </Tool>

      <Tool
        id="ch5-f"
        title="F. 설계 단계 예방(PtD) 계획 서식"
        src="부록 5.1 PtD 국가 이니셔티브 문서의 다섯 구성 항목 · p.107"
        lead='원서 p.104의 미션: "근로자에게 영향을 주는 모든 설계에 예방 고려를 넣는다." 다섯 칸을 우리 기관의 설비·시설·행사 기준으로 채우세요.'
      >
        <Ptd5 />
      </Tool>

      <Tool id="ch5-r" title="5장 종합: SMS 구조 진단 결과" src="A~F 결과를 한 장으로">
        <Summary />
      </Tool>
    </>
  );
}
