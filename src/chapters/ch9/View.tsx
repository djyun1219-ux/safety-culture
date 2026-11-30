"use client";
/** 9장 위험 인식·평가 — 원본 view-ch9 섹션과 qa9Render~ch9Summary를 React로 옮김 */
import { Fragment, useState, type CSSProperties } from "react";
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
import { ACC9, ACC9_BAD, ACT9, PN9, QA9, RGM, SN9 } from "./data";
import { acc9Score, cnt, erSorted, get, scores, type Ch9State, type RgField } from "./logic";

/** 원본 ch9Init()과 같이 빠진 칸을 채운 뒤 고친다 */
const prep = (d: Ch9State) => {
  if (!d.qa) d.qa = [];
  if (!d.er) d.er = [];
  if (!d.acc) d.acc = [];
  if (!d.rg) d.rg = { p: null, s: null, f: {}, log: [] };
  if (!d.rg.f) d.rg.f = {};
  if (!d.rg.log) d.rg.log = [];
};
const up = (fn: (d: Ch9State) => void, keepSample?: boolean) =>
  update(
    "ch9",
    (d: Ch9State) => {
      prep(d);
      fn(d);
    },
    keepSample ? { keepSample: true } : undefined,
  );

const fieldStyle: CSSProperties = {
  width: "100%",
  border: "1px solid var(--line)",
  borderRadius: 6,
  padding: "6px 9px",
  background: "var(--sheet)",
};
const today = () => {
  const d = new Date(),
    pad = (n: number) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
};

/* ───────── A. 의문 제기 태도 ───────── */
function Questioning() {
  const st = get(useAppState());
  const ph: string[] = [];
  QA9.forEach((x) => {
    if (ph.indexOf(x[0]) < 0) ph.push(x[0]);
  });
  const r = cnt(st.qa);
  const p = r.n ? (r.g / r.n) * 100 : 0;
  const stop = cnt(st.qa.slice(11, 14));
  return (
    <Two>
      <div id="qa9">
        {ph.map((phase) => (
          <div className="cat" key={phase}>
            <h4>{phase}</h4>
            {QA9.map((x, i) =>
              x[0] === phase ? (
                <div className="q" key={i}>
                  <span className="t small">{x[1]}</span>
                  <Seg
                    name={x[1]}
                    opts={[
                      [1, "그렇다"],
                      [0, "아니다"],
                    ]}
                    value={st.qa[i]}
                    onChange={(v) => up((d) => void (d.qa[i] = +v))}
                  />
                </div>
              ) : null,
            )}
          </div>
        ))}
      </div>
      <Panel id="qa9Out">
        <h4>판정</h4>
        {!r.n ? (
          <p className="note">항목에 답하세요.</p>
        ) : (
          <>
            <Verdict level={p >= 75 ? "good" : p >= 45 ? "mid" : "bad"}>
              {r.g + "/" + r.n + " · " + Math.round(p) + "%"}
            </Verdict>
            <Bars>
              <Bar label="의문 제기 태도" pct={p} warn={p < 45} txt={Math.round(p) + "%"} />
              <Bar
                label="중단 단계"
                pct={stop.n ? (stop.g / stop.n) * 100 : 0}
                warn={!!stop.n && stop.g < stop.n}
                txt={stop.g + "/" + 3}
              />
            </Bars>
            <p className="note">
              {
                '요약(p.203): 어떤 상황이 생기면 뇌는 비슷한 기억을 스캔하고 과거 결과를 바탕으로 행동을 정한다. 그 행동이 현재 상황에 맞지 않을 수 있다. 표 9.1은 그 본능을 끊는 절차이며, 마지막 "확실하지 않을 때는 중단"이 7장의 작업 중단 권한(p.161)과 맞물립니다.'
              }
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── B. 위험 지침 카드 ───────── */
const PICK_P: [string, string][] = [
  ["가능성이 낮음", "드물게 발생하지만 부상·손상 가능성 존재 · Unlikely"],
  ["가능성 있음", "상당함 — 신체적 부상이 발생할 가능성이 매우 높음 · Likely"],
  ["매우 높음", "손실을 초래할 사건이 발생할 가능성이 높음 · Very likely"],
];
const PICK_S: [string, string][] = [
  ["경미", "경미한 부상, 응급처치 · Marginal"],
  ["중대", "의료 처치가 필요한 부상 또는 손상 · Critical (번역본 '위독')"],
  ["심각", "심각한 부상, 영구적 장애 또는 중대한 손상 가능성이 높음 · Severe"],
];
const COL_H: [string, string][] = [
  ["Unlikely", "낮음"],
  ["Likely", "있음"],
  ["Very likely", "매우 높음"],
];
const ROW_H: [string, string][] = [
  ["Marginal", "경미"],
  ["Critical", "중대"],
  ["Severe", "심각"],
];
const FREQ = [
  "드물게 — 교대 근무당/하루 1회 미만",
  "가끔 — 적어도 매일, 교대 근무당/하루 3회 이하",
  "자주 — 교대 근무당/하루 3회 이상",
];

function RiskCard() {
  const st = get(useAppState()).rg;
  const toast = useToast();
  /** 원본 rgSave(): 입력칸 값 저장 (예시 표시는 끄지 않음) */
  const setF = (id: RgField, v: string) => up((d) => void (d.rg.f[id] = v), true);
  /** 원본 #rgP·#rgS·.rgc 클릭 */
  const pick = (p: number | null, s: number | null) =>
    up((d) => {
      if (p != null) d.rg.p = p;
      if (s != null) d.rg.s = s;
    });
  const add = () => {
    if (st.p == null || st.s == null) return toast("가능성과 심각도를 먼저 고르세요");
    up((d) => {
      const g = d.rg;
      if (g.p == null || g.s == null) return;
      const ctrl = (g.f.rgCtrl || "").trim();
      g.log.unshift({
        d: today(),
        t: (g.f.rgTask || "").trim() || "(작업명 없음)",
        h: (g.f.rgHazard || "").trim(),
        p: g.p,
        s: g.s,
        c: RGM[g.s][g.p],
        m: [ctrl && "통제: " + ctrl, (g.f.rgMemo || "").trim()].filter(Boolean).join(" / "),
      });
    });
    toast("평가 기록에 추가했습니다");
  };

  let result: React.ReactNode;
  if (st.p == null || st.s == null) {
    result = (
      <>
        <b>가능성과 심각도를 고르세요.</b>
        <p className="note">Stop — Think — Ask someone for help!!</p>
      </>
    );
  } else {
    const code = RGM[st.s][st.p],
      a = ACT9[code];
    const ctrl = (st.f.rgCtrl || "").trim();
    result = (
      <>
        <p>
          <span className={"code " + a.c}>위험 등급 {code}</span>
          <b>{a.n}</b>
        </p>
        <p className="note">{PN9[st.p] + " × " + SN9[st.s]}</p>
        <ul className="small">
          {a.a.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        {!ctrl && <p className="note">※ 가능성을 판단할 때 현재 통제 조치와 그 효과를 먼저 적어 두세요(p.194, 200).</p>}
      </>
    );
  }

  return (
    <>
      <Two>
        <div>
          <div style={{ display: "grid", gap: 8 }}>
            <label className="small">
              작업·단계
              <input
                id="rgTask"
                style={fieldStyle}
                placeholder="예: 무대 음향 장비 설치"
                value={st.f.rgTask ?? ""}
                onChange={(e) => setF("rgTask", e.target.value)}
              />
            </label>
            <label className="small">
              재해요인
              <input
                id="rgHazard"
                style={fieldStyle}
                placeholder="예: 1.5m 단상 끝에서 무거운 스피커 운반"
                value={st.f.rgHazard ?? ""}
                onChange={(e) => setF("rgHazard", e.target.value)}
              />
            </label>
            <label className="small">
              현재 시행 중인 통제 조치와 효과
              <textarea
                id="rgCtrl"
                rows={2}
                style={fieldStyle}
                placeholder="예: 2인 운반, 단상 끝 표시선 — 표시선은 어두워 잘 안 보임"
                value={st.f.rgCtrl ?? ""}
                onChange={(e) => setF("rgCtrl", e.target.value)}
              />
            </label>
            <label className="small">
              이 작업의 빈도 (표 9.4)
              <select
                id="rgFreq"
                style={fieldStyle}
                value={st.f.rgFreq ?? ""}
                onChange={(e) => setF("rgFreq", e.target.value)}
              >
                <option value="">선택</option>
                {FREQ.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
            <p className="small muted" style={{ margin: 0 }}>
              기억하세요 — 사건의 빈도가 높아질수록 부상 발생 확률도 높아집니다(표 9.4).
            </p>
          </div>
          <h4 style={{ marginTop: 12 }}>발생 가능성 (표 9.5)</h4>
          <div className="rgpick" id="rgP">
            {PICK_P.map(([b, s], i) => (
              <button
                key={i}
                type="button"
                data-p={i}
                className={i === st.p ? "on" : undefined}
                aria-pressed={i === st.p}
                onClick={() => pick(i, null)}
              >
                <b>{b}</b>
                <span>{s}</span>
              </button>
            ))}
          </div>
          <p className="small muted" style={{ margin: "4px 0 0" }}>
            표 9.4의 보조 정의(원문): 가능성 있음 = 과거에 사건이나 부상이 있었다 · 매우 높음 = 피해가 확실하고 명백한
            상태가 존재한다.
          </p>
          <h4 style={{ marginTop: 12 }}>심각도 (표 9.6)</h4>
          <div className="rgpick" id="rgS">
            {PICK_S.map(([b, s], i) => (
              <button
                key={i}
                type="button"
                data-s={i}
                className={i === st.s ? "on" : undefined}
                aria-pressed={i === st.s}
                onClick={() => pick(null, i)}
              >
                <b>{b}</b>
                <span>{s}</span>
              </button>
            ))}
          </div>
          <p className="small muted" style={{ margin: "4px 0 0" }}>
            원문 Critical을 번역본은 &apos;위독&apos;으로 옮겼으나 정의(의료 처치가 필요한 부상)에 맞춰 &apos;중대&apos;로
            표기했습니다. 표 9.4의 보조 정의: 경미 = 응급처치 불필요 · 중대 = 응급처치 가능성.
          </p>
          <details style={{ marginTop: 10 }}>
            <summary className="small">작업 전 스스로에게 물어볼 질문 (표 9.4) · 카드 활용 질문 (p.200)</summary>
            <ul className="small">
              <li>이 작업의 어떤 요소가 동료나 나에게 해를 끼칠 수 있을까?</li>
              <li>이 작업을 하는 동안 나/우리는 어떻게 부상을 방지할 수 있을까?</li>
              <li>만약 다친다면 부상의 심각도는 어느 정도일까?</li>
              <li>그런 일이 발생할 가능성은 얼마나 될까?</li>
              <li>어떤 구체적인 정보가 필요한가?</li>
              <li>어떤 조치를 취해야 하는가?</li>
              <li>노출 시 발생할 수 있는 잠재적 결과는 무엇인가? (p.200)</li>
              <li>이 상황이나 상태에 대해 어떻게 대처해야 할까? (p.200)</li>
            </ul>
          </details>
          <label className="small" style={{ display: "block", marginTop: 10 }}>
            대처·합의 메모 (상사와 논의한 해결책, 통제 방법, 재개 합의 여부)
            <textarea
              id="rgMemo"
              rows={2}
              style={fieldStyle}
              value={st.f.rgMemo ?? ""}
              onChange={(e) => setF("rgMemo", e.target.value)}
            />
          </label>
          <div style={{ marginTop: 8 }}>
            <button className="btn primary" id="rgAdd" type="button" onClick={add}>
              평가 기록에 추가
            </button>
          </div>
        </div>
        <div>
          <div className="rgm" role="grid" aria-label="위험 평가 매트릭스 (그림 9.3)">
            <div className="rgh" />
            {COL_H.map(([en, ko]) => (
              <div className="rgh" key={en}>
                {en}
                <br />
                <span>{ko}</span>
              </div>
            ))}
            {ROW_H.map(([en, ko], s) => (
              <Fragment key={en}>
                <div className="rgh">
                  {en}
                  <br />
                  <span>{ko}</span>
                </div>
                {[0, 1, 2].map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`rgc rc${RGM[s][p]}${p === st.p && s === st.s ? " on" : ""}`}
                    data-p={p}
                    data-s={s}
                    onClick={() => pick(p, s)}
                  >
                    {RGM[s][p]}
                  </button>
                ))}
              </Fragment>
            ))}
          </div>
          <p className="small muted">
            가로 = 발생 가능성, 세로 = 심각도. 칸을 눌러도 선택됩니다. 교차점이 위험 등급(risk code)입니다(그림 9.3).
          </p>
          <div className="panel" id="rgResult" aria-live="polite">
            {result}
          </div>
        </div>
      </Two>
      <h4 style={{ marginTop: 14 }}>평가 기록</h4>
      <div className="tbl">
        <table id="rgLog">
          <thead>
            <tr>
              <th>날짜</th>
              <th>작업·요인</th>
              <th>가능성</th>
              <th>심각도</th>
              <th>등급</th>
              <th>조치·메모</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {st.log.length ? (
              st.log.map((r, i) => (
                <tr key={i}>
                  <td className="mono small">{r.d}</td>
                  <td>
                    {r.t}
                    {r.h && (
                      <>
                        <br />
                        <span className="small muted">{r.h}</span>
                      </>
                    )}
                  </td>
                  <td className="small">{PN9[r.p].split(" (")[0]}</td>
                  <td className="small">{SN9[r.s].split(" (")[0]}</td>
                  <td>
                    <span className={"code " + ACT9[r.c].c}>{r.c}</span>
                  </td>
                  <td className="small">{r.m || ""}</td>
                  <td>
                    <button
                      type="button"
                      className="btn small"
                      data-delrg={i}
                      onClick={() => up((d) => void d.rg.log.splice(i, 1))}
                    >
                      삭제
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="muted">
                  아직 기록이 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ───────── C. 인체공학 위험 점수 ───────── */
function Ergo() {
  const R = get(useAppState()).er;
  const toast = useToast();
  const [n, setN] = useState("");
  const [dv, setDv] = useState("1");
  const [fv, setFv] = useState("1");
  const order = R.map((r, i) => ({ i, t: r.d * r.f })).sort((a, b) => b.t - a.t);
  const rank: Record<number, number> = {};
  order.forEach((o, k) => (rank[o.i] = k + 1));
  const sorted = erSorted(R);
  const top = sorted[0];
  const add = () => {
    const name = n.trim();
    if (!name) return toast("작업명을 입력하세요");
    up((d) => void d.er.push({ n: name, d: +dv, f: +fv }));
    setN("");
  };
  return (
    <>
      <div
        className="addrow ap4"
        style={{ gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr) minmax(0,1fr) auto" }}
      >
        <input id="erN" placeholder="작업" aria-label="작업" value={n} onChange={(e) => setN(e.target.value)} />
        <select id="erD" aria-label="힘든 정도" value={dv} onChange={(e) => setDv(e.target.value)}>
          {[1, 2, 3, 4, 5].map((v) => (
            <option key={v} value={v}>
              {v === 1 ? "힘든 정도 1" : v}
            </option>
          ))}
        </select>
        <select id="erF" aria-label="빈도" value={fv} onChange={(e) => setFv(e.target.value)}>
          {[1, 2, 3, 4, 5].map((v) => (
            <option key={v} value={v}>
              {v === 1 ? "빈도 1" : v}
            </option>
          ))}
        </select>
        <button className="btn primary" id="erAdd" type="button" onClick={add}>
          작업 추가
        </button>
      </div>
      <Two>
        <div className="tbl">
          <table id="erTable">
            <thead>
              <tr>
                <th>작업</th>
                <th>힘든 정도</th>
                <th>빈도</th>
                <th>총점</th>
                <th>우선순위</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {R.length ? (
                R.map((r, i) => (
                  <tr key={i}>
                    <td>{r.n}</td>
                    <td className="mono">{r.d}</td>
                    <td className="mono">{r.f}</td>
                    <td className="mono">
                      <b>{r.d * r.f}</b>
                    </td>
                    <td>
                      {rank[i]}
                      {rank[i] === 1 && (
                        <>
                          {" "}
                          <span className="small" style={{ color: "var(--warn)" }}>
                            추가 검토
                          </span>
                        </>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn small"
                        data-deler={i}
                        onClick={() => up((d) => void d.er.splice(i, 1))}
                      >
                        삭제
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="muted">
                    작업을 추가하세요.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Panel id="erOut">
          <h4>우선순위</h4>
          {!top ? (
            <p className="note">작업을 추가하면 총점 순으로 우선순위가 매겨집니다.</p>
          ) : (
            <>
              <Verdict level={top.d * top.f >= 16 ? "bad" : top.d * top.f >= 9 ? "mid" : "good"}>
                {"1순위: " + top.n + " (" + top.d * top.f + "점)"}
              </Verdict>
              <Bars>
                {sorted.slice(0, 6).map((r, k) => (
                  <Bar key={k} label={r.n} pct={((r.d * r.f) / 25) * 100} warn={r.d * r.f >= 16} txt={String(r.d * r.f)} />
                ))}
              </Bars>
              <p className="note">
                원서(p.192): 서열 점수의 곱이므로 작업 사이의 순서를 정하는 데만 쓴다. 1순위 작업은 B의 위험 지침 카드로
                심각도까지 평가한다.
              </p>
            </>
          )}
        </Panel>
      </Two>
    </>
  );
}

/* ───────── D. 위험 수용 수준 ───────── */
function Acceptance() {
  const st = get(useAppState());
  const r = acc9Score(st);
  return (
    <Two>
      <div id="acc9">
        {ACC9.map((x, i) => {
          const bad = ACC9_BAD.indexOf(i) >= 0;
          return (
            <div className="q" key={i}>
              <span className="t small">
                {i + 1 + ". " + x}
                {bad && (
                  <>
                    {" "}
                    <span className="muted">(아니오가 좋음)</span>
                  </>
                )}
              </span>
              <Seg
                name={x}
                opts={[
                  [1, "예"],
                  [0, "아니오"],
                ]}
                value={st.acc[i]}
                onChange={(v) => up((d) => void (d.acc[i] = +v))}
              />
            </div>
          );
        })}
      </div>
      <Panel id="acc9Out">
        <h4>판정</h4>
        {!r ? (
          <p className="note">항목에 답하세요.</p>
        ) : (
          <>
            <Verdict level={r.p >= 75 ? "good" : r.p >= 45 ? "mid" : "bad"}>
              {r.g + "/" + r.n + " · " + Math.round(r.p) + "%"}
            </Verdict>
            <Bars>
              <Bar label="위험 수용 수준" pct={r.p} warn={r.p < 45} txt={Math.round(r.p) + "%"} />
            </Bars>
            <p className="note">
              서론(p.188): 위험 개념 교육은 두 가지를 해결한다 — ① 손실 사건이 없었다고 위험이 없다는 믿음에서 벗어나고 ②
              통제가 효과적이지 않거나 저하된 노출 지점에서 위험 소통이 개선된다. 학습목표 3: 부상 발생률은 위험을 정확히
              측정하는 지표가 아니다(4장 부록 4.2와 같은 결론).
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── 9장 종합 ───────── */
function Summary() {
  const S = useAppState();
  const st = get(S);
  const c = scores(S);
  const items: [string, string, string][] = [
    [
      "A 의문 제기 태도",
      c.qa.n ? c.qa.g + "/" + c.qa.n : "—",
      c.qa.n ? (c.qa.g / c.qa.n >= 0.75 ? "자리 잡음" : c.qa.g / c.qa.n >= 0.45 ? "부분" : "본능대로 진행") : "",
    ],
    [
      "B 위험 지침 카드",
      c.log ? "기록 " + c.log + "건 · 등급 3: " + c.red + "건" : "—",
      c.log ? (c.red ? "중단·이관 대상 있음" : "낮음·신중 진행") : "",
    ],
    ["C 인체공학 점수", c.er ? c.er + "개 작업" : "—", ""],
    [
      "D 위험 수용 수준",
      c.ac ? Math.round(c.ac.p) + "%" : "—",
      c.ac ? (c.ac.p >= 75 ? "양호" : c.ac.p >= 45 ? "부분" : "손실 중심 인식") : "",
    ],
  ];
  const rx: string[] = [];
  if (c.qa.n && c.qa.g / c.qa.n < 0.45)
    rx.push("표 9.1을 '작은 카드'로 만들어 작업 전 자가 평가로 쓴다 — 형식은 가능한 한 단순하게(p.204).");
  if (c.red)
    rx.push(
      "등급 3 기록 " +
        c.red +
        "건: 상사와 직원이 분석에 동의할 때까지 재개하지 않고, 합의가 없으면 차상급 지도부와 논의한다(p.200·202).",
    );
  if (st.acc[1] === 1) rx.push("위험 평가 도구를 경영진에게만 두지 말고 '현장 수준' 프로세스로 내린다(p.203).");
  if (st.acc[0] === 1 || st.acc[5] === 1)
    rx.push(
      "'손실 없음 = 위험 없음' 인식을 바꾼다 — 위험을 감수했는데 아무 일도 없으면 그 행동은 강화된다(p.203). 2장 경고 신호 1(과신)과 같은 자리.",
    );
  if (st.acc[2] === 0 || st.acc[4] === 0)
    rx.push(
      "직원이 두려움 없이 문제를 제기하고, 상사는 설명 없이 우려를 무시할 수 없게 한다 — 7장 결과 설정·8장 참여와 연결(p.204).",
    );
  if (c.er && !c.log) rx.push("인체공학 점수 1순위 작업을 위험 지침 카드로 심각도까지 평가한다(p.192).");
  return (
    <>
      <SummaryTable rows={items} />
      <Rx
        title="9장 처방 (원서 근거)"
        items={rx}
        empty="모든 도구에서 양호합니다. 대시보드에서 1~10장 결과를 함께 보세요."
      />
      <p className="note">
        9장 요약(p.203–204): 안전은 조직의 모든 측면에서 비롯되는 창발적 속성이므로 작업 환경 변화에 계속 주의하지 않으면
        손실 확률이 점차 커져 통제 불능이 된다. 도구를 쓰려면 경영진의 관리자 역할 인식이 바뀌어야 한다.
        <SampleNote sample={st.sample} />
      </p>
      <PromptView idx={8} />
    </>
  );
}

export default function Ch9View() {
  return (
    <>
      <ModHead
        pg="CHAPTER 9 · '위험 인식' 정의하기 · 번역본 pp.187–205"
        title="위험 인식·평가"
        steps={[
          ["#ch9-a", "A 의문 제기 태도 점검 (표 9.1)"],
          ["#ch9-b", "B 위험 지침 카드 계산기 (표 9.4~9.7·그림 9.3)"],
          ["#ch9-c", "C 인체공학 위험 점수 (표 9.2·9.3)"],
          ["#ch9-d", "D 위험 수용 수준 점검 (pp.188, 203–204)"],
          ["#ch9-r", "종합"],
        ]}
      >
        <p>
          9장의 명제: 심층적인 안전문화를 지속하려면 위험과 그 통제에 대한 이해가 조직 전반에 스며들어야 한다. 손실 사건이
          없었다고 위험이 없는 것이 아니며, <b>위험을 감수했을 때 아무 일도 일어나지 않을 때마다 그 행동은 강화된다</b>
          (요약 p.203). 이 모듈은 원서의 &apos;작은 카드&apos; 위험 평가 도구를 그대로 계산기로 옮겼습니다. 입력 기록은 이
          브라우저에만 저장됩니다.
        </p>
      </ModHead>

      <Tool
        id="ch9-a"
        title="A. 의문 제기 태도 점검"
        src="표 9.1 위험도 평가, 의문 제기 태도 기르기 · 그림 9.1 · p.191"
        lead="원서의 네 단계: 멈추고·살펴보고·경청하기 → 질문하기 → 신중하게 진행 → 확실하지 않을 때는 중단. 우리 기관 현장에서 실제로 일어나는지 표시하세요."
      >
        <Questioning />
      </Tool>

      <Tool
        id="ch9-b"
        title="B. 위험 지침 카드 계산기"
        src="표 9.4 발생 가능성과 심각도 파악 · 표 9.5 가능성 등급 · 표 9.6 심각도 등급 · 표 9.7 위험 등급 · 그림 9.3·9.4 · pp.199–202"
        lead="작업 전에 작업자가 스스로 하는 자가 평가입니다. 형식을 가능한 한 단순하게 유지하는 것이 원서의 기본 목표입니다(p.204). 가능성 판단에는 현재 통제 조치와 그 효과를 먼저 반영합니다(p.194, 200)."
      >
        <RiskCard />
      </Tool>

      <Tool
        id="ch9-c"
        title="C. 인체공학 위험 점수"
        src="표 9.2·9.3 (Oregon OSHA, Easy Ergonomics) · pp.191–192 · 총점 = 힘든 정도 × 빈도"
        lead={
          <>
            힘든 정도: 1 매우 쉬움 · 2 쉬움 · 3 다소 어려움 · 4 힘듦 · 5 매우 힘듦 / 빈도: 1 계절별 · 2 가끔(교대·주당 몇
            번) · 3 자주(교대당 최대 4시간) · 4 지속적(교대당 4시간 이상) · 5 연장 근무(교대당 8시간 초과).{" "}
            <b>주의(p.192)</b>: 이 점수는 잠재적 부상 심각도를 고려하지 않습니다. 순서 정하기에만 쓰고, 상위 작업은 B의
            카드로 심각도까지 다시 평가하세요.
          </>
        }
      >
        <Ergo />
      </Tool>

      <Tool
        id="ch9-d"
        title="D. 위험 수용 수준 점검"
        src="서론 (p.188) · 요약 (pp.203–204) · 도구 사용 과정 (p.204)"
        lead="원서: 위험 평가 도구를 쓰려면 경영진이 관리자 역할에 대한 인식을 바꾸고, 직원이 두려움 없이 문제를 제기할 수 있어야 하며, 위험에 대한 의견 차이가 과정의 일부임을 이해해야 한다."
      >
        <Acceptance />
      </Tool>

      <Tool id="ch9-r" title="9장 종합: 위험 인식 진단 결과" src="A~D 결과를 한 장으로">
        <Summary />
      </Tool>
    </>
  );
}
