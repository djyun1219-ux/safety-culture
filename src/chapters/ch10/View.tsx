"use client";
/** 10장 위험 관리 원칙 — 원본 view-ch10 섹션과 def10Render~ch10Summary를 React로 옮김 */
import type { CSSProperties } from "react";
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
import { BAR10, DEFQ10, DEPT10, LV10, RM10, ST10, TRI3 } from "./data";
import { cnt, def10Score, get, lvSorted, p3, scores, spTop, type Ch10State } from "./logic";

/** 원본 ch10Init()과 같이 빠진 칸을 채운 뒤 고친다 */
const prep = (d: Ch10State) => {
  for (const k of ["def", "defq", "bar", "st", "rm"] as const) if (!d[k]) d[k] = [];
  if (!d.sp) d.sp = { name: "", lv: [], memo: "", log: [] };
  if (!d.sp.log) d.sp.log = [];
  if (!d.sp.lv) d.sp.lv = [];
};
const up = (fn: (d: Ch10State) => void, keepSample?: boolean) =>
  update(
    "ch10",
    (d: Ch10State) => {
      prep(d);
      fn(d);
    },
    keepSample ? { keepSample: true } : undefined,
  );

const YN: [number, string][] = [
  [1, "예"],
  [0, "아니오"],
];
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

/* ───────── A. 위험 정의 정렬 ───────── */
function Definition() {
  const st = get(useAppState());
  const r = def10Score(st);
  const filled = st.def.filter((x) => x && x.trim()).length;
  return (
    <Two>
      <div>
        <div id="def10">
          <div className="cat">
            <h4>부서별 &apos;위험&apos;의 쓰임</h4>
            {DEPT10.map((d, i) => (
              <label className="small" style={{ display: "block", marginBottom: 6 }} key={i}>
                <b>{d[0]}</b> <span className="muted">{d[1]}</span>
                <input
                  data-def={i}
                  value={st.def[i] || ""}
                  placeholder="이 부서에서 위험은 …"
                  style={{
                    width: "100%",
                    border: "1px solid var(--line)",
                    borderRadius: 6,
                    padding: "5px 8px",
                    background: "var(--sheet)",
                    marginTop: 3,
                  }}
                  onChange={(e) => up((x) => void (x.def[i] = e.target.value))}
                />
              </label>
            ))}
          </div>
          <div className="cat">
            <h4>정렬 상태</h4>
            {DEFQ10.map((q, i) => (
              <div className="q" key={i}>
                <span className="t small">
                  {q[0]}
                  {!q[1] && (
                    <>
                      {" "}
                      <span className="muted">(아니오가 좋음)</span>
                    </>
                  )}
                </span>
                <Seg name={q[0]} opts={YN} value={st.defq[i]} onChange={(v) => up((x) => void (x.defq[i] = +v))} />
              </div>
            ))}
          </div>
        </div>
        <details className="small" style={{ marginTop: 8 }}>
          <summary>원서의 정의 세 가지 (pp.206–207)</summary>
          <ul>
            <li>
              <b>ISO 31000</b>: &quot;목표에 미치는 불확실성의 영향&quot; — 긍정·부정·편차 모두 포함
            </li>
            <li>
              <b>ANSI Z10-2012</b>: &quot;위험한 사건이나 노출의 발생 가능성과, 그로 인한 부상·질병의 심각도를 종합적으로
              평가한 것&quot;
            </li>
            <li>
              <b>Ropeik &amp; Gray</b>: &quot;재해요인에 노출되었을 때 부정적인 결과가 발생할 확률&quot;
            </li>
            <li>
              <b>Ethan &amp; Little (p.209)</b>: 재해요인(hazard)은 잠재적 피해의 원천, 위험(risk)은 그 부정적 영향이
              발생할 가능성 — 두 용어를 바꿔 쓰는 것이 장애물
            </li>
          </ul>
        </details>
      </div>
      <Panel id="def10Out">
        <h4>판정</h4>
        {!r && !filled ? (
          <p className="note">부서별 쓰임을 적고 정렬 상태에 답하세요.</p>
        ) : (
          <>
            {r ? (
              <Verdict level={r.p >= 75 ? "good" : r.p >= 50 ? "mid" : "bad"}>
                {"정렬 " + r.g + "/" + r.n + " · 부서 정의 " + filled + "/" + DEPT10.length + " 기록"}
              </Verdict>
            ) : (
              <p className="small">{"부서 정의 " + filled + "/" + DEPT10.length + " 기록"}</p>
            )}
            <Bars>
              {r && <Bar label="정의 정렬" pct={r.p} warn={r.p < 50} txt={Math.round(r.p) + "%"} />}
              <Bar
                label="부서 정의 기록"
                pct={(filled / DEPT10.length) * 100}
                warn={false}
                txt={filled + "/" + DEPT10.length}
              />
            </Bars>
            <p className="note">
              원서(p.208): 경영진과 위험을 논의할 때는 각 부서가 &apos;위험&apos;을 어떻게 쓰는지, 그 정의가 행동에 어떤
              영향을 주는지 이해시키는 것이 중요하다. 조직 안의 &apos;위험&apos; 논의에서 주요 문제는 부서마다 위험을
              다르게 인식하기 때문에 생긴다(요약 p.214).
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── B. 장애물 ───────── */
function Barriers() {
  const st = get(useAppState());
  const r = p3(st.bar, BAR10.length);
  const p = 100 - r.p;
  const strong = st.bar.filter((v) => v === 2).length;
  return (
    <Two>
      <div id="bar10">
        {BAR10.map((x, i) => (
          <div className="q" key={i}>
            <span className="t small">{i + 1 + ". " + x}</span>
            <Seg name={x} opts={TRI3} value={st.bar[i]} cls="tri" onChange={(v) => up((d) => void (d.bar[i] = +v))} />
          </div>
        ))}
      </div>
      <Panel id="bar10Out">
        <h4>판정</h4>
        {!r.n ? (
          <p className="note">항목에 답하세요.</p>
        ) : (
          <>
            <Verdict level={p >= 75 ? "good" : p >= 45 ? "mid" : "bad"}>
              {"장애물 없음 " + Math.round(p) + "% · 뚜렷함 " + strong + "건"}
            </Verdict>
            <Bars>
              <Bar label="장애물 부담" pct={r.p} warn={r.p >= 55} txt={Math.round(r.p) + "%"} />
            </Bars>
            <p className="note">
              원서(p.209): 장애물을 극복하려면 적절한 시점에 쓸 수 있는 다양한 방법·기법의 도구 상자를 마련하고, 조직이
              쓰는 의사결정·문제 해결 방법을 이해해 안전 관리 시스템에 통합해야 한다. 변화 권고안을 낼 때는 자존심이라는
              인간적 요소를 반드시 고려한다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── C. 위험 평가 8단계 ───────── */
function Steps() {
  const st = get(useAppState());
  const r = p3(st.st, ST10.length);
  const done = st.st.filter((v) => v === 2).length;
  let first = 0;
  while (first < ST10.length && st.st[first] === 2) first++;
  const phase = done >= 7 ? "통제·수정" : done >= 5 ? "실행 계획" : done >= 3 ? "평가·우선순위" : done >= 1 ? "식별" : "착수 전";
  return (
    <Two>
      <div id="st10">
        {ST10.map((x, i) => (
          <div className="q" key={i}>
            <span className="t small">
              <b>{i + 1 + ". " + x[0]}</b>
              <br />
              <span className="muted">{x[1]}</span>
            </span>
            <Seg
              name={x[0]}
              opts={[
                [0, "미착수"],
                [1, "진행"],
                [2, "완료"],
              ]}
              value={st.st[i]}
              cls="tri"
              onChange={(v) => up((d) => void (d.st[i] = +v))}
            />
          </div>
        ))}
      </div>
      <Panel id="st10Out">
        <h4>진행률</h4>
        {!r.n ? (
          <p className="note">단계별 상태를 표시하세요.</p>
        ) : (
          <>
            <Verdict level={r.p >= 75 ? "good" : r.p >= 40 ? "mid" : "bad"}>
              {done + "/8 완료 · " + Math.round(r.p) + "% · 3단계 접근법상 " + phase}
            </Verdict>
            <Bars>
              <Bar label="8단계 진행" pct={r.p} warn={r.p < 40} txt={Math.round(r.p) + "%"} />
            </Bars>
            {first < ST10.length && (
              <p className="small">
                다음 할 단계: <b>{first + 1 + ". " + ST10[first][0]}</b>
              </p>
            )}
            <p className="note">
              그림 10.1(p.210): 총위험(통제 전)과 잔여위험(통제 후)을 구분해 7단계에서 효과성을 평가한다. 8단계 매핑(식별 =
              1~3, 평가 = 4~5, 통제 = 6~8)은 플랫폼 해석.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── D. 위험 관리 부서 연계 ───────── */
function RiskMgmt() {
  const st = get(useAppState());
  const r = cnt(st.rm);
  const p = r.n ? (r.g / r.n) * 100 : 0;
  return (
    <Two>
      <div id="rm10">
        {RM10.map((x, i) => (
          <div className="q" key={i}>
            <span className="t small">{i + 1 + ". " + x}</span>
            <Seg name={x} opts={YN} value={st.rm[i]} onChange={(v) => up((d) => void (d.rm[i] = +v))} />
          </div>
        ))}
      </div>
      <Panel id="rm10Out">
        <h4>판정</h4>
        {!r.n ? (
          <p className="note">질문에 답하세요.</p>
        ) : (
          <>
            <Verdict level={p >= 75 ? "good" : p >= 45 ? "mid" : "bad"}>
              {r.g + "/" + r.n + " · " + Math.round(p) + "%"}
            </Verdict>
            <Bars>
              <Bar label="위험 관리 부서 연계" pct={p} warn={p < 45} txt={Math.round(p) + "%"} />
            </Bars>
            <p className="note">
              원서(p.211): 안전 부서와 위험 관리 부서는 위험 통제 접근 방식과 정의의 차이로 대립 관계에 놓일 수 있다.
              공공기관에서는 보험·배상·감사 담당 부서가 이 역할에 해당합니다(플랫폼 해석). 요약(p.214): 위험 관리는 조직
              가치 체계에 통합된 견고한 안전 관리 시스템을 기반으로 해야 한다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── E. 위험 스펙트럼 ───────── */
function Spectrum() {
  const sp = get(useAppState()).sp;
  const toast = useToast();
  const t = spTop(sp.lv);
  const lifted = sp.lv.length >= 3 && Math.min(...sp.lv) > 1;
  const toggle = (v: number, checked: boolean) =>
    up((d) => {
      const a = d.sp.lv;
      const k = a.indexOf(v);
      if (checked && k < 0) a.push(v);
      if (!checked && k >= 0) a.splice(k, 1);
    });
  const add = () => {
    if (!sp.lv.length) return toast("영향 단계를 먼저 고르세요");
    up((d) => {
      const s = d.sp;
      s.log.unshift({ d: today(), n: (s.name || "").trim() || "(시나리오명 없음)", lv: s.lv.slice(), m: (s.memo || "").trim() });
      s.name = "";
      s.lv = [];
      s.memo = "";
    });
    toast("스펙트럼 기록에 추가했습니다");
  };
  return (
    <>
      <Two>
        <div>
          <label className="small">
            위험 시나리오
            <input
              id="spName"
              style={fieldStyle}
              placeholder="예: 행사장 전기 화재"
              value={sp.name}
              onChange={(e) => up((d) => void (d.sp.name = e.target.value), true)}
            />
          </label>
          <div id="spLv" style={{ marginTop: 8 }}>
            <div className="lvpick">
              {LV10.map((l, i) => {
                const on = sp.lv.indexOf(i + 1) >= 0;
                return (
                  <label className={on ? "on" : ""} key={i}>
                    <input
                      type="checkbox"
                      data-lv={i + 1}
                      checked={on}
                      onChange={(e) => toggle(i + 1, e.target.checked)}
                    />
                    <div>
                      <b>{l[0]}</b>
                      <span>{l[1]}</span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
          <label className="small" style={{ display: "block", marginTop: 8 }}>
            현재 통제·보험·대체 수단 메모
            <textarea
              id="spMemo"
              rows={2}
              style={fieldStyle}
              value={sp.memo}
              onChange={(e) => up((d) => void (d.sp.memo = e.target.value), true)}
            />
          </label>
          <div style={{ marginTop: 8 }}>
            <button className="btn primary" id="spAdd" type="button" onClick={add}>
              스펙트럼 기록에 추가
            </button>
          </div>
        </div>
        <Panel id="spOut">
          <h4>판정</h4>
          {t == null ? (
            <p className="note">영향이 미치는 단계를 고르세요.</p>
          ) : (
            <>
              <Verdict level={t <= 2 ? "bad" : t <= 3 ? "mid" : "good"}>
                {"최고 영향: " + LV10[t - 1][0] + (lifted ? " (3개 이상 단계 결합 → 1단계로 상향)" : "")}
              </Verdict>
              <ul className="small">
                {lvSorted(sp.lv).map((v) => (
                  <li key={v}>{LV10[v - 1][0] + " — " + LV10[v - 1][1]}</li>
                ))}
              </ul>
              <p className="note">
                원서(p.213): 단계는 엄격한 위계가 아니며, 결합된 위험(운영 2 + 직원 4 + 제3자 3 + 규제 5)은 브랜드·운영·법적
                측면의 심각한 부정적 영향(1단계)으로 이어진다. &apos;3개 이상 결합 시 1단계&apos; 규칙은 그 예시를 일반화한
                플랫폼 해석입니다.
              </p>
            </>
          )}
        </Panel>
      </Two>
      <h4 style={{ marginTop: 14 }}>스펙트럼 기록</h4>
      <div className="tbl">
        <table id="spLog">
          <thead>
            <tr>
              <th>날짜</th>
              <th>시나리오</th>
              <th>영향 단계</th>
              <th>최고</th>
              <th>메모</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {sp.log.length ? (
              sp.log.map((r, i) => {
                const top = spTop(r.lv);
                const code = top == null ? "rc1" : top <= 2 ? "rc3" : top <= 3 ? "rc2" : "rc1";
                return (
                  <tr key={i}>
                    <td className="mono small">{r.d}</td>
                    <td>{r.n}</td>
                    <td className="small">{lvSorted(r.lv).join("·")}</td>
                    <td>
                      <span className={"code " + code}>{String(top)}</span>
                    </td>
                    <td className="small">{r.m || ""}</td>
                    <td>
                      <button
                        type="button"
                        className="btn small"
                        data-delsp={i}
                        onClick={() => up((d) => void d.sp.log.splice(i, 1))}
                      >
                        삭제
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} className="muted">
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

/* ───────── 10장 종합 ───────── */
function Summary() {
  const S = useAppState();
  const st = get(S);
  const c = scores(S);
  const ge1 = (v: number | null | undefined) => (v ?? 0) >= 1;
  const items: [string, string, string][] = [
    ["A 위험 정의 정렬", c.d ? Math.round(c.d.p) + "%" : "—", c.d ? (c.d.p >= 75 ? "정렬" : c.d.p >= 50 ? "부분" : "부서별 제각각") : ""],
    ["B 장애물", c.b.n ? "부담 " + Math.round(c.b.p) + "%" : "—", c.b.n ? (c.b.p < 25 ? "낮음" : c.b.p < 55 ? "부분" : "뚜렷") : ""],
    [
      "C 위험 평가 8단계",
      c.st.n ? c.stDone + "/8 완료" : "—",
      c.st.n ? (c.stDone >= 7 ? "수명 주기 반복 단계" : c.stDone >= 3 ? "진행 중" : "착수 단계") : "",
    ],
    [
      "D 위험 관리 부서 연계",
      c.rm.n ? c.rm.g + "/" + c.rm.n : "—",
      c.rm.n ? (c.rm.g / c.rm.n >= 0.75 ? "연계됨" : c.rm.g / c.rm.n >= 0.45 ? "부분" : "단절") : "",
    ],
    [
      "E 위험 스펙트럼",
      c.log ? "기록 " + c.log + "건 · 1~2단계 " + c.hi + "건" : "—",
      c.log ? (c.hi ? "브랜드·운영 위험 있음" : "하위 단계") : "",
    ],
  ];
  const rx: string[] = [];
  if (ge1(st.bar[1]) || ge1(st.bar[2]))
    rx.push(
      "손실 데이터 중심('백미러') 관리에서 위험 기반 관리로 — 최근 손실이 없어도 위험은 높고 항상 존재한다(요약 p.214). 9장 D·2장 경고 신호 1과 같은 자리.",
    );
  if (ge1(st.bar[4]) || st.defq[1] === 0)
    rx.push("'재해요인'과 '위험'을 구분해 쓰는 용어 규칙을 문서·회의에 도입한다(Ethan & Little, p.209).");
  if (c.d && c.d.p < 50)
    rx.push(
      "부서별 '위험' 정의를 나란히 놓고 경영진에게 차이를 보여 준 뒤 공통 정의(ISO 31000 또는 ANSI Z10)를 채택한다(p.208).",
    );
  if (c.st.n && c.stDone < 3)
    rx.push(
      "표 10.1의 1~3단계(목적 정의 → 시스템 설명 → 재해요인 식별)부터 시작한다 — 5장 그림 5.5 재해요인 식별 요소와 연결.",
    );
  if (c.rm.n && c.rm.g / c.rm.n < 0.45)
    rx.push(
      "보험·배상·감사 담당 부서와 신뢰 관계를 먼저 만들고, 그들의 지표와 소통 경로를 안전 관리 시스템이 함께 쓴다(p.211).",
    );
  if (c.hi)
    rx.push(
      "1~2단계 시나리오 " +
        c.hi +
        "건: 그림 10.3 위험 지도로 '병목'과 상류 자원을 파악하고 사업 복구 계획의 기초로 삼는다(p.212).",
    );
  if (ge1(st.bar[3]))
    rx.push(
      "조직 정치·자존심 장애물: 비판을 논리적이고 신중하게 고안된 방식으로 제시한다(p.209) — 7장 결과 설정·8장 위원회 헌장과 연결.",
    );
  return (
    <>
      <SummaryTable rows={items} />
      <Rx
        title="10장 처방 (원서 근거)"
        items={rx}
        empty="모든 도구에서 양호합니다. 대시보드에서 1~10장 결과를 함께 보세요."
      />
      <p className="note">
        요약(p.214): 위험 관리는 재해요인을 식별하고, 내재된 위험을 평가하며, 위험을 회피·통제·전가·수용하기 위한 대책을
        선정하는 데 필요한 기준을 수립한다. 위험 수용은 잠재적 손실의 전체 범위가 평가된 후에야 가능하며(p.207), 기술·훈련이
        없는 개인에게 맡겨서는 안 된다(p.211).
        <SampleNote sample={st.sample} />
      </p>
      <PromptView idx={9} />
    </>
  );
}

export default function Ch10View() {
  return (
    <>
      <ModHead
        pg="CHAPTER 10 · 기본적인 위험 관리 원칙 이해 · 번역본 pp.205–215"
        title="위험 관리 원칙"
        steps={[
          ["#ch10-a", "A 위험 정의 정렬 (pp.206–208)"],
          ["#ch10-b", "B 장애물 점검 (pp.208–209)"],
          ["#ch10-c", "C 위험 평가 8단계 (표 10.1)"],
          ["#ch10-d", "D 위험 관리 부서 연계 (p.211)"],
          ["#ch10-e", "E 위험 스펙트럼 분류 (pp.212–213)"],
          ["#ch10-r", "종합"],
        ]}
      >
        <p>
          10장의 명제: 손실 중심의 안전 프로세스에서 <b>위험 중심의 안전 관리 시스템</b>으로 바꾸려면 안전에 대한 인식이
          근본적으로 달라져야 한다(요약 p.214). &quot;비즈니스 세계에서 백미러는 항상 앞유리보다 더 선명하다&quot;(버핏,
          p.206) — 손실 데이터만 보는 관리의 비유입니다. 이 모듈은 10장의 정의·장애물·8단계·연계 질문·위험 스펙트럼을 점검
          도구로 옮겼습니다.
        </p>
      </ModHead>

      <Tool
        id="ch10-a"
        title="A. 위험 정의 정렬 점검"
        src="위험이란 무엇인가? (pp.206–207) · 위험의 정의—갈등의 가능성 (p.208)"
        lead="원서: 조직 내 각 부서는 '위험'이라는 용어에 서로 다른 정의를 쓴다. 영업·마케팅은 위험 감수를 필수로 보고, 위험 관리자·안전 전문가는 전략·운영 위험과 재해요인이 얽힌 것으로 본다. 이 차이가 경영진과의 마찰을 낳는다(p.208). 우리 기관의 각 부서가 '위험'을 어떻게 쓰는지 한 줄씩 적고, 공통 정의 유무를 표시하세요."
      >
        <Definition />
      </Tool>

      <Tool
        id="ch10-b"
        title="B. 위험 관리 장애물 점검"
        src={'"손실이 없으면 위험도 없다"는 오해 (p.207) · 리스크 관리의 장애물 (pp.208–209)'}
        lead="원서 pp.206–209의 서술에서 뽑은 장애물 여섯 가지입니다('리스크 관리의 장애물' 절에서 넷, 서론과 교훈 2에서 둘). 우리 기관에 해당하는 정도를 표시하세요. 모두 '없음'이 좋은 쪽입니다."
      >
        <Barriers />
      </Tool>

      <Tool
        id="ch10-c"
        title="C. 위험 평가 8단계 진행 점검"
        src="표 10.1 위험 평가의 8단계 (p.209) · 그림 10.1·10.2 · 3단계 접근법 (p.208)"
        lead="위험 관리의 기반은 위험 식별 → 위험 평가 → 위험 통제의 3단계(HSG65)이며, 평가는 표 10.1의 8단계로 진행됩니다. 우리 기관의 위험 평가가 각 단계를 어디까지 했는지 표시하세요. 8단계는 조직·임무·활동의 전체 수명 주기 동안 반복됩니다."
      >
        <Steps />
      </Tool>

      <Tool
        id="ch10-d"
        title="D. 위험 관리 부서 연계 점검"
        src="위험 관리 (p.211) · 질문 목록 8개"
        lead="원서: 많은 안전 전문가는 소속 조직의 위험 관리 부서(보험·청구·자금 조달, 재무 산하)와 접촉할 기회가 없고, 위험 정의의 차이로 대립 관계에 놓일 수 있다. 원서의 질문 8개로 현재 위험이 어디서 어떻게 관리되는지 파악하세요."
      >
        <RiskMgmt />
      </Tool>

      <Tool
        id="ch10-e"
        title="E. 위험 스펙트럼 분류기"
        src={'"위험 스펙트럼" 5단계 (pp.212–213) · 그림 10.3 위험 지도 · 그림 10.4'}
        lead="위험이 조직에 미치는 영향에는 명확한 경계선이 없으므로 원서는 5단계 '스펙트럼'을 씁니다. 엄격한 위계가 아니라 경영진에게 위험 평가의 중요성을 구체적으로 전달하기 위한 분류입니다(p.213). 시나리오를 적고 영향이 미치는 단계를 모두 고르세요 — 원서의 최악 시나리오처럼 여러 단계가 결합되면 1단계(브랜드)로 올라갑니다."
      >
        <Spectrum />
      </Tool>

      <Tool id="ch10-r" title="10장 종합: 위험 관리 원칙 진단 결과" src="A~E 결과를 한 장으로">
        <Summary />
      </Tool>
    </>
  );
}
