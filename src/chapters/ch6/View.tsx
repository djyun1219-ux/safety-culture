"use client";
/** 6장 프로세스 도구함 — 원본 view-ch6 섹션과 pdcaRender~ch6Summary를 React로 옮김 */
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
import { APF, CONS6, DMAIC, NEEDS, PDCA, STD_ORDER, STDS, TOOLS, type StdKey } from "./data";
import { PDCA_STAGES, STAGE_NAMES, get, pdcaStage, scores, stdScore, stdShort, type Ch6State } from "./logic";

const up = (fn: (d: Ch6State) => void, keepSample?: boolean) => update("ch6", fn, keepSample ? { keepSample: true } : undefined);
type ArrKey = "pdca" | "dmaic" | "cons" | "tools";
const setAt = (k: ArrKey, i: number, v: number) =>
  up((d) => {
    if (!d[k]) d[k] = [];
    d[k][i] = v;
  });

const YN: [number, string][] = [
  [1, "예"],
  [0, "아니오"],
];
const TRI_HAS: [number, string][] = [
  [0, "없음"],
  [1, "부분"],
  [2, "있음"],
];
const selStyle: React.CSSProperties = {
  border: "1px solid var(--line)",
  borderRadius: 6,
  padding: "6px 9px",
  background: "var(--sheet)",
};
const inputStyle: React.CSSProperties = { ...selStyle, width: "100%" };

/* ───────── A. PDCA ───────── */
function Pdca() {
  const st = get(useAppState());
  const r = pdcaStage(st);
  const names = ["아직 Plan 전", "Plan 완료 → Do 진입", "Do 완료 → Check 진입", "Check 완료 → Act 진입", "한 바퀴 완주 → 다음 Plan"];
  return (
    <Two>
      <div>
        {PDCA_STAGES.map((stg) => (
          <div className="cat" key={stg}>
            <h4>{stg}</h4>
            {PDCA.map((x, i) =>
              x[0] === stg ? (
                <div className="q" key={i}>
                  <span className="t">{x[1]}</span>
                  <Seg name={x[1]} opts={YN} value={st.pdca[i]} onChange={(v) => setAt("pdca", i, +v)} />
                </div>
              ) : null,
            )}
          </div>
        ))}
      </div>
      <Panel>
        <h4>현재 단계</h4>
        {!r.ans ? (
          <p className="note">항목에 답하세요.</p>
        ) : (
          <>
            <Verdict level={r.stage >= 3 ? "good" : r.stage >= 1 ? "mid" : "bad"}>{names[r.stage]}</Verdict>
            <Bars>
              {PDCA_STAGES.map((n, k) => (
                <Bar key={n} label={n} pct={(r.done[k] / 2) * 100} warn={r.done[k] === 0} txt={r.done[k] + "/2"} />
              ))}
            </Bars>
            <p className="note">
              원서(p.113–114): PDCA는 모든 SMS의 공통 뼈대이며 단순한 개념이다. Check 없이 Act로 가면 효과 없는 활동이 남고, Plan
              없이 Do로 가면 4장이 경고한 &quot;바쁘게만 보이는 일&quot;이 된다. HSE도 POPMAR 모델을 PDCA로 바꾸며 &quot;보건안전
              관리는 독립 시스템이 아니라 좋은 경영 전반의 필수 일부&quot;라고 했다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── B. DMAIC ───────── */
function Dmaic() {
  const a = get(useAppState()).dmaic;
  const n = a.filter((v) => v === 1).length;
  const ans = a.filter((v) => v != null).length;
  return (
    <Two>
      <div>
        {["Define", "Measure", "Analyze", "Improve", "Control"].map((ph) => (
          <div className="cat" key={ph}>
            <h4>{ph}</h4>
            {DMAIC.map((x, i) =>
              x[0] === ph ? (
                <div className="q" key={i}>
                  <span className="t small">{x[1]}</span>
                  <Seg
                    name={x[1]}
                    opts={[
                      [1, "완료"],
                      [0, "미완"],
                    ]}
                    value={a[i]}
                    onChange={(v) => setAt("dmaic", i, +v)}
                  />
                </div>
              ) : null,
            )}
          </div>
        ))}
      </div>
      <Panel>
        <h4>진행</h4>
        {!ans ? (
          <p className="note">식스시그마를 쓰지 않는 기관은 건너뛰어도 됩니다. A의 PDCA가 공통 뼈대입니다.</p>
        ) : (
          <>
            <Verdict level={n >= 12 ? "good" : n >= 6 ? "mid" : "bad"}>{n + "/15 단계 완료"}</Verdict>
            <Bars>
              <Bar label="DMAIC" pct={(n / 15) * 100} warn={n < 6} txt={n + "/15"} />
            </Bars>
            <p className="note">
              원서의 Step 6은 3장의 네트워크 지도, Step 7은 파레토 차트, Step 8은 계기판(dashboard)입니다. 이 플랫폼의 대시보드가
              Step 8의 데이터 수집 전략에 해당합니다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── C. 표준 대조 ───────── */
function Std() {
  const st = get(useAppState());
  const k = st.std;
  const s = STDS[k];
  const v = st.stdv[k] || [];
  const r = stdScore(st, k);
  const others = STD_ORDER.filter((x) => x !== k && stdScore(st, x)).map((x) => {
    const sc = stdScore(st, x)!;
    return stdShort(x) + " " + Math.round(sc.p) + "%";
  });
  return (
    <>
      <div style={{ marginBottom: 10 }}>
        <label htmlFor="stdSel" className="small">
          표준
        </label>{" "}
        <select
          id="stdSel"
          style={selStyle}
          value={k}
          onChange={(e) => up((d) => void (d.std = e.target.value as StdKey), true)}
        >
          {STD_ORDER.map((x) => (
            <option key={x} value={x}>
              {STDS[x].n}
            </option>
          ))}
        </select>
      </div>
      <Two>
        <div>
          <div className="tbl">
            <table>
              <thead>
                <tr>
                  <th>주요 요소</th>
                  <th>하위 항목 (원문)</th>
                  <th>우리</th>
                </tr>
              </thead>
              <tbody>
                {s.rows.map((row, i) => (
                  <tr key={k + i}>
                    <td>
                      <b>{row[0]}</b>
                    </td>
                    <td className="small">{row[1] || "—"}</td>
                    <td>
                      <Seg
                        name={row[0]}
                        opts={TRI_HAS}
                        value={v[i]}
                        cls="tri"
                        onChange={(val) =>
                          up((d) => {
                            if (!d.stdv) d.stdv = {};
                            if (!d.stdv[d.std]) d.stdv[d.std] = [];
                            d.stdv[d.std]![i] = +val;
                          })
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <Panel>
          {!r ? (
            <>
              <h4>충족률</h4>
              <p className="note">요소마다 있음/부분/없음을 고르세요.</p>
            </>
          ) : (
            <>
              <h4>충족률 — {stdShort(k)}</h4>
              <Verdict level={r.p >= 75 ? "good" : r.p >= 45 ? "mid" : "bad"}>
                {r.s + "/" + r.n * 2 + " · " + Math.round(r.p) + "%"}
              </Verdict>
              <Bars>
                <Bar label="요소 충족" pct={r.p} warn={r.p < 45} txt={Math.round(r.p) + "%"} />
              </Bars>
              {others.length > 0 && <p className="note">다른 표준: {others.join(" · ")}</p>}
              <p className="note">
                원서(p.124): ISO 45001의 이점은 사업 성과 개선, 운영 모범 관행의 일관된 적용, 상해 발생률 감소, 직원 참여 증가다.
                부록 6.3(표 6.6~6.9)은 정부·자율 프로그램(OSHA 권고 관행, VPP, 캘리포니아 IIPP, PSM 등)의 요소도 비교합니다.
                국내에서는 KOSHA-MS가 같은 자리에 있습니다(플랫폼 주석).
              </p>
            </>
          )}
        </Panel>
      </Two>
    </>
  );
}

/* ───────── D. SMS 단점 여섯 경우 ───────── */
function Cons6() {
  const cons = get(useAppState()).cons;
  const a = cons.filter((v) => v != null);
  const n = a.filter((v) => v === 1).length;
  return (
    <Two>
      <div>
        {CONS6.map((c, i) => (
          <div className="q" key={i}>
            <span className="t">
              {i + 1}. {c}
            </span>
            <Seg
              name={c}
              opts={[
                [1, "해당"],
                [0, "아님"],
              ]}
              value={cons[i]}
              cls="tri"
              onChange={(v) => setAt("cons", i, +v)}
            />
          </div>
        ))}
      </div>
      <Panel>
        <h4>판정</h4>
        {!a.length ? (
          <p className="note">여섯 경우를 점검하세요.</p>
        ) : (
          <>
            <Verdict level={n === 0 ? "good" : n <= 2 ? "mid" : "bad"}>{"해당 " + n + "/" + a.length}</Verdict>
            <Bars>
              <Bar label="문제 경우" pct={(n / 6) * 100} warn={n >= 3} txt={n + "/6"} />
            </Bars>
            <p className="note">
              장점과 단점은 짝을 이룹니다(p.121): 통합 ↔ 기성품 / 나침반 ↔ 일회성 프로그램 / 측정 ↔ 펜슬 휘핑 / 시간 절약 ↔
              시간 낭비 인식 / 벤치마크 ↔ 맞춤 실패. 3번(펜슬 휘핑)에 해당하면 B·C의 충족률 자체를 다시 의심해야 합니다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── E. 프로세스 도구 선택기 ───────── */
function ToolPicker() {
  const st = get(useAppState());
  const need = st.need;
  const rec = TOOLS.filter((t) => t[3].indexOf(need) >= 0);
  const used = st.tools.filter((v) => v === 1).length;
  const needName = (NEEDS.filter((n) => n[0] === need)[0] || [])[1] || "";
  return (
    <>
      <div style={{ marginBottom: 10 }}>
        <label htmlFor="needSel" className="small">
          풀려는 문제
        </label>{" "}
        <select
          id="needSel"
          style={{ ...selStyle, maxWidth: "100%" }}
          value={need}
          onChange={(e) => up((d) => void (d.need = e.target.value), true)}
        >
          {NEEDS.map((n) => (
            <option key={n[0]} value={n[0]}>
              {n[1]}
            </option>
          ))}
        </select>
      </div>
      <Two>
        <div>
          {TOOLS.map((t, i) => (
            <div className="q" key={i}>
              <span className="t">
                <b>{t[0]}</b> <span className="pg">{t[2]}</span>
                <br />
                <span className="small muted">{t[1]}</span>
              </span>
              <Seg
                name={t[0]}
                opts={[
                  [1, "쓰는 중"],
                  [0, "안 씀"],
                ]}
                value={st.tools[i]}
                onChange={(v) => setAt("tools", i, +v)}
              />
            </div>
          ))}
        </div>
        <Panel>
          <h4>추천 도구 — {needName}</h4>
          <ul>
            {rec.map((t) => {
              const i = TOOLS.indexOf(t);
              return (
                <li key={t[0]}>
                  <b>{t[0]}</b>
                  {st.tools[i] === 1 && (
                    <>
                      {" "}
                      <span className="small" style={{ color: "var(--accent-deep)" }}>
                        이미 사용 중
                      </span>
                    </>
                  )}{" "}
                  — {t[1]} <span className="pg">{t[2]}</span>
                </li>
              );
            })}
          </ul>
          <p className="note">
            우리 기관이 쓰는 도구 {used}/19. 원서(p.128–129): 린 식스시그마 도구는 안전 프로세스를 정제하는 데 쓰이며, 테일러식
            분석만으로는 복잡한 조직을 다룰 수 없으므로 계획 단계부터 직원의 소리(VOE)를 듣는다.
          </p>
        </Panel>
      </Two>
    </>
  );
}

/* ───────── F. 실행계획 서식 ───────── */
function ApFormView() {
  const ap = get(useAppState()).ap;
  const toast = useToast();
  const [w, setW] = useState("");
  const [who, setWho] = useState("");
  const [when, setWhen] = useState("");
  const [ob, setOb] = useState("");
  const add = () => {
    const t = w.trim();
    if (!t) return toast("무엇을 할지 입력하세요");
    up((d) => {
      if (!d.ap) d.ap = { steps: [] };
      if (!d.ap.steps) d.ap.steps = [];
      d.ap.steps.push({ w: t, who: who.trim(), when: when.trim(), ob: ob.trim() });
    });
    setW("");
    setWho("");
    setWhen("");
    setOb("");
  };
  return (
    <div>
      {APF.map((f) => (
        <div style={{ marginBottom: 8 }} key={f[0]}>
          <label htmlFor={"ap_" + f[0]} className="small" style={{ display: "block", marginBottom: 2 }}>
            <b>{f[1]}</b>
            {f[2] && (
              <>
                {" "}
                <span className="muted">{f[2]}</span>
              </>
            )}
          </label>
          <input
            id={"ap_" + f[0]}
            style={inputStyle}
            value={ap[f[0]] || ""}
            onChange={(e) =>
              up((d) => {
                if (!d.ap) d.ap = { steps: [] };
                d.ap[f[0]] = e.target.value;
              })
            }
          />
        </div>
      ))}
      <h4 style={{ marginTop: 12 }}>실행 단계 (Action Steps)</h4>
      <div className="tbl">
        <table id="apSteps">
          <thead>
            <tr>
              <th>무엇을</th>
              <th>누가</th>
              <th>언제까지</th>
              <th>잠재적 장애</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {ap.steps.map((s, i) => (
              <tr key={i}>
                <td>{s.w}</td>
                <td>{s.who}</td>
                <td>{s.when}</td>
                <td>{s.ob}</td>
                <td>
                  <button type="button" className="btn small" onClick={() => up((d) => void d.ap.steps.splice(i, 1))}>
                    삭제
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="addrow ap4">
        <input id="apW" placeholder="무엇을 할 것인가" aria-label="무엇을" value={w} onChange={(e) => setW(e.target.value)} />
        <input id="apWho" placeholder="누가" aria-label="누가" value={who} onChange={(e) => setWho(e.target.value)} />
        <input id="apWhen" placeholder="언제까지" aria-label="언제까지" value={when} onChange={(e) => setWhen(e.target.value)} />
        <input id="apOb" placeholder="잠재적 장애" aria-label="장애" value={ob} onChange={(e) => setOb(e.target.value)} />
        <button className="btn primary" id="apAdd" type="button" onClick={add}>
          단계 추가
        </button>
      </div>
    </div>
  );
}

/* ───────── 6장 종합 ───────── */
function Summary() {
  const S = useAppState();
  const st = get(S);
  const c = scores(S);
  const items: [string, string, string][] = [
    ["A PDCA 단계", c.pd.ans ? STAGE_NAMES[c.pd.stage] : "—", c.pd.ans ? (c.pd.stage >= 3 ? "양호" : c.pd.stage >= 1 ? "진행 중" : "출발 전") : ""],
    ["B DMAIC", c.dma ? c.dm + "/15" : "(선택)", ""],
    [
      "C 표준 대조",
      c.best ? stdShort(c.best.k) + " " + Math.round(c.best.p) + "%" : "—",
      c.best ? (c.best.p >= 75 ? "충족" : c.best.p >= 45 ? "부분" : "미흡") : "",
    ],
    ["D 문제 경우", c.ca ? c.cn + "/6 해당" : "—", c.ca ? (c.cn === 0 ? "없음" : c.cn <= 2 ? "주의" : "구조 재검토") : ""],
    ["E 사용 도구", c.tu + "/19", ""],
    ["F 실행계획", c.apf + "/8 칸 · 단계 " + c.aps, ""],
  ];
  const rx: string[] = [];
  if (c.pd.ans && c.pd.stage === 0) rx.push("Plan부터: 4장에서 쓴 목표·세부목표를 리더십 팀과 합의하고 기대 결과를 적는다(p.114).");
  if (c.pd.ans && c.pd.stage === 2) rx.push("Check 없이 Act로 가지 않는다 — 정기 검토·설문으로 기준점 도달 여부부터 확인한다(p.114).");
  if (c.cn >= 1 && st.cons[2] === 1)
    rx.push("측정이 형식적이면('펜슬 휘핑') 다른 진단 결과도 믿을 수 없다. 정직하고 종합적이며 정기적인 평가 체계를 먼저 세운다(p.121).");
  if (c.cn >= 1 && st.cons[5] === 1) rx.push("표준을 그대로 이식하지 말고 2장의 문화 유형과 3장의 네트워크에 맞춰 맞춤화한다(p.121, 129).");
  if (c.best && c.best.p < 45)
    rx.push("표준 요소 중 '없음'부터 채우되, 원서 순서대로 기본 요소(5장 여섯 요소)를 먼저 갖춘 뒤 표준으로 넓힌다(p.129).");
  if (!c.aps) rx.push("부록 6.5 서식으로 실행 단계를 '무엇을·누가·언제까지·장애'로 적는다 — 행동 계획이 없으면 목표는 소원이다(4장 p.83).");
  return (
    <>
      <SummaryTable rows={items} />
      <Rx title="6장 처방 (원서 근거)" items={rx} empty="모든 도구에서 양호합니다. 7장 책임·권한·책임성으로 넘어가세요." />
      <p className="note">
        6장 요지: SMS의 주된 목적은 유해·위험요인과 위험을 통제하는 활동을 관리·운영하는 구조를 주는 것이고, 공통 형식은 Deming의
        PDCA다. 그림 6.9: 여섯 활동(역할 결정·성과측정·직원 참여·위험 인식과 통제·리더십 참여·교육훈련)은 비전/미션과 책임을
        정렬시키는 자석이다(p.120).
        <SampleNote sample={st.sample} />
      </p>
      <PromptView idx={5} />
    </>
  );
}

export default function Ch6View() {
  return (
    <>
      <ModHead
        pg="CHAPTER 6 · 안전 프로세스 만들기 · 번역본 pp.109–148"
        title="프로세스 도구함"
        steps={[
          ["#ch6-a", "A PDCA 단계 진단 (p.114)"],
          ["#ch6-b", "B DMAIC 15단계 추적 (pp.115–119)"],
          ["#ch6-c", "C 표준 요소 대조 (표 6.1~6.4)"],
          ["#ch6-d", "D SMS 장단점 자가진단 (p.121)"],
          ["#ch6-e", "E 프로세스 도구 선택기 (부록 6.1)"],
          ["#ch6-f", "F 실행계획 서식 (부록 6.5)"],
          ["#ch6-r", "종합"],
        ]}
      >
        <p>
          6장의 명제: 여러 안전경영시스템을 나란히 놓으면 근본 차이가 없고 공통 뼈대는 <b>PDCA</b>다. 식스시그마를 쓰는 조직은 그
          변형인 DMAIC를 쓴다. 기본 요소를 갖춘 뒤 국가·국제 표준으로 넓히고, 계획 단계부터 직원의 소리를 듣는다(pp.110,
          129–130). 이 모듈은 우리 기관이 PDCA의 어느 단계에 있는지 보고, 표준과 대조하고, 상황에 맞는 프로세스 도구와 실행계획
          서식을 줍니다.
        </p>
      </ModHead>

      <Tool
        id="ch6-a"
        title="A. PDCA 사이클, 우리는 어느 단계인가"
        src="PDCA 네 단계 (원문 Step 1–4) · 그림 6.2 · p.114"
        lead="원문 각 단계의 서술에서 확인 항목을 두 개씩 뽑았습니다. 앞 단계가 안 되어 있으면 뒤 단계는 '형식'일 가능성이 큽니다."
      >
        <Pdca />
      </Tool>

      <Tool
        id="ch6-b"
        title="B. DMAIC 15단계 추적"
        src="그림 6.3·6.4 · 원문 Step 1–15 · pp.115–119 (식스시그마를 쓰는 조직용)"
        lead="PDCA의 변형으로 더 고도화된 접근입니다. 조직이 식스시그마 품질경영을 따를 때 씁니다. 완료한 단계를 표시하세요."
      >
        <Dmaic />
      </Tool>

      <Tool
        id="ch6-c"
        title="C. 표준 요소 대조"
        src="표 6.1 ANSI Z10 (p.125) · ISO 45001 (p.124) · 표 6.2 CSA Z1000 (p.127) · 표 6.3 OHSAS 18001 (p.128) · 표 6.4 ILO-OSH 2001 (p.129)"
        lead="표준 하나를 고르면 원서의 주요 요소 표가 나옵니다. 요소마다 우리 기관에 '있음/부분/없음'을 표시하면 충족률이 나옵니다. 원서(p.129): 기본 요소부터 갖춘 뒤 표준으로 넓힌다."
      >
        <Std />
      </Tool>

      <Tool
        id="ch6-d"
        title="D. SMS가 문제를 일으키는 여섯 경우"
        src="안전경영시스템의 단점 (원문 여섯 항목) · p.121"
        lead="표준화된 SMS는 시간을 아끼고 모두를 한 방향으로 이끄는 '나침반'이지만(장점 7가지, p.121), 아래 여섯 경우에는 오히려 해가 됩니다. 우리 기관에 해당하는 것을 표시하세요."
      >
        <Cons6 />
      </Tool>

      <Tool
        id="ch6-e"
        title="E. 프로세스 도구 선택기"
        src="부록 6.1 안전경영시스템을 강화하는 선택된 프로세스 도구 19종 · pp.130–140"
        lead="지금 풀려는 문제의 성격을 고르면 부록 6.1에서 맞는 도구를 골라 줍니다. 아래 목록에서 우리 기관이 이미 쓰는 도구도 표시해 두세요."
      >
        <ToolPicker />
      </Tool>

      <Tool
        id="ch6-f"
        title="F. 실행계획 서식"
        src="부록 6.5 Sample Action Planning Form · p.145 · 실행계획(Action Planning) 도구 (p.132)"
        lead="원서: 리더십 팀·직원·완료 책임자가 함께 '원하는 결과를 이룰 단계'와 '언제 하는가'를 정하고 문서로 남겨 정기적으로 상태를 검토한다. 채운 내용은 결과 내보내기에 포함됩니다."
      >
        <ApFormView />
      </Tool>

      <Tool id="ch6-r" title="6장 종합: 프로세스 진단 결과" src="A~F 결과를 한 장으로">
        <Summary />
      </Tool>
    </>
  );
}
