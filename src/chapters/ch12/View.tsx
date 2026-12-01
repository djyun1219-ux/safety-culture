"use client";
/** 12장 직무재해분석(JHA) — 리서치 서브노트를 바탕으로 1~10장과 같은 형식으로 새로 만든 모듈 */
import { Fragment, useState, type CSSProperties } from "react";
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
import { ACT9 } from "@/chapters/ch9/data";
import { get as get9 } from "@/chapters/ch9/logic";
import {
  BODY12,
  BODY12_GUIDE,
  HPI12,
  HTYPE12,
  LEAD12,
  MODE12,
  MX12_HEAD,
  MX12_RAW,
  NOTE12,
  OPT2_12,
  ORDER12,
  PPE12_FU,
  PPE12_STEP,
  PPEF12,
  PREC12,
  PRI12,
  PRI12_NOTE,
  PRIO12,
  REV12,
  TERM12,
  W5H12,
  W5H12_HINT,
  WHY12,
  WS12_EXAMPLE,
  WS12_FIELDS,
} from "./data";
import {
  CAT_TO_HPI,
  PR12,
  SV12,
  axis,
  code12,
  get,
  isPri,
  isRangeCell,
  jhaA,
  jhaB,
  jhaC,
  jhaD,
  jhaE,
  jhaF,
  modeName,
  scores,
  taskSorted,
  type Ch12State,
  type HML,
  type WsHead,
  type WsRow,
} from "./logic";
import { BLANK } from "./sample";

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

/** 빠진 칸을 BLANK로 채운 뒤 고친다 (예전 저장값·자리표시 상태 대비) */
const prep = (d: Ch12State) => {
  const b = clone(BLANK) as Ch12State;
  const o = d as unknown as Record<string, unknown>;
  for (const k of Object.keys(b) as (keyof Ch12State)[]) {
    if (k === "sample") continue;
    if (o[k] == null) o[k] = b[k];
  }
  d.ws = { ...b.ws, ...d.ws };
  d.ppeHd = { ...b.ppeHd, ...d.ppeHd };
};
const up = (fn: (d: Ch12State) => void) =>
  update("ch12", (d: Ch12State) => {
    prep(d);
    fn(d);
  });
function row<T>(a: T[][], i: number): T[] {
  if (!a[i]) a[i] = [];
  return a[i];
}

const YN: [number, string][] = [
  [1, "예"],
  [0, "아니오"],
];
const W3: [number, string][] = [
  [0, "없음"],
  [1, "부분"],
  [2, "답 있음"],
];
const ST3: [number, string][] = [
  [0, "미착수"],
  [1, "진행"],
  [2, "완료"],
];
const HMLS: HML[] = ["H", "M", "L"];
const hmlCls = (v: HML) => (v === "H" ? "rc3" : v === "M" ? "rc2" : v === "L" ? "rc1" : "");
const fieldStyle: CSSProperties = {
  width: "100%",
  border: "1px solid var(--line)",
  borderRadius: 6,
  padding: "6px 9px",
  background: "var(--sheet)",
};
const lv = (p: number, hi: number, mid: number): Level => (p >= hi ? "good" : p >= mid ? "mid" : "bad");

function Checks({ list, sel, label, onToggle }: { list: string[]; sel: (i: number) => boolean; label: string; onToggle: (i: number, on: boolean) => void }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }} role="group" aria-label={label}>
      {list.map((x, i) => {
        const on = sel(i);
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
            <input type="checkbox" checked={on} onChange={(e) => onToggle(i, e.target.checked)} />
            {x}
          </label>
        );
      })}
    </div>
  );
}

/* ───────── A. 작업 목록·우선순위 ───────── */
function Priority() {
  const S = useAppState();
  const st = get(S);
  const toast = useToast();
  const a = jhaA(st);
  const [name, setName] = useState("");
  const [rg, setRg] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const names = new Set(st.tasks.map((t) => t.n));
  const from9 = get9(S).rg.log.filter((r) => r.t && !names.has(r.t));
  const add = (n: string, g: number | null) => {
    if (!n.trim()) return toast("작업명을 입력하세요");
    up((d) => void d.tasks.push({ n: n.trim(), c: [], rg: g, jha: null }));
    setName("");
    setRg("");
  };
  const sorted = taskSorted(st.tasks);
  const todo = sorted.filter(({ t }) => isPri(t) && t.jha !== 1);
  return (
    <Two>
      <div>
        <div className="chips">
          {ORDER12.map((x, i) => (
            <span key={x}>{i + 1 + ". " + x}</span>
          ))}
        </div>
        <p className="small muted">작업 목록 작성 순서 (노트 해석 도식, pp.291–292)</p>
        <div className="addrow custom" style={{ "--cols": "minmax(0,1fr) 150px auto" } as React.CSSProperties}>
          <input placeholder="작업 (예: 무대 트러스 설치)" aria-label="작업명" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add(name, rg ? +rg : null)} />
          <select aria-label="9장 위험 등급" value={rg} onChange={(e) => setRg(e.target.value)}>
            <option value="">9장 등급 —</option>
            {[3, 2, 1].map((g) => (
              <option key={g} value={g}>
                {"등급 " + g + " · " + ACT9[g].n.split(" · ")[0]}
              </option>
            ))}
          </select>
          <button className="btn primary" type="button" onClick={() => add(name, rg ? +rg : null)}>
            추가
          </button>
        </div>
        {from9.length > 0 && (
          <p className="small">
            9장 B 기록에서 가져오기:{" "}
            {from9.map((r, i) => (
              <button key={i} type="button" className="btn small" style={{ margin: "2px 4px 2px 0" }} onClick={() => add(r.t, r.c)}>
                {"+ " + r.t + " (등급 " + r.c + ")"}
              </button>
            ))}
          </p>
        )}
        <div className="tbl">
          <table>
            <thead>
              <tr>
                <th>순위</th>
                <th>작업</th>
                <th>표 12.9</th>
                <th>9장 등급</th>
                <th>JHA</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {sorted.length ? (
                sorted.map(({ t, i }, k) => (
                  <Fragment key={i}>
                    <tr>
                      <td className="mono small">{k + 1}</td>
                      <td>
                        {t.n}
                        {isPri(t) && <span className="small muted"> · 우선순위</span>}
                      </td>
                      <td>
                        <button type="button" className="btn small" onClick={() => setOpen(open === i ? null : i)}>
                          {t.c.length + "/16 " + (open === i ? "닫기" : "기준")}
                        </button>
                      </td>
                      <td>
                        <select aria-label="9장 등급" value={t.rg ?? ""} onChange={(e) => up((d) => void (d.tasks[i].rg = e.target.value ? +e.target.value : null))}>
                          <option value="">—</option>
                          {[3, 2, 1].map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <Seg
                          name={t.n + " JHA"}
                          opts={[
                            [1, "작성"],
                            [0, "없음"],
                          ]}
                          value={t.jha}
                          onChange={(v) => up((d) => void (d.tasks[i].jha = +v))}
                        />
                      </td>
                      <td>
                        <button type="button" className="btn small" onClick={() => up((d) => void d.tasks.splice(i, 1))}>
                          삭제
                        </button>
                      </td>
                    </tr>
                    {open === i && (
                      <tr>
                        <td colSpan={6}>
                          <Checks
                            list={PRI12}
                            label={t.n + " 표 12.9"}
                            sel={(j) => t.c.includes(j)}
                            onToggle={(j, on) =>
                              up((d) => {
                                const c = d.tasks[i].c;
                                const x = c.indexOf(j);
                                if (on && x < 0) c.push(j);
                                if (!on && x >= 0) c.splice(x, 1);
                                c.sort((p, q) => p - q);
                              })
                            }
                          />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="muted">
                    아직 작업이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="small muted">{PRI12_NOTE}</p>
        <div className="cat">
          <h4>
            숙련 직원 검토로 드러나는 것 (p.292) <span className="cnt">{a.rev.n}/5</span>
          </h4>
          <p className="small muted">예 = 숙련 직원과 목록을 검토해 이 점을 확인했다.</p>
          {REV12.map((x, i) => (
            <div className="q" key={i}>
              <span className="t small">{i + 1 + ". " + x}</span>
              <Seg name={x} opts={YN} value={st.rev[i]} onChange={(v) => up((d) => void (d.rev[i] = +v))} />
            </div>
          ))}
        </div>
      </div>
      <Panel>
        <h4>판정</h4>
        {!a.n ? (
          <p className="note">작업을 추가하고 표 12.9 기준과 9장 위험 등급을 표시하세요.</p>
        ) : (
          <>
            {a.cov == null ? (
              <p className="small">우선순위 작업(9장 등급 3 또는 표 12.9 기준 3개 이상)이 아직 없습니다.</p>
            ) : (
              <Verdict level={lv(a.cov, 75, 40)}>
                {"우선순위 작업 " + a.pri + "개 중 JHA " + a.priJha + "개 · " + Math.round(a.cov) + "% · " + (a.cov >= 75 ? "고위험 작업이 분석됨" : a.cov >= 40 ? "일부만 분석됨" : "고위험 작업 대부분이 분석 전")}
              </Verdict>
            )}
            <Bars>
              {a.cov != null && <Bar label="우선순위 작업 JHA" pct={a.cov} warn={a.cov < 40} txt={a.priJha + "/" + a.pri} />}
              {sorted.slice(0, 6).map(({ t, i }) => (
                <Bar key={i} label={t.n} pct={(t.c.length / 16) * 100} warn={t.rg === 3} txt={"기준 " + t.c.length + (t.rg ? " · 등급 " + t.rg : "")} />
              ))}
              {a.rev.n > 0 && <Bar label="숙련 직원 검토" pct={(a.rev.g / 5) * 100} warn={a.rev.g < 3} txt={a.rev.g + "/5"} />}
            </Bars>
            {todo.length > 0 && (
              <>
                <p className="note">
                  <b>JHA 착수 순서</b>
                </p>
                <ol className="small">
                  {todo.map(({ t, i }) => (
                    <li key={i}>{t.n}</li>
                  ))}
                </ol>
              </>
            )}
            <p className="note">
              원서(pp.291–292): 모든 업무의 초기 목록을 위험 지침 카드·위험 매트릭스(9장)로 분석해 위험이 높은 순으로 정렬하고, 손실 이력·아차사고
              데이터와 종합한 뒤 숙련 직원과 검토한다. 원서는 정렬만 말하므로 &apos;우선순위 작업&apos; 기준(등급 3 또는 기준 3개 이상)과 판정
              구간(75%·40%)은 플랫폼 해석입니다. 등급은 <NavLink href="/ch9#ch9-b">9장 B 위험 지침 카드</NavLink>로 매기세요.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── B. JHA 워크시트 ───────── */
const EMPTY_ROW: WsRow = { t: "", ra: "", nr: false, hz: "", ev: "", pc: "", ppe: "", rr: "" };
function Worksheet() {
  const st = get(useAppState());
  const toast = useToast();
  const b = jhaB(st);
  const [f, setF] = useState<WsRow>(EMPTY_ROW);
  const heads: [keyof WsHead, string][] = [
    ["pg", WS12_FIELDS[0]],
    ["no", WS12_FIELDS[1]],
    ["job", WS12_FIELDS[2]],
    ["ppe", WS12_FIELDS[3]],
    ["own", WS12_FIELDS[12]],
    ["ana", WS12_FIELDS[13]],
    ["rev", WS12_FIELDS[14]],
  ];
  const add = () => {
    if (!f.t.trim()) return toast("업무 설명(단계별 과제)을 입력하세요");
    up((d) => void d.rows.push({ ...f, t: f.t.trim() }));
    setF(EMPTY_ROW);
  };
  const hmlSel = (v: HML, on: (x: HML) => void, label: string) => (
    <select aria-label={label} value={v} onChange={(e) => on(e.target.value as HML)}>
      <option value="">—</option>
      {HMLS.map((x) => (
        <option key={x} value={x}>
          {x}
        </option>
      ))}
    </select>
  );
  const txt = (k: "t" | "hz" | "ev" | "pc" | "ppe", label: string) => (
    <label className="small" style={{ display: "block", marginBottom: 6 }}>
      {label}
      <input style={fieldStyle} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
    </label>
  );
  return (
    <>
      <Two>
        <div>
          {heads.map(([k, l]) => (
            <label className="small" style={{ display: "block", marginBottom: 6 }} key={k}>
              {l}
              <input style={fieldStyle} value={st.ws[k]} onChange={(e) => up((d) => void (d.ws[k] = e.target.value))} />
            </label>
          ))}
          <div className="cat">
            <h4>단계 추가</h4>
            {txt("t", WS12_FIELDS[4])}
            <div className="q">
              <span className="t small">{WS12_FIELDS[5]}</span>
              {hmlSel(f.ra, (x) => setF({ ...f, ra: x }), "RA")}
            </div>
            <div className="q">
              <span className="t small">{WS12_FIELDS[6]}</span>
              <input type="checkbox" aria-label="NR" checked={f.nr} onChange={(e) => setF({ ...f, nr: e.target.checked })} />
            </div>
            {txt("hz", WS12_FIELDS[7])}
            {txt("ev", WS12_FIELDS[8])}
            {txt("pc", WS12_FIELDS[9])}
            {txt("ppe", "과제별 PPE (부록 12.2 주석 6)")}
            <div className="q">
              <span className="t small">{WS12_FIELDS[10]}</span>
              {hmlSel(f.rr, (x) => setF({ ...f, rr: x }), "RR")}
            </div>
            <button className="btn primary" type="button" onClick={add}>
              단계 추가
            </button>
          </div>
        </div>
        <Panel>
          <h4>판정</h4>
          {!b.n ? (
            <p className="note">단계(과제)를 추가하고 RA·RR을 매기세요.</p>
          ) : (
            <>
              <Verdict level={b.hi.length ? "bad" : b.noPc.length || b.noPpe.length || !b.signed ? "mid" : "good"}>
                {b.hi.length
                  ? "잔류 위험 H " + b.hi.length + "단계 — 통제를 더 찾을 때까지 진행하지 않음"
                  : b.noPc.length || b.noPpe.length || !b.signed
                    ? "빠진 칸 있음 — 예방 조치·과제별 PPE·직원 서명 확인"
                    : "모든 단계가 통제·서명됨"}
              </Verdict>
              <Bars>
                <Bar label="RA→RR 감소 단계" pct={b.rated ? (b.red / b.rated) * 100 : 0} warn={b.rated > 0 && b.red / b.rated < 0.5} txt={b.red + "/" + b.rated} />
                <Bar label="예방 조치 기재" pct={((b.n - b.noPc.length) / b.n) * 100} warn={b.noPc.length > 0} txt={b.n - b.noPc.length + "/" + b.n} />
                <Bar label="과제별 PPE 기재" pct={((b.n - b.noPpe.length) / b.n) * 100} warn={b.noPpe.length > 0} txt={b.n - b.noPpe.length + "/" + b.n} />
                <Bar label="부록 12.2 주석 반영" pct={(b.notes.g / 8) * 100} warn={b.notes.n > 0 && b.notes.g < 6} txt={b.notes.g + "/8"} />
              </Bars>
              <ul className="small">
                {b.hi.map((r, i) => (
                  <li key={i}>
                    <span className="code rc3">H</span>
                    {r.t}
                  </li>
                ))}
                {b.noPc.map((r, i) => (
                  <li key={"pc" + i}>예방 조치 없음: {r.t}</li>
                ))}
                {b.noPpe.map((r, i) => (
                  <li key={"ppe" + i}>과제별 PPE 없음: {r.t}</li>
                ))}
                {!b.signed && <li>기타 검토자(직원 포함) 서명이 없습니다 — 직원 서명으로 재해요인 합의를 확인한다(부록 12.2 주석 3).</li>}
                {b.up > 0 && <li>RR이 RA보다 높은 단계 {b.up}개 — 등급을 다시 확인하세요.</li>}
                {b.nr > 0 && <li>비정형 과제(NR) {b.nr}개 — 표 12.9 우선순위 기준입니다.</li>}
              </ul>
              <p className="note">
                12장에는 RA·RR의 H/M/L 정의가 없어 9장 정의를 그대로 씁니다(플랫폼 해석, 부록 12.2 주석은 RR 칸에서 9장 참조를 안내): <b>H</b> = 9장 등급 3 ·{" "}
                {ACT9[3].n} / <b>M</b> = 등급 2 · {ACT9[2].n} / <b>L</b> = 등급 1 · {ACT9[1].n}.
              </p>
            </>
          )}
        </Panel>
      </Two>
      <h4 style={{ marginTop: 14 }}>워크시트 (부록 12.1)</h4>
      <div className="tbl">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>업무 설명 (단계별 과제)</th>
              <th>RA</th>
              <th>NR</th>
              <th>재해요인/결과</th>
              <th>위험 발생 상황</th>
              <th>예방 조치</th>
              <th>과제별 PPE</th>
              <th>RR</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {st.rows.length ? (
              st.rows.map((r, i) => (
                <tr key={i}>
                  <td className="mono small">{i + 1}</td>
                  <td>{r.t}</td>
                  <td>
                    <span className={"code " + hmlCls(r.ra)}>{r.ra || "—"}</span>
                  </td>
                  <td>{r.nr ? "X" : ""}</td>
                  <td className="small">{r.hz}</td>
                  <td className="small">{r.ev}</td>
                  <td className="small">{r.pc}</td>
                  <td className="small">{r.ppe}</td>
                  <td>{hmlSel(r.rr, (x) => up((d) => void (d.rows[i].rr = x)), "RR " + (i + 1))}</td>
                  <td>
                    <button type="button" className="btn small" onClick={() => up((d) => void d.rows.splice(i, 1))}>
                      삭제
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={10} className="muted">
                  아직 단계가 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="small muted">{WS12_FIELDS[11]}</p>
      <div className="cat">
        <h4>
          부록 12.2 주석 요점 (p.312) <span className="cnt">{b.notes.n}/8</span>
        </h4>
        <p className="small muted">예 = 우리 JHA에 반영되어 있다.</p>
        {NOTE12.map((x, i) => (
          <div className="q" key={i}>
            <span className="t small">{i + 1 + ". " + x}</span>
            <Seg name={x} opts={YN} value={st.notes[i]} onChange={(v) => up((d) => void (d.notes[i] = +v))} />
          </div>
        ))}
      </div>
      <details className="small">
        <summary>표 12.8 JHA 기본 용어 (p.301) · 부록 12.1 작성 예시 행 (p.311)</summary>
        <div className="tbl">
          <table>
            <tbody>
              {TERM12.map((r) => (
                <tr key={r[0]}>
                  <td>
                    <b>{r[0]}</b>
                  </td>
                  <td>{r[1]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul>
          {WS12_EXAMPLE.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </details>
    </>
  );
}

/* ───────── C. 5W1H ───────── */
function FiveW() {
  const st = get(useAppState());
  const c = jhaC(st);
  return (
    <Two>
      <div>
        <label className="small" style={{ display: "block", marginBottom: 6 }}>
          점검할 JHA
          <input style={fieldStyle} placeholder="예: 무대 트러스 설치 JHA" value={st.w5name} onChange={(e) => up((d) => void (d.w5name = e.target.value))} />
        </label>
        {W5H12.map((g, gi) => (
          <div className="cat" key={g.g}>
            <h4>
              {g.g}{" "}
              <span className="cnt">
                {c.g[gi].n}/{g.items.length}
              </span>
            </h4>
            {g.items.map((q, i) => {
              const h = W5H12_HINT[gi + "-" + i];
              return (
                <div className="q" key={i}>
                  <span className="t small">
                    {q}
                    {h && (
                      <>
                        <br />
                        <span className="muted">원문 뜻: {h}</span>
                      </>
                    )}
                  </span>
                  <Seg name={q} opts={W3} value={(st.w5[gi] || [])[i]} cls="tri" onChange={(v) => up((d) => void (row(d.w5, gi)[i] = +v))} />
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <Panel>
        <h4>판정</h4>
        {c.all == null ? (
          <p className="note">JHA 한 건을 읽고 질문마다 답이 적혀 있는지 고르세요.</p>
        ) : (
          <>
            <Verdict level={lv(c.all, 75, 50)}>
              {"5W1H 충실도 " + Math.round(c.all) + "% · " + (c.all >= 75 ? "이야기가 완결됨" : c.all >= 50 ? "일부 의문사가 비어 있음" : "단계·재해요인 목록 수준")}
            </Verdict>
            <Bars>
              {W5H12.map((g, gi) => (
                <Bar key={g.g} label={axis(g.g)} pct={c.g[gi].p} warn={c.g[gi].n > 0 && c.g[gi].p < 50} txt={c.g[gi].n ? Math.round(c.g[gi].p) + "%" : "—"} />
              ))}
            </Bars>
            {c.weak.length > 0 && (
              <p className="small">
                보강할 의문사: <b>{c.weak.map(axis).join(" · ")}</b>
              </p>
            )}
            {c.blank.length > 0 && <p className="small muted">아직 답하지 않은 표: {c.blank.join(", ")}</p>}
            <p className="note">
              원서(pp.299–300): JHA는 업무에 대한 이야기를 조직 안에 전하는 의사소통 도구이며, 5W1H 질문으로 이야기를 완성한다(Roughton &amp;
              Crutchfield, 2016; Strubler, 2018). 원서에는 채점 기준이 없어 3단계 척도와 구간(75%·50%)은 플랫폼 해석입니다. &apos;원문 뜻&apos;은 노트가
              영문과 대조해 다시 읽은 문구입니다. 3장 D 안전 메시지 설계기와 연결됩니다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── D. 인적 오류 전조·수행 유형 ───────── */
function Precursors() {
  const st = get(useAppState());
  const d = jhaD(st);
  const m = st.mode;
  const hpi = d.top != null ? HPI12[CAT_TO_HPI[d.top]] : null;
  return (
    <Two>
      <div>
        <label className="small" style={{ display: "block", marginBottom: 6 }}>
          분석할 과제
          <input style={fieldStyle} placeholder="예: 트러스 핀 체결" value={st.prName} onChange={(e) => up((x) => void (x.prName = e.target.value))} />
        </label>
        {PREC12.map((g, gi) => (
          <div className="cat" key={g.g}>
            <h4>
              {(gi < 2 ? "표 12.10 · " : "표 12.11 · ") + g.g} <span className="cnt">{d.by[gi]}/8</span>
            </h4>
            <Checks
              list={g.items}
              label={g.g}
              sel={(i) => (st.prec[gi] || [])[i] === 1}
              onToggle={(i, on) => up((x) => void (row(x.prec, gi)[i] = on ? 1 : 0))}
            />
          </div>
        ))}
        <div className="cat">
          <h4>세 가지 업무 수행 유형 (p.305)</h4>
          <Seg name="수행 유형" opts={MODE12[0].slice(1).map((x, i) => [i, x] as const)} value={m} onChange={(v) => up((x) => void (x.mode = +v))} />
          <details className="small" style={{ marginTop: 8 }}>
            <summary>유형 비교표</summary>
            <div className="tbl">
              <table>
                <thead>
                  <tr>
                    {MODE12[0].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {MODE12.slice(1).map((r) => (
                    <tr key={r[0]}>
                      {r.map((x, i) => (
                        <td key={i} className={i ? "small" : undefined}>
                          {i ? x : <b>{x}</b>}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      </div>
      <Panel>
        <h4>판정</h4>
        {!d.total && m == null ? (
          <p className="note">과제에 해당하는 전조를 체크하고 수행 유형을 고르세요.</p>
        ) : (
          <>
            {d.total > 0 && (
              <Verdict level={d.total >= 8 ? "bad" : d.total >= 4 ? "mid" : "good"}>
                {"오류 전조 " + d.total + "/32 · " + (d.total >= 8 ? "오류가 일어나기 쉬운 상황" : d.total >= 4 ? "전조가 겹치기 시작" : "전조 적음")}
              </Verdict>
            )}
            <Bars>
              {PREC12.map((g, gi) => (
                <Bar key={g.g} label={g.g} pct={(d.by[gi] / 8) * 100} warn={d.top === gi && d.by[gi] > 0} txt={d.by[gi] + "/8"} />
              ))}
            </Bars>
            {d.top != null && (
              <p className="small">
                가장 많은 범주: <b>{PREC12[d.top].g}</b>
              </p>
            )}
            {m != null && (
              <>
                <p className="note">
                  <b>{modeName(m)} — 이 과제의 JHA</b>
                </p>
                <ul className="small">
                  <li>
                    {MODE12[2][0]}: {MODE12[2][m + 1]}
                  </li>
                  <li>
                    {MODE12[3][0]}: {MODE12[3][m + 1]}
                  </li>
                  <li>
                    {MODE12[4][0]}: {MODE12[4][m + 1]}
                  </li>
                </ul>
              </>
            )}
            {hpi && (
              <p className="small">
                먼저 볼 인적 성과 도구 — <b>{hpi[0]}</b> 수준: {hpi[1]} (막는 것: {hpi[2]})
              </p>
            )}
            <p className="note">
              유형별 JHA 형태는 원서 근거입니다(p.305): 지식 기반 작업은 작업 시작 전 JHA를 수립해 접근별 단계와 최악 시나리오를 정의하고 권장 통제를 동료
              검토한다. 전조 수 구간(8·4)과 &apos;범주 → 인적 성과 도구 수준&apos; 대응은 플랫폼 해석입니다. 세 수준의 도구는 그림 12.6–12.8(pp.307–308) 노트
              정리표입니다. 질문하는 태도·중단은 <NavLink href="/ch9#ch9-a">9장 A 의문 제기 태도 점검</NavLink>과 같은 도구입니다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── E. PPE용 위험 코드 매트릭스 ───────── */
function PpeMatrix() {
  const st = get(useAppState());
  const toast = useToast();
  const e = jhaE(st);
  const [sv, setSv] = useState<number | null>(null);
  const [pr, setPr] = useState<number | null>(null);
  const [f, setF] = useState({ st: "", ty: "0", src: "", bp: "", ctl: "" });
  const code = sv != null && pr != null ? code12(sv, pr) : null;
  const add = () => {
    if (!f.st.trim()) return toast("업무/작업 단계를 입력하세요");
    if (sv == null || pr == null) return toast("매트릭스에서 중대성과 발생 확률을 고르세요");
    up((d) => void d.ppe.push({ st: f.st.trim(), ty: +f.ty, src: f.src.trim(), bp: f.bp.trim(), sv, pr, ctl: f.ctl.trim() }));
    setF({ st: "", ty: f.ty, src: "", bp: "", ctl: "" });
    setSv(null);
    setPr(null);
  };
  const hd: ["job" | "loc" | "by" | "date", string][] = [
    ["job", "업무/작업"],
    ["loc", "장소"],
    ["by", "평가 수행자"],
    ["date", "평가 날짜"],
  ];
  return (
    <>
      <Two>
        <div>
          <div className="addrow custom" style={{ "--cols": "repeat(2,minmax(0,1fr))" } as React.CSSProperties}>
            {hd.map(([k, l]) => (
              <input key={k} placeholder={l} aria-label={l} value={st.ppeHd[k]} onChange={(ev) => up((d) => void (d.ppeHd[k] = ev.target.value))} />
            ))}
          </div>
          <div className="cat">
            <h4>단계 추가</h4>
            <label className="small" style={{ display: "block", marginBottom: 6 }}>
              업무/작업 단계
              <input style={fieldStyle} value={f.st} onChange={(ev) => setF({ ...f, st: ev.target.value })} />
            </label>
            <label className="small" style={{ display: "block", marginBottom: 6 }}>
              위험 유형
              <select style={fieldStyle} value={f.ty} onChange={(ev) => setF({ ...f, ty: ev.target.value })}>
                {HTYPE12.map((t, i) => (
                  <option key={t[0]} value={i}>
                    {t[0] + " — " + t[1]}
                  </option>
                ))}
              </select>
            </label>
            <label className="small" style={{ display: "block", marginBottom: 6 }}>
              재해요인원
              <input style={fieldStyle} value={f.src} onChange={(ev) => setF({ ...f, src: ev.target.value })} />
            </label>
            <label className="small" style={{ display: "block", marginBottom: 6 }}>
              위험에 노출되는 신체 부위
              <input style={fieldStyle} value={f.bp} onChange={(ev) => setF({ ...f, bp: ev.target.value })} />
            </label>
            <label className="small" style={{ display: "block", marginBottom: 6 }}>
              {PPEF12[9]}
              <input style={fieldStyle} value={f.ctl} onChange={(ev) => setF({ ...f, ctl: ev.target.value })} />
            </label>
            <button className="btn primary" type="button" onClick={add}>
              단계 추가
            </button>
          </div>
          <details className="small" style={{ marginTop: 8 }}>
            <summary>옵션 2 지침 (pp.320–321) · 원문 안내</summary>
            <p>{PPEF12[0]}</p>
            <ul>
              {OPT2_12.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </details>
        </div>
        <div>
          <div className="rgm" role="grid" aria-label="직무재해분석 매트릭스 (부록 12.11)" style={{ gridTemplateColumns: "96px repeat(5,minmax(0,1fr))" }}>
            <div className="rgh">{MX12_HEAD[0]}</div>
            {MX12_HEAD.slice(1).map((h) => (
              <div className="rgh" key={h}>
                {h}
              </div>
            ))}
            {MX12_RAW.map((r, s) => (
              <Fragment key={r[0]}>
                <div className="rgh">{r[0]}</div>
                {PR12.map((_, p) => {
                  const c = code12(s, p);
                  return (
                    <button
                      key={p}
                      type="button"
                      className={`rgc rc${4 - c}${s === sv && p === pr ? " on" : ""}`}
                      onClick={() => {
                        setSv(s);
                        setPr(p);
                      }}
                    >
                      {isRangeCell(s, p) ? c + "*" : c}
                    </button>
                  );
                })}
              </Fragment>
            ))}
          </div>
          <p className="small muted">
            가로 = 발생 확률(A–E), 세로 = 부상의 심각도(I–IV). 교차값이 위험 코드입니다(1 높음 · 2 중 · 3 낮음). * III–C 칸은 원문이 &quot;2–3&quot;이라 보수적으로
            2를 씁니다(플랫폼 해석). 칸 색은 9장과 맞춰 코드 1 = 빨강, 3 = 녹색입니다.
          </p>
          <Panel>
            <h4>판정</h4>
            {code != null && (
              <p className="small">
                선택: {SV12[sv as number]}–{PR12[pr as number]} → <span className={"code rc" + (4 - code)}>{code}</span>
                {PRIO12[code - 1][1]} — {PRIO12[code - 1][2]}
              </p>
            )}
            {!e.n ? (
              <p className="note">매트릭스에서 칸을 골라 단계를 추가하세요.</p>
            ) : (
              <>
                <Verdict level={e.by[1] ? "bad" : e.by[2] ? "mid" : "good"}>
                  {e.by[1]
                    ? "위험 코드 1 " + e.by[1] + "단계 — 해당 작업 단계 즉시 중단"
                    : e.by[2]
                      ? "위험 코드 2 " + e.by[2] + "단계 — 가능한 한 빨리 통제"
                      : "모두 코드 3 — 추가 조치 불필요"}
                </Verdict>
                <Bars>
                  {[1, 2, 3].map((k) => (
                    <Bar key={k} label={"코드 " + k + " · " + PRIO12[k - 1][1]} pct={(e.by[k] / e.n) * 100} warn={k === 1 && e.by[k] > 0} txt={e.by[k] + "단계"} />
                  ))}
                </Bars>
                {e.noCtl > 0 && <p className="small">코드 1·2인데 통제 방법이 비어 있는 단계 {e.noCtl}개.</p>}
                <p className="note">
                  판정은 원서 기준입니다(위험 우선순위, p.321): 1 높음 = 재해요인이 제거·통제될 때까지 작업 즉시 중단, 2 중 = 용납할 수 없음·가능한 한 빨리 통제, 3
                  낮음 = 통제 불필요. 통제는 공학적·작업 관행·행정적 통제가 먼저, 그다음 PPE(p.322). 9장 카드 등급과는 번호 방향이 반대입니다 — 코드 1 ≈ 9장
                  등급 3(대응은 플랫폼 해석).
                </p>
              </>
            )}
          </Panel>
        </div>
      </Two>
      <h4 style={{ marginTop: 14 }}>PPE 위험 평가 (부록 12.11)</h4>
      <div className="tbl">
        <table>
          <thead>
            <tr>
              <th>단계</th>
              <th>위험 유형</th>
              <th>재해요인원</th>
              <th>신체 부위</th>
              <th>중대성–확률</th>
              <th>코드</th>
              <th>통제 방법</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {st.ppe.length ? (
              st.ppe.map((r, i) => {
                const c = code12(r.sv, r.pr);
                return (
                  <tr key={i}>
                    <td>{r.st}</td>
                    <td className="small">{HTYPE12[r.ty]?.[0]}</td>
                    <td className="small">{r.src}</td>
                    <td className="small">{r.bp}</td>
                    <td className="mono small">
                      {SV12[r.sv]}–{PR12[r.pr]}
                      {isRangeCell(r.sv, r.pr) ? "*" : ""}
                    </td>
                    <td>
                      <span className={"code rc" + (4 - c)}>{c}</span>
                    </td>
                    <td className="small">{r.ctl}</td>
                    <td>
                      <button type="button" className="btn small" onClick={() => up((d) => void d.ppe.splice(i, 1))}>
                        삭제
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className="muted">
                  아직 단계가 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <details className="small">
        <summary>위험 유형 10가지 (p.320) · 평가 인증 칸</summary>
        <ul>
          {HTYPE12.map((t) => (
            <li key={t[0]}>
              <b>{t[0]}</b> — {t[1]}
            </li>
          ))}
        </ul>
        <p>
          {PPEF12[10]}
          <br />
          {PPEF12[11]}
        </p>
      </details>
    </>
  );
}

/* ───────── F. PPE 재해요인 평가·준수 ───────── */
function PpeCompliance() {
  const st = get(useAppState());
  const f = jhaF(st);
  const setBody = (i: number, fn: (b: { x: number | null | undefined; el: number | null | undefined; ppe: string }) => void) =>
    up((d) => {
      if (!d.body[i]) d.body[i] = { x: null, el: null, ppe: "" };
      fn(d.body[i]!);
    });
  return (
    <Two>
      <div>
        <div className="cat">
          <h4>
            부록 12.9 PPE 요건 준수 지침 (p.317) <span className="cnt">{f.stDone}/6 완료</span>
          </h4>
          {PPE12_STEP.map((x, i) => (
            <div className="q" key={i}>
              <span className="t small">{i + 1 + ". " + x}</span>
              <Seg name={x} opts={ST3} value={st.pst[i]} cls="tri" onChange={(v) => up((d) => void (d.pst[i] = +v))} />
            </div>
          ))}
          {PPE12_FU.map((x, i) => (
            <div className="q" key={"fu" + i}>
              <span className="t small">{x.replace(/ \(예\/아니오\)/, "")}</span>
              <Seg name={x} opts={YN} value={st.fu[i]} onChange={(v) => up((d) => void (d.fu[i] = +v))} />
            </div>
          ))}
        </div>
        <div className="cat">
          <h4>
            부록 12.10 신체 부위별 인증 양식 (pp.317–319) <span className="cnt">{f.bodyN}/9</span>
          </h4>
          {BODY12.map((b, i) => {
            const v = st.body[i];
            return (
              <div key={b.p} style={{ padding: "8px 0", borderTop: i ? "1px dashed var(--line)" : undefined }}>
                <div className="q" style={{ padding: 0 }}>
                  <span className="t small">
                    <b>{b.p}</b>
                    <br />
                    <span className="muted">활동: {b.act}</span>
                    <br />
                    <span className="muted">노출: {b.exp}</span>
                  </span>
                  <Seg
                    name={b.p + " 노출"}
                    opts={[
                      [1, "노출 있음"],
                      [0, "없음"],
                    ]}
                    value={v?.x}
                    onChange={(x) => setBody(i, (o) => void (o.x = +x))}
                  />
                </div>
                {v?.x === 1 && (
                  <div className="q" style={{ padding: "4px 0 0" }}>
                    <span className="t small">공학적·작업장·관리적 통제로 PPE 없이 제거할 수 있는가?</span>
                    <Seg name={b.p + " 제거"} opts={YN} value={v.el} onChange={(x) => setBody(i, (o) => void (o.el = +x))} />
                  </div>
                )}
                {v?.x === 1 && v.el === 0 && (
                  <input
                    style={{ ...fieldStyle, padding: "4px 8px", fontSize: 12.5, marginTop: 4 }}
                    placeholder={"필요한 PPE 유형 — 예: " + b.ppe}
                    aria-label={b.p + " 필요 PPE"}
                    value={v.ppe || ""}
                    onChange={(ev) => setBody(i, (o) => void (o.ppe = ev.target.value))}
                  />
                )}
              </div>
            );
          })}
          <details className="small" style={{ marginTop: 8 }}>
            <summary>부록 12.10 지침 · 원문 대조 메모</summary>
            <ul>
              {BODY12_GUIDE.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </details>
        </div>
      </div>
      <Panel>
        <h4>판정</h4>
        {!f.steps.n && !f.fu.n && !f.bodyN ? (
          <p className="note">지침 단계를 표시하고 신체 부위별 노출을 고르세요.</p>
        ) : (
          <>
            <Verdict level={f.fuNo ? "bad" : f.stDone < 6 ? "mid" : "good"}>
              {f.fuNo
                ? "후속 조치 '아니요' " + f.fuNo + "개 — 이전 단계를 다시 검토해 시정"
                : f.stDone < 6
                  ? "6단계 중 " + f.stDone + "단계 완료"
                  : "6단계 완료 · 후속 조치 이상 없음"}
            </Verdict>
            <Bars>
              <Bar label="지침 6단계" pct={f.steps.p} warn={f.steps.n > 0 && f.steps.p < 50} txt={f.stDone + "/6 완료"} />
              <Bar label="후속 조치 '예'" pct={(f.fu.g / 4) * 100} warn={f.fuNo > 0} txt={f.fu.g + "/4"} />
              <Bar label="PPE 필요 부위" pct={f.exposed ? (f.need.length / f.exposed) * 100 : 0} warn={f.needBlank.length > 0} txt={f.need.length + "/" + f.exposed + " 노출"} />
            </Bars>
            {f.need.length > 0 && (
              <ul className="small">
                {f.need.map((p) => (
                  <li key={p.b.p}>
                    <b>{p.b.p}</b> — {p.v?.ppe ? p.v.ppe : <span style={{ color: "var(--warn)" }}>PPE 유형 미기재</span>}
                  </li>
                ))}
              </ul>
            )}
            <p className="note">
              원서 규칙(p.317): 후속 조치에 &apos;아니요&apos;가 있으면 이전 단계를 다시 검토해 시정한다. PPE보다 먼저 공학적·관리적·작업 관행 통제를 고려한다(부록
              12.9 2단계·p.322). 판정 구간은 플랫폼 해석입니다. 장갑·칼 항목은 <NavLink href="/ch11#ch11-d">11장 D 기계/장비별 점검표</NavLink>와 연결됩니다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── 12장 종합 ───────── */
function Summary() {
  const S = useAppState();
  const st = get(S);
  const c = scores(S);
  const b = jhaB(st);
  const f = jhaF(st);
  const items: [string, string, string][] = [
    ["A 우선순위 작업 JHA", c.cov == null ? (c.tasks ? "작업 " + c.tasks + "개" : "—") : Math.round(c.cov) + "% (" + c.priJha + "/" + c.pri + ")", c.cov == null ? "" : c.cov >= 75 ? "분석됨" : c.cov >= 40 ? "일부" : "분석 전"],
    ["B JHA 워크시트", c.steps ? "단계 " + c.steps + " · 감소 " + c.red + " · RR H " + c.hi : "—", c.steps ? (c.hi ? "잔류 위험 H" : b.noPc.length || b.noPpe.length || !b.signed ? "빈칸" : "완성") : ""],
    ["C 5W1H 충실도", c.w5 == null ? "—" : Math.round(c.w5) + "%", c.w5 == null ? "" : c.w5 >= 75 ? "완결" : c.w5 >= 50 ? "일부 빔" : "목록 수준"],
    [
      "D 인적 오류 전조",
      c.prec || c.mode != null ? c.prec + "/32" + (c.mode != null ? " · " + modeName(c.mode) : "") : "—",
      c.prec ? (c.prec >= 8 ? "오류 쉬움" : c.prec >= 4 ? "겹침" : "적음") : "",
    ],
    ["E PPE 위험 코드", c.ppeN ? "1: " + c.codes[1] + " · 2: " + c.codes[2] + " · 3: " + c.codes[3] : "—", c.ppeN ? (c.codes[1] ? "즉시 중단" : c.codes[2] ? "빨리 통제" : "낮음") : ""],
    ["F PPE 평가·준수", c.pst || c.fuN || c.bodyN ? c.pst + "/6 완료 · '아니요' " + c.fuNo + (c.bodyN ? " · 노출 부위 " + c.bodyN : "") : "—", c.pst || c.fuN || c.bodyN ? (c.fuNo ? "재검토" : c.pst < 6 ? "진행 중" : "완료") : ""],
  ];
  const rx: string[] = [];
  const todo = taskSorted(st.tasks).filter(({ t }) => isPri(t) && t.jha !== 1);
  if (todo.length) rx.push("JHA를 위험이 높은 순서로 착수한다: " + todo.map(({ t }) => t.n).join(" → ") + " (pp.291–292, 표 12.9).");
  if (st.rev.some((v) => v === 0)) rx.push("작업 목록을 숙련 직원과 검토해 숨겨진 비정형 업무·2·3교대 업무를 찾는다 — 핵심은 JHA의 모든 단계에 직원을 포함하는 것(p.292).");
  if (c.hi) rx.push("잔류 위험(RR)이 H인 단계 " + c.hi + "개: 9장 표 9.7 등급 3과 같이 중단하고 추가 조언을 구한 뒤, 회피·공학적 통제·관리적 조치·PPE 순으로 통제를 더한다(표 12.8 '분석').");
  if (b.n && !b.signed) rx.push("직원이 JHA에 서명해 재해요인에 대한 합의를 확인하고 감독자 검토·서명을 기록한다(부록 12.2 주석 3).");
  if (b.noPpe.length) rx.push("과제별 PPE 칸을 채운다 — 시설 전체 PPE와 과제별 PPE를 구분한다(부록 12.2 주석 6).");
  if (c.weak.length) rx.push("5W1H 중 " + c.weak.map(axis).join("·") + " 질문에 답을 보강해 JHA를 '이야기'로 완성한다(표 12.2–12.7).");
  if (c.mode === 2) rx.push("지식 기반 과제: 작업 시작 전 JHA를 수립해 접근별 단계와 최악 시나리오를 정의하고 권장 통제를 동료 검토한다(p.305).");
  if (c.prec >= 4) rx.push("오류 전조가 겹친 과제는 작업 전 브리핑·자가 확인·질문하는 태도 같은 인적 성과 도구를 붙인다(그림 12.6–12.8) — 9장 A와 연결.");
  if (c.codes[1]) rx.push("위험 코드 1 단계 " + c.codes[1] + "개: 재해요인이 제거·통제될 때까지 해당 작업 단계를 즉시 중단한다(부록 12.11 위험 우선순위).");
  if (c.fuNo) rx.push("PPE 후속 조치 '아니요' " + c.fuNo + "개: 이전 단계를 다시 검토해 시정한다(부록 12.9, p.317).");
  if (f.needBlank.length) rx.push("PPE가 필요한 부위(" + f.needBlank.map((p) => p.b.p).join(", ") + ")의 PPE 유형을 명시한다(부록 12.10 지침 2).");
  return (
    <>
      <SummaryTable rows={items} />
      <Rx title="12장 처방 (원서 근거)" items={rx} empty="모든 도구에서 양호합니다. 13장 안전 교육 요구 파악으로 넘어가세요." />
      <details className="small" style={{ marginTop: 8 }}>
        <summary>표 12.1 JHA가 중요한 이유 (p.292) · JHA 임시 팀 관리자 자질 (p.297)</summary>
        <ul>
          {WHY12.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <ul>
          {LEAD12.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </details>
      <p className="note">
        12장의 명제: JHA는 업무를 단계·과제로 쪼개 재해요인을 찾고 통제하는 도구이자, 업무에 대한 이야기를 전하는 의사소통 통로이며 안전관리시스템의
        토대다(pp.290–310). 원서 기준을 쓴 곳은 E의 매트릭스·위험 우선순위와 F의 &apos;아니요 → 재검토&apos; 규칙이고, 나머지 구간은 플랫폼 해석입니다.
        <SampleNote sample={st.sample} />
      </p>
    </>
  );
}

export default function Ch12View() {
  return (
    <>
      <ModHead
        pg="CHAPTER 12 · 직무재해분석(JHA) 활용 · 번역본 pp.289–325"
        title="직무재해분석(JHA)"
        steps={[
          ["#ch12-a", "A 작업 목록·JHA 우선순위 (표 12.9)"],
          ["#ch12-b", "B JHA 워크시트 (부록 12.1·12.2)"],
          ["#ch12-c", "C 5W1H 충실도 (표 12.2~12.7)"],
          ["#ch12-d", "D 인적 오류 전조·수행 유형 (표 12.10·12.11)"],
          ["#ch12-e", "E PPE용 위험 코드 매트릭스 (부록 12.11)"],
          ["#ch12-f", "F PPE 재해요인 평가·준수 (부록 12.9·12.10)"],
          ["#ch12-r", "종합"],
          ["#ch12-q", "복습 질문"],
        ]}
      >
        <p>
          12장의 명제: <b>직무재해분석(JHA, 번역본: 작업 위험 분석)</b>은 직무를 단계와 과제로 나눠 재해요인을 찾고 통제하는 도구이자, 업무에 대한
          이야기를 조직 안에 전하는 의사소통 통로다. 직원 참여·임시 팀으로 만들고 인적 성과(HPI) 원칙·오류 전조·수행 유형으로 넓혀, 물리적 재해요인만 보는
          전통 JHA의 한계를 넘으라고 저자는 말합니다. 이 모듈은 우선순위 선정부터 워크시트·서술 점검·인적 오류·PPE 평가까지 원서 표와 부록을 도구로
          옮겼습니다.
        </p>
        <p className="small muted">
          쪽 번호는 번역본 기준입니다. 원서 대조: 12장은 원서와 번역본 모두 p.289에서 시작합니다. 번역본 11장 PDF의 인쇄 쪽 번호가 p.295까지 이어지는 것은 번역으로 분량이 늘어서입니다. 용어: hazard = 재해요인, risk = 위험.
        </p>
      </ModHead>

      <Tool
        id="ch12-a"
        title="A. 작업 목록·JHA 우선순위 선정"
        src="작업 목록 작성 순서 (pp.291–292) · 숙련 직원 검토 5 (p.292) · 표 12.9 우선순위가 높은 작업 (p.301)"
        lead="기관의 작업을 목록으로 만들고, 작업마다 표 12.9의 우선순위 기준에 해당하는 것을 체크하고 9장 위험 등급을 붙이세요. 위험이 높은 순서로 정렬되고, JHA가 없는 우선순위 작업이 착수 순서로 나옵니다."
      >
        <Priority />
      </Tool>

      <Tool
        id="ch12-b"
        title="B. JHA 워크시트"
        src="부록 12.1 JHA 사전 위험 평가 워크시트 예시 (p.311) · 부록 12.2 주석 (p.312) · 표 12.8 JHA 기본 용어 (p.301)"
        lead="작업 하나를 단계별 과제로 쪼개 재해요인·위험 발생 상황·예방 조치를 적고, 통제 전(RA)과 통제 후(RR) 위험 등급을 매기세요. 직원 서명으로 재해요인에 대한 합의를 기록합니다."
      >
        <Worksheet />
      </Tool>

      <Tool
        id="ch12-c"
        title="C. JHA 서술 5W1H 충실도 점검"
        src="표 12.2~12.7 누가·무엇·어디서·언제·왜·어떻게 (pp.299–300) · 29문"
        lead="작성한 JHA 한 건을 읽으며 29개 질문마다 답이 적혀 있는지 고르세요. 비어 있는 의문사가 그 JHA가 전하지 못하는 이야기입니다."
      >
        <FiveW />
      </Tool>

      <Tool
        id="ch12-d"
        title="D. 인적 오류 전조·수행 유형 점검"
        src="표 12.10·12.11 인적 오류 전조 (p.303) · 세 가지 업무 수행 유형 (p.305) · 세 수준의 인적 성과 도구 (그림 12.6–12.8, pp.307–308)"
        lead="과제 하나를 골라 오류를 부르는 전조 32개 중 해당하는 것을 체크하고, 그 과제가 기술·규칙·지식 기반 중 어느 수행 유형인지 고르세요. 유형에 맞는 JHA 형태가 나옵니다."
      >
        <Precursors />
      </Tool>

      <Tool
        id="ch12-e"
        title="E. PPE용 위험 코드 매트릭스"
        src="부록 12.11 PPE를 위한 직무재해분석 평가 옵션 2 (pp.320–322) · 위험 유형 10 · 매트릭스 4×5 · 위험 우선순위"
        lead="작업 단계마다 위험 유형과 재해요인원·신체 부위를 적고, 매트릭스에서 부상의 심각도(I–IV)와 발생 확률(A–E)을 고르면 위험 코드 1·2·3이 나옵니다. 현재 PPE를 착용하지 않는다고 가정하고 평가합니다(옵션 2 지침 1)."
      >
        <PpeMatrix />
      </Tool>

      <Tool
        id="ch12-f"
        title="F. PPE 재해요인 평가·준수 점검"
        src="부록 12.9 PPE 요건 준수를 위한 지침 예시 (p.317) · 부록 12.10 PPE 위험 평가 옵션 1 신체 부위별 인증 양식 (pp.317–319)"
        lead="PPE 평가 6단계의 진행과 후속 조치 4문을 표시하고, 작업 구역을 돌며 신체 부위 9곳의 노출을 고르세요. PPE 없이 제거할 수 없는 노출만 필요한 PPE를 적습니다."
      >
        <PpeCompliance />
      </Tool>

      <Tool id="ch12-r" title="12장 종합: 직무재해분석 진단 결과" src="A~F 결과를 한 장으로">
        <Summary />
      </Tool>
    </>
  );
}
