"use client";
/** 15장 안전관리시스템을 위한 큐레이션 — 서브노트 기반 신규 모듈 (도구 A~F + 종합) */
import { useState } from "react";
import { update, useAppState } from "@/lib/store";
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
import {
  ACT,
  A_BASIS,
  B_CRITERIA,
  B_OBS2,
  B_OBSOLETE,
  CRIT,
  CYCLE,
  C_AREAS,
  C_PRE,
  C_WHY,
  D1,
  D2,
  E_BASIS,
  FIG154_FLOW,
  FIG154_TOOLS,
  F_BASIS,
  GROUPS,
  K01,
  OBS1_PROBLEM,
  OBS1_SITUATION,
  Q7,
  TITLE_EN,
  TITLE_PRINTED,
} from "./data";
import {
  bizDays,
  cwStats,
  docMet,
  docStats,
  get,
  lvMed,
  norm,
  planStats,
  qaStats,
  qaVerdict,
  reqStats,
  scores,
  type Ch15State,
} from "./logic";

const up = (fn: (d: Ch15State) => void) =>
  update("ch15", (d) => {
    norm(d);
    fn(d);
  });
const fieldStyle = {
  width: "100%",
  border: "1px solid var(--line)",
  borderRadius: 6,
  padding: "6px 9px",
  background: "var(--sheet)",
} as const;
const pct = (a: number, b: number) => (b ? (a / b) * 100 : 0);
const YN = [
  [1, "O"],
  [0, "X"],
] as const;

/* ───────── A. 쓰기 전 품질 점검 ───────── */
function Quality() {
  const st = get(useAppState());
  const toast = useToast();
  const [name, setName] = useState("");
  const s = qaStats(st);
  const add = () => {
    const n = name.trim();
    if (!n) return toast("자료 이름을 입력하세요");
    up((d) => void d.qa.push({ n, v: Q7.map(() => null) }));
    setName("");
  };
  return (
    <Two>
      <div>
        <div className="addrow g2">
          <input
            placeholder="점검할 자료 (예: 직원이 가져온 기사, 협력사 자료)"
            aria-label="자료 이름"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <button className="btn primary" type="button" onClick={add}>
            자료 추가
          </button>
        </div>
        {!st.qa.length && <p className="note">점검할 자료를 추가하세요.</p>}
        {st.qa.map((q, i) => {
          const v = qaVerdict(q);
          return (
            <div className="cat" key={i}>
              <h4>
                {i + 1}. {q.n}{" "}
                <span className="cnt">{v === "ok" ? "사용 가능" : v === "hold" ? "보류" : "점검 중"}</span>
                <button type="button" className="btn small" onClick={() => up((d) => void d.qa.splice(i, 1))}>
                  삭제
                </button>
              </h4>
              {Q7.map((r, k) => (
                <div className="q" key={k}>
                  <span className="t">
                    {r[3]}{" "}
                    <span className="small muted">
                      {r[2]} · {r[0]}
                    </span>
                  </span>
                  <Seg
                    name={r[2]}
                    opts={[
                      [1, "그렇다"],
                      [0, "아니다"],
                      [2, "모름"],
                    ]}
                    value={q.v[k]}
                    onChange={(x) => up((d) => void (d.qa[i].v[k] = +x))}
                  />
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <Panel>
        <h4>품질 판정</h4>
        {!s.n ? (
          <p className="note">자료를 추가하고 7차원을 점검하면 판정이 나옵니다.</p>
        ) : (
          <>
            <Verdict level={s.hold === 0 && s.ok === s.n ? "good" : s.ok > 0 ? "mid" : "bad"}>
              사용 가능 {s.ok} · 보류 {s.hold} / {s.n}건
            </Verdict>
            <Bars>
              {Q7.map((r, k) => (
                <Bar
                  key={k}
                  label={r[2]}
                  pct={s.dim[k] ?? 0}
                  warn={s.dim[k] != null && (s.dim[k] as number) < 100}
                  txt={s.dim[k] == null ? "—" : Math.round(s.dim[k] as number) + "%"}
                />
              ))}
            </Bars>
            <p className="note">
              막대는 차원마다 &apos;그렇다&apos;로 답한 자료의 비율입니다. 7차원 모두 &apos;그렇다&apos;면 사용 가능, 하나라도
              &apos;아니다·모름&apos;이면 보류(검증 필요)로 보는 판정선은 플랫폼 해석입니다. 원서는 점수 기준 없이 원칙만
              제시합니다.
            </p>
            <p className="note">원서(p.378): {A_BASIS[0]}</p>
            <p className="note">
              원서(p.383): {A_BASIS[1]}
            </p>
          </>
        )}
        <p className="small muted" style={{ marginTop: 8 }}>
          번역 대조: Timeliness는 &apos;적시성&apos;(번역본: 시계열성), Provenance &amp; Reputation의 legitimate는 &apos;정당한
          출처&apos;(번역본: 합법적인가)로 읽습니다.
        </p>
      </Panel>
    </Two>
  );
}

/* ───────── B. 흩어진 안전 문서 대조 대장 ───────── */
function Ledger() {
  const st = get(useAppState());
  const toast = useToast();
  const [n, setN] = useState("");
  const [dept, setDept] = useState("");
  const [date, setDate] = useState("");
  const s = docStats(st);
  const p = pct(s.full, s.n);
  const unreg = st.docs.filter((d) => d.reg === 0);
  const add = () => {
    const t = n.trim();
    if (!t) return toast("문서명을 입력하세요");
    up((d) => void d.docs.push({ n: t, dept: dept.trim(), date, c: [null, null, null], reg: null, act: "" }));
    setN("");
    setDept("");
    setDate("");
  };
  return (
    <>
      <details>
        <summary className="small">관찰 1 · 안전부서가 몰랐던 안전 매뉴얼 (pp.380–381)</summary>
        <p className="small" style={{ margin: "6px 0 2px" }}>
          <b>상황</b>
        </p>
        <ul className="small">
          {OBS1_SITUATION.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <p className="small" style={{ margin: "6px 0 2px" }}>
          <b>문제</b>
        </p>
        <ul className="small">
          {OBS1_PROBLEM.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </details>
      <div className="addrow custom" style={{ "--cols": "minmax(0,2fr) minmax(0,1fr) 150px auto" } as React.CSSProperties}>
        <input
          placeholder="문서명 (예: 신규 직원 오리엔테이션 자료)"
          aria-label="문서명"
          value={n}
          onChange={(e) => setN(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <input placeholder="소관 부서" aria-label="소관 부서" value={dept} onChange={(e) => setDept(e.target.value)} />
        <input type="date" aria-label="최종 수정일" value={date} onChange={(e) => setDate(e.target.value)} />
        <button className="btn primary" type="button" onClick={add}>
          추가
        </button>
      </div>
      <div className="tbl">
        <table>
          <thead>
            <tr>
              <th>문서</th>
              <th>소관 부서</th>
              <th>최종 수정</th>
              {CRIT.map((c) => (
                <th key={c}>{c}</th>
              ))}
              <th>안전 담당 등록</th>
              <th>처리</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {st.docs.length ? (
              st.docs.map((r, i) => (
                <tr key={i}>
                  <td>
                    {r.n} <span className="small muted">{docMet(r)}/3</span>
                  </td>
                  <td className="small">{r.dept}</td>
                  <td className="mono small">{r.date || "—"}</td>
                  {CRIT.map((c, k) => (
                    <td key={c}>
                      <Seg name={r.n + " " + c} opts={YN} value={r.c[k]} cls="tri" onChange={(v) => up((d) => void (d.docs[i].c[k] = +v))} />
                    </td>
                  ))}
                  <td>
                    <Seg
                      name={r.n + " 등록"}
                      opts={[
                        [1, "등록"],
                        [0, "미등록"],
                      ]}
                      value={r.reg}
                      cls="tri"
                      onChange={(v) => up((d) => void (d.docs[i].reg = +v))}
                    />
                  </td>
                  <td>
                    <select
                      aria-label={r.n + " 처리"}
                      value={r.act}
                      onChange={(e) => {
                        const v = e.target.value;
                        up((d) => void (d.docs[i].act = v));
                      }}
                    >
                      <option value="">—</option>
                      {ACT.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button type="button" className="btn small" onClick={() => up((d) => void d.docs.splice(i, 1))}>
                      삭제
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="muted">
                  아직 등록한 문서가 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Panel>
        <h4>대장 판정</h4>
        {!s.n ? (
          <p className="note">부서마다 흩어진 안전 관련 문서를 추가하고 세 기준을 표시하세요.</p>
        ) : (
          <>
            <Verdict level={p >= 80 ? "good" : p >= 50 ? "mid" : "bad"}>
              일관·최신·포괄 모두 충족 {s.full}/{s.n} ({Math.round(p)}%) ·{" "}
              {p >= 80 ? "정합" : p >= 50 ? "부분 정합 — 대조 필요" : "흩어진 상태"}
            </Verdict>
            <Bars>
              {CRIT.map((c, k) => (
                <Bar key={c} label={c} pct={s.crit[k]} warn={s.crit[k] < 50} txt={Math.round(s.crit[k]) + "%"} />
              ))}
              <Bar label="안전 담당 등록" pct={pct(s.reg, s.n)} warn={s.reg < s.n} txt={s.reg + "/" + s.n} />
              <Bar label="통합·폐기 대상" pct={pct(s.drop, s.n)} warn={s.drop > 0} txt={s.drop + "/" + s.n} />
            </Bars>
            {unreg.length > 0 && (
              <>
                <p className="note">
                  <b>안전 담당 대장에 없던 문서</b>
                </p>
                <ul className="small">
                  {unreg.map((d, i) => (
                    <li key={i}>
                      {d.n} ({d.dept || "부서 미기재"})
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p className="note">원서 기준(p.381): {B_CRITERIA[0]}</p>
            <p className="note">{B_CRITERIA[1]} (p.381)</p>
            <p className="note">
              판정선(80%·50%)과 등록률·통합·폐기 비율(노트 KPI K03·K04 산식)은 플랫폼 해석입니다. 처리 판단 참고(p.381):{" "}
              {B_OBSOLETE}
            </p>
            <p className="note">
              관찰 2(p.382): {B_OBS2} 큐레이션은 코비의 &apos;중요하지만 긴급하지 않은&apos; 일이라 밀린다(1장 D 시간관리
              매트릭스와 같은 문헌).
            </p>
          </>
        )}
      </Panel>
    </>
  );
}

/* ───────── C. 큐레이션 시작 전 질문 · Why ───────── */
function Before() {
  const st = get(useAppState());
  const s = cwStats(st);
  const box = (label: string, val: string, onChange: (v: string) => void, id: string, strong?: boolean) => (
    <div style={{ marginBottom: 8 }} key={id}>
      <label htmlFor={id} className="small" style={{ display: "block", marginBottom: 2 }}>
        {strong ? <b>{label}</b> : label}
      </label>
      <textarea id={id} rows={2} style={fieldStyle} value={val} placeholder="우리 기관의 답" onChange={(e) => onChange(e.target.value)} />
    </div>
  );
  return (
    <Two>
      <div>
        <h4>큐레이션을 시작하기 전에 물을 질문 (6)</h4>
        {C_PRE.map((q, i) =>
          box(
            i + 1 + ". " + q,
            st.pre[i] || "",
            (v) => up((d) => void (d.pre[i] = v)),
            "c15pre" + i,
            i === 5,
          ),
        )}
        <h4 style={{ marginTop: 12 }}>Why 질문 (3) · Sinek(2009)</h4>
        {C_WHY.map((q, i) => box(i + 1 + ". " + q, st.why[i] || "", (v) => up((d) => void (d.why[i] = v)), "c15why" + i))}
      </div>
      <Panel>
        <h4>워크시트 판정</h4>
        <Verdict level={s.n === 9 ? "good" : s.n >= 5 ? "mid" : "bad"}>
          {s.n} / 9 답함 · {s.n === 9 ? "출발 준비됨" : s.n >= 5 ? "빈 질문이 남음" : "아직 시작 전"}
        </Verdict>
        <Bars>
          <Bar label="시작 전 질문" pct={pct(s.pre, 6)} warn={s.pre < 6} txt={s.pre + "/6"} />
          <Bar label="Why 질문" pct={pct(s.why, 3)} warn={s.why < 3} txt={s.why + "/3"} />
        </Bars>
        {!s.q6 && (
          <p className="note" style={{ color: "var(--warn)" }}>
            6번(보내는 사람인가, 받는 사람인가)이 비어 있습니다.
          </p>
        )}
        <p className="note">
          서브노트의 해석: 6번 질문이 이 절의 핵심입니다. 콘텐츠는 큐레이터의 노력 증명이 아니라 받는 사람의 필요에서
          출발해야 합니다. 답한 문항 수로 판정하는 방식은 플랫폼 해석입니다.
        </p>
        <p className="note">
          원서(p.382)가 말하는 큐레이션·활용의 세 영역: {C_AREAS.join(" → ")}. 이 질문들의 답은 특정 영역에서 행동을 이끌고
          행동 변화를 돕는 전략을 세우는 데 쓰인다(p.382). 대상 청중과 메시지는 3장 D 안전 메시지 설계기와 이어집니다.
        </p>
      </Panel>
    </Two>
  );
}

/* ───────── D·E 공통: 체크 + 메모 문항 ───────── */
function PlanItems({ items, vals, memos, k }: { items: string[]; vals: (number | null)[]; memos: string[]; k: "d1" | "d2" }) {
  const mk = k === "d1" ? "d1m" : "d2m";
  return (
    <div>
      {items.map((q, i) => (
        <div className="cat" key={i}>
          <div className="q">
            <span className="t">
              {i + 1}. {q}
            </span>
            <Seg
              name={q}
              opts={[
                [1, "답을 정함"],
                [0, "아직"],
              ]}
              value={vals[i]}
              cls="tri"
              onChange={(v) => up((d) => void (d[k][i] = +v))}
            />
          </div>
          <input
            style={{ ...fieldStyle, padding: "4px 8px", fontSize: 13 }}
            aria-label={i + 1 + "번 메모"}
            placeholder="우리 기관의 답 (메모)"
            value={memos[i] || ""}
            onChange={(e) => {
              const v = e.target.value;
              up((d) => void (d[mk][i] = v));
            }}
          />
        </div>
      ))}
    </div>
  );
}

/* ───────── D. 1단계 데이터 요구 평가 ───────── */
function Stage1() {
  const st = get(useAppState());
  const s = planStats(st);
  const p = pct(s.d1, D1.length);
  return (
    <Two>
      <PlanItems items={D1} vals={st.d1} memos={st.d1m} k="d1" />
      <Panel>
        <h4>1단계 판정</h4>
        {!s.d1a ? (
          <p className="note">문항마다 답을 정했는지 표시하세요.</p>
        ) : (
          <>
            <Verdict level={p >= 80 ? "good" : p >= 50 ? "mid" : "bad"}>
              답을 정함 {s.d1}/{D1.length} ({Math.round(p)}%) · {p >= 80 ? "현황 파악 완료" : p >= 50 ? "공백 묶음 있음" : "현황 파악 전"}
            </Verdict>
            <Bars>
              {s.groups
                .filter((g, i) => GROUPS[i].d1.length)
                .map((g) => (
                  <Bar key={g.n} label={g.n} pct={g.d1} warn={g.d1 < 50} txt={g.d1Txt} />
                ))}
            </Bars>
            <p className="note">
              묶음(무엇을 만드나 · 잃으면 어떻게 되나 …)은 서브노트의 분류이고, 판정선(80%·50%)은 플랫폼 해석입니다.
            </p>
          </>
        )}
        <p className="note">
          9번 보존 기간과 17번 공개는 기관의 기록물 관리 규정을 따릅니다. 17번의 &apos;공개(publish)&apos;는 SMS에서는
          &apos;내부 공유·게시&apos;로 읽습니다(노트 해석). 원서 목록은 18문항이며, 출처 한 줄(Adapted from Research Data
          Management Guidance, 2011)은 번역본 p.384로 넘어가 있습니다.
        </p>
      </Panel>
    </Two>
  );
}

/* ───────── E. 2단계 계획 수립 ───────── */
function Stage2() {
  const st = get(useAppState());
  const s = planStats(st);
  const p = pct(s.d2, D2.length);
  return (
    <Two>
      <PlanItems items={D2} vals={st.d2} memos={st.d2m} k="d2" />
      <Panel>
        <h4>2단계 판정</h4>
        {!s.d2a ? (
          <p className="note">문항마다 답을 정했는지 표시하세요.</p>
        ) : (
          <Verdict level={p >= 80 ? "good" : p >= 50 ? "mid" : "bad"}>
            답을 정함 {s.d2}/{D2.length} ({Math.round(p)}%)
          </Verdict>
        )}
        {st.d2[5] !== 1 && (
          <p className="note" style={{ color: "var(--warn)" }}>
            6번 책임자 질문(Rutgers, 2017)에 답이 없습니다. 관찰 2의 &apos;체계와 목적을 잃은 캐비닛&apos;은 &apos;누가&apos;에
            답이 없었던 결과로 볼 수 있습니다(노트 해석).
          </p>
        )}
        <h4 style={{ marginTop: 12 }}>데이터 관리 계획 완성도 (D+E {s.tot}문항)</h4>
        <Verdict level={s.pct >= 80 ? "good" : s.pct >= 50 ? "mid" : "bad"}>
          {s.d1 + s.d2}/{s.tot} ({Math.round(s.pct)}%)
        </Verdict>
        <Bars>
          {s.groups.map((g) => (
            <Bar key={g.n} label={g.n} pct={g.all} warn={g.all < 50} txt={g.allTxt} />
          ))}
        </Bars>
        <p className="note">원서(번역본 p.385): {E_BASIS}</p>
        <p className="note">묶음은 서브노트의 분류(1·2단계 질문 번호 대응), 판정선은 플랫폼 해석입니다.</p>
      </Panel>
    </Two>
  );
}

/* ───────── F. 정보 요청 응답 로그 · 그림 15.4 ───────── */
function Requests() {
  const st = get(useAppState());
  const toast = useToast();
  const [f, setF] = useState({ d: "", who: "", t: "", loc: "전자", ver: "1", out: "", nf: false });
  const s = reqStats(st);
  const add = () => {
    if (!f.d) return toast("요청일을 입력하세요");
    if (!f.t.trim()) return toast("요청 내용을 입력하세요");
    up((d) =>
      void d.req.push({
        d: f.d,
        who: f.who.trim(),
        t: f.t.trim(),
        loc: f.nf ? "" : f.loc,
        ver: f.nf ? null : +f.ver,
        out: f.nf ? "" : f.out,
        nf: f.nf,
      }),
    );
    setF({ d: "", who: "", t: "", loc: "전자", ver: "1", out: "", nf: false });
  };
  const missing = CYCLE.filter((_, i) => st.cyc[i] === 0);
  return (
    <>
      <div className="addrow custom" style={{ "--cols": "140px minmax(0,1fr) minmax(0,2fr) 90px" } as React.CSSProperties}>
        <input type="date" aria-label="요청일" value={f.d} onChange={(e) => setF({ ...f, d: e.target.value })} />
        <input placeholder="요청자 (부서·직위)" aria-label="요청자" value={f.who} onChange={(e) => setF({ ...f, who: e.target.value })} />
        <input placeholder="요청 내용" aria-label="요청 내용" value={f.t} onChange={(e) => setF({ ...f, t: e.target.value })} />
        <select aria-label="찾은 위치" value={f.loc} onChange={(e) => setF({ ...f, loc: e.target.value })}>
          <option value="전자">전자</option>
          <option value="종이">종이</option>
        </select>
      </div>
      <div className="addrow custom" style={{ "--cols": "minmax(0,1fr) 140px minmax(0,1fr) auto", marginTop: -2 } as React.CSSProperties}>
        <select aria-label="A 7차원 검증" value={f.ver} onChange={(e) => setF({ ...f, ver: e.target.value })}>
          <option value="1">A 7차원 검증 후 전달</option>
          <option value="0">검증 없이 전달</option>
        </select>
        <input type="date" aria-label="전달일" value={f.out} onChange={(e) => setF({ ...f, out: e.target.value })} />
        <label className="small" style={{ alignSelf: "center" }}>
          <input type="checkbox" checked={f.nf} onChange={(e) => setF({ ...f, nf: e.target.checked })} /> 못 찾음
        </label>
        <button className="btn primary" type="button" onClick={add}>
          로그 추가
        </button>
      </div>
      <div className="tbl">
        <table>
          <thead>
            <tr>
              <th>요청일</th>
              <th>요청자</th>
              <th>요청 내용</th>
              <th>위치</th>
              <th>검증</th>
              <th>전달일</th>
              <th>업무일</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {st.req.length ? (
              st.req.map((r, i) => {
                const b = bizDays(r.d, r.out);
                return (
                  <tr key={i}>
                    <td className="mono small">{r.d}</td>
                    <td className="small">{r.who}</td>
                    <td>{r.t}</td>
                    <td className="small">{r.loc || "—"}</td>
                    <td className="small">{r.nf ? "—" : r.ver === 1 ? "검증" : r.ver === 0 ? "미검증" : "—"}</td>
                    <td>
                      {r.nf ? (
                        <span className="small muted">—</span>
                      ) : (
                        <input
                          type="date"
                          aria-label="전달일"
                          value={r.out}
                          style={{ border: "1px solid var(--line)", borderRadius: 6, background: "var(--sheet)" }}
                          onChange={(e) => {
                            const v = e.target.value;
                            up((d) => void (d.req[i].out = v));
                          }}
                        />
                      )}
                    </td>
                    <td className="mono small">{r.nf ? <span style={{ color: "var(--warn)" }}>못 찾음</span> : b == null ? "대기" : b}</td>
                    <td>
                      <button type="button" className="btn small" onClick={() => up((d) => void d.req.splice(i, 1))}>
                        삭제
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className="muted">
                  아직 기록이 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Two>
        <div>
          <h4>그림 15.4 연구 계획 수립의 기본 개요 — 우리 기관에 이 단계가 있는가 (번역본 p.386)</h4>
          {CYCLE.map((c, i) => (
            <div className="q" key={i}>
              <span className="t">
                {i + 1}. {c}
              </span>
              <Seg
                name={c}
                opts={[
                  [1, "있음"],
                  [0, "없음"],
                ]}
                value={st.cyc[i]}
                cls="tri"
                onChange={(v) => up((d) => void (d.cyc[i] = +v))}
              />
            </div>
          ))}
          <p className="small muted">흐름: {FIG154_FLOW}</p>
          <p className="small muted">{FIG154_TOOLS}</p>
          <p className="small muted">
            원서 확인: 본문(p.383)은 연구 계획의 기본 개요를 &apos;그림 15.3&apos;이라 하지만 그림 15.3(p.384)은 삽화이고, 단계별
            흐름도와 캡션(Basic Overview of Planning Your Research)은 그림 15.4(p.385)에 있습니다. 원서 자체에서 두 그림의 참조가
            엇갈려 있으며 여기서는 흐름도를 그림 15.4로 적었습니다.
          </p>
        </div>
        <Panel>
          <h4>응답 판정</h4>
          {!s.n ? (
            <p className="note">정보 요청을 기록하면 응답 시간이 나옵니다.</p>
          ) : (
            <>
              <Verdict level={s.med == null ? "bad" : lvMed(s.med)}>
                응답 중앙값 {s.med == null ? "—" : s.med + "업무일"} ·{" "}
                {s.med == null ? "전달 기록 없음" : s.med <= 2 ? "빠르게 찾아 전달" : s.med <= 5 ? "찾는 데 시간이 걸림" : "다시 찾기에 묶여 있음"}
              </Verdict>
              <Bars>
                <Bar label="검증 후 전달" pct={pct(s.ver, s.done)} warn={s.ver < s.done} txt={s.ver + "/" + s.done} />
                <Bar label="못 찾음" pct={pct(s.nf, s.n)} warn={s.nf > 0} txt={s.nf + "/" + s.n} />
                <Bar label="15.4 순환 단계" pct={pct(s.cyc, CYCLE.length)} warn={s.cyc < CYCLE.length} txt={s.cyc + "/" + CYCLE.length} />
              </Bars>
              {s.nf > 0 && (
                <p className="note" style={{ color: "var(--warn)" }}>
                  못 찾은 요청 {s.nf}건. 원서(p.381): &apos;찾을 수 없다면 존재하지 않는 것이다!&apos;
                </p>
              )}
            </>
          )}
          {missing.length > 0 && (
            <p className="note">
              <b>없는 단계:</b> {missing.join(" / ")}
            </p>
          )}
          <p className="note">원서(p.378): {F_BASIS[0]}</p>
          <p className="note">원서(p.381): {F_BASIS[1]}</p>
          <p className="note">
            산식(노트 KPI K01): {K01}. 업무일은 토·일만 뺀 값(공휴일 미반영)이고, 판정선(2·5업무일)은 플랫폼 해석입니다. 원서는
            &apos;가능한 한 빨리&apos;만 말합니다.
          </p>
        </Panel>
      </Two>
    </>
  );
}

/* ───────── 15장 종합 ───────── */
function Summary() {
  const S = useAppState();
  const st = get(S);
  const c = scores(S);
  const fp = pct(c.docs.full, c.docs.n);
  const items: [string, string, string][] = [
    ["A 쓰기 전 품질 점검", c.qa.n ? "사용 가능 " + c.qa.ok + " · 보류 " + c.qa.hold + " / " + c.qa.n : "—", c.qa.n ? (c.qa.hold ? "보류 있음" : c.qa.ok === c.qa.n ? "사용 가능" : "점검 중") : ""],
    ["B 안전 문서 대조 대장", c.docs.n ? c.docs.full + "/" + c.docs.n + " 정합 · 등록 " + c.docs.reg + "/" + c.docs.n : "—", c.docs.n ? (fp >= 80 ? "정합" : fp >= 50 ? "부분 정합" : "흩어짐") : ""],
    ["C 시작 전·Why 질문", c.cw.n + " / 9", c.cw.n === 9 ? "준비됨" : c.cw.n >= 5 ? "빈 질문" : "시작 전"],
    ["D 1단계 데이터 요구", c.plan.d1 + " / " + D1.length, c.plan.d1a ? (pct(c.plan.d1, D1.length) >= 80 ? "파악" : "공백") : ""],
    ["E 2단계 계획 수립", c.plan.d2 + " / " + D2.length, c.plan.d2a ? (pct(c.plan.d2, D2.length) >= 80 ? "수립" : "공백") : ""],
    ["D+E 데이터 관리 계획", Math.round(c.plan.pct) + "%", c.plan.d1a || c.plan.d2a ? (c.plan.pct >= 80 ? "완성" : c.plan.pct >= 50 ? "보완" : "초기") : ""],
    [
      "F 정보 요청 응답",
      c.req.n ? "중앙값 " + (c.req.med == null ? "—" : c.req.med + "업무일") + " · 못 찾음 " + c.req.nf : "—",
      c.req.med == null ? "" : c.req.med <= 2 ? "빠름" : c.req.med <= 5 ? "지연" : "느림",
    ],
  ];
  const rx: string[] = [];
  if (c.qa.hold) rx.push("보류 자료 " + c.qa.hold + "건은 '아니다·모름' 차원을 원 출처까지 거슬러 확인한 뒤에만 쓴다 — 쓰기로 받아들이기 전에 평가한다(p.378), 경험·전문성으로 먼저 검증한다(p.383).");
  if (c.docs.n && fp < 80) rx.push("세 기준을 못 맞춘 문서를 안전정책과 대조해 일관·최신·포괄로 맞춘다 — 흩어진 문서를 모두 모아 확인하는 것이 큐레이션의 과제다(관찰 1, p.381).");
  if (c.docs.n && c.docs.reg < c.docs.n) rx.push("안전 담당 대장에 없던 문서 " + (c.docs.n - c.docs.reg) + "건을 등록한다 — 찾을 수 없다면 존재하지 않는 것이다(p.381).");
  if (c.docs.drop) rx.push("통합·폐기 대상 " + c.docs.drop + "건은 분류 → 갱신 → 새 자원 찾기 → 낡은 정보 폐기 순으로 정리하고, 일정·책임자를 정한 정기 업무로 넣는다(관찰 2, p.382 · 1장 D 제2사분면).");
  if (c.cw.n < 9) rx.push("큐레이션 시작 전 질문의 빈 칸을 채운다. 특히 6번 '정보 공유는 누구를 위한 것인가 — 보내는 사람인가, 받는 사람인가?'(p.382).");
  if ((c.plan.d1a || c.plan.d2a) && c.plan.pct < 80) {
    const weak = [...c.plan.groups].sort((a, b) => a.all - b.all)[0];
    rx.push("데이터 관리 계획에서 가장 빈 묶음 '" + weak.n + "'(" + weak.k + ")부터 정한다 — 계획은 생성·정리·문서화·저장·공유를 기술하는 SMS의 틀이다(번역본 p.385).");
  }
  if (c.plan.d2a && st.d2[5] !== 1) rx.push("안전관리 데이터의 각 측면에 대한 책임자를 정한다(2단계 6번, Rutgers 2017, 번역본 p.385).");
  if (c.req.med != null && c.req.med > 2) rx.push("응답 중앙값 " + c.req.med + "업무일 — 요청 정보를 가능한 한 빨리 찾아 검증하고 알맞은 의사결정권자에게 전달할 체계를 갖춘다(p.378).");
  if (c.req.nf) rx.push("못 찾은 요청 " + c.req.nf + "건의 자료 위치를 B 대장에 등록해 다시 찾기·다시 만들기 낭비를 막는다(p.381).");
  if (c.req.done && c.req.ver < c.req.done) rx.push("검증 없이 전달한 자료가 있다. A의 7차원 점검을 거친 뒤 전달한다 — 검토 전에 조직에 퍼진 정보가 틀리면 심각한 문제가 된다(p.383 요지).");
  if (c.req.cycA && c.req.cyc < CYCLE.length) rx.push("그림 15.4의 빠진 단계를 채운다 — 정보 정리는 한 번에 끝나지 않으며 지속적 노력과 규율이 필요하다(p.381, 그림 15.4 번역본 p.386).");
  return (
    <>
      <SummaryTable rows={items} />
      <Rx title="15장 처방 (원서 근거)" items={rx} empty="모든 도구에서 양호합니다. 16장 콘텐츠 제작 전략으로 넘어가세요." />
      <p className="note">
        15장 요약(번역본 p.387): 안전문화는 리더십과 직원이 필요한 재해요인·위험 통제 정보와 데이터를 받고 이해하는 데 달려
        있다. 사람이 오가고 조직이 개편될 때 문서·기록을 유지할 포괄적 방법이 없으면 정보를 잃을 수 있다. 도구 실무(검색·수집
        자동화·인용 관리)는 16장으로 이어집니다.
        <SampleNote sample={st.sample} />
      </p>
      <p className="small muted">
        원서 확인: 원서 p.386(번역본 p.387)의 &apos;부록 6.2&apos;는 원서의 오기이고 실제로는 16장 부록 16.2(Feedly 사례 연구)입니다.
        번역본도 &apos;부록 6.2&apos;로 적었습니다.
      </p>
    </>
  );
}

export default function Ch15View() {
  return (
    <>
      <ModHead
        pg="CHAPTER 15 · 안전관리시스템을 위한 큐레이션 · 번역본 pp.377–388"
        title="안전관리시스템 큐레이션"
        steps={[
          ["#ch15-a", "A 쓰기 전 품질 점검 (데이터 품질 7차원)"],
          ["#ch15-b", "B 흩어진 안전 문서 대조 대장 (관찰 1·2)"],
          ["#ch15-c", "C 큐레이션 시작 전 질문 · Why"],
          ["#ch15-d", "D 1단계 데이터 요구 평가"],
          ["#ch15-e", "E 2단계 계획 수립"],
          ["#ch15-f", "F 정보 요청 응답 로그 · 그림 15.4"],
          ["#ch15-r", "종합"],
          ["#ch15-q", "복습 질문"],
        ]}
      >
        <p>
          15장의 명제: 정보가 &apos;소방 호스&apos;처럼 쏟아지는 환경에서 안전 전문가는 자료를 모으는 사람이 아니라, 골라서
          검증하고 다시 찾게 해 주는 큐레이터이자 <b>조직의 기억</b>이어야 한다(p.378). 안전은 조직의 여러 구성 요소가
          상호작용하며 생겨나는 <b>창발적 속성</b>이므로(p.381) 안전 정보도 안전 담당 밖, 여러 부서에 흩어져 있습니다. 믿을 만한
          답이 쌓이면 안전 전문가와 SMS에 대한 신뢰가 커지고 그 신뢰가 안전문화를 강화한다(p.379).
        </p>
        <p className="small muted">
          번역본 인쇄 제목은 「{TITLE_PRINTED}」이지만 원서 제목({TITLE_EN})에는 &apos;데이터&apos;가 없어 서브노트 표기를
          따랐습니다. 번역본은 원서 p.384부터 1쪽씩 밀려 있어(2단계 질문 p.385, 그림 15.4 p.386) 번역본 쪽으로 적었습니다.
        </p>
      </ModHead>

      <Tool
        id="ch15-a"
        title="A. 쓰기 전 품질 점검 — 데이터 품질 7차원"
        src="Curry & O'Riáin(2010) 데이터 품질 7차원 표 · p.379"
        lead="직원이 가져온 기사, 협력사 자료, 공유폴더의 오래된 파일처럼 '쓰기 전에' 걸러야 할 자료를 한 건씩 넣고, 표의 점검 질문(원문) 7개에 답하세요. 불완전하거나 부정확하거나 틀린 정보로 결정하면 재앙 같은 결과가 날 수 있다(p.379)."
      >
        <Quality />
      </Tool>

      <Tool
        id="ch15-b"
        title="B. 흩어진 안전 문서 대조 대장"
        src="관찰 1 · SMS의 큐레이션 역할 · 관찰 2 · pp.380–382 · 원서 기준 일관·최신·포괄"
        lead="총무팀의 신규 직원 교육자료, 시설팀의 작업지침, 행사 담당의 매뉴얼처럼 부서마다 따로 적힌 안전 관련 문서를 한 대장에 모으세요. 원서의 세 기준(일관·최신·포괄)으로 표시하고, 안전 담당이 그 문서를 알고 있었는지(등록)와 처리 방향을 정합니다."
      >
        <Ledger />
      </Tool>

      <Tool
        id="ch15-c"
        title="C. 큐레이션 시작 전 질문 · Why 질문"
        src="콘텐츠 제작 · p.382 · 원문 6문항 + Why 3문항(Sinek, 2009)"
        lead="무엇을 모으고 누구와 나눌지 정하기 전에 원서의 질문 9개에 우리 기관의 답을 적으세요. 시넥의 말대로 '왜'에서 시작합니다."
      >
        <Before />
      </Tool>

      <Tool
        id="ch15-d"
        title="D. 1단계 — 데이터 요구 평가"
        src="에든버러대학교 Research Data Management Guidance(2011) 각색 · p.383 (출처 줄 p.384) · 18문항"
        lead="데이터 관리 프로세스를 세우기 전에 물을 질문입니다. 우리 기관이 답을 정했는지 표시하고 답을 메모로 남기세요. 1단계는 '무엇이 얼마나, 누구를 위해 생기나'를 묻는 현황 파악입니다."
      >
        <Stage1 />
      </Tool>

      <Tool
        id="ch15-e"
        title="E. 2단계 — 계획 수립"
        src="에든버러 지침 각색 · Rutgers(2017) · 번역본 p.385 · 7문항"
        lead="2단계는 '누가, 어떤 규칙으로, 어디에 보관하나'를 정합니다. D와 합쳐 데이터 관리 계획 완성도(25문항)를 봅니다."
      >
        <Stage2 />
      </Tool>

      <Tool
        id="ch15-f"
        title="F. 정보 요청 응답 로그 · 큐레이션 순환"
        src="서론 · SMS의 큐레이션 역할 · p.378, 381 · 그림 15.4 번역본 p.386"
        lead="기관장실·각 팀에서 들어온 SMS 정보 요청(문서·기록·데이터)을 기록하세요. 요청에서 검증된 자료 전달까지 걸린 업무일의 중앙값, 검증 후 전달 비율, '못 찾음' 건수를 봅니다. 아래에서 그림 15.4의 순환 단계가 우리 기관에 있는지도 표시합니다."
      >
        <Requests />
      </Tool>

      <Tool id="ch15-r" title="15장 종합: 큐레이션 진단 결과" src="A~F 결과를 한 장으로">
        <Summary />
      </Tool>
    </>
  );
}
