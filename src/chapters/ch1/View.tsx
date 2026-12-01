"use client";
/** 1장 안전 인식 진단 — 원본 view-ch1 섹션과 surveyRender~ch1Summary를 React로 옮김 */
import { useState } from "react";
import { update, useAppState } from "@/lib/store";
import { answered } from "@/lib/util";
import {
  Bar,
  Bars,
  ModHead,
  Panel,
  Rx,
  SampleNote,
  Seg,
  SummaryTable,
  Tool,
  Two,
  Verdict,
  useToast,
} from "@/components/ui";
import { BRAND, GAP, ONB, POS, QUAD, SCALE, SOURCES14, SRC_OPTS, SURVEY, TRI } from "./data";
import { brandPct, catScore, gapExt, get, lvSurvey, onbPct, scores, srcStats, tmBy } from "./logic";

const up = (fn: (d: ReturnType<typeof get>) => void) => update("ch1", fn);

/* ───────── A. 설문 ───────── */
function Survey() {
  const st = get(useAppState());
  const rows = SURVEY.map((c) => ({ n: c.b, s: c.s, v: catScore(st, c) }));
  const done = rows.filter((r) => r.v != null) as { n: string; s: string; v: number }[];
  const all = done.length ? done.reduce((x, r) => x + r.v, 0) / done.length : 0;
  const weak = [...done].sort((a, b) => a.v - b.v).slice(0, 3);
  return (
    <Two>
      <div>
        {SURVEY.map((c) => {
          const a = st.survey[c.k] || [];
          return (
            <div className="cat" key={c.k}>
              <h4>
                {c.n}{" "}
                <span className="cnt">
                  {a.filter((x) => x).length}/{c.q.length}
                </span>
              </h4>
              {c.q.map((q, i) => (
                <div className="q" key={i}>
                  <span className="t">{q}</span>
                  <Seg
                    name={q}
                    opts={SCALE}
                    value={a[i]}
                    onChange={(v) =>
                      up((d) => {
                        if (!d.survey[c.k]) d.survey[c.k] = [];
                        d.survey[c.k][i] = +v;
                      })
                    }
                  />
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <Panel>
        {!done.length ? (
          <>
            <h4>영역별 결과</h4>
            <p className="note">문항에 점수를 매기면 영역별 평균이 나타납니다.</p>
          </>
        ) : (
          <>
            <h4>영역별 결과 (5점 만점)</h4>
            <Verdict level={lvSurvey(all)}>
              전체 평균 {all.toFixed(2)} ·{" "}
              {all >= 3.8 ? "인식 기반이 안정적" : all >= 3 ? "보통 — 약한 영역부터" : "인식부터 바꿔야 할 상태"}
            </Verdict>
            <Bars>
              {rows.map((r) => (
                <Bar
                  key={r.n}
                  label={r.n}
                  pct={r.v == null ? 0 : (r.v / 5) * 100}
                  warn={r.v != null && r.v < 3}
                  txt={r.v == null ? "—" : r.v.toFixed(1)}
                />
              ))}
            </Bars>
            <p className="note">
              <b>먼저 볼 영역</b>
            </p>
            <ul className="small">
              {weak.map((r) => (
                <li key={r.n}>
                  <b>{r.n}</b> ({r.v.toFixed(1)}) — {r.s}
                </li>
              ))}
            </ul>
            <p className="note">
              원서의 해석: 안전 전문가가 어떻게 보이는가(인식)가 안전문화의 지표다(pp.13–16). 점수가 낮은 영역은 시스템이
              아니라 <b>보이는 방식</b>을 먼저 바꿀 지점이다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── B. 격차 ───────── */
function GapMap() {
  const g = get(useAppState()).gap;
  const ext = gapExt(g);
  const mid = g.filter((v) => v === 3).length;
  const lean = g.reduce((a, b) => a + b, 0) / g.length;
  return (
    <Two>
      <div>
        {GAP.map((x, i) => {
          const v = g[i] == null ? 3 : g[i];
          return (
            <div className="gap-row" key={i}>
              <div className="side">
                <b>인식된 안전 목표</b>
                {x.l}
              </div>
              <div className="side">
                <b>바람직한 리더십 목표</b>
                {x.r}
              </div>
              <div className="gap-ctl">
                <span>안전 측</span>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={v}
                  aria-label={x.t}
                  onChange={(e) => up((d) => void (d.gap[i] = +e.target.value))}
                />
                <span>리더십 측</span>
                <span className="pos">{POS[v - 1]}</span>
              </div>
            </div>
          );
        })}
      </div>
      <Panel>
        <h4>격차 판정</h4>
        <Verdict level={ext >= 4 ? "bad" : ext >= 2 ? "mid" : "good"}>
          {ext >= 4 ? "양극화 — 서로 다른 언어" : ext >= 2 ? "일부 쟁점에서 언어가 갈림" : "대체로 같은 언어를 씀"}
        </Verdict>
        <Bars>
          {GAP.map((x, i) => {
            const v = g[i];
            return (
              <Bar
                key={i}
                label={x.t}
                pct={((v - 1) / 4) * 100}
                warn={v === 1 || v === 5}
                txt={["안전", "안전쪽", "중간", "리더쪽", "리더"][v - 1]}
              />
            );
          })}
        </Bars>
        <p className="note">
          막대가 왼쪽 끝(안전)이나 오른쪽 끝(리더십)에 붙은 쟁점이 {ext}개, 중간이 {mid}개입니다. 전체 기울기{" "}
          {lean.toFixed(1)} (1 안전 ~ 5 리더십).
        </p>
        <p className="note">
          원서의 처방(p.14): 안전 측이 먼저 리더십의 언어(생산·이익·위험 감수)로 번역해 말해야 한다. 양극단 쟁점은{" "}
          <b>표 1.4 정보원</b>으로 리더십이 실제로 무엇을 중시하는지 확인한 뒤 접근한다.
        </p>
      </Panel>
    </Two>
  );
}

/* ───────── C. 브랜드 ───────── */
function Brand() {
  const b = get(useAppState()).brand;
  const ans = answered(b);
  const pct = brandPct(b) ?? 0;
  const total = ans.reduce((x, y) => x + y, 0);
  const no = BRAND.filter((_, i) => b[i] === 0);
  return (
    <Two>
      <div>
        {BRAND.map((x, i) => (
          <div className="q" key={i}>
            <span className="t">{x}</span>
            <Seg name={x} opts={TRI} value={b[i]} cls="tri" onChange={(v) => up((d) => void (d.brand[i] = +v))} />
          </div>
        ))}
      </div>
      <Panel>
        <h4>브랜드 점수</h4>
        {!ans.length ? (
          <p className="note">항목을 고르면 점수가 나타납니다.</p>
        ) : (
          <>
            <Verdict level={pct >= 75 ? "good" : pct >= 50 ? "mid" : "bad"}>
              {Math.round(pct)}점 / 100 ·{" "}
              {pct >= 75 ? "선택받는 브랜드" : pct >= 50 ? "알려져 있으나 선택되지 않음" : "브랜드가 없음"}
            </Verdict>
            <Bars>
              <Bar label="9항목 합계" pct={pct} warn={pct < 50} txt={`${total}/${ans.length * 2}`} />
            </Bars>
            {no.length > 0 && (
              <>
                <p className="note">
                  <b>&quot;아니다&quot;로 답한 항목</b>
                </p>
                <ul className="small">
                  {no.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </>
            )}
            <p className="note">
              원서의 질문(p.15): 개인·전문 브랜드가 경영진, 직원, 안전 부서와 일하는 모든 사람의 기대를 충족시키는가? 관찰
              5의 &quot;슈퍼맨 정장&quot; 일화처럼, 전임자가 남긴 브랜드도 함께 물려받는다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── D. 시간관리 ───────── */
function TimeMatrix() {
  const tm = get(useAppState()).tm;
  const toast = useToast();
  const [name, setName] = useState("");
  const [quad, setQuad] = useState("2");
  const [hours, setHours] = useState("");
  const { by, tot } = tmBy(tm);
  const p2 = tot ? (by[2] / tot) * 100 : 0;
  const p34 = tot ? ((by[3] + by[4]) / tot) * 100 : 0;

  const add = () => {
    const n = name.trim();
    const h = parseFloat(hours);
    if (!n) return toast("활동명을 입력하세요");
    if (!(h > 0)) return toast("주당 시간을 입력하세요");
    up((d) => void d.tm.push({ n, q: +quad, h }));
    setName("");
    setHours("");
  };

  return (
    <>
      <div className="addrow">
        <input
          placeholder="활동 (예: 작업위험분석 갱신)"
          aria-label="활동명"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <select aria-label="사분면" value={quad} onChange={(e) => setQuad(e.target.value)}>
          {[1, 2, 3, 4].map((q) => (
            <option key={q} value={q}>
              {QUAD[q].n}
            </option>
          ))}
        </select>
        <input
          type="number"
          min={0}
          step={0.5}
          placeholder="시간/주"
          aria-label="주당 시간"
          value={hours}
          onChange={(e) => setHours(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <button className="btn primary" type="button" onClick={add}>
          추가
        </button>
      </div>
      <div className="quad">
        {[1, 2, 3, 4].map((q) => (
          <div className={`cell q${q}`} key={q}>
            <h5>{QUAD[q].n}</h5>
            <div className="hint">{QUAD[q].h}</div>
            <ul>
              {tm.map((x, i) =>
                x.q === q ? (
                  <li key={i}>
                    {x.n}
                    <span className="h">{x.h}h</span>
                    <button type="button" aria-label="삭제" onClick={() => up((d) => void d.tm.splice(i, 1))}>
                      ×
                    </button>
                  </li>
                ) : null,
              )}
            </ul>
          </div>
        ))}
      </div>
      <Panel style={{ marginTop: 12 }}>
        {!tot ? (
          <>
            <h4>사분면 분포</h4>
            <p className="note">활동을 추가하면 시간 비중이 나타납니다.</p>
          </>
        ) : (
          <>
            <h4>사분면 분포 (주 {tot}시간)</h4>
            <Verdict level={p2 >= 35 ? "good" : p2 >= 20 ? "mid" : "bad"}>
              제2사분면 {Math.round(p2)}% ·{" "}
              {p2 >= 35 ? "예방 활동에 시간을 쓰고 있음" : p2 >= 20 ? "예방 활동이 밀리기 시작" : "위기 대응과 방해 요소에 묶여 있음"}
            </Verdict>
            <Bars>
              {[1, 2, 3, 4].map((q) => (
                <Bar
                  key={q}
                  label={QUAD[q].n}
                  pct={(by[q] / tot) * 100}
                  warn={q >= 3 && by[q] / tot > 0.3}
                  txt={Math.round((by[q] / tot) * 100) + "%"}
                />
              ))}
            </Bars>
            <p className="note">
              ③·④사분면 합계 {Math.round(p34)}%. 원서(p.22): 위험평가·작업위험분석·비상계획은 &quot;중요하지만 시급하지
              않다&quot;는 이유로 2순위로 밀린다. ③은 위임하고 ④는 없애서 ②로 옮기는 것이 1장의 시간관리 처방이다.
            </p>
          </>
        )}
      </Panel>
    </>
  );
}

/* ───────── E. 온보딩 ───────── */
function Onboarding() {
  const o = get(useAppState()).onb;
  const ans = answered(o);
  const n = ans.filter((v) => v === 1).length;
  const pct = onbPct(o) ?? 0;
  return (
    <Two>
      <div>
        <div className="tbl">
          <table className="cmp">
            <thead>
              <tr>
                <th className="l">오리엔테이션</th>
                <th className="r">온보딩</th>
                <th>우리 기관은?</th>
              </tr>
            </thead>
            <tbody>
              {ONB.map((r, i) => (
                <tr key={i}>
                  <td>{r[0]}</td>
                  <td>{r[1]}</td>
                  <td>
                    <Seg
                      name={r[0]}
                      opts={[
                        [0, "오리엔테이션"],
                        [1, "온보딩"],
                      ]}
                      value={o[i]}
                      onChange={(v) => up((d) => void (d.onb[i] = +v))}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Panel>
        <h4>판정</h4>
        {!ans.length ? (
          <p className="note">항목마다 가까운 쪽을 고르세요.</p>
        ) : (
          <>
            <Verdict level={pct >= 70 ? "good" : pct >= 40 ? "mid" : "bad"}>
              온보딩 성격 {n}/{ans.length} · {pct >= 70 ? "지속적 온보딩" : pct >= 40 ? "혼합형" : "일회성 오리엔테이션"}
            </Verdict>
            <Bars>
              <Bar label="온보딩 쪽 항목" pct={pct} warn={pct < 40} txt={Math.round(pct) + "%"} />
            </Bars>
            <p className="note">
              원서(pp.35–36): 인식은 첫날부터 형성된다. 신규·전입자가 안전 담당자를 &quot;의지할 수 있는 사람&quot;으로
              인식하려면 강의실 1회가 아니라 현장에서 수개월 이어지는 온보딩이 필요하다. 야간 교대도 빼놓지 말고
              돌아보라(MBWA).
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── F. 표 1.4 정보원 점검 (이 앱에서 보탠 도구) ───────── */
function Sources() {
  const st = get(useAppState());
  const src = Array.isArray(st.src) ? st.src : [];
  const memo = (Array.isArray(st.srcMemo) ? st.srcMemo : []).map((m) => (typeof m === "string" ? m : ""));
  const s = srcStats(st);
  const pct = s.pct ?? 0;
  const setV = (i: number, v: number) =>
    up((d) => {
      if (!Array.isArray(d.src)) d.src = [];
      for (let k = 0; k < i; k++) if (d.src[k] === undefined) d.src[k] = null;
      d.src[i] = v;
    });
  const setM = (i: number, v: string) =>
    up((d) => {
      if (!Array.isArray(d.srcMemo)) d.srcMemo = [];
      for (let k = 0; k < i; k++) if (typeof d.srcMemo[k] !== "string") d.srcMemo[k] = "";
      d.srcMemo[i] = v;
    });
  return (
    <Two>
      <div>
        {SOURCES14.map((x, i) => (
          <div key={x[0]} style={{ padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
            <div className="q" style={{ padding: 0 }}>
              <span className="t">
                <b>{x[0]}</b>
              </span>
              <Seg name={x[0]} opts={SRC_OPTS} value={src[i]} cls="tri" onChange={(v) => setV(i, +v)} />
            </div>
            <p className="small muted" style={{ margin: "2px 0 6px" }}>
              {x[1]}
            </p>
            <input
              aria-label={x[0] + " 메모"}
              placeholder="확인한 자료와 거기서 본 것"
              value={memo[i] || ""}
              onChange={(e) => setM(i, e.target.value)}
              style={{ width: "100%", border: "1px solid var(--line)", borderRadius: 6, padding: "4px 8px", fontSize: 13, background: "var(--sheet)" }}
            />
          </div>
        ))}
      </div>
      <Panel>
        <h4>정보원에서 본 안전</h4>
        {s.pct == null ? (
          <p className="note">정보원을 하나씩 확인하고 거기서 안전이 어떻게 보이는지 고르세요.</p>
        ) : (
          <>
            <Verdict level={pct >= 70 ? "good" : pct >= 40 ? "mid" : "bad"}>
              확인한 정보원 {s.n}/{s.k} · 안전 가시성 {Math.round(pct)}% ·{" "}
              {pct >= 70 ? "공식 자료에 안전이 드러남" : pct >= 40 ? "일부 자료에만 보임" : "공식 자료에서 안전이 보이지 않음"}
            </Verdict>
            <Bars>
              <Bar label="확인한 정보원" pct={(s.n / s.k) * 100} warn={s.n < 4} txt={s.n + "/" + s.k} />
              <Bar label="안전 가시성" pct={pct} warn={pct < 40} txt={Math.round(pct) + "%"} />
            </Bars>
            {s.none.length > 0 && (
              <p className="note">
                <b>안전이 보이지 않는 정보원</b>: {s.none.join(" · ")}
              </p>
            )}
            <p className="note">
              원서(p.24): 조직 안의 현재 안전 인식을 알려면 관찰, 다른 부서와의 논의, 전반적인 사업 환경 조사가 필요하다. 표 1.4는 그
              단서를 주는 정보원의 개요다. 원서는 척도를 두지 않으므로 세 단계 응답과 안전 가시성(70%·40% 구간)은 플랫폼 해석입니다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── 1장 종합 ───────── */
function Summary() {
  const S = useAppState();
  const c = scores(S);
  const items: [string, string, string][] = [
    ["A 인식 설문", c.sv == null ? "—" : c.sv.toFixed(2) + " / 5", c.sv == null ? "" : c.sv >= 3.8 ? "안정" : c.sv >= 3 ? "보통" : "취약"],
    ["B 핵심 신념 격차", "양극단 " + c.ext + " / 6 쟁점", c.ext >= 4 ? "양극화" : c.ext >= 2 ? "일부 갈림" : "같은 언어"],
    ["C 안전 브랜드", c.bp == null ? "—" : Math.round(c.bp) + " / 100", c.bp == null ? "" : c.bp >= 75 ? "선택받음" : c.bp >= 50 ? "알려짐" : "없음"],
    ["D 제2사분면 비중", c.p2 == null ? "—" : Math.round(c.p2) + "%", c.p2 == null ? "" : c.p2 >= 35 ? "예방 중심" : c.p2 >= 20 ? "밀림" : "위기 대응"],
    ["E 온보딩 성격", c.op == null ? "—" : Math.round(c.op) + "%", c.op == null ? "" : c.op >= 70 ? "온보딩" : c.op >= 40 ? "혼합" : "오리엔테이션"],
    [
      "F 정보원 점검",
      c.sr.pct == null ? "—" : "확인 " + c.sr.n + "/" + c.sr.k + " · 가시성 " + Math.round(c.sr.pct) + "%",
      c.sr.pct == null ? "" : c.sr.pct >= 70 ? "드러남" : c.sr.pct >= 40 ? "일부만" : "안 보임",
    ],
  ];
  const weak: string[] = [];
  if (c.sv != null && c.sv < 3) weak.push("인식 설문에서 낮은 영역의 '보이는 방식'을 바꾼다 (사무실 위치·소통 스타일·회신 속도).");
  if (c.ext >= 2) weak.push("양극단 쟁점은 리더십의 언어(생산·이익)로 번역해 다시 제안한다 (표 1.1 처방).");
  if (c.bp != null && c.bp < 50) weak.push("브랜드 점검에서 '아니다'인 항목부터 한 달 단위로 바꾼다 (표 1.2).");
  if (c.p2 != null && c.p2 < 20) weak.push("③사분면 업무를 위임하고 ④를 없애 ②(위험성평가·JHA·비상계획)에 시간을 돌린다.");
  if (c.op != null && c.op < 40) weak.push("신규·전입자 안전교육을 일회성에서 현장 온보딩으로 바꾼다 (표 1.5).");
  if (c.sr.none.length) weak.push("안전이 보이지 않는 정보원(" + c.sr.none.join(", ") + ")부터 안전 기준이나 안건이 들어가도록 리더십과 협의한다 (표 1.4).");
  return (
    <>
      <SummaryTable rows={items} />
      <Rx title="1장 처방 (원서 근거)" items={weak} empty="모든 도구에서 양호합니다. 2장 조직문화 격차분석으로 넘어가세요." />
      <p className="note">
        이 결과는 2장(문화)·3장(네트워크) 진단의 출발점으로 대시보드에 올라갑니다.
        <SampleNote sample={get(S).sample} />
      </p>
    </>
  );
}

export default function Ch1View() {
  return (
    <>
      <ModHead
        pg="CHAPTER 1 · 안전에 대한 인식 정의하기 · 번역본 pp.1–38"
        title="안전 인식 진단"
        steps={[
          ["#ch1-a", "A 인식 설문 (부록 1.3)"],
          ["#ch1-b", "B 핵심 신념 격차 (표 1.1)"],
          ["#ch1-c", "C 안전 브랜드 점검 (표 1.2)"],
          ["#ch1-d", "D 시간관리 매트릭스 (표 1.3)"],
          ["#ch1-e", "E 온보딩 점검 (표 1.5)"],
          ["#ch1-f", "F 정보원 점검 (표 1.4)"],
          ["#ch1-r", "종합"],
          ["#ch1-q", "복습 질문"],
        ]}
      >
        <p>
          1장의 명제는 하나입니다. 안전문화는 시스템을 바꿔서가 아니라 <b>인식을 바꿔서</b> 개선된다. 이 모듈은 원서가
          제시한 서식과 표를 입력 도구로 옮겼습니다. 아래 순서대로 채우면 &quot;우리 기관에서 안전은 어떻게
          보이는가&quot;가 점수와 지도로 나옵니다.
        </p>
      </ModHead>

      <Tool
        id="ch1-a"
        title="A. 안전 전문가 인식 설문"
        src="부록 1.3 · pp.33–34 · 34문항 9영역"
        lead="원서의 자기 평가 문항을 그대로 옮겼습니다. 각 문항을 읽고 지금 우리 기관의 상태에 1~5점을 매기세요. 원서는 점수화 기준을 제시하지 않으므로, 5점 척도와 영역 평균은 이 플랫폼이 붙인 해석 장치입니다."
      >
        <div className="scale-legend">
          <span>1 전혀 그렇지 않다</span>
          <span>2 그렇지 않다</span>
          <span>3 보통</span>
          <span>4 그렇다</span>
          <span>5 매우 그렇다</span>
        </div>
        <Survey />
      </Tool>

      <Tool
        id="ch1-b"
        title="B. 핵심 신념 격차 지도"
        src="표 1.1 · pp.13–14 · 6쌍"
        lead="원서는 안전 측이 인식하는 목표와 리더십이 바라는 목표를 여섯 쌍으로 대비했습니다. 우리 기관의 실제 분위기가 어느 쪽에 가까운지 슬라이더로 표시하세요. 양극단에 몰려 있을수록 '같은 언어를 쓰지 않는' 상태입니다."
      >
        <GapMap />
      </Tool>

      <Tool
        id="ch1-c"
        title="C. 안전 브랜드 점검"
        src="표 1.2 · p.15 · 9항목"
        lead='고딘(2009)의 정의대로 브랜드는 "다른 것 대신 나를 선택하게 만드는 기대와 기억의 집합"입니다. 안전 담당자(또는 안전 부서)가 조직에서 어떤 브랜드인지 9항목으로 점검합니다.'
      >
        <Brand />
      </Tool>

      <Tool
        id="ch1-d"
        title="D. 시간관리 매트릭스"
        src="표 1.3 · 그림 1.10 · pp.21–22 (Covey, 1990; Clear, 2014)"
        lead={
          <>
            지난 한 주 안전 업무를 네 칸에 나눠 넣고 시간을 적으세요. 원서(코비)는 장기 성과가{" "}
            <b>제2사분면(중요하지만 긴급하지 않음)</b>에서 나온다고 봅니다. 위험성평가·작업위험분석·비상계획이 여기에
            속하지만 늘 2순위로 밀립니다.
          </>
        }
      >
        <TimeMatrix />
      </Tool>

      <Tool
        id="ch1-e"
        title="E. 오리엔테이션 vs 온보딩 점검"
        src="부록 1.4 · 표 1.5 · pp.35–36"
        lead="원서는 인식을 바꾸는 출발점으로 신규·전입 인력의 온보딩을 꼽습니다. 우리 기관의 안전 교육이 어느 열에 가까운지 항목마다 고르세요."
      >
        <Onboarding />
      </Tool>

      <Tool
        id="ch1-f"
        title="F. 안전 인식을 파악하는 정보원 점검"
        src="표 1.4 · p.24 · 정보원 8개"
        lead="설문과 느낌만으로는 조직이 안전을 어떻게 보는지 알기 어렵습니다. 원서가 꼽은 여덟 가지 공식 자료를 직접 열어 보고 거기서 안전이 어떻게 드러나는지 기록하세요."
      >
        <Sources />
      </Tool>

      <Tool id="ch1-r" title="1장 종합: 인식 진단 결과" src="A~F 결과를 한 장으로">
        <Summary />
      </Tool>
    </>
  );
}
