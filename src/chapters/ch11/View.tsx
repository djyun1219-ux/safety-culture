"use client";
/** 11장 활동 기반 안전 시스템(ABSS) — 리서치 서브노트를 바탕으로 1~10장과 같은 형식으로 새로 만든 모듈 */
import type { CSSProperties } from "react";
import { update, useAppState } from "@/lib/store";
import {
  Bar,
  Bars,
  ModHead,
  NavLink,
  Panel,
  Rx,
  SampleNote,
  Seg,
  SummaryTable,
  Tool,
  Two,
  Verdict,
  useToast,
  type Level,
} from "@/components/ui";
import {
  ABSS6,
  DAILY11,
  DAILY11_HEAD,
  DAYS11,
  DUTY11,
  EQ11_GEN,
  EQ11_HEAD,
  EQ11_ITEM,
  EQ11_NOTE,
  FIG11_1,
  INV11_ACT,
  INV11_CA,
  INV11_COND,
  INV11_QA,
  INV11_START,
  INV11_TALK,
  INV11_TOOLS,
  INV11_TREE,
  INV11_TYPE,
  KPI11_1,
  KPI11_3,
  LEADLAG11,
  LOOP11,
  RANK11,
  TIP11,
  WEEK11,
  WEEK11_YN,
} from "./data";
import { absA, absB, absC, absD, absE, absF, cnt, get, lvRun, rankCnt, scores, type Ch11State, type Kpi3 } from "./logic";
import { BLANK } from "./sample";

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

/** 빠진 칸을 BLANK로 채운 뒤 고친다 (예전 저장값·자리표시 상태 대비) */
const prep = (d: Ch11State) => {
  const b = clone(BLANK) as Ch11State;
  const o = d as unknown as Record<string, unknown>;
  for (const k of Object.keys(b) as (keyof Ch11State)[]) {
    if (k === "sample") continue;
    if (o[k] == null) o[k] = b[k];
  }
  d.hd = { ...b.hd, ...d.hd };
  d.eq = { ...b.eq, ...d.eq };
  d.inv = { ...b.inv, ...d.inv };
  for (const k of ["start", "talk", "tree", "cond", "act", "type", "ca", "qa"] as const) if (!d.inv[k]) d.inv[k] = [];
  for (const k of ["gen", "it", "cm"] as const) if (!d.eq[k]) d.eq[k] = [];
};
const up = (fn: (d: Ch11State) => void, keepSample?: boolean) =>
  update(
    "ch11",
    (d: Ch11State) => {
      prep(d);
      fn(d);
    },
    keepSample ? { keepSample: true } : undefined,
  );
/** 2차원 배열의 행을 보장한다 */
function row<T>(a: T[][], i: number): T[] {
  if (!a[i]) a[i] = [];
  return a[i];
}

const YN: [number, string][] = [
  [1, "예"],
  [0, "아니오"],
];
const EL3: [number, string][] = [
  [0, "없음"],
  [1, "일부·비정기"],
  [2, "정해진 주기로 운영"],
];
const TIP3: [number, string][] = [
  [0, "안 함"],
  [1, "가끔"],
  [2, "늘 함"],
];
const R123: [number, string][] = [
  [1, "1"],
  [2, "2"],
  [3, "3"],
];
const KSEG: [number, string][] = [
  [0, "—"],
  [1, "선행"],
  [2, "후행"],
];
const fieldStyle: CSSProperties = {
  width: "100%",
  border: "1px solid var(--line)",
  borderRadius: 6,
  padding: "6px 9px",
  background: "var(--sheet)",
};
const cellStyle: CSSProperties = { ...fieldStyle, padding: "4px 6px", minWidth: 84, fontSize: 12.5 };
const today = () => {
  const d = new Date(),
    pad = (n: number) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
};
const lv = (p: number, hi: number, mid: number): Level => (p >= hi ? "good" : p >= mid ? "mid" : "bad");

/* ───────── A. ABSS 6요소 ───────── */
function Elements() {
  const st = get(useAppState());
  const a = absA(st);
  return (
    <Two>
      <div>
        <div className="cat">
          <h4>
            ABSS 구성 요소 (p.222) <span className="cnt">{a.el.n}/6</span>
          </h4>
          {ABSS6.map((x, i) => (
            <div className="q" key={i}>
              <span className="t small">{i + 1 + ". " + x}</span>
              <Seg name={x} opts={EL3} value={st.el[i]} cls="tri" onChange={(v) => up((d) => void (d.el[i] = +v))} />
            </div>
          ))}
        </div>
        <div className="cat">
          <h4>
            그림 11.1 정보 고리 (p.221) <span className="cnt">{a.lp.n}/{LOOP11.length}</span>
          </h4>
          <p className="small muted">다섯 활동(2분 근무 전 점검·주간 회의·월간 회의·기계별 점검표·현장 순회)의 결과가 아래 고리를 실제로 지나가는지 표시하세요.</p>
          {LOOP11.map((x, i) => (
            <div className="q" key={i}>
              <span className="t small">{i + 1 + ". " + x}</span>
              <Seg name={x} opts={YN} value={st.loop[i]} onChange={(v) => up((d) => void (d.loop[i] = +v))} />
            </div>
          ))}
        </div>
        <details className="small" style={{ marginTop: 8 }}>
          <summary>그림 11.1 ABSS 프로세스 개요 (노트의 그림 설명, p.221)</summary>
          <ul>
            {FIG11_1.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </details>
      </div>
      <Panel>
        <h4>판정</h4>
        {!a.el.n && !a.lp.n ? (
          <p className="note">요소마다 운영 상태를 고르세요.</p>
        ) : (
          <>
            {a.el.n > 0 && (
              <Verdict level={lvRun(a.run)}>
                {a.run + "/6 정해진 주기로 운영 · " + (a.run >= 5 ? "ABSS가 돌아가고 있음" : a.run >= 3 ? "일부 요소만 정기 운영" : "활동이 비정기적")}
              </Verdict>
            )}
            <Bars>
              {ABSS6.map((x, i) => {
                const v = st.el[i];
                return (
                  <Bar
                    key={i}
                    label={x.split(/[:—]/)[0].trim()}
                    pct={v == null ? 0 : (v / 2) * 100}
                    warn={v === 0}
                    txt={v == null ? "—" : ["없음", "일부", "운영"][v]}
                  />
                );
              })}
            </Bars>
            {a.lp.n > 0 && (
              <p className="small">
                {a.brk == null ? (
                  <>정보 고리: 표시한 단계에서 끊긴 곳이 없습니다.</>
                ) : (
                  <>
                    정보 고리가 끊긴 지점: <b>{LOOP11[a.brk]}</b>
                  </>
                )}
              </p>
            )}
            {a.none.length > 0 && (
              <p className="small">
                없는 요소: <b>{a.none.join(" / ")}</b>
              </p>
            )}
            <p className="note">
              원서(p.222): ABSS는 정해진 시간·날짜·장소에서 예외 없이 매일·매주·매월 수행하는 핵심 활동으로 직접 소통한다. 요약(p.238)의
              구성 요소는 회의 3종·일대일·현장 순회·기계/장비별 점검 목록·후속 조치 팀·성과 지표다. 판정 구간(5개 이상 양호, 3개 이상
              보통)은 플랫폼 해석입니다. 후속 조치 팀은 8장 F 소위원회 배치와, 소통 고리는 3장 네트워크 맵과 연결됩니다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── B. 직급별 최소 활동·책임 ───────── */
function Duties() {
  const st = get(useAppState());
  const b = absB(st);
  const r = Math.min(Math.max(0, st.rank), RANK11.length - 1);
  const R = RANK11[r];
  const rc = rankCnt(st, r);
  const miss = R.a.filter((_, i) => (st.rk[r] || [])[i] === 0);
  return (
    <Two>
      <div>
        <div className="cat">
          <h4>그림 11.4 직급별 ABSS 활동 (pp.228–230)</h4>
          <Seg
            name="직급"
            opts={RANK11.map((x, i) => [i, x.r] as const)}
            value={r}
            onChange={(v) => up((d) => void (d.rank = +v), true)}
          />
          <p className="small muted" style={{ marginTop: 6 }}>
            주기: {R.f}
          </p>
          {R.a.map((x, i) => (
            <div className="q" key={i}>
              <span className="t small">{i + 1 + ". " + x}</span>
              <Seg name={x} opts={YN} value={(st.rk[r] || [])[i]} onChange={(v) => up((d) => void (row(d.rk, r)[i] = +v))} />
            </div>
          ))}
        </div>
        {DUTY11.map((g, gi) => {
          const c = cnt(st.duty[gi] || [], g.items.length);
          return (
            <div className="cat" key={g.g}>
              <h4>
                부록 11.2 · {g.g}{" "}
                <span className="cnt">
                  {c.n}/{g.items.length}
                </span>
              </h4>
              {g.items.map((x, i) => (
                <div className="q" key={i}>
                  <span className="t small">{x}</span>
                  <Seg name={x} opts={YN} value={(st.duty[gi] || [])[i]} onChange={(v) => up((d) => void (row(d.duty, gi)[i] = +v))} />
                </div>
              ))}
            </div>
          );
        })}
        <div className="cat">
          <h4>
            ABSS 도입·활용을 개선하는 요령 (p.234) <span className="cnt">{b.tip.n}/5</span>
          </h4>
          {TIP11.map((x, i) => {
            const [h, ...rest] = x.split(" — ");
            return (
              <div className="q" key={i}>
                <span className="t small">
                  <b>{i + 1 + ". " + h}</b>
                  {rest.length > 0 && (
                    <>
                      <br />
                      <span className="muted">{rest.join(" — ")}</span>
                    </>
                  )}
                </span>
                <Seg name={h} opts={TIP3} value={st.tip[i]} cls="tri" onChange={(v) => up((d) => void (d.tip[i] = +v))} />
              </div>
            );
          })}
        </div>
      </div>
      <Panel>
        <h4>판정</h4>
        {!b.duty && !b.rk.n && !b.tip.n ? (
          <p className="note">직급을 고르고 활동·책임 이행에 답하세요.</p>
        ) : (
          <>
            {b.duty ? (
              <Verdict level={lv(b.duty.p, 75, 50)}>
                {"부록 11.2 이행 " + b.duty.g + "/" + b.duty.n + " · " + Math.round(b.duty.p) + "% · " + (b.duty.p >= 75 ? "책임 이행 정착" : b.duty.p >= 50 ? "일부 이행" : "책임이 문서에만 있음")}
              </Verdict>
            ) : (
              <p className="small">부록 11.2 문항에 답하면 이행률이 나옵니다.</p>
            )}
            <Bars>
              {RANK11.map((x, i) => {
                const k = rankCnt(st, i);
                return <Bar key={x.r} label={x.r + " 최소 활동"} pct={k.n ? (k.g / x.a.length) * 100 : 0} warn={k.n > 0 && k.g / x.a.length < 0.5} txt={k.n ? k.g + "/" + x.a.length : "—"} />;
              })}
              {DUTY11.map((g, gi) => {
                const c = cnt(st.duty[gi] || [], g.items.length);
                return <Bar key={g.g} label={g.g.replace(/ — .*/, "")} pct={c.n ? (c.g / c.n) * 100 : 0} warn={c.n > 0 && c.g / c.n < 0.5} txt={c.n ? c.g + "/" + c.n : "—"} />;
              })}
              {b.tip.n > 0 && <Bar label="도입·활용 요령" pct={b.tip.p} warn={b.tip.p < 50} txt={Math.round(b.tip.p) + "%"} />}
            </Bars>
            {rc.n > 0 && miss.length > 0 && (
              <>
                <p className="note">
                  <b>{R.r} — 하지 않은 활동</b>
                </p>
                <ul className="small">
                  {miss.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </>
            )}
            <p className="note">
              원서에 있는 최소 기준은 항목별 횟수뿐입니다: 매월 최소 5명과 일대일(중간 관리자·고위 경영진), 분기당 최소 한 번 안전 순찰(고위
              경영진), 점검 목록 무작위 5건(현장 안전 전문가), 교대당 최소 2–3회 현장 관찰·긍정적 접촉 ≥ 징계 조치(리더, 부록 11.2). 이행률
              구간(75%·50%)은 플랫폼 해석입니다. 중간 관리자의 교대 근무 검토 참석은 번역본 &quot;매일&quot;이 아니라 원서상 <b>매월</b>
              1회입니다(원서 p.229 확인). 7장 C 계층별 책임 체크리스트와 함께 보세요.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── C. 리더십 활동 일지 ───────── */
function Journal() {
  const st = get(useAppState());
  const c = absC(st);
  const heads: [keyof Ch11State["hd"], string][] = [
    ["m", "월"],
    ["d", "보고서 작성일"],
    ["dept", "부서"],
    ["name", "리더십 팀 구성원 이름"],
  ];
  return (
    <>
      <div className="addrow custom" style={{ "--cols": "repeat(4,minmax(0,1fr))" } as React.CSSProperties} aria-label={DAILY11_HEAD}>
        {heads.map(([k, l]) => (
          <input key={k} placeholder={l} aria-label={l} value={st.hd[k]} onChange={(e) => up((d) => void (d.hd[k] = e.target.value))} />
        ))}
      </div>
      <h4>부록 11.4 일일 리더십 팀 활동 보고서 (p.251)</h4>
      <div className="tbl">
        <table>
          <thead>
            <tr>
              <th>활동</th>
              {DAYS11.map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DAILY11.map((x, r) => (
              <tr key={r}>
                <td className="small">{x}</td>
                {DAYS11.map((dname, j) => (
                  <td key={j}>
                    <input
                      style={cellStyle}
                      aria-label={x + " " + dname}
                      value={(st.log[r] || [])[j] || ""}
                      onChange={(e) => up((d) => void (row(d.log, r)[j] = e.target.value))}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Two>
        <div>
          <h4>부록 11.6 주간 요약 및 리더십 활동 보고서 (pp.253–254)</h4>
          <p className="small muted">첫 칸(월 · 보고서 작성일 · 부서 · 리더십 팀 구성원 이름)은 위 머리 칸과 같습니다.</p>
          {WEEK11.map((q, i) =>
            i === 0 ? null : (
              <label className="small" style={{ display: "block", marginBottom: 8 }} key={i}>
                <b>{i + ". "}</b>
                {q}
                {WEEK11_YN.includes(i) && (
                  <span style={{ display: "block", margin: "4px 0" }}>
                    <Seg name={q} opts={YN} value={st.wkyn[i]} onChange={(v) => up((d) => void (d.wkyn[i] = +v))} />
                  </span>
                )}
                <textarea rows={1} style={{ ...fieldStyle, marginTop: 3 }} value={st.wk[i] || ""} onChange={(e) => up((d) => void (d.wk[i] = e.target.value))} />
              </label>
            ),
          )}
        </div>
        <Panel>
          <h4>판정</h4>
          {c.pct == null && !c.wk ? (
            <p className="note">일지 칸이나 주간 질문을 채우세요.</p>
          ) : (
            <>
              {c.pct != null && (
                <Verdict level={lv(c.pct, 70, 40)}>
                  {"주간 활동 칸 " + c.f + "/" + c.total + " · " + Math.round(c.pct) + "% · " + (c.pct >= 70 ? "활동이 매일 이어짐" : c.pct >= 40 ? "평일 일부만 기록" : "활동이 드묾")}
                </Verdict>
              )}
              <Bars>
                {DAILY11.map((x, r) => (
                  <Bar key={r} label={x.split(" — ")[0]} pct={(c.rows[r] / 7) * 100} warn={c.rows[r] === 0} txt={c.rows[r] + "/7"} />
                ))}
                <Bar label="주간 질문 답변" pct={(c.wk / 10) * 100} warn={c.wk < 5} txt={c.wk + "/10"} />
              </Bars>
              {c.miss.length > 0 && (
                <p className="small">
                  이번 주 한 번도 하지 않은 활동: <b>{c.miss.map((x) => x.split(" — ")[0]).join(" / ")}</b>
                </p>
              )}
              {c.late && (
                <p className="small">
                  <span className="code rc3">!</span>사고·아차사고·손실 사건 조사 보고서가 24시간 이내에 제출되지 않았습니다 — 원서 기준(부록
                  11.6)입니다.
                </p>
              )}
              {c.stop === 0 && (
                <p className="small">
                  <span className="code rc2">!</span>위험 지침 카드로 심각한 위험이 확인됐는데 활동을 중단하지 않았습니다 — 9장 표 9.7 등급 3
                  조치와 맞지 않습니다.
                </p>
              )}
              <p className="note">
                원서가 정한 시한은 &quot;24시간 이내 보고&quot;(부록 11.6) 하나입니다. 칸 채움 구간(70%·40%)은 플랫폼 해석입니다. 근무 전 점검은
                매일 같은 시간·장소에서 열어야 습관과 책임감이 생긴다(p.224). 미해결 실행 계획은 6장 F 실행계획 서식으로 이어 가세요.
              </p>
            </>
          )}
        </Panel>
      </Two>
    </>
  );
}

/* ───────── D. 기계/장비별 일일 점검표 ───────── */
function Equipment() {
  const st = get(useAppState());
  const toast = useToast();
  const e = absD(st);
  const add = () => {
    if (!e.n) return toast("장비 항목을 먼저 평가하세요");
    up((d) => {
      const memo = EQ11_ITEM.map((_, i) => ((d.eq.it[i] ?? 0) >= 2 && d.eq.cm[i] ? d.eq.cm[i] : ""))
        .filter((x) => x)
        .join(" / ");
      d.eqLog.unshift({ d: today(), eq: (d.eq.eq || "").trim() || "(장비명 없음)", r3: e.r3, r2: e.r2, m: memo });
      d.eq.gen = [];
      d.eq.it = [];
      d.eq.cm = [];
    });
    toast("점검 기록에 추가했습니다");
  };
  const flagged = EQ11_ITEM.map((x, i) => ({ x, v: st.eq.it[i], m: st.eq.cm[i] })).filter((r) => (r.v ?? 0) >= 2);
  return (
    <>
      <Two>
        <div>
          <label className="small" style={{ display: "block", marginBottom: 6 }}>
            {EQ11_HEAD}
            <input style={fieldStyle} value={st.eq.hd} onChange={(ev) => up((d) => void (d.eq.hd = ev.target.value))} />
          </label>
          <label className="small" style={{ display: "block", marginBottom: 6 }}>
            기계/장비
            <input style={fieldStyle} placeholder="예: 공조기 AHU-3" value={st.eq.eq} onChange={(ev) => up((d) => void (d.eq.eq = ev.target.value))} />
          </label>
          <div className="cat">
            <h4>작업자 일반 관찰 (예/아니요)</h4>
            {EQ11_GEN.map((x, i) => (
              <div className="q" key={i}>
                <span className="t small">{x}</span>
                <Seg name={x} opts={YN} value={st.eq.gen[i]} onChange={(v) => up((d) => void (d.eq.gen[i] = +v))} />
              </div>
            ))}
          </div>
          <div className="cat">
            <h4>
              기계/장비별 항목 (1·2·3 평가) <span className="cnt">{e.n}/8</span>
            </h4>
            <div className="scale-legend">
              <span>1 양호 — 9장 등급 1(녹색) 수준</span>
              <span>2 주의 — 등급 2(노란색), 상사와 상의</span>
              <span>3 미흡 — 등급 3(빨간색), 가동 전 감독자 통보</span>
              <span>(척도 정의는 플랫폼 해석)</span>
            </div>
            {EQ11_ITEM.map((x, i) => (
              <div key={i} style={{ padding: "6px 0", borderTop: i ? "1px dashed var(--line)" : undefined }}>
                <div className="q" style={{ padding: 0 }}>
                  <span className="t small">{i + 1 + ". " + x}</span>
                  <Seg name={x} opts={R123} value={st.eq.it[i]} onChange={(v) => up((d) => void (d.eq.it[i] = +v))} />
                </div>
                <input
                  style={{ ...fieldStyle, padding: "4px 8px", fontSize: 12.5, marginTop: 4 }}
                  placeholder="의견"
                  aria-label={x + " 의견"}
                  value={st.eq.cm[i] || ""}
                  onChange={(ev) => up((d) => void (d.eq.cm[i] = ev.target.value))}
                />
              </div>
            ))}
          </div>
          <div style={{ marginTop: 8 }}>
            <button className="btn primary" type="button" onClick={add}>
              점검 기록에 추가
            </button>
          </div>
        </div>
        <Panel>
          <h4>판정</h4>
          {!e.n && !e.gen.n ? (
            <p className="note">장비 항목마다 1·2·3을 고르세요.</p>
          ) : (
            <>
              {e.n > 0 && (
                <Verdict level={e.r3 ? "bad" : e.r2 ? "mid" : "good"}>
                  {e.r3
                    ? "평가 3 " + e.r3 + "개 — 가동 전 직원·감독자 합의 필요"
                    : e.r2
                      ? "평가 2 " + e.r2 + "개 — 위험 지침 카드로 다시 평가"
                      : "평가 3·2 없음 — 점검 완료"}
                </Verdict>
              )}
              <Bars>
                {[1, 2, 3].map((k) => {
                  const n = EQ11_ITEM.filter((_, i) => st.eq.it[i] === k).length;
                  return <Bar key={k} label={"평가 " + k} pct={e.n ? (n / e.n) * 100 : 0} warn={k === 3 && n > 0} txt={n + "개"} />;
                })}
              </Bars>
              {flagged.length > 0 && (
                <ul className="small">
                  {flagged.map((r) => (
                    <li key={r.x}>
                      <span className={"code " + (r.v === 3 ? "rc3" : "rc2")}>{r.v}</span>
                      {r.x}
                      {r.m && <span className="muted"> — {r.m}</span>}
                    </li>
                  ))}
                </ul>
              )}
              {st.eq.gen[1] === 0 && <p className="small">이전 교대의 문제 전달이 없었습니다 — 다교대 인계 항목(p.224)을 확인하세요.</p>}
              <p className="note">
                {EQ11_NOTE} 원서(pp.227–228): 직원이 위험 지침 카드로 허용 기준 미달이라고 판단하면 감독자가 직접 점검하고, 장비 가동 전에 직원과
                관리자가 위험의 성격에 합의한다. 합의하지 못하면 한 단계 상위 관리자에게 이관한다. 등급은{" "}
                <NavLink href="/ch9#ch9-b">9장 B 위험 지침 카드 계산기</NavLink>로 매기세요.
              </p>
            </>
          )}
        </Panel>
      </Two>
      <h4 style={{ marginTop: 14 }}>점검 기록</h4>
      <div className="tbl">
        <table>
          <thead>
            <tr>
              <th>날짜</th>
              <th>기계/장비</th>
              <th>평가 3</th>
              <th>평가 2</th>
              <th>의견</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {st.eqLog.length ? (
              st.eqLog.map((r, i) => (
                <tr key={i}>
                  <td className="mono small">{r.d}</td>
                  <td>{r.eq}</td>
                  <td>
                    <span className={"code " + (r.r3 ? "rc3" : "rc1")}>{r.r3}</span>
                  </td>
                  <td>
                    <span className={"code " + (r.r2 ? "rc2" : "rc1")}>{r.r2}</span>
                  </td>
                  <td className="small">{r.m}</td>
                  <td>
                    <button type="button" className="btn small" onClick={() => up((d) => void d.eqLog.splice(i, 1))}>
                      삭제
                    </button>
                  </td>
                </tr>
              ))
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

/* ───────── E. 사고 조사 ───────── */
function Picks({ list, sel, max, label, onToggle }: { list: string[]; sel: number[]; max?: number; label: string; onToggle: (i: number, on: boolean) => void }) {
  const toast = useToast();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }} role="group" aria-label={label}>
      {list.map((x, i) => {
        const on = sel.includes(i);
        return (
          <label
            key={i}
            className="small"
            style={{
              display: "inline-flex",
              gap: 5,
              alignItems: "center",
              border: "1px solid " + (on ? "var(--gn-green)" : "var(--line)"),
              background: on ? "var(--accent-soft)" : "var(--sheet)",
              borderRadius: 999,
              padding: "2px 10px",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={on}
              onChange={(e) => {
                if (e.target.checked && max && sel.length >= max) return toast("최대 " + max + "개까지 고릅니다");
                onToggle(i, e.target.checked);
              }}
            />
            {x}
          </label>
        );
      })}
    </div>
  );
}
const toggle = (a: number[], i: number, on: boolean) => {
  const k = a.indexOf(i);
  if (on && k < 0) a.push(i);
  if (!on && k >= 0) a.splice(k, 1);
};
function YnList({ list, vals, onSet }: { list: string[]; vals: (number | null | undefined)[]; onSet: (i: number, v: number) => void }) {
  return (
    <>
      {list.map((x, i) => (
        <div className="q" key={i}>
          <span className="t small">{i + 1 + ". " + x}</span>
          <Seg name={x} opts={YN} value={vals[i]} onChange={(v) => onSet(i, +v)} />
        </div>
      ))}
    </>
  );
}

function Investigation() {
  const st = get(useAppState());
  const v = st.inv;
  const e = absE(st);
  const qaMiss = INV11_QA.filter((_, i) => v.qa[i] === 0);
  return (
    <Two>
      <div>
        <label className="small" style={{ display: "block", marginBottom: 6 }}>
          조사 대상 사고
          <input style={fieldStyle} placeholder="예: 2026-11-18 무대 패널 철거 중 손가락 끼임" value={v.title} onChange={(ev) => up((d) => void (d.inv.title = ev.target.value))} />
        </label>
        <div className="cat">
          <h4>
            조사 개시 (언제·어떻게) <span className="cnt">{e.start.n}/7</span>
          </h4>
          <YnList list={INV11_START} vals={v.start} onSet={(i, x) => up((d) => void (d.inv.start[i] = x))} />
        </div>
        <div className="cat">
          <h4>
            부상 직원·목격자 면담 <span className="cnt">{e.talk.n}/9</span>
          </h4>
          <YnList list={INV11_TALK} vals={v.talk} onSet={(i, x) => up((d) => void (d.inv.talk[i] = x))} />
        </div>
        <div className="cat">
          <h4>
            표 11.2 사고 트리 작성 절차 — 근본 원인 파악 <span className="cnt">{e.tree}/10</span>
          </h4>
          {INV11_TREE.map((f, i) => (
            <label className="small" style={{ display: "block", marginBottom: 6 }} key={i}>
              <b>{f.label}</b>
              <input style={{ ...fieldStyle, marginTop: 3 }} placeholder={f.example} value={v.tree[i] || ""} onChange={(ev) => up((d) => void (d.inv.tree[i] = ev.target.value))} />
            </label>
          ))}
        </div>
        <div className="cat">
          <h4>
            표 11.3 기여 조건 (최대 4개 선택) <span className="cnt">{v.cond.length}/4</span>
          </h4>
          <Picks list={INV11_COND} sel={v.cond} max={4} label="표 11.3" onToggle={(i, on) => up((d) => toggle(d.inv.cond, i, on))} />
        </div>
        <div className="cat">
          <h4>
            표 11.4 사고를 유발하거나 기여한 행동 (최대 4개 선택) <span className="cnt">{v.act.length}/4</span>
          </h4>
          <Picks list={INV11_ACT} sel={v.act} max={4} label="표 11.4" onToggle={(i, on) => up((d) => toggle(d.inv.act, i, on))} />
        </div>
        <div className="cat">
          <h4>표 11.5 사고 유형</h4>
          <Picks list={INV11_TYPE} sel={v.type} label="표 11.5" onToggle={(i, on) => up((d) => toggle(d.inv.type, i, on))} />
        </div>
        <div className="cat">
          <h4>
            시정 조치 점검 질문 (Roughton &amp; Crutchfield, 2013) <span className="cnt">{e.ca.n}/12</span>
          </h4>
          <p className="small muted">예 = 이 질문을 검토하고 답을 기록했다.</p>
          <YnList list={INV11_CA} vals={v.ca} onSet={(i, x) => up((d) => void (d.inv.ca[i] = x))} />
        </div>
        <div className="cat">
          <h4>
            승인 전 품질 검토 7가지 <span className="cnt">{e.qa.n}/7</span>
          </h4>
          <YnList list={INV11_QA} vals={v.qa} onSet={(i, x) => up((d) => void (d.inv.qa[i] = x))} />
        </div>
      </div>
      <Panel>
        <h4>판정</h4>
        {!e.any ? (
          <p className="note">조사 단계별로 체크하고 표 11.2를 채우세요.</p>
        ) : (
          <>
            {e.qa.n > 0 ? (
              <Verdict level={e.qa.g === 7 ? "good" : e.qa.g >= 5 ? "mid" : "bad"}>
                {"품질 7항목 " + e.qa.g + "/7 · " + (e.qa.g === 7 ? "승인 가능" : e.qa.g >= 5 ? "보완 후 승인" : "다시 조사")}
              </Verdict>
            ) : (
              <p className="small">{"조사 진행 " + Math.round(e.prog) + "%"}</p>
            )}
            <Bars>
              <Bar label="조사 개시" pct={(e.start.g / 7) * 100} warn={e.start.n > 0 && e.start.g < 5} txt={e.start.g + "/7"} />
              <Bar label="면담" pct={(e.talk.g / 9) * 100} warn={e.talk.n > 0 && e.talk.g < 6} txt={e.talk.g + "/9"} />
              <Bar label="사고 트리 (표 11.2)" pct={e.tree * 10} warn={e.tree < 7} txt={e.tree + "/10"} />
              <Bar label="시정 조치 질문" pct={(e.ca.g / 12) * 100} warn={e.ca.n > 0 && e.ca.g < 8} txt={e.ca.g + "/12"} />
              <Bar label="품질 7항목" pct={(e.qa.g / 7) * 100} warn={e.qa.n > 0 && e.qa.g < 7} txt={e.qa.g + "/7"} />
            </Bars>
            <ul className="small">
              {v.start[1] === 0 && <li>교대 종료 또는 보고 후 24시간 이내 조사 개시가 안 됐습니다 (원서 규칙).</li>}
              {v.qa[0] === 0 && <li>예비 조사 결과가 대략 24시간 이내에 나오지 않았습니다 (원서 규칙).</li>}
              {e.link === 0 && <li>근본 원인마다 시정 조치가 적어도 하나씩 있지 않습니다 (원서 규칙).</li>}
              {e.link == null && <li>근본 원인–시정 조치 연결(시정 조치 질문 1)에 아직 답하지 않았습니다.</li>}
              {qaMiss.length > 0 && <li>승인 전 미충족: {qaMiss.map((x) => x.split(" — ")[0]).join(", ")}</li>}
            </ul>
            <p className="note">
              원서 규칙: 24시간 이내 개시·예비 결과, 근본 원인마다 시정 조치 1개 이상, 표 11.3·11.4는 최대 4개, 승인 전 품질 7항목(부록 11.8). 등급
              구간(7·5)은 플랫폼 해석입니다. 비난이나 과실 규명은 결코 조사 과정의 일부가 되어서는 안 된다(p.238). 분석 도구는 단독이 아니라
              조합해 씁니다(p.264): {INV11_TOOLS.join(" · ")} — 6장 E 프로세스 도구 선택기와 8장 사고 조사 소위원회로 이어집니다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── F. 성과 지표 ───────── */
function Kpi3Row({ gi, i, x, r }: { gi: number; i: number; x: string; r: Kpi3 | null | undefined }) {
  const set = (fn: (o: Kpi3) => void) =>
    up((d) => {
      const a = row(d.kpi3, gi);
      if (!a[i]) a[i] = { k: 0, n: "", p: "", m: "" };
      fn(a[i] as Kpi3);
    });
  return (
    <div style={{ padding: "6px 0", borderTop: "1px dashed var(--line)" }}>
      <div className="q" style={{ padding: 0 }}>
        <span className="t small">{x}</span>
        <Seg name={x} opts={KSEG} value={r?.k ?? 0} onChange={(v) => set((o) => void (o.k = +v))} />
      </div>
      {r && r.k ? (
        <div className="addrow custom" style={{ "--cols": "90px 90px minmax(0,1fr)", margin: "4px 0 0" } as React.CSSProperties}>
          <input placeholder="#" aria-label={x + " #"} value={r.n} onChange={(e) => set((o) => void (o.n = e.target.value))} />
          <input placeholder="%" aria-label={x + " %"} value={r.p} onChange={(e) => set((o) => void (o.p = e.target.value))} />
          <input placeholder="메모" aria-label={x + " 메모"} value={r.m} onChange={(e) => set((o) => void (o.m = e.target.value))} />
        </div>
      ) : null}
    </div>
  );
}

function Indicators() {
  const st = get(useAppState());
  const f = absF(st);
  const groupN = (vals: number[]) => vals.filter((k) => k === 1 || k === 2).length;
  return (
    <Two>
      <div>
        <div className="tbl">
          <table>
            <thead>
              <tr>
                <th>구분</th>
                <th>측정 대상</th>
                <th>쓰임과 한계</th>
              </tr>
            </thead>
            <tbody>
              {LEADLAG11.map((r) => (
                <tr key={r[0]}>
                  <td>
                    <b>{r[0]}</b>
                  </td>
                  <td className="small">{r[1]}</td>
                  <td className="small">{r[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small muted">채택할 지표에 선행/후행을 표시하세요. &quot;—&quot;는 채택하지 않음입니다.</p>
        <h4>부록 11.1 활동·측정 항목 선택표 (pp.240–242)</h4>
        {KPI11_1.map((g, gi) => {
          const vals = (st.kpi1[gi] || []) as number[];
          return (
            <details key={g.g} className="cat" open={gi === 0}>
              <summary className="small">
                <b>{g.g}</b> <span className="muted mono">채택 {groupN(vals)}/{g.items.length}</span>
              </summary>
              {g.items.map((x, i) => (
                <div className="q" key={i}>
                  <span className="t small">{x}</span>
                  <Seg name={x} opts={KSEG} value={vals[i] ?? 0} onChange={(v) => up((d) => void (row(d.kpi1, gi)[i] = +v))} />
                </div>
              ))}
            </details>
          );
        })}
        <h4 style={{ marginTop: 12 }}>부록 11.3 권장 ABSS 지표 기록표 (# · %, pp.248–250)</h4>
        {KPI11_3.map((g, gi) => {
          const rows = st.kpi3[gi] || [];
          const n = rows.filter((r) => r && r.k).length;
          return (
            <details key={g.g} className="cat" open={gi === 0}>
              <summary className="small">
                <b>{g.g}</b> <span className="muted mono">채택 {n}/{g.items.length}</span>
              </summary>
              {g.items.map((x, i) => (
                <Kpi3Row key={i} gi={gi} i={i} x={x} r={rows[i]} />
              ))}
            </details>
          );
        })}
        <p className="small muted">부록 11.1·11.3의 &apos;작업 위험 분석&apos;·&apos;업무 위험 분석&apos;은 번역본 표기이며, 12장 직무재해분석(JHA)과 같습니다.</p>
      </div>
      <Panel>
        <h4>판정</h4>
        {!f.n ? (
          <p className="note">지표를 채택하고 선행/후행을 표시하세요.</p>
        ) : (
          <>
            <Verdict level={(f.p ?? 0) > 50 ? "good" : (f.p ?? 0) >= 30 ? "mid" : "bad"}>
              {"선행 지표 " + f.lead + "/" + f.n + " · " + Math.round(f.p ?? 0) + "% · " + ((f.p ?? 0) > 50 ? "대부분 선행 지표" : (f.p ?? 0) >= 30 ? "후행 지표에 기울어 있음" : "결과(손실) 지표 중심")}
            </Verdict>
            <Bars>
              <Bar label="선행 지표 비중" pct={f.p ?? 0} warn={(f.p ?? 0) <= 50} txt={Math.round(f.p ?? 0) + "%"} />
              <Bar label="후행 지표" pct={(f.lag / f.n) * 100} warn={false} txt={f.lag + "개"} />
              <Bar label="11.3 값 기록" pct={f.n ? (f.rec / f.n) * 100 : 0} warn={false} txt={f.rec + "개"} />
            </Bars>
            <p className="note">
              원서(p.234, Agnew &amp; Daniels 2011 인용): 대부분의 측정 지표는 모든 직원의 선제적 활동에 초점을 맞춘 선행 지표여야 한다.
              &quot;대부분&quot;을 50% 초과로 읽은 것과 30% 구간은 플랫폼 해석입니다. 지표는 생략된 활동·보고서의 철저성·시정 조치의 효과성 같은 책임
              이행의 미비점을 보여 준다(pp.234–235). 4장 D SMART 점검·7장 E 성과에 대한 결과와 연결됩니다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── 11장 종합 ───────── */
function Summary() {
  const S = useAppState();
  const st = get(S);
  const c = scores(S);
  const a = absA(st);
  const cc = absC(st);
  const items: [string, string, string][] = [
    ["A ABSS 6요소 운영", c.elN ? c.run + "/6" : "—", c.elN ? (c.run >= 5 ? "운영" : c.run >= 3 ? "일부" : "비정기") : ""],
    ["B 부록 11.2 책임 이행", c.duty ? Math.round(c.duty.p) + "% (" + c.duty.g + "/" + c.duty.n + ")" : "—", c.duty ? (c.duty.p >= 75 ? "정착" : c.duty.p >= 50 ? "일부" : "미흡") : ""],
    ["C 리더십 활동 일지", c.fill == null && !c.wk ? "—" : (c.fill == null ? "—" : Math.round(c.fill) + "%") + " · 주간 " + c.wk + "/10", c.fill == null ? (c.wk ? "주간 질문만" : "") : c.fill >= 70 ? "매일" : c.fill >= 40 ? "일부" : "드묾"],
    [
      "D 기계/장비별 점검",
      c.eq.n ? "평가 3: " + c.eq.r3 + " · 평가 2: " + c.eq.r2 : c.eqLog ? "기록 " + c.eqLog + "건" : "—",
      c.eq.n ? (c.eq.r3 ? "가동 전 합의" : c.eq.r2 ? "재평가" : "양호") : "",
    ],
    ["E 사고 조사 품질", c.qa.n ? c.qa.g + "/7" : "—", c.qa.n ? (c.qa.g === 7 ? "승인 가능" : c.qa.g >= 5 ? "보완" : "재조사") : ""],
    ["F 선행 지표 비중", c.lead.p == null ? "—" : Math.round(c.lead.p) + "%", c.lead.p == null ? "" : c.lead.p > 50 ? "대부분 선행" : "후행 편중"],
  ];
  const rx: string[] = [];
  if (a.brk != null)
    rx.push(
      "정보 고리가 '" +
        LOOP11[a.brk].split(" — ").pop() +
        "'에서 끊겼다: 기록된 정보가 후속 조치 팀으로 가고, 실행 계획이 일대일 소통으로 되돌아와야 한다(그림 11.1, p.221). 후속 조치 팀은 위험 지침 카드로 작업 지시 우선순위를 정하고 요청 직원과 함께 완료를 확인한다(p.228).",
    );
  if (st.el[5] === 0 || (c.lead.p != null && c.lead.p <= 50))
    rx.push("성과 지표는 부록 11.3에서 선행 지표부터 고른다 — 대부분의 지표는 직원이 매일 하는 예방 활동을 추적해야 한다(p.234).");
  if (c.elN && c.run < 5) rx.push("비정기 요소는 정해진 시간·날짜·장소를 달력에 고정한다 — ABSS는 예외 없이 매일·매주·매월 수행하는 활동이다(p.222).");
  if (c.duty && c.duty.p < 75)
    rx.push("부록 11.2에서 '아니오'인 책임을 개인 성과 평가에 반영한다(안전 위원회: 개별 책임을 성과 평가에 반영, pp.242–247) — 7장 C 계층별 책임 체크리스트와 함께.");
  if (st.tip.some((v) => v === 0))
    rx.push(
      "요령 중 '안 함': " +
        TIP11.filter((_, i) => st.tip[i] === 0)
          .map((x) => x.split(" — ")[0])
          .join(" / ") +
        " (p.234).",
    );
  if (cc.miss.length) rx.push("부록 11.4에서 한 주 동안 빈 활동(" + cc.miss.map((x) => x.split(" — ")[0]).join(", ") + ")을 다음 주 일정에 넣는다.");
  if (c.late) rx.push("모든 사고·아차사고·손실 사건 조사 보고서는 24시간 이내에 작성·제출한다(부록 11.6).");
  if (c.eq.r3)
    rx.push("장비 평가 3 항목: 가동 전 직원과 관리자가 위험에 합의하고, 합의하지 못하면 한 단계 상위 관리자에게 이관한다(pp.227–228) — 9장 B 카드로 등급을 다시 매긴다.");
  if (c.qa.n && c.qa.g < 7) rx.push("사고 조사는 승인 전 품질 7항목을 모두 갖춘 뒤 서명한다(부록 11.8).");
  if (c.link === 0) rx.push("근본 원인마다 시정 조치를 적어도 하나씩 연결한다(부록 11.8 시정 조치 점검 질문 1).");
  return (
    <>
      <SummaryTable rows={items} />
      <Rx title="11장 처방 (원서 근거)" items={rx} empty="모든 도구에서 양호합니다. 12장 직무재해분석(JHA)으로 넘어가세요." />
      <p className="note">
        요약(p.238): ABSS의 장점은 각 감독자의 경험과 책임 영역을 활용해 직원과 논의할 안전 정보를 만든다는 점이며, 성공하려면 대인 관계 능력이
        필요하다. 판정 구간은 모두 플랫폼 해석이고, 원서 기준은 항목별 횟수·24시간 시한·최대 선택 수·품질 7항목입니다.
        <SampleNote sample={st.sample} />
      </p>
    </>
  );
}

export default function Ch11View() {
  return (
    <>
      <ModHead
        pg="CHAPTER 11 · 활동 기반 안전 시스템 개발 · 번역본 pp.219–295"
        title="활동 기반 안전 시스템(ABSS)"
        steps={[
          ["#ch11-a", "A ABSS 6요소 운영 진단 (그림 11.1)"],
          ["#ch11-b", "B 직급별 최소 활동·책임 (그림 11.4·부록 11.2)"],
          ["#ch11-c", "C 리더십 활동 일지 (부록 11.4·11.6)"],
          ["#ch11-d", "D 기계/장비별 일일 점검표 (부록 11.7)"],
          ["#ch11-e", "E 사고 조사 진행·품질 (부록 11.8)"],
          ["#ch11-f", "F 성과 지표·선행 지표 비중 (부록 11.1·11.3)"],
          ["#ch11-r", "종합"],
          ["#ch11-q", "복습 질문"],
        ]}
      >
        <p>
          11장의 명제: 정해진 시간·장소에서 정해진 안전 활동을 빠짐없이 하고 그 이행을 <b>선행 지표</b>로 측정해, 위에서 아래로만 흐르던 안전 메시지를
          양방향 소통으로 바꾼다. 후반부는 사실 기반·비난 배제의 사고 조사 지침입니다. 이 모듈은 ABSS 구성 요소와 부록 양식을 점검 도구로 옮겼습니다.
        </p>
        <p className="small muted">
          쪽 번호는 번역본 기준입니다(본문 쪽수는 원서와 같고 부록은 번역본 PDF 기준). 원서 대조: 원서 11장은 pp.219–288이고 12장은 p.289에서 시작해 겹치지 않습니다. 번역본 11장 PDF는 번역으로 분량이 늘어 인쇄 쪽 번호가 p.295까지 이어집니다.
          부록 11.9 부상 관리 키트(Grab N Go)는 이 모듈에 넣지 않았습니다. 인체공학 점수는 9장 C를 쓰세요.
        </p>
      </ModHead>

      <Tool
        id="ch11-a"
        title="A. ABSS 6요소 운영 진단"
        src="ABSS 구성 요소 (p.222) · 그림 11.1 ABSS 프로세스 개요 (p.221) · 3단계"
        lead="원서가 꼽은 ABSS 구성 요소 여섯 가지가 우리 기관에서 정해진 주기로 돌아가는지 고르고, 그림 11.1의 정보 고리(기록 → 일대일·후속 조치 팀 → 실행 계획 → 일대일)가 어디서 끊기는지 표시하세요."
      >
        <Elements />
      </Tool>

      <Tool
        id="ch11-b"
        title="B. 직급별 최소 활동·책임 이행 점검"
        src="그림 11.4 직급별 수행 활동 개요 및 빈도 (pp.228–230) · 부록 11.2 의무 및 책임 (pp.242–247) · 필수 팁 5 (p.234)"
        lead="ABSS는 모든 리더십 수준에 특정 활동의 책임을 할당한다. 직급을 골라 그 직급의 최소 활동을 했는지, 부록 11.2의 의무·책임 38문항을 이행하는지 답하세요."
      >
        <Duties />
      </Tool>

      <Tool
        id="ch11-c"
        title="C. 리더십 활동 일지 (일일·주간)"
        src="부록 11.4 일일 리더십 팀 활동 보고서 (p.251) · 부록 11.6 주간 요약 및 리더십 활동 보고서 (pp.253–254)"
        lead="리더십 팀 구성원 한 명의 한 주를 기록합니다. 칸마다 그날의 주제·직원 이름·구역·장비·회의·교육을 적고, 주말에 주간 질문에 답하세요."
      >
        <Journal />
      </Tool>

      <Tool
        id="ch11-d"
        title="D. 기계/장비별 일일 점검표"
        src="부록 11.7 작업자 일반 관찰·기계/장비별 일일 점검 체크리스트 (p.255) · 그림 11.3 · pp.226–228"
        lead="매 교대 가동 전 사용자가 장비의 중요한 재해요인을 짧게 확인하는 참조 자료입니다(유지보수 체크리스트가 아니다, p.226). 장비 하나를 골라 오늘 점검하세요."
      >
        <Equipment />
      </Tool>

      <Tool
        id="ch11-e"
        title="E. 사고 조사 진행·품질 점검"
        src="부록 11.8 기본 사고 조사 지침 프레임워크 (pp.255–265) · 표 11.2~11.5 · 시정 조치 점검 질문 · 품질 검토 7가지"
        lead="사고 한 건을 골라 조사 개시부터 승인까지 원서 지침 항목대로 점검합니다. 사실은 인격·개인 책임과 무관하게, 의견·추측·소문 없이 적습니다."
      >
        <Investigation />
      </Tool>

      <Tool
        id="ch11-f"
        title="F. 성과 지표 설계·선행 지표 비중"
        src="부록 11.1 활동·측정 항목 정의 (pp.240–242) · 부록 11.3 권장 ABSS 지표 (pp.248–250) · 21절 (pp.234–235)"
        lead="부록 11.1·11.3에서 우리 기관이 쓸 지표를 채택하고 선행/후행을 표시하세요. 부록 11.3 지표는 # (건수)와 % (비율)도 기록합니다."
      >
        <Indicators />
      </Tool>

      <Tool id="ch11-r" title="11장 종합: ABSS 진단 결과" src="A~F 결과를 한 장으로">
        <Summary />
      </Tool>
    </>
  );
}
