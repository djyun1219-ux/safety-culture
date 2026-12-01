"use client";
/** 14장 안전관리시스템 평가 — 서브노트(번역본 pp.345–374)를 바탕으로 1~10장 형식에 맞춰 새로 만든 모듈 */
import { useState, type CSSProperties } from "react";
import { update, useAppState } from "@/lib/store";
import { Bar, Bars, ModHead, Panel, Rx, SampleNote, Seg, SummaryTable, Tool, Two, Verdict, useToast } from "@/components/ui";
import { AREAS, ATTR, CUE_RULES, CYC14, NEWELL5, OBS5, P141, PLAN3, RATING, RCOLS, RGROUPS, SHARE4, SHARP, SIX_SIGMA, SPEAR5 } from "./data";
import {
  A_N,
  A_OFF,
  B_N,
  B_OFF,
  aLv,
  aStats,
  aWord,
  bStats,
  cStats,
  cycPos,
  dCols,
  dGap,
  dPos,
  D_TOTAL,
  eStats,
  fStats,
  full3,
  get,
  lv,
  norm,
  scores,
  type Ch14State,
  type V,
} from "./logic";

const up = (fn: (d: Ch14State) => void, keepSample?: boolean) =>
  update(
    "ch14",
    (d) => {
      norm(d);
      fn(d);
    },
    keepSample ? { keepSample: true } : undefined,
  );
type ArrKey = "b" | "team" | "pre" | "open" | "av" | "intv" | "cyc" | "share" | "nw";
const setAt = (k: ArrKey, i: number, v: V) =>
  up((d) => {
    if (!d[k]) d[k] = [];
    d[k][i] = v;
  });

const YN = [
  [1, "예"],
  [0, "아니오"],
] as const;
const fieldStyle: CSSProperties = {
  width: "100%",
  border: "1px solid var(--line)",
  borderRadius: 6,
  padding: "6px 9px",
  background: "var(--sheet)",
};
const warnNote: CSSProperties = { color: "var(--warn)" };

/** 긴 체크리스트의 묶음 선택 (진행 표시 포함) */
function GroupPick({ items, cur, onPick }: { items: { n: string; done: number; k: number }[]; cur: number; onPick: (i: number) => void }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, margin: "8px 0 12px" }} role="group" aria-label="묶음 선택">
      {items.map((g, i) => (
        <button
          key={g.n}
          type="button"
          className="btn small"
          aria-pressed={i === cur}
          onClick={() => onPick(i)}
          style={
            i === cur
              ? { background: "var(--gn-green)", borderColor: "var(--gn-green)", color: "#fff" }
              : g.done === g.k
                ? { borderColor: "var(--gn-green)" }
                : undefined
          }
        >
          {g.n} <span className="mono">{g.done + "/" + g.k}</span>
        </button>
      ))}
    </div>
  );
}

/* ───────── A. 부록 14.1 SMS 평가 워크시트 ───────── */
const SC_OPTS = [
  [0, "0"],
  [1, "1"],
  [2, "2"],
  [3, "3"],
  ["NA", "NA"],
] as const;
function Sharp() {
  const st = get(useAppState());
  const s = aStats(st);
  const gi = Math.min(st.ae, SHARP.length - 1);
  const g = SHARP[gi];
  const off = A_OFF[gi];
  const picks = SHARP.map((x, i) => ({ n: x.n, k: x.items.length, done: x.items.filter((_, j) => st.a[A_OFF[i] + j] != null).length }));
  return (
    <>
      <div className="tbl">
        <table>
          <thead>
            <tr>
              <th>등급</th>
              <th>설명 (p.357)</th>
              <th>응답</th>
              <th>정도</th>
            </tr>
          </thead>
          <tbody>
            {RATING.map((r) => (
              <tr key={r[0]}>
                <td className="mono">{r[0]}</td>
                <td className="small">{r[1]}</td>
                <td className="small">{r[2]}</td>
                <td className="small">{r[3]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="small">
        {CUE_RULES.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <GroupPick items={picks} cur={gi} onPick={(i) => up((d) => void (d.ae = i), true)} />
      <Two>
        <div>
          <h4>
            {gi + 1}. {g.n} <span className="small muted">({P141[gi]} · 표 14.1)</span>
          </h4>
          {g.items.map((q, j) => {
            const idx = off + j;
            const v = st.a[idx];
            return (
              <div key={idx}>
                <div className="q">
                  <span className="t small">
                    {j + 1}. {q}
                    {gi === 2 && j === 2 && <span className="muted"> (원문에 같은 문항이 두 번 — 한 번만 둠)</span>}
                  </span>
                  <Seg
                    name={q}
                    opts={SC_OPTS}
                    value={v}
                    cls="tri"
                    onChange={(x) =>
                      up((d) => {
                        if (!d.a) d.a = [];
                        d.a[idx] = x === "NA" ? "NA" : +x;
                      })
                    }
                  />
                </div>
                {v === "NA" && (
                  <input
                    style={{ ...fieldStyle, marginBottom: 6, borderColor: st.na[idx]?.trim() ? "var(--line)" : "var(--warn)" }}
                    placeholder="NA 사유 (반드시 기재, p.357)"
                    aria-label="NA 사유"
                    value={st.na[idx] || ""}
                    onChange={(e) =>
                      up((d) => {
                        if (!d.na) d.na = [];
                        d.na[idx] = e.target.value;
                      })
                    }
                  />
                )}
              </div>
            );
          })}
        </div>
        <Panel>
          <h4>요소별 평균 (0–3, NA 제외)</h4>
          {s.avg == null ? (
            <p className="note">문항마다 0·1·2·3·NA를 고르세요.</p>
          ) : (
            <>
              <Verdict level={aLv(s.avg)}>
                {"전체 평균 " + s.avg.toFixed(2) + " · " + aWord(s.avg)}
              </Verdict>
              <Bars>
                {s.els.map((e) => (
                  <Bar
                    key={e.n}
                    label={e.n}
                    pct={e.avg == null ? 0 : (e.avg / 3) * 100}
                    warn={e.avg != null && e.avg < 1.5}
                    txt={e.avg == null ? "—" : e.avg.toFixed(1) + " (" + e.sc + "/" + e.k + ")"}
                  />
                ))}
                <Bar label="대부분 예 (2–3점)" pct={s.hip ?? 0} warn={(s.hip ?? 0) < 50} txt={s.hi + "/" + s.sc} />
              </Bars>
              {s.weak && (
                <p className="note">
                  <b>가장 약한 요소</b>: {s.weak.n} ({s.weak.avg!.toFixed(2)}) — 실행계획(E)의 첫 행 후보입니다.
                </p>
              )}
              {s.naNo > 0 && (
                <p className="note" style={warnNote}>
                  사유 없는 NA {s.naNo}건 — 원서 지침: NA는 설명란에 이유를 반드시 기재한다.
                </p>
              )}
              <p className="note">
                채점 기준은 원서(부록 14.1, p.357)의 등급 정의를 그대로 씁니다. 저자: 0과 1, 2와 3의 차이는 작고 <b>1과 2 사이가 크다</b> —
                &apos;대부분 아니오&apos;와 &apos;대부분 예&apos;의 차이. 평균을 등급 문구에 대응시키는 구간(2.0 이상 · 1.0 이상)은 플랫폼 해석입니다.
              </p>
            </>
          )}
        </Panel>
      </Two>
      <p className="small muted" style={{ marginTop: 8 }}>
        원문 불일치: 지침은 0·1·2·3·NA로 채점하라고 하지만 워크시트(p.358–359) 칸은 예·아니오·해당 없음 세 개다. 이 도구는 지침의 0–3 척도를 쓴다(예
        = 2–3, 아니오 = 0–1). &apos;확립된 재해요인 통제에 대한 효과적인 감시&apos;가 원문에 두 번 나와(59문항) 한 번만 두었다 → {A_N}문항.
      </p>
    </>
  );
}

/* ───────── B. 부록 14.2 우수 특성 체크리스트 ───────── */
function Attr() {
  const st = get(useAppState());
  const s = bStats(st);
  const gi = Math.min(st.be, ATTR.length - 1);
  const g = ATTR[gi];
  const picks = ATTR.map((x, i) => ({ n: x.n, k: x.items.length, done: x.items.filter((_, j) => st.b[B_OFF[i] + j] != null).length }));
  return (
    <>
      <GroupPick items={picks} cur={gi} onPick={(i) => up((d) => void (d.be = i), true)} />
      <Two>
        <div>
          <h4>
            {gi + 1}. {g.n}{" "}
            <span className="small muted">
              {picks[gi].done}/{g.items.length}
            </span>
          </h4>
          {g.items.map((q, j) => {
            const idx = B_OFF[gi] + j;
            return (
              <div className="q" key={idx}>
                <span className="t small">
                  {j + 1}. {q}
                </span>
                <Seg name={q} opts={YN} value={st.b[idx]} onChange={(v) => setAt("b", idx, +v)} />
              </div>
            );
          })}
          <p style={{ marginTop: 8, display: "flex", gap: 6 }}>
            <button type="button" className="btn small" disabled={gi === 0} onClick={() => up((d) => void (d.be = gi - 1), true)}>
              ← 이전 묶음
            </button>
            <button type="button" className="btn small" disabled={gi === ATTR.length - 1} onClick={() => up((d) => void (d.be = gi + 1), true)}>
              다음 묶음 →
            </button>
          </p>
        </div>
        <Panel>
          <h4>묶음별 충족률</h4>
          {!s.all ? (
            <p className="note">묶음을 골라 문항마다 예/아니오를 표시하세요.</p>
          ) : (
            <>
              <Verdict level={lv(s.all.p)}>{"충족 " + s.all.y + "/" + s.all.n + " · " + Math.round(s.all.p) + "% (전체 " + B_N + "문항)"}</Verdict>
              <Bars>
                {s.gs.map((x) => (
                  <Bar key={x.n} label={x.n} pct={x.r ? x.r.p : 0} warn={!!x.r && x.r.p < 50} txt={x.r ? x.r.y + "/" + x.k : "—"} />
                ))}
              </Bars>
              {s.weak.length > 0 && (
                <p className="note">
                  <b>약한 묶음</b>: {s.weak.map((x) => x.n + " " + Math.round(x.r!.p) + "%").join(" · ")} — E의 실행계획으로 옮기세요.
                </p>
              )}
              <p className="note">원서는 이 목록에 점수 기준을 두지 않는다. 충족률과 75%·50% 구간은 플랫폼 해석.</p>
            </>
          )}
        </Panel>
      </Two>
      <p className="small muted" style={{ marginTop: 8 }}>
        원서 대조(pp.360–363): 18묶음 131문항이 원서 목록과 묶음 경계까지 일치한다. &apos;58가지 우수 특성&apos;은 문항 수가 아니라 원서가 인용한
        출처의 제목이다. &apos;기타 프로그램 검토 요소(Other Program Review Elements)&apos;는 원서에서 마지막 네 묶음(서면 안전 정책 ~ 회사 고유의
        업무 규칙) 위에 놓인 소제목이어서 문항에서 떼어 냈다. 원서의 hazard는 재해요인으로 통일했다. 노트의 &apos;재해요인를&apos;은 &apos;재해요인을&apos;로 바로잡았다.
      </p>
    </>
  );
}

/* ───────── C. 평가 준비·진행 점검 ───────── */
function Prep() {
  const st = get(useAppState());
  const s = cStats(st);
  const miss: string[] = [];
  s.parts.forEach((p) => p.items.forEach((x, i) => (st[p.k] as V[])[i] === 0 && miss.push(p.n.split(" (")[0] + " — " + x)));
  return (
    <Two>
      <div>
        <div className="cat">
          <h4>
            관찰 — 평가를 설계하기 전에 이해할 조직 현황 (p.348){" "}
            <span className="cnt">
              {s.obs}/{OBS5.length}
            </span>
          </h4>
          {OBS5.map((q, i) => (
            <label key={i} className="small" style={{ display: "block", marginBottom: 8 }}>
              <b>
                {i + 1}. {q}
              </b>
              <textarea
                rows={2}
                style={fieldStyle}
                value={st.obs[i] || ""}
                onChange={(e) =>
                  up((d) => {
                    if (!d.obs) d.obs = [];
                    d.obs[i] = e.target.value;
                  })
                }
              />
            </label>
          ))}
        </div>
        {s.parts.map((p) => (
          <div className="cat" key={p.k}>
            <h4>
              {p.n}{" "}
              <span className="cnt">
                {p.r ? p.r.n : 0}/{p.items.length}
              </span>
            </h4>
            {p.items.map((q, i) => (
              <div className="q" key={i}>
                <span className="t small">{q}</span>
                <Seg name={q} opts={YN} value={(st[p.k] as V[])[i]} onChange={(v) => setAt(p.k as ArrKey, i, +v)} />
              </div>
            ))}
          </div>
        ))}
      </div>
      <Panel>
        <h4>준비·진행 현황</h4>
        {!s.n ? (
          <p className="note">항목마다 예/아니오를 고르세요.</p>
        ) : (
          <>
            <Verdict level={lv((s.y / s.tot) * 100)}>{"완료 " + s.y + "/" + s.tot + " · 팀 구성 " + s.team + "/5 유형"}</Verdict>
            <Bars>
              {s.parts.map((p) => (
                <Bar key={p.k} label={p.n.split(" (")[0]} pct={p.r ? (p.r.y / p.items.length) * 100 : 0} warn={!!p.r && p.r.y / p.items.length < 0.5} txt={(p.r ? p.r.y : 0) + "/" + p.items.length} />
              ))}
              <Bar label="관찰 5문항 서술" pct={(s.obs / OBS5.length) * 100} warn={s.obs < OBS5.length} txt={s.obs + "/" + OBS5.length} />
            </Bars>
            {miss.length > 0 && (
              <>
                <p className="note">
                  <b>빠진 항목</b>
                </p>
                <ul className="small">
                  {miss.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </>
            )}
            <p className="note">
              원서: 개회 회의는 간결해야 하며 사전 평가가 끝났다면 약 30분~1시간이면 된다(p.352). 직원 소그룹 면담은 6명 정도로 약 1시간(p.354).
              평가는 경영진 비판으로 비칠 수 있으므로 전문적·체계적·존중하는 방식이어야 한다(p.353). 판정 구간은 플랫폼 해석.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── D. 부록 14.3 인식 설문 집계 계산기 ───────── */
function Calc() {
  const st = get(useAppState());
  const g = Math.min(st.dg, RGROUPS.length - 1);
  const cols = dCols(st, g);
  const tot = cols.reduce((x, y) => x + y, 0);
  const resp = st.resp[g];
  const expect = resp ? resp * D_TOTAL : null;
  const gap = dGap(st);
  const picks = RGROUPS.map((n, i) => ({ n, k: AREAS.length, done: AREAS.filter((_, a) => (st.cnt[i]?.[a] || []).some((v) => v != null && v > 0)).length }));
  const setCnt = (a: number, c: number, v: number | null) =>
    up((d) => {
      if (!d.cnt) d.cnt = [];
      for (let i = 0; i <= g; i++) if (!d.cnt[i]) d.cnt[i] = [];
      if (!d.cnt[g][a]) d.cnt[g][a] = [];
      d.cnt[g][a][c] = v;
    });
  return (
    <>
      <GroupPick items={picks} cur={g} onPick={(i) => up((d) => void (d.dg = i), true)} />
      <div className="q" style={{ maxWidth: 420 }}>
        <span className="t small">
          <b>{RGROUPS[g]}</b> 응답자 수
        </span>
        <input
          type="number"
          min={0}
          aria-label="응답자 수"
          style={{ ...fieldStyle, width: 90 }}
          value={resp ?? ""}
          onChange={(e) =>
            up((d) => {
              if (!d.resp) d.resp = [];
              d.resp[g] = e.target.value === "" ? null : Math.max(0, +e.target.value);
            })
          }
        />
      </div>
      <div className="tbl">
        <table>
          <thead>
            <tr>
              <th>영역 (문항 수)</th>
              {RCOLS.map((c) => (
                <th key={c} className="small">
                  {c}
                </th>
              ))}
              <th>합계</th>
            </tr>
          </thead>
          <tbody>
            {AREAS.map((ar, a) => {
              const row = st.cnt[g]?.[a] || [];
              const rs = RCOLS.reduce((s, _, c) => s + (row[c] ?? 0), 0);
              const ex = resp ? resp * ar.k : null;
              return (
                <tr key={ar.n}>
                  <td>
                    {ar.n} <span className="muted small">({ar.k})</span>
                  </td>
                  {RCOLS.map((cn, c) => (
                    <td key={c}>
                      <input
                        type="number"
                        min={0}
                        aria-label={ar.n + " " + cn}
                        style={{ ...fieldStyle, width: 64, padding: "4px 6px" }}
                        value={row[c] ?? ""}
                        onChange={(e) => setCnt(a, c, e.target.value === "" ? null : Math.max(0, +e.target.value))}
                      />
                    </td>
                  ))}
                  <td className="mono" style={ex != null && rs !== ex ? warnNote : undefined}>
                    {rs}
                    {ex != null ? "/" + ex : ""}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Two>
        <Panel>
          <h4>{RGROUPS[g]} — 응답 열별 비율</h4>
          {!tot ? (
            <p className="note">영역별로 각 응답 열의 체크 수를 넣으세요.</p>
          ) : (
            <>
              <Verdict level={expect != null && tot !== expect ? "mid" : "good"}>
                {"체크 합계 " + tot + (expect != null ? " / 기대 " + expect + " (" + D_TOTAL + "문항 × " + resp + "명)" : "")}
              </Verdict>
              <Bars>
                {RCOLS.map((c, i) => (
                  <Bar key={c} label={c} pct={(cols[i] / tot) * 100} warn={i === 1 || i === 2 ? cols[i] / tot > 0.25 : false} txt={Math.round((cols[i] / tot) * 100) + "%"} />
                ))}
              </Bars>
              <p className="note">
                원서 안내(p.366–367): 열마다 체크 수를 더하고(응답자 1명이면 합계 {D_TOTAL}) 백분율로 바꾼다. 여러 명이면 n ÷ ({D_TOTAL} × 응답자 수).
              </p>
            </>
          )}
        </Panel>
        <Panel>
          <h4>관리자 측 – 직원 인식 격차</h4>
          {!gap.max ? (
            <p className="note">관리자(라인 관리자·스태프 관리자)와 직원 집단을 모두 넣으면 영역별 차이가 나옵니다.</p>
          ) : (
            <>
              <Verdict level={Math.abs(gap.max.gap!) >= 20 ? "bad" : Math.abs(gap.max.gap!) >= 10 ? "mid" : "good"}>
                {"최대 격차 " + gap.max.n + " " + (gap.max.gap! > 0 ? "+" : "") + Math.round(gap.max.gap!) + "%p"}
              </Verdict>
              <Bars>
                {gap.rows.map((r) => (
                  <Bar
                    key={r.n}
                    label={r.n}
                    pct={r.gap == null ? 0 : Math.min(100, Math.abs(r.gap) * 2)}
                    warn={r.gap != null && Math.abs(r.gap) >= 20}
                    txt={r.gap == null ? "—" : Math.round(r.mp!) + "% vs " + Math.round(r.ep!) + "%"}
                  />
                ))}
              </Bars>
              <p className="note">
                값은 영역별 &apos;대체로(Usually) + 항상(Always)&apos; 비율(모름 제외)입니다. 이 두 열을 긍정 응답으로 묶은 것,
                관리자 측(라인 관리자·스태프 관리자 합산)과 직원의 차이, 20%p·10%p 구간은 모두 플랫폼 해석입니다. 원서: 이 설문은 경영진과 직원 사이의 의견
                차이를 찾는 데 쓰였다(p.352).
              </p>
              <p className="small muted">
                {RGROUPS.map((n, i) => n + " " + AREAS.map((_, a) => dPos(st, i, a)).filter((v) => v != null).length + "/6영역").join(" · ")}
              </p>
            </>
          )}
        </Panel>
      </Two>
      <p className="small muted" style={{ marginTop: 8 }}>
        저작권: 부록 14.3 설문지(Lapidus &amp; Waite, © 1995–2013)는 변경 없이 전체를 비영리 목적으로 복제할 때만 허락 없이 쓸 수 있고, 수정·다른
        이용은 서면 승인이 필요하다. 그래서 이 화면은 문항·응답 서식을 다시 만들지 않고 영역 이름과 체크 수 집계만 둔다. 실제 조사에는 원본
        설문지(pp.364–367)를 그대로 쓰세요. 응답 열 이름과 응답자 집단은 원서 pp.364–365로 확인했다: 라인 관리자는 운영·생산처럼 조직의 주 기능을 맡은
        관리자·감독자, 스태프 관리자는 인사·재무·구매 같은 지원 부서의 관리자, 비면제직 직원은 일선 직원과 경영진이 아닌 감독 담당 직원이다.
      </p>
    </>
  );
}

/* ───────── E. 결과 발표·실행계획·결과 전달 ───────── */
function Report() {
  const st = get(useAppState());
  const toast = useToast();
  const [f, setF] = useState({ gap: "", ev: "", act: "", who: "", due: "", p: "" });
  const s = eStats(st);
  const pos = cycPos(st);
  const covered = new Set(st.acts.map((r) => r.p).filter((p): p is number => p != null));
  const add = () => {
    if (!f.gap.trim() && !f.act.trim()) return toast("격차나 조치를 입력하세요");
    up((d) =>
      void d.acts.push({ gap: f.gap.trim(), ev: f.ev.trim(), act: f.act.trim(), who: f.who.trim(), due: f.due.trim(), p: f.p === "" ? null : +f.p }),
    );
    setF({ gap: "", ev: "", act: "", who: "", due: "", p: "" });
  };
  const inp = (k: keyof typeof f, ph: string) => (
    <input placeholder={ph} aria-label={ph} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
  );
  return (
    <>
      <Two>
        <div>
          <div className="cat">
            <h4>그림 14.3 평가 절차의 현재 위치 (p.350)</h4>
            {CYC14.map((c, i) => (
              <div className="q" key={i}>
                <span className="t small">
                  {c[0] === "gate" ? (
                    <span className="mono small" style={warnNote}>
                      관문
                    </span>
                  ) : (
                    <span className="mono small muted">단계 {i + 1}</span>
                  )}{" "}
                  {c[1]}
                </span>
                <Seg name={c[1]} opts={YN} value={st.cyc[i]} onChange={(v) => setAt("cyc", i, +v)} />
              </div>
            ))}
            <div className="q">
              <span className="t small">
                <b>제3자 평가로 자체평가를 검증했다</b> (그림 14.3 오른쪽 줄기, p.351)
              </span>
              <Seg name="제3자 평가" opts={YN} value={st.tp} onChange={(v) => up((d) => void (d.tp = +v))} />
            </div>
          </div>
          <div className="cat">
            <h4>실행계획 수립 후 결과를 전달하는 4가지 방법 (p.355)</h4>
            {SHARE4.map((q, i) => (
              <div className="q" key={i}>
                <span className="t small">{q}</span>
                <Seg name={q} opts={YN} value={st.share[i]} onChange={(v) => setAt("share", i, +v)} />
              </div>
            ))}
          </div>
        </div>
        <Panel>
          <h4>평가 → 개선 연결</h4>
          {!s.cn && !s.n && !s.sh ? (
            <p className="note">순환 단계와 실행계획을 채우세요.</p>
          ) : (
            <>
              <Verdict level={s.n ? lv((s.f3 / s.n) * 100, 100, 50) : pos >= 7 ? "good" : pos >= 3 ? "mid" : "bad"}>
                {(s.cn ? (pos >= CYC14.length ? "순환 완주" : "단계 " + pos + "/" + CYC14.length) : "순환 —") +
                  " · 3요소 갖춘 조치 " +
                  (s.n ? s.f3 + "/" + s.n : "—")}
              </Verdict>
              <Bars>
                <Bar label="그림 14.3 진행" pct={(pos / CYC14.length) * 100} warn={pos < 3} txt={pos + "/" + CYC14.length} />
                <Bar label="실행계획 3요소" pct={s.n ? (s.f3 / s.n) * 100 : 0} warn={s.n > 0 && s.f3 < s.n} txt={s.n ? s.f3 + "/" + s.n : "—"} />
                <Bar label="근거 단서 기록" pct={s.n ? (s.ev / s.n) * 100 : 0} warn={s.n > 0 && s.ev < s.n} txt={s.n ? s.ev + "/" + s.n : "—"} />
                <Bar label="결과 전달 4방법" pct={s.sh ? (s.sh.y / 4) * 100 : 0} warn={!!s.sh && s.sh.y < 4} txt={s.sh ? s.sh.y + "/4" : "—"} />
              </Bars>
              {s.cn > 0 && pos < CYC14.length && (
                <p className="note">
                  멈춘 곳: <b>{CYC14[pos][1]}</b>
                  {CYC14[pos][0] === "gate" ? " — 평가 기준(정책·목표)이 없으면 무엇이 격차인지 정할 수 없다(노트 해석). 4장 모듈로 먼저 만드세요." : ""}
                </p>
              )}
              {st.tp === 0 && (
                <p className="note" style={warnNote}>
                  자체평가만 하고 있음 — 제3자 평가의 &apos;자체평가 검증&apos; 줄기가 없어 익숙함이 만드는 사각지대를 보정하지 못한다(p.350–351).
                </p>
              )}
              <p className="note">
                원서(p.347): 평가는 식별된 안전 목표 달성에서 성과 개선으로 이어질 때만 가치를 입증한다. 결과를 신속하게 전달하는 것은 직원에게 한
                약속을 이행하는 것이다(p.355). 판정 구간은 플랫폼 해석.
              </p>
            </>
          )}
        </Panel>
      </Two>
      <h4 style={{ marginTop: 14 }}>실행계획 — {PLAN3.join(" · ")} (p.355, 목표는 4장 SMART)</h4>
      <div className="addrow custom" style={{ "--cols": "minmax(0,1.4fr) minmax(0,1fr) minmax(0,1.4fr) minmax(0,0.8fr) 120px 150px auto" } as React.CSSProperties}>
        {inp("gap", "평가에서 확인된 격차")}
        {inp("ev", "근거 단서 (관찰·면담·문서)")}
        {inp("act", PLAN3[0])}
        {inp("who", "책임자")}
        <input type="date" aria-label={PLAN3[2]} value={f.due} onChange={(e) => setF({ ...f, due: e.target.value })} />
        <select aria-label="표 14.1 원칙" value={f.p} onChange={(e) => setF({ ...f, p: e.target.value })}>
          <option value="">원칙 (표 14.1)</option>
          {P141.map((p, i) => (
            <option key={i} value={i}>
              {p.split(" (")[0]}
            </option>
          ))}
        </select>
        <button className="btn primary" type="button" onClick={add}>
          추가
        </button>
      </div>
      <div className="tbl">
        <table>
          <thead>
            <tr>
              <th>격차</th>
              <th>근거 단서</th>
              <th>구체적 조치</th>
              <th>책임자</th>
              <th>완료 예정</th>
              <th>원칙</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {st.acts.length ? (
              st.acts.map((r, i) => (
                <tr key={i}>
                  <td className="small">{r.gap || "—"}</td>
                  <td className="small">{r.ev || <span style={warnNote}>근거 없음</span>}</td>
                  <td className="small">{r.act || <span style={warnNote}>미정</span>}</td>
                  <td className="small">{r.who || <span style={warnNote}>미정</span>}</td>
                  <td className="small mono">{r.due || <span style={warnNote}>미정</span>}</td>
                  <td className="small">{r.p == null ? "—" : P141[r.p].split(" (")[0]}</td>
                  <td>
                    {!full3(r) && <span className="small muted">3요소 미완 </span>}
                    <button type="button" className="btn small" onClick={() => up((d) => void d.acts.splice(i, 1))}>
                      삭제
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="muted">
                  A·B에서 약한 요소·묶음을 격차로 옮겨 적으세요.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="chips">
        {P141.map((p, i) => (
          <span key={i} style={covered.has(i) ? { borderColor: "var(--gn-green)" } : { opacity: 0.6 }}>
            {covered.has(i) ? "● " : "○ "}
            {p.split(" (")[0]}
          </span>
        ))}
      </div>
      <p className="note">
        교훈 4(p.354): 첫 회의에서 이전 평가 점수를 먼저 나눠 주었다가 점수가 낮게 나오자 평가팀이 왜 낮게 매겼는지 증명해야 하는 처지에 몰렸다.
        평가 결과에 대한 저항은 초기 계획부터 고려하고, 격차를 왜·어떻게 식별했는지 뒷받침 정보를 상세히 문서화한다 — 그래서 실행계획 행마다 근거
        단서 칸을 두었다. 위 칩은 표 14.1 6가지 원칙 중 실행계획이 닿은 원칙입니다.
      </p>
      <p className="small muted">
        그림 14.3 단계는 서브노트의 그림 설명 순서이며, 마름모의 질문형 문구는 노트 해석이다(원본 마름모에는 물음표가 없음). 표 14.1의 &apos;정보 제공 및
        교육&apos;·&apos;프로그램 효과성 평가&apos;는 부록 14.1에서 &apos;교육 및 훈련&apos;·&apos;성과 및 측정&apos;으로 불린다.
      </p>
    </>
  );
}

/* ───────── F. 측정 지표 균형 ───────── */
function Metrics() {
  const st = get(useAppState());
  const toast = useToast();
  const [n, setN] = useState("");
  const s = fStats(st);
  const add = () => {
    const t = n.trim();
    if (!t) return toast("지표 이름을 입력하세요");
    up((d) => void d.mets.push({ n: t, ax: [] }));
    setN("");
  };
  return (
    <>
      <div className="addrow g2">
        <input placeholder="지표 (예: 아차사고 보고 건수)" aria-label="지표" value={n} onChange={(e) => setN(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
        <button className="btn primary" type="button" onClick={add}>
          지표 추가
        </button>
      </div>
      <div className="tbl">
        <table>
          <thead>
            <tr>
              <th>지표</th>
              {SPEAR5.map((a) => (
                <th key={a[0]}>{a[0]}</th>
              ))}
              <th></th>
            </tr>
          </thead>
          <tbody>
            {st.mets.length ? (
              st.mets.map((m, i) => (
                <tr key={i}>
                  <td>{m.n}</td>
                  {SPEAR5.map((a, j) => (
                    <td key={j}>
                      <Seg
                        name={m.n + " " + a[0]}
                        opts={[
                          [0, a[1].split(" (")[0]],
                          [1, a[2].split(" (")[0]],
                        ]}
                        value={m.ax[j]}
                        onChange={(v) =>
                          up((d) => {
                            if (!d.mets[i].ax) d.mets[i].ax = [];
                            d.mets[i].ax[j] = +v;
                          })
                        }
                      />
                    </td>
                  ))}
                  <td>
                    <button type="button" className="btn small" onClick={() => up((d) => void d.mets.splice(i, 1))}>
                      삭제
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="muted">
                  지금 쓰는 안전 성과 지표를 추가하세요.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Two>
        <div className="cat">
          <h4>현재 측정 지표의 문제점 — 우리 기관에 해당하나 (Newell, 2001, p.353)</h4>
          {NEWELL5.map((q, i) => (
            <div className="q" key={i}>
              <span className="t small">{q}</span>
              <Seg name={q} opts={YN} value={st.nw[i]} onChange={(v) => setAt("nw", i, +v)} />
            </div>
          ))}
        </div>
        <Panel>
          <h4>지표 균형</h4>
          {!s.n && !s.nw ? (
            <p className="note">지표를 추가하고 다섯 축에서 어느 쪽인지 고르세요.</p>
          ) : (
            <>
              <Verdict level={s.n <= 1 ? "bad" : s.both >= 5 ? "good" : s.both >= 3 ? "mid" : "bad"}>
                {"지표 " + s.n + "개 · 양쪽을 갖춘 축 " + s.both + "/5" + (s.nw ? " · Newell 문제점 " + s.nw.y + "/" + s.nw.n : "")}
              </Verdict>
              <Bars>
                {s.axes.map((a) => (
                  <Bar
                    key={a.n}
                    label={a.n + " — " + a.r.split(" (")[0]}
                    pct={a.c ? (a.o / a.c) * 100 : 0}
                    warn={a.c > 0 && !a.both}
                    txt={a.c ? a.o + "/" + a.c : "—"}
                  />
                ))}
              </Bars>
              {s.n <= 1 && (
                <p className="note" style={warnNote}>
                  단일 지표에만 의존하는 것은 문제다(Newell, p.353).
                </p>
              )}
              <p className="note">
                막대는 각 축에서 &apos;다른 쪽&apos;(선행·과정·활동·상류·정성)에 놓인 지표의 비율입니다. Spear(2010): 측정이 없다면 책임 소재는 무의미해지지만, 새
                지표가 행동·태도·분위기에 미칠 영향은 예측하기 어렵다. Newell: 압력을 가할수록 정확도는 떨어진다. 축별 양쪽 여부로 균형을 보는 방식은
                플랫폼 해석.
              </p>
            </>
          )}
        </Panel>
      </Two>
      <p className="small muted">식스 시그마(Schembri, 2012, p.349): {SIX_SIGMA.join(" ")}</p>
    </>
  );
}

/* ───────── 14장 종합 ───────── */
function Summary() {
  const S = useAppState();
  const st = get(S);
  const c = scores(S);
  const a = c.a;
  const items: [string, string, string][] = [
    ["A SMS 평가 워크시트", a.avg == null ? "—" : a.avg.toFixed(2) + " / 3 · 최약 " + a.weak, a.avg == null ? "" : a.avg >= 2 ? "대부분 예" : a.avg >= 1 ? "큰 개선 필요" : "징후 없음"],
    ["B 우수 특성 131", c.b.all ? c.b.all.y + "/" + c.b.all.n + " (" + Math.round(c.b.all.p) + "%)" : "—", c.b.all ? (c.b.all.p >= 75 ? "양호" : c.b.all.p >= 50 ? "보완" : "취약") : ""],
    ["C 평가 준비·진행", c.c.n ? c.c.y + "/" + c.c.tot + " · 팀 " + c.c.team + "/5" : "—", c.c.n ? (c.c.y / c.c.tot >= 0.75 ? "준비됨" : "빠진 단계") : ""],
    [
      "D 인식 설문 집계",
      c.d.max ? c.d.max.n + " " + Math.round(c.d.max.gap!) + "%p" : c.d.groups ? c.d.groups + "개 집단 입력" : "—",
      c.d.max ? (Math.abs(c.d.max.gap!) >= 20 ? "인식 격차 큼" : Math.abs(c.d.max.gap!) >= 10 ? "일부 격차" : "인식 일치") : "",
    ],
    [
      "E 결과·실행계획·전달",
      (c.e.cn ? "단계 " + c.e.pos + "/" + CYC14.length : "—") + " · 3요소 " + (c.e.n ? c.e.f3 + "/" + c.e.n : "—") + " · 전달 " + (c.e.sh ? c.e.sh.y + "/4" : "—"),
      c.e.n ? (c.e.f3 === c.e.n ? "실행 가능" : "주인·기한 없는 조치") : "",
    ],
    ["F 측정 지표 균형", c.f.n ? "지표 " + c.f.n + " · 균형 축 " + c.f.both + "/5" : "—", c.f.n ? (c.f.n <= 1 ? "단일 지표" : c.f.both >= 5 ? "균형" : "후행 쏠림") : ""],
  ];
  const rx: string[] = [];
  if (a.weak && a.avg != null && a.avg < 2) rx.push("가장 약한 요소 '" + a.weak + "'부터 실행계획에 넣는다 — 6가지 핵심 원칙에 초점을 두면 개선 가능성이 즉시 높아진다(표 14.1, p.347).");
  if (a.naNo) rx.push("사유 없는 NA " + a.naNo + "건에 이유를 적는다(부록 14.1 지침, p.357).");
  if (c.b.weak.length && c.b.all && c.b.all.p < 75) rx.push("부록 14.2의 약한 묶음(" + c.b.weak.join(", ") + ")을 E 실행계획 행으로 옮긴다.");
  if (c.c.n && c.c.team < 3) rx.push("평가팀을 표 14.2의 다섯 유형으로 넓힌다 — 다른 사업장 관리자·시간제 근로자처럼 새 시각을 가진 사람이 가장 좋은 평가자다(p.349·351).");
  if (c.d.max && Math.abs(c.d.max.gap!) >= 10) rx.push("관리자 측과 직원의 인식 차이가 큰 영역(" + c.d.max.n + ")을 면담·현장 관찰로 확인한다(부록 14.3, p.352).");
  if (st.tp === 0) rx.push("제3자 평가로 자체평가를 검증한다 — 익숙함이 만드는 사각지대와 표류를 찾는다(그림 14.3, p.351).");
  if (c.e.n && c.e.f3 < c.e.n) rx.push("모든 조치에 책임자와 완료 예정일을 붙인다 — 실행계획에는 구체적 조치·책임 소재·예상 완료 일정을 명시해야 한다(p.355).");
  if (c.e.n && c.e.ev < c.e.n) rx.push("격차마다 근거 단서를 남긴다 — 낮은 점수에 대한 저항에 대비한다(교훈 4, p.354).");
  if (c.e.sh && c.e.sh.y < 4) rx.push("결과 전달 4방법을 모두 쓴다 — 정보 공유가 없으면 직원의 참여가 인정받지 못한다(p.355).");
  if (c.f.n && c.f.both < 5) rx.push("재해율 같은 후행·결과 지표 옆에 선행·과정 지표를 둔다 — 단일 지표 의존은 문제다(Spear·Newell, p.353).");
  return (
    <>
      <SummaryTable rows={items} />
      <Rx title="14장 처방 (원서 근거)" items={rx} empty="모든 도구에서 양호합니다. 15장 SMS 큐레이션으로 넘어가세요." />
      <p className="note">
        14장 요약(p.356): SMS 평가는 안전문화의 현재 상태를 포괄적으로 평가하며, 평가는 SMS가 문서로 있는지가 아니라 일상 활동에 통합되어 기능하는지
        비추는 거울이다. &apos;시스템 탓하기&apos;로 시스템을 갈아엎지 말고 시스템 안의 결함을 찾는다(p.348–349). 5장 C·D(여섯 요소·검토 주기), 6장 PDCA의
        Check, 13장 교육 모듈(부록 14.1 &apos;교육 및 훈련&apos;)과 이어진다.
        <SampleNote sample={st.sample} />
      </p>
    </>
  );
}

export default function Ch14View() {
  return (
    <>
      <ModHead
        pg="CHAPTER 14 · 안전관리시스템 평가 · 번역본 pp.345–374"
        title="안전관리시스템 평가"
        steps={[
          ["#ch14-a", "A SMS 평가 워크시트 (부록 14.1)"],
          ["#ch14-b", "B 우수 특성 체크리스트 (부록 14.2)"],
          ["#ch14-c", "C 평가 준비·진행 점검 (표 14.2)"],
          ["#ch14-d", "D 인식 설문 집계 계산기 (부록 14.3)"],
          ["#ch14-e", "E 결과 발표·실행계획·전달 (그림 14.3)"],
          ["#ch14-f", "F 측정 지표 균형 (p.353)"],
          ["#ch14-r", "종합"],
        ]}
      >
        <p>
          14장의 명제: 평가는 SMS가 문서로 있는지가 아니라 일상 활동에 통합되어 <b>기능하는지</b> 비추는 거울이다. 표 14.1의 6가지 기본 핵심 원칙을
          기준으로 삼고, 자체평가·제3자 평가, 다양한 팀, 사전 평가·개회 회의·면담을 거쳐 <b>실행계획과 전 직원 공유</b>로 끝나며 다시 순환한다
          (그림 14.3).
        </p>
      </ModHead>

      <Tool
        id="ch14-a"
        title="A. SMS 평가 워크시트 (0·1·2·3·NA)"
        src="부록 14.1 OSHA SHARP(오리건) · 6요소 58문항 · 평가 등급·평가 단서 p.356–359"
        lead="각 문항은 평가자가 정도의 차이를 두고 동의하는 긍정 진술입니다. 관찰·면담·문서에서 얻은 단서를 바탕으로 원서의 등급 정의에 따라 0~3 또는 NA를 매기세요. 요소를 골라 차례로 채웁니다."
      >
        <Sharp />
      </Tool>

      <Tool
        id="ch14-b"
        title="B. SMS 속성 — 우수 특성 체크리스트"
        src="부록 14.2 (Oregon OSHA '58가지 우수 특성') · 노트 구조 18묶음 131문항 · p.360–363"
        lead="묶음을 골라 우리 기관에 갖춰진 특성에 예/아니오를 표시하세요. 버튼의 숫자는 묶음별 응답 수입니다."
      >
        <Attr />
      </Tool>

      <Tool
        id="ch14-c"
        title="C. 평가 준비·진행 점검"
        src="관찰 5 p.348 · 표 14.2 권장 팀 구성원 p.351 · 사전 평가 p.352 · 개회 회의 6의제 p.352 · 평가 활동 p.353 · 면담의 순서 p.354"
        lead="평가를 설계하기 전에 조직 현황을 서술하고, 팀 구성부터 면담까지 원서의 절차를 거쳤는지 점검합니다."
      >
        <Prep />
      </Tool>

      <Tool
        id="ch14-d"
        title="D. 인식 설문 집계 계산기"
        src="부록 14.3 안전관리 인식 설문지 (Lapidus & Waite) · 36문항 6영역 · 응답자 집단 3 · p.364–367"
        lead="원본 설문지로 조사한 뒤, 응답자 집단별로 영역마다 각 응답 열의 체크 수를 넣으세요. 열별 백분율과 관리자 측–직원 인식 차이가 계산됩니다."
      >
        <Calc />
      </Tool>

      <Tool
        id="ch14-e"
        title="E. 결과 발표·실행계획·결과 전달"
        src="그림 14.3 p.350 · 표 14.1 6원칙 p.347 · 실행계획 3요소·전달 4방법 p.355 · 교훈 4 p.354"
        lead="평가가 순환의 어디까지 왔는지 표시하고, 확인된 격차를 구체적 조치·책임자·완료 예정일이 있는 실행계획으로 바꾸세요."
      >
        <Report />
      </Tool>

      <Tool
        id="ch14-f"
        title="F. 측정 지표 균형 점검"
        src="Spear (2010) 다섯 축 · 현재 측정 지표의 문제점 (Newell, 2001) · p.353"
        lead="지금 보고하는 안전 성과 지표를 다섯 축(시점·지향·기반·위치·형태)으로 분류하면 한쪽으로 쏠렸는지 보입니다."
      >
        <Metrics />
      </Tool>

      <Tool id="ch14-r" title="14장 종합: 안전관리시스템 평가 결과" src="A~F 결과를 한 장으로">
        <Summary />
      </Tool>
    </>
  );
}
