"use client";
/** 2장 조직문화 격차분석 — 원본 view-ch2 섹션과 chk2Render~ch2Summary를 React로 옮김 */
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
import { CHK2, CHK2_REV, CTYPE, CTYPE_N, FL, FLAGS, GAPQ, NRC, PN } from "./data";
import { chk2Score, flagsScore, get, scores, type Ch2State } from "./logic";

const up = (fn: (d: Ch2State) => void) => update("ch2", fn);
const YN = [
  [1, "예"],
  [0, "아니오"],
] as const;

/* ───────── A. 체크리스트 ───────── */
function Checklist() {
  const st = get(useAppState());
  const r = chk2Score(st);
  const bad: string[] = [];
  st.chk.forEach((v, i) => {
    if (v == null) return;
    const good = CHK2_REV.indexOf(i) >= 0 ? 1 - v : v;
    if (!good) bad.push(i + 1 + ". " + CHK2[i]);
  });
  return (
    <Two>
      <div id="chk2">
        {CHK2.map((q, i) => (
          <div className="q" key={i}>
            <span className="t">
              {i + 1}. {q}
              {CHK2_REV.indexOf(i) >= 0 && (
                <>
                  {" "}
                  <span className="muted small">(아니오가 좋음)</span>
                </>
              )}
            </span>
            <Seg name={q} opts={YN} value={st.chk[i]} onChange={(v) => up((d) => void (d.chk[i] = +v))} />
          </div>
        ))}
      </div>
      <Panel id="chk2Out">
        {!r ? (
          <>
            <h4>결과</h4>
            <p className="note">예/아니오를 고르면 결과가 나타납니다.</p>
          </>
        ) : (
          <>
            <h4>긍정 답변 비율</h4>
            <Verdict level={r.p >= 75 ? "good" : r.p >= 50 ? "mid" : "bad"}>
              {r.g + "/" + r.n + " · " + Math.round(r.p) + "% · " +
                (r.p >= 75 ? "성공으로 가는 길" : r.p >= 50 ? "절반 — 문화 변화에는 시간이 걸린다" : "기초부터 세울 단계")}
            </Verdict>
            <Bars>
              <Bar label="긍정 답변" pct={r.p} warn={r.p < 50} txt={Math.round(r.p) + "%"} />
            </Bars>
            {bad.length > 0 && (
              <>
                <p className="note">
                  <b>부정 답변 항목</b>
                </p>
                <ul className="small">
                  {bad.slice(0, 8).map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                  {bad.length > 8 && <li className="muted">외 {bad.length - 8}개</li>}
                </ul>
              </>
            )}
            <p className="note">
              원서(p.53): &quot;각 질문에 긍정적인 답변을 할 수 없다 해도 낙담하지 마십시오. 문화 변화에는 시간이
              걸립니다.&quot;
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── B. 3수준 ───────── */
function Levels() {
  const rows = get(useAppState()).lv;
  const toast = useToast();
  const [art, setArt] = useState("");
  const [val, setVal] = useState("");
  const [asm, setAsm] = useState("");
  const add = () => {
    const a = art.trim(),
      v = val.trim(),
      m = asm.trim();
    if (!a || !v) return toast("아티팩트와 표방 가치를 입력하세요");
    up((d) => void d.lv.push({ a, v, m: null, s: m }));
    setArt("");
    setVal("");
    setAsm("");
  };
  const mis = rows.filter((r) => r.m == 1).length;
  const p = rows.length ? (mis / rows.length) * 100 : 0;
  return (
    <>
      <div className="addrow lv4">
        <input
          id="lvArt"
          placeholder="아티팩트: 보이는 것 (예: 보호구 미착용이 흔함)"
          aria-label="아티팩트"
          value={art}
          onChange={(e) => setArt(e.target.value)}
        />
        <input
          id="lvVal"
          placeholder="표방 가치: 말하는 것 (예: '안전 최우선' 슬로건)"
          aria-label="표방 가치"
          value={val}
          onChange={(e) => setVal(e.target.value)}
        />
        <input
          id="lvAsm"
          placeholder="추정 기저 가정 (예: 생산이 먼저다)"
          aria-label="기저 가정"
          value={asm}
          onChange={(e) => setAsm(e.target.value)}
        />
        <button className="btn primary" id="lvAdd" type="button" onClick={add}>
          추가
        </button>
      </div>
      <div className="tbl">
        <table id="lvTable">
          <tbody>
            <tr>
              <th>① 아티팩트 (보임)</th>
              <th>② 표방 가치 (말해짐)</th>
              <th>불일치</th>
              <th>③ 기저 가정 (안 보임)</th>
              <th></th>
            </tr>
            {rows.length ? (
              rows.map((r, i) => (
                <tr key={i}>
                  <td>{r.a}</td>
                  <td>{r.v}</td>
                  <td>
                    <Seg
                      name="불일치"
                      opts={[
                        [1, "불일치"],
                        [0, "일치"],
                      ]}
                      value={r.m}
                      cls="tri"
                      onChange={(v) => up((d) => void (d.lv[i].m = +v))}
                    />
                  </td>
                  <td>{r.s}</td>
                  <td>
                    <button type="button" className="btn small" onClick={() => up((d) => void d.lv.splice(i, 1))}>
                      삭제
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="muted">
                  관찰한 것을 위에서 추가하세요.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Panel id="lvOut">
        {!rows.length ? (
          <p className="note">
            ③ 기저 가정은 ①과 ②의 불일치에서 추론합니다(원서 p.39). 불일치가 많을수록 &quot;안전은 가치&quot;라는 말이
            실제 규범이 아닐 가능성이 큽니다.
          </p>
        ) : (
          <>
            <Verdict level={p >= 60 ? "bad" : p >= 30 ? "mid" : "good"}>
              {"관찰 " + rows.length + "건 중 불일치 " + mis + "건 (" + Math.round(p) + "%) · " +
                (p >= 60 ? "표방 가치가 실제 규범이 아님" : p >= 30 ? "일부 영역에서 간극" : "말과 행동이 대체로 일치")}
            </Verdict>
            <p className="note">
              관찰 2(p.39): 저자들은 &apos;안전은 가치&apos;라는 선언과 현장의 실제 규칙 사이의 간극을 반복해서 겪었다.
              관찰 5(p.41): 보험 인수 심사에서도 아티팩트(정비·정리정돈)와 표방 가치(정기 점검)를 비교해 문화를 읽는다.
              둘이 다르면 실제 믿음은 &apos;점검은 중요하지 않다&apos;이다.
            </p>
          </>
        )}
      </Panel>
    </>
  );
}

/* ───────── C. 유형 ───────── */
const CTYPE_MSG = [
  "권위적·착취적 문화에서는 참여형 안전 프로세스가 작동하기 어렵다(p.44). 먼저 최소한의 신뢰와 규칙을 세우는 접근이 필요하다.",
  "온정적 권위형. 규칙은 지켜지지만 결정은 위에서 내려온다. 교훈 1(p.42)의 상사 교체 사례처럼 리더 한 사람의 스타일에 안전 기능의 위상이 좌우된다.",
  "협의형·성과 지향. 의견은 묻되 결정은 경영진이 한다. 참여형으로 넘어갈 준비가 된 단계다.",
  "참여형·자치. 교훈 2(p.44)의 예산 재량을 가진 다부서 안전팀처럼 신뢰를 바탕으로 책임 있게 행동한다.",
];
function CType() {
  const v = get(useAppState()).ctype;
  return (
    <Two>
      <div id="ctype">
        <div className="tbl">
          <table>
            <tbody>
              <tr>
                <th></th>
                <th>Seidman</th>
                <th>Westrum</th>
                <th>Craig</th>
                <th>Likert</th>
                <th>우리</th>
              </tr>
              {CTYPE.map((r, i) => (
                <tr key={i}>
                  <th>{CTYPE_N[i]}</th>
                  {r.map((c, k) => (
                    <td key={k}>{c}</td>
                  ))}
                  <td>
                    <Seg
                      name="유형"
                      opts={[[i, "선택"]]}
                      value={v}
                      cls="ctype-sel"
                      onChange={(x) => up((d) => void (d.ctype = +x))}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Panel id="ctypeOut">
        <h4>판정</h4>
        {v == null ? (
          <p className="note">가장 가까운 단계를 고르세요.</p>
        ) : (
          <>
            <Verdict level={v >= 3 ? "good" : v >= 2 ? "mid" : "bad"}>{CTYPE_N[v]}</Verdict>
            <p className="note">{CTYPE_MSG[v]}</p>
            <p className="note">
              원서의 경고: 리더십 스타일이 권위적인데 참여형 접근을 도입하면 성공하기 어렵다. 4장의 방향 설정과 8장의 참여
              모듈은 이 유형을 전제로 설계한다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── D. 경고 신호 ───────── */
function Flags() {
  const st = get(useAppState());
  const r = flagsScore(st);
  const top: string[] = [];
  FLAGS.forEach((f, i) => {
    if (st.flags[i] == 2) top.push(i + 1 + ". " + f[0]);
  });
  return (
    <Two>
      <div id="flags">
        {FLAGS.map((f, i) => (
          <div className="cat" key={i}>
            <h4>
              {i + 1}. {f[0]}
            </h4>
            <p className="small muted" style={{ marginBottom: 6 }}>
              {f[1]}
            </p>
            <Seg name={f[0]} opts={FL} value={st.flags[i]} cls="tri" onChange={(v) => up((d) => void (d.flags[i] = +v))} />
          </div>
        ))}
      </div>
      <Panel id="flagsOut">
        <h4>경고 신호 점수</h4>
        {!r ? (
          <p className="note">신호마다 없음/징후/뚜렷을 고르세요.</p>
        ) : (
          <>
            <Verdict level={r.p >= 50 ? "bad" : r.p >= 25 ? "mid" : "good"}>
              {r.s + "/" + r.max + " · " + (r.p >= 50 ? "통제가 무력화되고 있음" : r.p >= 25 ? "일부 신호가 켜짐" : "신호 약함")}
            </Verdict>
            <Bars>
              {FLAGS.map((f, i) => {
                const v = st.flags[i];
                return (
                  <Bar
                    key={i}
                    label={i + 1 + ". " + f[0]}
                    pct={v == null ? 0 : (v / 2) * 100}
                    warn={v == 2}
                    txt={v == null ? "—" : FL[v][1]}
                  />
                );
              })}
            </Bars>
            {top.length > 0 && (
              <p className="note">
                <b>뚜렷한 신호</b>: {top.join(", ")}
              </p>
            )}
            <p className="note">
              어디서 시작하나(복습문제 10, p.53): 9번 &apos;자기 비판의 부재&apos;부터 다루면 좋다. 편견 없는 외부 시각의 공식
              평가를 도입하면 나머지 여덟 신호가 드러난다. 2장 종합에서 F(NRC 특성)와 짝지어 보여 줍니다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── E. 긍정·부정 ───────── */
function PosNeg() {
  const pn = get(useAppState()).pn;
  const a = pn.filter((v) => v != null);
  const g = a.filter((v) => v === 1).length;
  const p = a.length ? (g / a.length) * 100 : 0;
  return (
    <Two>
      <div id="pn">
        <div className="tbl">
          <table className="cmp">
            <tbody>
              <tr>
                <th className="l">긍정적 문화</th>
                <th className="r">부정적 문화</th>
                <th>우리</th>
              </tr>
              {PN.map((r, i) => (
                <tr key={i}>
                  <td>{r[0]}</td>
                  <td>{r[1]}</td>
                  <td>
                    <Seg
                      name={r[0]}
                      opts={[
                        [1, "긍정"],
                        [0, "부정"],
                      ]}
                      value={pn[i]}
                      onChange={(v) => up((d) => void (d.pn[i] = +v))}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Panel id="pnOut">
        <h4>판정</h4>
        {!a.length ? (
          <p className="note">쌍마다 가까운 쪽을 고르세요.</p>
        ) : (
          <>
            <Verdict level={p >= 75 ? "good" : p >= 45 ? "mid" : "bad"}>
              {"긍정 " + g + "/" + a.length + " · " + Math.round(p) + "%"}
            </Verdict>
            <Bars>
              <Bar label="긍정 쪽" pct={p} warn={p < 45} txt={Math.round(p) + "%"} />
            </Bars>
            <p className="note">
              표 2.4의 셋째 줄을 눈여겨보세요. &apos;안전이 핵심 가치&apos;와 &apos;안전은 최우선 과제&apos;는 반대편에
              있습니다. 우선순위는 상황에 따라 바뀌지만 가치는 바뀌지 않는다는 뜻입니다(p.46).
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── F. NRC ───────── */
function Nrc() {
  const nrc = get(useAppState()).nrc;
  const a = nrc.filter((v): v is number => v != null);
  const s = a.reduce((x, y) => x + y, 0);
  const p = a.length ? (s / (a.length * 2)) * 100 : 0;
  const pairs: string[] = [];
  NRC.forEach((t, i) => {
    if (nrc[i] === 0) pairs.push("(" + (i + 1) + ") " + t[0] + " ↔ 경고 신호 " + t[2] + ". " + FLAGS[t[2] - 1][0]);
  });
  return (
    <Two>
      <div id="nrc">
        {NRC.map((t, i) => (
          <div className="q" key={i}>
            <span className="t">
              <b>
                ({i + 1}) {t[0]}
              </b>
              <br />
              <span className="small muted">{t[1]}</span>
            </span>
            <Seg
              name={t[0]}
              opts={[
                [0, "없음"],
                [1, "부분"],
                [2, "있음"],
              ]}
              value={nrc[i]}
              cls="tri"
              onChange={(v) => up((d) => void (d.nrc[i] = +v))}
            />
          </div>
        ))}
      </div>
      <Panel id="nrcOut">
        <h4>판정</h4>
        {!a.length ? (
          <p className="note">특성마다 없음/부분/있음을 고르세요.</p>
        ) : (
          <>
            <Verdict level={p >= 75 ? "good" : p >= 45 ? "mid" : "bad"}>
              {s + "/" + a.length * 2 + " · " + Math.round(p) + "%"}
            </Verdict>
            <Bars>
              <Bar label="9특성 충족" pct={p} warn={p < 45} txt={Math.round(p) + "%"} />
            </Bars>
            {pairs.length > 0 && (
              <>
                <p className="note">
                  <b>&apos;없음&apos; 특성과 짝이 되는 경고 신호</b>
                </p>
                <ul className="small">
                  {pairs.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </>
            )}
            <p className="note">
              특성과 경고 신호의 짝짓기는 원서에 없는 이 플랫폼의 해석입니다. 원서는 NRC 성명 발표를 2012년 1월로 적었으나
              실제 연방관보 게재는 2011년 6월입니다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── G. 메모 ───────── */
function GapNotes() {
  const gq = get(useAppState()).gapq;
  return (
    <div id="gapNotes">
      {GAPQ.map((q, i) => (
        <div style={{ marginBottom: 10 }} key={i}>
          <label htmlFor={"gq" + i} style={{ display: "block", fontSize: 14, marginBottom: 3 }}>
            {i + 1}. {q}
          </label>
          <input
            id={"gq" + i}
            style={{
              width: "100%",
              border: "1px solid var(--line)",
              borderRadius: 6,
              padding: "6px 9px",
              background: "var(--sheet)",
            }}
            value={gq[i] || ""}
            placeholder="한 줄로"
            onChange={(e) => {
              const v = e.target.value;
              up((d) => void (d.gapq[i] = v));
            }}
          />
        </div>
      ))}
    </div>
  );
}

/* ───────── 2장 종합 ───────── */
function Summary() {
  const S = useAppState();
  const st = get(S);
  const c = scores(S);
  const items: [string, string, string][] = [
    ["A 기본 체크리스트", c.chk == null ? "—" : Math.round(c.chk) + "% 긍정", c.chk == null ? "" : c.chk >= 75 ? "성공 경로" : c.chk >= 50 ? "절반" : "기초 단계"],
    [
      "B 3수준 불일치",
      c.lvN ? c.lvMis + "/" + c.lvN + "건" : "—",
      c.lvN ? (c.lvMis / c.lvN >= 0.6 ? "말≠행동" : c.lvMis / c.lvN >= 0.3 ? "일부 간극" : "일치") : "",
    ],
    ["C 문화 유형", c.ctype == null ? "—" : CTYPE_N[c.ctype], c.ctype == null ? "" : c.ctype >= 2 ? "참여형 접근 가능" : "참여형 접근 어려움"],
    [
      "D 경고 신호",
      c.flagsRaw ? c.flagsRaw.s + "/" + c.flagsRaw.max : "—",
      c.flags == null ? "" : c.flags >= 50 ? "통제 무력화" : c.flags >= 25 ? "일부 신호" : "약함",
    ],
    ["E 긍정·부정 문화", c.pn == null ? "—" : Math.round(c.pn) + "% 긍정", c.pn == null ? "" : c.pn >= 75 ? "긍정 문화" : c.pn >= 45 ? "혼재" : "부정 문화"],
    ["F NRC 9특성", c.nrc == null ? "—" : Math.round(c.nrc) + "%", c.nrc == null ? "" : c.nrc >= 75 ? "갖춤" : c.nrc >= 45 ? "부분" : "미흡"],
  ];
  const rx: string[] = [];
  if (c.flags != null && c.flags >= 25) rx.push("9번 '자기 비판의 부재'부터: 외부 시각의 공식 평가를 도입해 나머지 신호를 드러낸다 (p.51·53).");
  if (c.lvN && c.lvMis / c.lvN >= 0.3)
    rx.push("불일치 항목의 기저 가정을 리더십과 공유하고, 표방 가치를 바꾸기보다 아티팩트(실제 관행)를 먼저 바꾼다 (표 2.3 ⑤·⑥).");
  if (c.ctype != null && c.ctype <= 1)
    rx.push("권위형 단계에서는 참여형 프로그램을 바로 이식하지 말고, 리더의 의도·기대를 명확히 정의하는 것부터 시작한다 (p.44, 요약 S3).");
  if (c.chk != null && c.chk < 50)
    rx.push("체크리스트의 부정 항목 중 '리더십 헌신 가시화'·'현장 대화 시간'·'보고 부담' 세 항목을 먼저 고친다 — 2장이 꼽는 관찰 가능한 출발점이다.");
  if (c.pn != null && c.pn < 45) rx.push("안전을 '최우선 과제'가 아니라 '핵심 가치'로 옮기는 전통과 의식(회의 첫 안건, 정기 순회)을 만든다 (표 2.4).");
  const notes = st.gapq.filter((v) => v && v.trim()).length;
  return (
    <div id="ch2Summary">
      <SummaryTable rows={items} />
      <Rx title="2장 처방 (원서 근거)" items={rx} empty="모든 도구에서 양호합니다. 3장 네트워크 맵으로 넘어가세요." />
      <p className="note">
        격차분석 메모 {notes}/{GAPQ.length}개 작성. 원서의 격차분석 원칙: 현재 상태와 바람직한 미래 상태를 모두 적은 뒤 변화
        전략을 세운다. 생명을 위협하는 조건은 즉시 조치한다.
        <SampleNote sample={st.sample} />
      </p>
    </div>
  );
}

export default function Ch2View() {
  return (
    <>
      <ModHead
        pg="CHAPTER 2 · 조직 문화 분석 · 번역본 pp.35–53"
        title="조직문화 격차분석"
        steps={[
          ["#ch2-a", "A 기본 체크리스트 (부록 2.2)"],
          ["#ch2-b", "B 3수준 불일치 찾기 (표 2.3·그림 2.2)"],
          ["#ch2-c", "C 문화 유형 (표 2.2)"],
          ["#ch2-d", "D 9가지 경고 신호"],
          ["#ch2-e", "E 긍정·부정 문화 (표 2.4)"],
          ["#ch2-f", "F NRC 9특성 (부록 2.1)"],
          ["#ch2-g", "G 격차분석 메모"],
          ["#ch2-r", "종합"],
        ]}
      >
        <p>
          2장의 명제: 문화는 조직이 오랫동안 문제를 풀어 온 경험의 결과이고, 숨은 가정은{" "}
          <b>말하는 것(표방 가치)과 보이는 것(아티팩트)의 불일치</b>에서 드러난다. 이 모듈은 원서의 체크리스트와 표를 그대로
          입력 도구로 옮겨, 현재 문화 상태와 통제를 무력화하는 경고 신호를 찾습니다.
        </p>
      </ModHead>

      <Tool
        id="ch2-a"
        title="A. 우리 기관의 안전문화를 알고 있는가: 기본 체크리스트"
        src="부록 2.2 · pp.52–53 · 24문항 예/아니오"
        lead={`원서(Middlesworth, 2018 인용): "이 항목들 중 대부분에 '예'라고 답할 수 있다면 성공으로 가는 길에 들어선 것입니다." 한 문항(우선순위 충돌)은 '아니오'가 좋은 쪽입니다.`}
      >
        <Checklist />
      </Tool>

      <Tool
        id="ch2-b"
        title="B. 문화의 3수준: 불일치 찾기"
        src="그림 2.2 (Schein) · 표 2.3 조직에 대한 감을 잡기 · pp.38–39, 44"
        lead="표 2.3의 6단계 순서대로: ① 방문·관찰 → ② 불분명한 아티팩트·프로세스 파악 → ③ 내부자에게 '왜' 묻기 → ④ 표방 가치와 구현 방식 확인 → ⑤ 표방 가치와 아티팩트의 불일치 찾기 → ⑥ 행동을 이끄는 뿌리 가정 파악. 아래 표에 관찰한 것을 한 줄씩 적으세요."
      >
        <Levels />
      </Tool>

      <Tool
        id="ch2-c"
        title="C. 우리 문화는 어떤 유형인가"
        src="표 2.2 조직 문화의 유형 · pp.43–44 · 네 학자의 스펙트럼"
        lead="원서는 Seidman·Westrum·Craig·Likert의 유형을 한 줄씩 나란히 놓았습니다. 경계가 아니라 스펙트럼입니다. 가장 가까운 줄을 고르세요."
      >
        <CType />
      </Tool>

      <Tool
        id="ch2-d"
        title="D. 통제를 무력화하는 9가지 경고 신호"
        src="INPO · DOE 인적 성과 핸드북(2009) · pp.50–51"
        lead='INPO는 이 9가지 잠재 조건이 "결함 있는 통제 체계와 인간 성과 사건의 악화·축적을 조장한다"고 결론지었습니다. 각 신호의 징후가 우리 기관에 얼마나 보이는지 표시하세요.'
      >
        <Flags />
      </Tool>

      <Tool
        id="ch2-e"
        title="E. 긍정 문화와 부정 문화의 양극단"
        src="표 2.4 (Deal & Peterson, 2002) · pp.46–47 · 12쌍"
        lead="원서의 결론: 문화는 바뀔 수 있으며, 리더의 일상적 상호작용·성찰·의식적 노력으로 바뀐다. 각 쌍에서 우리 기관이 어느 쪽에 가까운지 고르세요."
      >
        <PosNeg />
      </Tool>

      <Tool
        id="ch2-f"
        title="F. 긍정적 안전문화의 9가지 특성"
        src="부록 2.1 · 미국 NRC 안전문화 정책 성명 · pp.51–52"
        lead={`NRC는 '특성'을 "생산·일정·비용과 안전이 상충할 때 안전을 중시하는 사고·감정·행동의 패턴"으로 정의합니다. D의 경고 신호와 짝을 이루므로, 여기서 '없음'인 특성은 D에서 뚜렷한 신호와 함께 읽습니다.`}
      >
        <Nrc />
      </Tool>

      <Tool
        id="ch2-g"
        title="G. 격차분석 메모: 현재 상태와 바람직한 미래 상태"
        src="본문 '기본 격차분석 수행하기' · pp.49–50"
        lead='원서는 격차분석에 "현재 문화 상태와 바람직한 미래 상태에 대한 철저한 이해"가 들어가야 한다고 합니다. 원서가 던진 질문에 짧게 답해 두면 2장 종합에 함께 나옵니다. 생명을 위협하는 상황은 계획을 기다리지 말고 즉시 조치·보고합니다.'
      >
        <GapNotes />
      </Tool>

      <Tool id="ch2-r" title="2장 종합: 문화 격차 진단 결과" src="A~G 결과를 한 장으로">
        <Summary />
        <PromptView idx={1} />
      </Tool>
    </>
  );
}
