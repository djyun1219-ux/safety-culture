"use client";
/** 13장 안전 교육 요구 파악 — 서브노트(번역본 pp.327–343)를 바탕으로 1~10장 형식에 맞춰 새로 만든 모듈 */
import { useState, type CSSProperties } from "react";
import { update, useAppState } from "@/lib/store";
import { Bar, Bars, ModHead, Panel, Rx, SampleNote, Seg, SummaryTable, Tool, Two, Verdict, useToast } from "@/components/ui";
import {
  ADULT6,
  E7,
  EDU_TRAIN,
  M136,
  M_BUNDLE,
  MG_NT,
  MG_TRAIN,
  OBJ_EX,
  OBJ_GUIDE,
  OPM5,
  OPM_CAUTION,
  PERF3,
  PT,
  Q134,
  Q4,
  RX4,
  S15,
  T137,
  TW3,
  Z10,
} from "./data";
import { gapStats, get, lv, minStats, norm, ntActs, q4Score, rxLabel, rxOf, s15Groups, scores, yn, type Ch13State, type Gap, type V } from "./logic";

const up = (fn: (d: Ch13State) => void) =>
  update("ch13", (d) => {
    norm(d);
    fn(d);
  });
type ArrKey = "z10" | "e7" | "s15" | "t137" | "ad6" | "q4" | "min";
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

/* ───────── A. 교육이 해법인가 ───────── */
function GapRow({ r, i }: { r: Gap; i: number }) {
  const set = (fn: (g: Gap) => void) =>
    up((d) => {
      fn(d.gaps[i]);
    });
  const k = rxOf(r);
  const acts = ntActs(r);
  const txt = (key: "cur" | "cause" | "fix" | "ign", label: string, ph: string) => (
    <label className="small" style={{ display: "block", marginBottom: 6 }}>
      {label}
      <input style={fieldStyle} value={r[key] || ""} placeholder={ph} onChange={(e) => set((g) => void (g[key] = e.target.value))} />
    </label>
  );
  return (
    <div className="cat">
      <h4>
        {i + 1}. {r.g}{" "}
        <span className="cnt">
          → {rxLabel(k)}
          {acts.length ? " (" + acts.join(", ") + ")" : ""}
        </span>
      </h4>
      <Two>
        <div>
          {txt("cur", OPM5[1], "예: 관찰 10회 중 4회")}
          {txt("cause", OPM5[2], "왜 차이가 생겼나")}
          {txt("fix", OPM5[3], "어떻게 메울까")}
          {txt("ign", OPM5[4], "그냥 두면 무슨 일이")}
          <div className="q">
            <span className="t small">수행 유형 (p.336–337)</span>
            <Seg name="수행 유형" opts={PT} value={r.ty} onChange={(v) => set((g) => void (g.ty = v as Gap["ty"]))} />
          </div>
        </div>
        <div>
          <div className="q">
            <span className="t small">
              <b>{MG_TRAIN[0]}</b>
            </span>
            <Seg name={MG_TRAIN[0]} opts={YN} value={r.d} onChange={(v) => set((g) => void (g.d = +v))} />
          </div>
          {r.d === 1 && (
            <>
              <div className="q">
                <span className="t small">↳ {MG_TRAIN[1]}</span>
                <Seg name={MG_TRAIN[1]} opts={YN} value={r.past} onChange={(v) => set((g) => void (g.past = +v))} />
              </div>
              {r.past === 1 && (
                <div className="q">
                  <span className="t small">↳ {MG_TRAIN[2]}</span>
                  <Seg name={MG_TRAIN[2]} opts={YN} value={r.often} onChange={(v) => set((g) => void (g.often = +v))} />
                </div>
              )}
            </>
          )}
          {r.d === 0 &&
            MG_NT.map((q, j) => (
              <div className="q" key={j}>
                <span className="t small">↳ {q[0]}</span>
                <Seg
                  name={q[0]}
                  opts={YN}
                  value={r.nt[j]}
                  onChange={(v) =>
                    set((g) => {
                      if (!g.nt) g.nt = [];
                      g.nt[j] = +v;
                    })
                  }
                />
              </div>
            ))}
          {r.d === 0 && r.nt.some((v) => v != null) && !acts.length && (
            <p className="note" style={warnNote}>
              네 질문 모두 해당 없음 — 원인을 다시 찾습니다(OPM: 격차의 원인·이유 탐색).
            </p>
          )}
          {r.ty === "S" && k === "f" && (
            <p className="note" style={warnNote}>
              기술 기반 수행을 공식 교육으로 처방 — DOE 경고(p.334): 이미 몸에 밴 작업의 재교육은 시간 낭비이자 모욕일 수 있다.
            </p>
          )}
          <p style={{ marginTop: 6 }}>
            <button type="button" className="btn small" onClick={() => up((d) => void d.gaps.splice(i, 1))}>
              삭제
            </button>
          </p>
        </div>
      </Two>
    </div>
  );
}

function GapTool() {
  const st = get(useAppState());
  const toast = useToast();
  const [g, setG] = useState("");
  const [cur, setCur] = useState("");
  const s = gapStats(st);
  const add = () => {
    const t = g.trim();
    if (!t) return toast("요구 성과를 입력하세요");
    up((d) => void d.gaps.push({ g: t, cur: cur.trim(), cause: "", fix: "", ign: "", ty: null, d: null, past: null, often: null, nt: [] }));
    setG("");
    setCur("");
  };
  const trn = s.by.f + s.by.p + s.by.fb;
  return (
    <>
      <div className="addrow custom" style={{ "--cols": "minmax(0,1fr) minmax(0,1fr) auto" } as React.CSSProperties}>
        <input
          placeholder={OPM5[0] + " (예: 고소작업 시 안전대 체결)"}
          aria-label={OPM5[0]}
          value={g}
          onChange={(e) => setG(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <input
          placeholder={OPM5[1]}
          aria-label={OPM5[1]}
          value={cur}
          onChange={(e) => setCur(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <button className="btn primary" type="button" onClick={add}>
          격차 추가
        </button>
      </div>
      {st.gaps.map((r, i) => (
        <GapRow key={i} r={r} i={i} />
      ))}
      <Panel style={{ marginTop: 12 }}>
        <h4>격차별 처방</h4>
        {!s.dec ? (
          <p className="note">격차를 추가하고 그림 13.2의 질문에 답하면 처방이 나옵니다.</p>
        ) : (
          <>
            <Verdict level={s.sr ? "bad" : s.dec < s.n ? "mid" : "good"}>
              {"교육이 해법 " + trn + "건 · 비교육 조치 " + s.by.nt + "건 (비교육 " + Math.round(s.ntp ?? 0) + "%)"}
              {s.dec < s.n ? " · 미판정 " + (s.n - s.dec) : ""}
            </Verdict>
            <Bars>
              {RX4.map(([k, label]) => (
                <Bar key={k} label={label} pct={(s.by[k] / s.dec) * 100} txt={s.by[k] + "건"} />
              ))}
              <Bar label="OPM 5요소 기재" pct={s.n ? (s.full / s.n) * 100 : 0} warn={s.full < s.n} txt={s.full + "/" + s.n} />
              <Bar label="수행 유형 분류" pct={s.n ? (s.typed / s.n) * 100 : 0} warn={s.typed < s.n} txt={s.typed + "/" + s.n} />
            </Bars>
            {s.sr > 0 && (
              <p className="note" style={warnNote}>
                기술 기반 격차에 공식 교육 처방 {s.sr}건 — 재교육보다 작업 설계·오류 방지 도구가 맞는 경우가 많다(노트 해석, p.334·336).
              </p>
            )}
            <p className="note">
              원서(p.334, DOE 『Human Performance Handbook』): 훈련은 흔히 기본 해결책이 되지만 모든 문제의 해법은 아니다. &quot;직원을
              재교육하라&quot;가 사고 보고서를 마무리하는 지름길이 되면 손실 사건의 원인 분석은 끝내 이루어지지 않는다. OPM 정의(p.331):
              철저한 요구 평가는 격차를 방치할 때의 결과도 고려한다.
            </p>
          </>
        )}
      </Panel>
      <details style={{ marginTop: 10 }}>
        <summary className="small muted">그림 13.2 흐름 · 세 가지 수행 유형 · 교육과 훈련 보기</summary>
        <p className="note">
          <b>교육 경로</b>: 기술 결함인가? → 예전에는 할 수 있었나?(아니오 → 공식 교육 실시) → 자주 쓰는 기술인가?(아니오 → 실습 실시, 예 →
          피드백 제공). <b>비교육 경로</b>: 불이익 제거 · 바람직한 결과 마련 · 결과(관심·피드백) 마련 · 장애물 제거. 조치 뒤에는 다시
          &apos;안전 성과 불일치&apos;로 돌아가 확인한다.
        </p>
        <div className="tbl">
          <table>
            <thead>
              <tr>
                <th>유형</th>
                <th>원문 정의 요지 (p.336–337)</th>
                <th>교육 설계의 시사점 (노트 해석)</th>
              </tr>
            </thead>
            <tbody>
              {PERF3.map((r) => (
                <tr key={r[0]}>
                  <td>{r[0]}</td>
                  <td className="small">{r[1]}</td>
                  <td className="small">{r[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="tbl">
          <table className="cmp">
            <thead>
              <tr>
                <th>비교 기준 (p.334)</th>
                <th className="l">훈련 (Training)</th>
                <th className="r">교육 (Education)</th>
              </tr>
            </thead>
            <tbody>
              {EDU_TRAIN.map((r) => (
                <tr key={r[0]}>
                  <td>{r[0]}</td>
                  <td className="small">{r[1]}</td>
                  <td className="small">{r[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="small">
          {OPM_CAUTION.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </details>
      <p className="small muted" style={{ marginTop: 8 }}>
        그림 13.2 원본은 판단 마름모 6개의 라벨이 모두 &apos;지식·능력·기술의 결함&apos;으로 같게 인쇄되어 있고(원본 오류 · 원서 p.330 확인), 출처도
        &apos;Mayer&apos;(Mager의 오기)로 적혀 있다. 위 분기 질문은 서브노트가 Mager &amp; Pipe(1984) 2판을 인용한 2차 자료로 보정한 판이며 Mager &amp; Pipe 원
        도서는 미확인이다. 처방을 네 가지로 세는 방식과 판정 색은 플랫폼 해석.
      </p>
    </>
  );
}

/* ───────── B. 요구 평가 질문지 + Z10 ───────── */
function NeedsQ() {
  const S = useAppState();
  const st = get(S);
  const c = scores(S).b;
  const z = yn(st.z10, Z10.length);
  const noZ = Z10.filter((_, i) => st.z10[i] === 0);
  const leadMiss = Q134.map((q, i) => [q, i] as const).filter(([q, i]) => q.includes("리더십") && !(st.q134[i] && st.q134[i].trim()));
  return (
    <Two>
      <div>
        <div className="cat">
          <h4>
            표 13.4 교육 요구 평가 질문 (p.333){" "}
            <span className="cnt">
              {c.txt}/{Q134.length}
            </span>
          </h4>
          {Q134.map((q, i) => (
            <label key={i} className="small" style={{ display: "block", marginBottom: 8 }}>
              <b>
                {i + 1}. {q}
              </b>
              <textarea
                rows={2}
                style={fieldStyle}
                value={st.q134[i] || ""}
                placeholder="우리 기관의 답"
                onChange={(e) =>
                  up((d) => {
                    if (!d.q134) d.q134 = [];
                    d.q134[i] = e.target.value;
                  })
                }
              />
            </label>
          ))}
        </div>
        <div className="cat">
          <h4>
            표 13.1 교육·훈련·인식·역량 (ANSI/AIHA Z10, p.331){" "}
            <span className="cnt">
              {z ? z.n : 0}/{Z10.length}
            </span>
          </h4>
          {Z10.map((q, i) => (
            <div className="q" key={i}>
              <span className="t">
                {i + 1}. {q}
              </span>
              <Seg name={q} opts={YN} value={st.z10[i]} onChange={(v) => setAt("z10", i, +v)} />
            </div>
          ))}
        </div>
      </div>
      <Panel>
        <h4>요구 평가 준비도</h4>
        {!c.txt && !z ? (
          <p className="note">질문에 답하고 Z10 요건을 점검하세요.</p>
        ) : (
          <>
            <Verdict level={lv(z ? ((c.txt / Q134.length) * 100 + z.p) / 2 : (c.txt / Q134.length) * 100)}>
              {"서술 " + c.txt + "/" + Q134.length + " · Z10 요건 " + (z ? z.y + "/" + z.n : "—")}
            </Verdict>
            <Bars>
              <Bar label="질문지 응답" pct={(c.txt / Q134.length) * 100} warn={c.txt < Q134.length} txt={c.txt + "/" + Q134.length} />
              <Bar
                label="리더십 문항 응답"
                pct={((c.lead - c.leadBlank) / c.lead) * 100}
                warn={c.leadBlank > 0}
                txt={c.lead - c.leadBlank + "/" + c.lead}
              />
              <Bar label="Z10 요건 충족" pct={z ? z.p : 0} warn={!!z && z.p < 50} txt={z ? z.y + "/" + z.n : "—"} />
            </Bars>
            {leadMiss.length > 0 && (
              <>
                <p className="note">
                  <b>비어 있는 리더십 문항</b>
                </p>
                <ul className="small">
                  {leadMiss.map(([q, i]) => (
                    <li key={i}>
                      {i + 1}. {q}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {noZ.length > 0 && (
              <>
                <p className="note">
                  <b>&apos;아니오&apos;인 Z10 요건</b>
                </p>
                <ul className="small">
                  {noZ.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </>
            )}
            <p className="note">
              표 13.4의 7문항 중 {c.lead}개가 &apos;리더십&apos;을 함께 묻는다(문장에서 직접 센 수 — 서브노트 안의 &apos;5개&apos;·&apos;3개&apos; 기술은
              서로 달라 쓰지 않음). 요구 평가는 직원이 무엇을 모르는지만이 아니라 리더가 안전·교육을 어떻게 보고 리더도 배우는지까지 묻는
              일이다(노트 해석). 판정 색은 플랫폼 해석.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── C. 교육 개발 절차 ───────── */
function DevProc() {
  const st = get(useAppState());
  const e = yn(st.e7, E7.length);
  const s = yn(st.s15, S15.length);
  const gr = s15Groups(st);
  return (
    <Two>
      <div>
        <div className="cat">
          <h4>
            표 13.2 OSHA 교육 개발 지침 7요소 (p.331){" "}
            <span className="cnt">
              {e ? e.n : 0}/{E7.length}
            </span>
          </h4>
          {E7.map((q, i) => (
            <div className="q" key={i}>
              <span className="t">{q}</span>
              <Seg name={q} opts={YN} value={st.e7[i]} onChange={(v) => setAt("e7", i, +v)} />
            </div>
          ))}
        </div>
        <div className="cat">
          <h4>
            표 13.3 교육 과정 개발 15단계 (ANSI/ASSE Z490.1, p.333){" "}
            <span className="cnt">
              {s ? s.n : 0}/{S15.length}
            </span>
          </h4>
          {S15.map((q, i) => (
            <div className="q" key={i}>
              <span className="t small">{q}</span>
              <Seg name={q} opts={YN} value={st.s15[i]} onChange={(v) => setAt("s15", i, +v)} />
            </div>
          ))}
        </div>
      </div>
      <Panel>
        <h4>절차 이행</h4>
        {!e && !s ? (
          <p className="note">요소·단계마다 예/아니오를 고르세요.</p>
        ) : (
          <>
            <Verdict level={lv(((e ? e.p : 0) + (s ? s.p : 0)) / ((e ? 1 : 0) + (s ? 1 : 0)))}>
              {"7요소 " + (e ? e.y + "/" + e.n : "—") + " · 15단계 " + (s ? s.y + "/" + s.n : "—")}
            </Verdict>
            <Bars>
              <Bar label="표 13.2 7요소" pct={e ? e.p : 0} warn={!!e && e.p < 50} txt={e ? e.y + "/" + e.n : "—"} />
              {gr.map((g) => (
                <Bar key={g.n} label={g.n} pct={g.c ? (g.y / g.k) * 100 : 0} warn={g.c > 0 && g.y / g.k < 0.5} txt={g.c ? g.y + "/" + g.k : "—"} />
              ))}
            </Bars>
            {st.e7[0] === 0 && (
              <p className="note" style={warnNote}>
                1요소 &apos;교육이 필요한지 판단한다&apos;가 아니오 — 교육이 기본값이 아니라 판단의 결과여야 한다. A(그림 13.2)로 먼저 판단하세요.
              </p>
            )}
            {st.s15[14] === 0 && (
              <p className="note" style={warnNote}>
                15단계 &apos;수료자를 추적한다&apos;가 아니오 — 성과 격차가 해소되었는지 알 수 없다.
              </p>
            )}
            <p className="note">
              표 13.3은 격차로 시작해 격차로 끝난다(1단계 요건 → 15단계 &apos;격차가 해소되었는가?&apos;). 15단계 네 묶음은 서브노트의 분류이고,
              판정 색은 플랫폼 해석.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── D. 성인 학습 설계·방법 시간 ───────── */
function AdultD() {
  const st = get(useAppState());
  const t = yn(st.t137, T137.length);
  const ad = yn(st.ad6, ADULT6.length);
  const m = minStats(st);
  return (
    <>
      <Two>
        <div>
          <div className="cat">
            <h4>
              표 13.7 성인 학습을 위한 학습 목표 예시 (p.338){" "}
              <span className="cnt">
                {t ? t.n : 0}/{T137.length}
              </span>
            </h4>
            {T137.map((q, i) => (
              <div className="q" key={i}>
                <span className="t small">
                  {i + 1}. {q}
                </span>
                <Seg name={q} opts={YN} value={st.t137[i]} onChange={(v) => setAt("t137", i, +v)} />
              </div>
            ))}
            <p className="small muted">2번과 4번은 거의 같은 문장(성찰 시간)이다 — 원문 그대로.</p>
          </div>
          <div className="cat">
            <h4>
              성인 학습자의 특성 — 우리 교육 설계에 반영했나 (p.339){" "}
              <span className="cnt">
                {ad ? ad.n : 0}/{ADULT6.length}
              </span>
            </h4>
            {ADULT6.map((q, i) => (
              <div className="q" key={i}>
                <span className="t small">
                  {i + 1}. {q}
                </span>
                <Seg name={q} opts={YN} value={st.ad6[i]} onChange={(v) => setAt("ad6", i, +v)} />
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="cat">
            <h4>표 13.6 교육 방법 16가지 — 한 과정에 배정한 시간(분) (p.335)</h4>
            {M_BUNDLE.map(([bn, idx, part]) => (
              <div key={bn} style={{ marginBottom: 8 }}>
                <p className="small">
                  <b>{bn}</b> <span className="muted">{part ? "· 참여형(플랫폼 해석)" : ""}</span>
                </p>
                {idx.map((i) => (
                  <div className="q" key={i}>
                    <span className="t small">
                      {M136[i][0]} <span className="muted">— {M136[i][1]}</span>
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={5}
                      aria-label={M136[i][0] + " 시간(분)"}
                      style={{ ...fieldStyle, width: 80 }}
                      value={st.min[i] ?? ""}
                      placeholder="분"
                      onChange={(e) => setAt("min", i, e.target.value === "" ? null : Math.max(0, +e.target.value))}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </Two>
      <Panel style={{ marginTop: 12 }}>
        <h4>설계 점검과 방법 구성</h4>
        {!t && !ad && !m.tot ? (
          <p className="note">항목에 답하고 방법별 시간을 넣으세요.</p>
        ) : (
          <>
            <Verdict level={m.pp == null ? "" : lv(m.pp, 50, 30)}>
              {"참여형 비중 " + (m.pp == null ? "—" : Math.round(m.pp) + "% (" + m.part + "/" + m.tot + "분)") + " · 표 13.7 " + (t ? t.y + "/" + t.n : "—")}
            </Verdict>
            <Bars>
              {m.bun.map((b) => (
                <Bar key={b.n} label={b.n} pct={m.tot ? (b.v / m.tot) * 100 : 0} warn={!b.part && m.tot > 0 && b.v / m.tot > 0.5} txt={b.v + "분"} />
              ))}
              <Bar label="표 13.7 설계 항목" pct={t ? t.p : 0} warn={!!t && t.p < 50} txt={t ? t.y + "/" + t.n : "—"} />
              <Bar label="성인 학습자 특성 반영" pct={ad ? ad.p : 0} warn={!!ad && ad.p < 50} txt={ad ? ad.y + "/" + ad.n : "—"} />
            </Bars>
            <p className="note">
              원서(p.329): 전통적 안전 교육(강의·동영상·유인물)은 실습·실제 시연·시기적절한 후속 조치가 결합되지 않으면 기억·이해 가능성이
              극적으로 줄어든다. 방법 묶음(듣고 읽기·보기·해 보기·함께하기)은 서브노트의 분류이고, &apos;해 보기·함께하기&apos;를 참여형으로
              세는 것과 50%·30% 구간은 플랫폼 해석이다. 그림 13.1의 백분율(강의 5% … 90%)은 원서·번역본 모두 출처를 밝히지 않아 가중치로 쓰지
              않았다.
            </p>
          </>
        )}
      </Panel>
    </>
  );
}

/* ───────── E. 우수 교육 4특징 · 결과형 학습 목표 ───────── */
function GoodE() {
  const st = get(useAppState());
  const toast = useToast();
  const [t, setT] = useState("");
  const q = q4Score(st);
  const objs = st.obj.filter((o) => o.t.trim());
  const oo = objs.filter((o) => o.k === 1).length;
  const add = () => {
    const s = t.trim();
    if (!s) return toast("학습 목표 문장을 입력하세요");
    up((d) => void d.obj.push({ t: s, k: /수 있다\.?$/.test(s) ? 1 : null }));
    setT("");
  };
  return (
    <>
      <Two>
        <div>
          <div className="cat">
            <h4>부록 13.1 우수한 교육 프로그램의 특징 (p.341–342)</h4>
            {Q4.map((x, i) => (
              <div className="q" key={i}>
                <span className="t small">{x}</span>
                <Seg
                  name={x}
                  opts={[
                    [0, "미흡"],
                    [1, "부분"],
                    [2, "충족"],
                  ]}
                  value={st.q4[i]}
                  cls="tri"
                  onChange={(v) => setAt("q4", i, +v)}
                />
              </div>
            ))}
          </div>
          <div className="cat">
            <h4>학습 목표 문장 (p.337)</h4>
            <p className="small muted">{OBJ_GUIDE}</p>
            <div className="addrow g2">
              <input
                placeholder="예: 행사 담당자는 … 할 수 있다"
                aria-label="학습 목표"
                value={t}
                onChange={(e) => setT(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && add()}
              />
              <button className="btn primary" type="button" onClick={add}>
                추가
              </button>
            </div>
            {st.obj.map((o, i) => (
              <div className="q" key={i}>
                <span className="t small">{o.t}</span>
                <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                  <Seg
                    name={o.t}
                    opts={[
                      [0, "과정형"],
                      [1, "결과형"],
                    ]}
                    value={o.k}
                    onChange={(v) => up((d) => void (d.obj[i].k = +v))}
                  />
                  <button type="button" className="btn small" onClick={() => up((d) => void d.obj.splice(i, 1))}>
                    삭제
                  </button>
                </span>
              </div>
            ))}
          </div>
        </div>
        <Panel>
          <h4>교육 품질</h4>
          {!q && !objs.length ? (
            <p className="note">4특징을 점검하고 학습 목표를 적으세요.</p>
          ) : (
            <>
              <Verdict level={q ? lv(q.p) : objs.length ? lv((oo / objs.length) * 100) : ""}>
                {"4특징 " + (q ? Math.round(q.p) + "%" : "—") + " · 결과형 목표 " + (objs.length ? oo + "/" + objs.length : "—")}
              </Verdict>
              <Bars>
                {Q4.map((x, i) => {
                  const v = st.q4[i];
                  return <Bar key={i} label={x.split(" (")[0]} pct={v == null ? 0 : v * 50} warn={v === 0} txt={v == null ? "—" : ["미흡", "부분", "충족"][v]} />;
                })}
                <Bar
                  label="결과형 학습 목표"
                  pct={objs.length ? (oo / objs.length) * 100 : 0}
                  warn={objs.length > 0 && oo / objs.length < 0.5}
                  txt={objs.length ? oo + "/" + objs.length : "—"}
                />
              </Bars>
              <p className="note">
                원서(p.337): 안전 교육은 너무 자주 강의실 인원 수로 평가되며, 의도된 지식을 이해하고 쓰는 능력으로 평가되지 않는다. 교육의
                바람직한 결과를 모르면 손실 전(upstream·preloss) 지표의 성공을 잴 수 없다. 새 문장이 &apos;~수 있다&apos;로 끝나면 결과형으로 미리
                표시하지만(플랫폼 해석) 최종 판정은 직접 고르세요.
              </p>
            </>
          )}
        </Panel>
      </Two>
      <div className="tbl">
        <table className="cmp">
          <thead>
            <tr>
              <th className="l">과정형 (피할 것)</th>
              <th className="r">결과형 (권장)</th>
            </tr>
          </thead>
          <tbody>
            {OBJ_EX.map((r) => (
              <tr key={r[0]}>
                <td className="small">{r[0]}</td>
                <td className="small">{r[1]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small muted">위 표는 서브노트의 예시(p.337 작성 지침 적용)이며 원서 표가 아니다. 4특징 3단계 척도는 플랫폼 해석.</p>
    </>
  );
}

/* ───────── F. 3자 의사소통 확인 로그 ───────── */
function ThreeWay() {
  const st = get(useAppState());
  const toast = useToast();
  const [m, setM] = useState("");
  const [f, setF] = useState("");
  const [t, setT] = useState("");
  const n = st.tw.length;
  const rb = st.tw.filter((r) => r.rb === 1).length;
  const mis = st.tw.filter((r) => r.rb === 1 && r.ok === 0).length;
  const noRb = st.tw.filter((r) => r.rb === 0);
  const add = () => {
    const s = m.trim();
    if (!s) return toast("핵심 안전 메시지를 입력하세요");
    up((d) => void d.tw.push({ m: s, f: f.trim(), t: t.trim(), rb: null, ok: null }));
    setM("");
    setF("");
    setT("");
  };
  return (
    <>
      <ol className="small">
        {TW3.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ol>
      <div className="addrow custom" style={{ "--cols": "minmax(0,2fr) minmax(0,1fr) minmax(0,1fr) auto" } as React.CSSProperties}>
        <input placeholder="핵심 안전 메시지 (예: 분전반 B-2 차단 후 작업)" aria-label="메시지" value={m} onChange={(e) => setM(e.target.value)} />
        <input placeholder="발신자" aria-label="발신자" value={f} onChange={(e) => setF(e.target.value)} />
        <input placeholder="수신자" aria-label="수신자" value={t} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
        <button className="btn primary" type="button" onClick={add}>
          기록
        </button>
      </div>
      <div className="tbl">
        <table>
          <thead>
            <tr>
              <th>메시지</th>
              <th>발신 → 수신</th>
              <th>③ 되말하기</th>
              <th>의도와 일치</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {n ? (
              st.tw.map((r, i) => (
                <tr key={i}>
                  <td>{r.m}</td>
                  <td className="small">
                    {r.f || "—"} → {r.t || "—"}
                  </td>
                  <td>
                    <Seg
                      name="되말하기"
                      opts={[
                        [1, "함"],
                        [0, "안 함"],
                      ]}
                      value={r.rb}
                      onChange={(v) => up((d) => void (d.tw[i].rb = +v))}
                    />
                  </td>
                  <td>
                    {r.rb === 1 ? (
                      <Seg
                        name="일치"
                        opts={[
                          [1, "일치"],
                          [0, "불일치"],
                        ]}
                        value={r.ok}
                        cls="tri"
                        onChange={(v) => up((d) => void (d.tw[i].ok = +v))}
                      />
                    ) : (
                      <span className="muted small">확인 불가</span>
                    )}
                  </td>
                  <td>
                    <button type="button" className="btn small" onClick={() => up((d) => void d.tw.splice(i, 1))}>
                      삭제
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="muted">
                  교육·브리핑에서 전한 핵심 안전 메시지를 기록하세요.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Panel>
        <h4>되말하기 확인</h4>
        {!n ? (
          <p className="note">원서(p.340): 모든 교육은 3자 의사소통 방식을 따라야 한다.</p>
        ) : (
          <>
            <Verdict level={lv((rb / n) * 100, 90, 60)}>{"되말하기 " + rb + "/" + n + " · 불일치 발견 " + mis + "건"}</Verdict>
            <Bars>
              <Bar label="되말하기 실시" pct={(rb / n) * 100} warn={rb / n < 0.6} txt={Math.round((rb / n) * 100) + "%"} />
              <Bar label="되말하기로 잡은 오해" pct={rb ? (mis / rb) * 100 : 0} txt={mis + "건"} />
            </Bars>
            {noRb.length > 0 && (
              <>
                <p className="note">
                  <b>되말하기 없이 전한 메시지</b>
                </p>
                <ul className="small">
                  {noRb.map((r, i) => (
                    <li key={i}>{r.m}</li>
                  ))}
                </ul>
              </>
            )}
            <p className="note">
              교훈 3(p.340): &quot;꺼져 있는지 확인해 줘&quot;를 &quot;켜 줘&quot;로 들어 기계가 돌아갔다. 수신자가 자기 말로 바꿔 말해야 의사소통이
              성립하고, 그 과정은 이해하지 못했을 때 두려움 없이 확인·반복을 요청할 수 있다는 인식에 달려 있다(DOE HPI Vol.2). 불일치 건수는
              되말하기가 잡아낸 오해이므로 실패가 아니라 효과다. 90%·60% 구간은 플랫폼 해석.
            </p>
          </>
        )}
      </Panel>
    </>
  );
}

/* ───────── 13장 종합 ───────── */
function Summary() {
  const S = useAppState();
  const st = get(S);
  const c = scores(S);
  const a = c.a;
  const items: [string, string, string][] = [
    [
      "A 교육이 해법인가",
      a.dec ? "교육 " + (a.dec - a.by.nt) + " · 비교육 " + a.by.nt + " / " + a.dec + "건" : "—",
      a.dec ? (a.sr ? "재교육 과잉 의심" : a.dec < a.n ? "미판정 있음" : "판정 완료") : "",
    ],
    [
      "B 요구 평가 질문지·Z10",
      c.b.txt || c.b.z ? c.b.txt + "/" + Q134.length + " · Z10 " + (c.b.z ? c.b.z.y + "/" + c.b.z.n : "—") : "—",
      !(c.b.txt || c.b.z) ? "" : c.b.leadBlank ? "리더십 문항 공백 " + c.b.leadBlank : c.b.txt ? "응답 완료" : "",
    ],
    [
      "C 교육 개발 절차",
      "7요소 " + (c.c.e ? c.c.e.y + "/" + c.c.e.n : "—") + " · 15단계 " + (c.c.s ? c.c.s.y + "/" + c.c.s.n : "—"),
      st.e7[0] === 0 ? "필요 판단 없음" : st.s15[14] === 0 ? "수료자 추적 없음" : c.c.e || c.c.s ? "이행" : "",
    ],
    [
      "D 성인 학습·방법",
      "참여형 " + (c.d.pp == null ? "—" : Math.round(c.d.pp) + "%") + " · 표 13.7 " + (c.d.t ? c.d.t.y + "/" + c.d.t.n : "—"),
      c.d.pp == null ? "" : c.d.pp >= 50 ? "참여형 중심" : c.d.pp >= 30 ? "혼합" : "듣고 읽기 중심",
    ],
    [
      "E 우수 교육·학습 목표",
      "4특징 " + (c.e.q ? Math.round(c.e.q.p) + "%" : "—") + " · 결과형 " + (c.e.on ? c.e.oo + "/" + c.e.on : "—"),
      c.e.on && c.e.oo / c.e.on < 0.5 ? "과정형 목표 많음" : c.e.q ? (c.e.q.p >= 75 ? "양호" : "보완") : "",
    ],
    [
      "F 3자 의사소통",
      c.f.n ? "되말하기 " + c.f.rb + "/" + c.f.n + " · 불일치 " + c.f.mis : "—",
      c.f.n ? (c.f.rb / c.f.n >= 0.9 ? "정착" : c.f.rb / c.f.n >= 0.6 ? "일부" : "미정착") : "",
    ],
  ];
  const rx: string[] = [];
  if (a.by.nt) rx.push("비교육 조치 " + a.by.nt + "건은 교육 계획에서 빼고 불이익·보상·장애물부터 고친다 — 교육으로 풀 수 없는 문제를 교육하지 않는다(그림 13.2, p.330·334).");
  if (a.sr) rx.push("기술 기반 격차의 재교육 처방을 다시 본다 — 작업 설계·오류 방지 도구가 맞을 수 있다(DOE 경고, p.334).");
  if (a.dec && a.full < a.n) rx.push("격차마다 '방치할 때의 결과'까지 적는다 — 철저한 요구 평가의 마지막 요소다(OPM, p.331).");
  if (c.b.leadBlank) rx.push("표 13.4의 리더십 문항을 채운다 — 리더십의 태도가 교육을 무력화할 수 있다(p.328·333).");
  if (st.e7[0] === 0) rx.push("교육 개발 첫 단계를 '교육이 필요한지 판단'으로 바꾼다(표 13.2 1요소).");
  if (st.s15[14] === 0) rx.push("수료자를 추적해 성과 격차가 해소되었는지 확인한다(표 13.3 15단계).");
  if (c.d.pp != null && c.d.pp < 30) rx.push("강의·영상·유인물 시간을 줄이고 실습·시연·소그룹을 넣는다 — 실습·시연·후속 조치가 없으면 기억·이해가 극적으로 줄어든다(p.329, 표 13.6·13.7).");
  if (c.e.on && c.e.oo / c.e.on < 0.5) rx.push("학습 목표를 '무엇을 다룬다'에서 '무엇을 할 수 있다'로 고친다(p.337, 4장 SMART).");
  if (c.f.n && c.f.rb / c.f.n < 0.9) rx.push("핵심 안전 메시지마다 수신자가 자기 말로 되말하게 한다 — 모든 교육은 3자 의사소통을 따라야 한다(p.340, 교훈 3).");
  return (
    <>
      <SummaryTable rows={items} />
      <Rx title="13장 처방 (원서 근거)" items={rx} empty="모든 도구에서 양호합니다. 14장 SMS 평가로 넘어가세요." />
      <p className="note">
        13장의 흐름(p.327–343): 문화가 교육을 이긴다 → 과거 이력·격차부터 진단한다 → 교육이 해법인지 판단한다(그림 13.2·DOE 경고) → 해법이라면
        성인 학습자·참여형 방법·결과형 목표로 설계한다 → 3자 의사소통으로 이해를 확인한다. 2장 문화 진단, 11장 ABSS 관찰, 12장 직무재해분석(JHA)이
        &apos;무엇을 알아야 하는가&apos;를 만들고 13장은 실제 수행과 비교해 교육할 격차를 뽑는다.
        <SampleNote sample={st.sample} />
      </p>
    </>
  );
}

export default function Ch13View() {
  return (
    <>
      <ModHead
        pg="CHAPTER 13 · 안전 교육 요구 사항 파악 · 번역본 pp.327–343"
        title="안전 교육 요구 파악"
        steps={[
          ["#ch13-a", "A 교육이 해법인가 (그림 13.2)"],
          ["#ch13-b", "B 요구 평가 질문지 (표 13.4·13.1)"],
          ["#ch13-c", "C 교육 개발 절차 (표 13.2·13.3)"],
          ["#ch13-d", "D 성인 학습·방법 시간 (표 13.7·13.6)"],
          ["#ch13-e", "E 우수 교육·학습 목표 (부록 13.1)"],
          ["#ch13-f", "F 3자 의사소통 로그 (p.339–340)"],
          ["#ch13-r", "종합"],
          ["#ch13-q", "복습 질문"],
        ]}
      >
        <p>
          13장의 명제: 조직 문화가 강하면 최고의 교육도 무력화된다. 그래서 교육을 만들기 전에 <b>요구 성과와 실제 성과의 격차</b>를 진단하고,
          그것이 교육으로 풀 문제인지부터 판단한다. 교육이 해법이면 성인 학습자에 맞춘 참여형 방법과 결과형 학습 목표로 설계하고{" "}
          <b>3자 의사소통</b>으로 이해를 확인한다.
        </p>
      </ModHead>

      <Tool
        id="ch13-a"
        title="A. 교육이 해법인가: 격차 진단과 처방"
        src="요구 평가 정의 5요소 (OPM, 2017) p.331 · 그림 13.2 마거 의사결정 트리 p.330 · 수행 유형 3 p.336–337 · DOE 경고 p.334"
        lead="격차 1건을 한 행으로 추가하고 OPM의 다섯 요소를 적은 뒤, 그림 13.2의 질문에 답하세요. 처방은 공식 교육 실시 · 실습 실시 · 피드백 제공 · 비교육 조치 네 가지로 나뉩니다."
      >
        <GapTool />
      </Tool>

      <Tool
        id="ch13-b"
        title="B. 교육 요구 평가 질문지 + 교육·역량 요건"
        src="표 13.4 (FAA) p.333 · 표 13.1 (ANSI/AIHA Z10-2012) p.331"
        lead="표 13.4의 일곱 질문에 우리 기관의 답을 적고, Z10이 요구하는 교육·역량 요건 여섯 가지를 갖췄는지 점검합니다."
      >
        <NeedsQ />
      </Tool>

      <Tool
        id="ch13-c"
        title="C. 교육 개발 절차 점검"
        src="표 13.2 OSHA 7요소 p.331 · 표 13.3 ANSI/ASSE Z490.1 15단계 p.333"
        lead="지금 준비 중인(또는 최근에 운영한) 안전 교육 과정 하나를 정해 두 표의 요소·단계를 거쳤는지 표시하세요. 표 13.2의 첫 요소는 '교육 요구 파악'이 아니라 '교육이 필요한지 판단'입니다."
      >
        <DevProc />
      </Tool>

      <Tool
        id="ch13-d"
        title="D. 성인 학습 설계·교육 방법 시간"
        src="표 13.7 p.338 · 성인 학습자 특성 6 p.339 · 표 13.6 교육 방법 16 p.335"
        lead="같은 과정을 성인 학습 원칙으로 점검하고, 표 13.6의 방법별로 배정한 시간(분)을 넣으면 참여형 방법의 비중이 나옵니다."
      >
        <AdultD />
      </Tool>

      <Tool
        id="ch13-e"
        title="E. 우수 교육 4특징 · 결과형 학습 목표"
        src="부록 13.1 (OSHA Susan Harwood 모범 사례, 2010) p.341–342 · 학습 목표 작성 지침 p.337"
        lead="학습 목표는 학습 과정·절차가 아니라 학습 성과를 기술합니다. 과정의 목표 문장을 적고 결과형인지 가려 보세요."
      >
        <GoodE />
      </Tool>

      <Tool
        id="ch13-f"
        title="F. 3자 의사소통 확인 로그"
        src="14절 의사소통 p.339–340 · 교훈 3 p.340"
        lead="'3자'는 세 사람이 아니라 발신 → 해독 → 되말하기 확인의 3단계입니다. 교육·브리핑·작업 지시에서 전한 핵심 안전 메시지와 되말하기 여부를 기록하세요."
      >
        <ThreeWay />
      </Tool>

      <Tool id="ch13-r" title="13장 종합: 안전 교육 요구 진단 결과" src="A~F 결과를 한 장으로">
        <Summary />
      </Tool>
    </>
  );
}
