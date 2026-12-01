"use client";
/** 16장 콘텐츠 제작 전략 수립하기 — 서브노트 기반 신규 모듈 (도구 A~F + 종합) */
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
  A_PRE,
  A_Q,
  B_WARN,
  CAVEAT,
  CHANNELS,
  COMMENTATOR,
  CP_ELEMENTS,
  C_CORE,
  C_CORE_LABEL,
  C_ITEMS,
  C_RULE,
  F_CHECK,
  F_SRC,
  IPO_FIELDS,
  KINDS,
  METHODS,
  OFFICIAL_KINDS,
  OSHA,
  PLAG,
  ROLES,
  ROLE_SHORT,
  ROWSE,
  SME,
  SME_INTRO,
  T163,
  TARGETS,
  TEN_K,
  WIKI,
} from "./data";
import {
  A_WARN,
  CORE,
  exStats,
  get,
  norm,
  rpMet,
  rpStats,
  scores,
  shStats,
  srcStats,
  stStats,
  topicFilled,
  vcMet,
  vcStats,
  vcVerdict,
  type Ch16State,
} from "./logic";

const up = (fn: (d: Ch16State) => void) =>
  update("ch16", (d) => {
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
  [1, "예"],
  [0, "아니오"],
] as const;

/* ───────── A. 콘텐츠 제작 전략 7문항 ───────── */
function Strategy() {
  const st = get(useAppState());
  const toast = useToast();
  const [t, setT] = useState("");
  const s = stStats(st);
  const p = pct(s.full, s.n);
  const add = () => {
    const v = t.trim();
    if (!v) return toast("주제를 입력하세요");
    up((d) => void d.st.push({ t: v, a: A_Q.map(() => "") }));
    setT("");
  };
  return (
    <Two>
      <div>
        <div className="addrow g2">
          <input
            placeholder="조사할 주제 (예: 폭염기 야외 행사장 온열질환 예방)"
            aria-label="주제"
            value={t}
            onChange={(e) => setT(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <button className="btn primary" type="button" onClick={add}>
            주제 추가
          </button>
        </div>
        {!st.st.length && <p className="note">주제를 추가하면 7문항 워크시트가 열립니다.</p>}
        {st.st.map((tp, i) => (
          <div className="cat" key={i}>
            <h4>
              {i + 1}. {tp.t} <span className="cnt">{topicFilled(tp)}/7</span>
              <button type="button" className="btn small" onClick={() => up((d) => void d.st.splice(i, 1))}>
                삭제
              </button>
            </h4>
            {A_Q.map((q, k) => {
              const id = "a16-" + i + "-" + k;
              const warn = A_WARN.includes(k) && !(tp.a[k] || "").trim();
              return (
                <div style={{ marginBottom: 6 }} key={k}>
                  <label htmlFor={id} className="small" style={{ display: "block", marginBottom: 2, color: warn ? "var(--warn)" : undefined }}>
                    {k + 1}. {q}
                  </label>
                  <textarea
                    id={id}
                    rows={1}
                    style={fieldStyle}
                    value={tp.a[k] || ""}
                    onChange={(e) => {
                      const v = e.target.value;
                      up((d) => void (d.st[i].a[k] = v));
                    }}
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <Panel>
        <h4>전략 판정</h4>
        {!s.n ? (
          <p className="note">주제를 넣고 질문에 답하면 판정이 나옵니다.</p>
        ) : (
          <>
            <Verdict level={p >= 80 ? "good" : p >= 50 ? "mid" : "bad"}>
              7문항 모두 답한 주제 {s.full}/{s.n} · {p >= 80 ? "전략이 문서화됨" : p >= 50 ? "일부 주제가 빈칸" : "전략 없이 조사 중"}
            </Verdict>
            <Bars>
              {A_Q.map((_, k) => (
                <Bar key={k} label={k + 1 + "번"} pct={s.perQ[k]} warn={s.perQ[k] < 100} txt={Math.round(s.perQ[k]) + "%"} />
              ))}
            </Bars>
            {s.gap > 0 && (
              <p className="note" style={{ color: "var(--warn)" }}>
                반론(4)·반론자(5)·검토자(6) 중 빈 칸이 있는 주제 {s.gap}개. 반박될 지점과 검토자를 먼저 정해야 게시 후 정정을
                줄입니다(노트 해석).
              </p>
            )}
            <p className="note">
              막대는 문항마다 답을 적은 주제의 비율입니다. 판정선(80%·50%)은 플랫폼 해석이며, 원서는 질문만 제시합니다.
            </p>
          </>
        )}
        <p className="note">원서(p.394): {A_PRE}</p>
      </Panel>
    </Two>
  );
}

/* ───────── B. 큐레이션 역할 4유형 · 공유 기록 ───────── */
function Shares() {
  const st = get(useAppState());
  const toast = useToast();
  const [f, setF] = useState({ d: "", t: "", to: "리더십 팀", ty: "1", ch: "공식", link: "1", xc: "1" });
  const s = shStats(st);
  const p = pct(s.link, s.n);
  const add = () => {
    if (!f.t.trim()) return toast("자료 제목을 입력하세요");
    up((d) => void d.sh.push({ d: f.d, t: f.t.trim(), to: f.to, ty: +f.ty, ch: f.ch, link: +f.link, xc: Math.max(0, +f.xc || 0) }));
    setF({ ...f, d: "", t: "" });
  };
  return (
    <>
      <div className="tbl">
        <table className="cmp">
          <thead>
            <tr>
              <th className="l">유형 (원어)</th>
              <th>하는 일</th>
              <th className="r">원문 요점</th>
            </tr>
          </thead>
          <tbody>
            {ROLES.map((r) => (
              <tr key={r[0]}>
                <td>{r[0]}</td>
                <td>{r[1]}</td>
                <td className="small">{r[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="addrow custom" style={{ "--cols": "140px minmax(0,2fr) minmax(0,1fr) minmax(0,1fr)" } as React.CSSProperties}>
        <input type="date" aria-label="공유일" value={f.d} onChange={(e) => setF({ ...f, d: e.target.value })} />
        <input placeholder="자료 제목" aria-label="자료 제목" value={f.t} onChange={(e) => setF({ ...f, t: e.target.value })} />
        <select aria-label="대상" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })}>
          {TARGETS.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select aria-label="역할 유형" value={f.ty} onChange={(e) => setF({ ...f, ty: e.target.value })}>
          {ROLE_SHORT.map((x, k) => (
            <option key={x} value={k + 1}>
              {x}
            </option>
          ))}
        </select>
      </div>
      <div className="addrow custom" style={{ "--cols": "minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) auto", marginTop: -2 } as React.CSSProperties}>
        <select aria-label="채널" value={f.ch} onChange={(e) => setF({ ...f, ch: e.target.value })}>
          <option value="공식">공식 채널</option>
          <option value="개인">개인 채널</option>
        </select>
        <select aria-label="원문 링크" value={f.link} onChange={(e) => setF({ ...f, link: e.target.value })}>
          <option value="1">원문 링크 첨부</option>
          <option value="0">원문 링크 없음</option>
        </select>
        <input type="number" min={0} aria-label="교차확인 출처 수" placeholder="교차확인 출처 수" value={f.xc} onChange={(e) => setF({ ...f, xc: e.target.value })} />
        <button className="btn primary" type="button" onClick={add}>
          기록 추가
        </button>
      </div>
      <div className="tbl">
        <table>
          <thead>
            <tr>
              <th>공유일</th>
              <th>자료</th>
              <th>대상</th>
              <th>유형</th>
              <th>채널</th>
              <th>원문 링크</th>
              <th>교차확인</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {st.sh.length ? (
              st.sh.map((r, i) => (
                <tr key={i}>
                  <td className="mono small">{r.d || "—"}</td>
                  <td>
                    {r.t}
                    {r.ty >= 3 && r.link !== 1 && (
                      <>
                        <br />
                        <span className="small" style={{ color: "var(--warn)" }}>
                          ③·④인데 원문 링크 없음 (원서 규칙 위반)
                        </span>
                      </>
                    )}
                  </td>
                  <td className="small">{r.to}</td>
                  <td className="small">{ROLE_SHORT[r.ty - 1] || "—"}</td>
                  <td className="small">{r.ch}</td>
                  <td>
                    <Seg name={r.t + " 원문 링크"} opts={YN} value={r.link} cls="tri" onChange={(v) => up((d) => void (d.sh[i].link = +v))} />
                  </td>
                  <td className="mono small">{r.xc}</td>
                  <td>
                    <button type="button" className="btn small" onClick={() => up((d) => void d.sh.splice(i, 1))}>
                      삭제
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="muted">
                  아직 공유 기록이 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Panel>
        <h4>공유 기록 판정</h4>
        {!s.n ? (
          <p className="note">공유한 자료를 기록하면 원문 링크 첨부율과 교차확인율이 나옵니다.</p>
        ) : (
          <>
            <Verdict level={s.viol ? "bad" : p >= 90 ? "good" : "mid"}>
              원문 링크 {s.link}/{s.n} ({Math.round(p)}%) ·{" "}
              {s.viol ? "③·④ 링크 누락 " + s.viol + "건" : p >= 90 ? "출처가 따라감" : "링크 없는 공유가 있음"}
            </Verdict>
            <Bars>
              <Bar label="원문 링크 첨부" pct={p} warn={p < 90} txt={s.link + "/" + s.n} />
              <Bar label="교차확인 2개 이상" pct={pct(s.xc2, s.n)} warn={s.xc2 < s.n} txt={s.xc2 + "/" + s.n} />
              {ROLE_SHORT.map((r, k) => (
                <Bar key={r} label={r} pct={pct(s.byType[k], s.n)} txt={s.byType[k] + "건"} />
              ))}
            </Bars>
            <p className="note">
              원서 규칙(p.393): 큐레이션된 추천(③)은 해설 뒤에 늘 원문 링크를 붙인다. ②는 믿을 만한 사이트와 검증된 전문
              동료만 쓴다(Lua, 2018, p.392). 링크 누락을 위반으로 표시하는 것은 원서 규칙이고, ④에도 같은 규칙을 적용하는 것과
              비율 판정선(90%)은 플랫폼 해석입니다(노트 KPI K03·K04).
            </p>
            {s.personal > 0 && (
              <p className="note" style={{ color: "var(--warn)" }}>
                개인 채널 공유 {s.personal}건 — 기관의 SNS·홍보 지침을 확인하세요. {B_WARN} (p.392)
              </p>
            )}
          </>
        )}
      </Panel>
    </>
  );
}

/* ───────── C. 공유 전 검증 점검 ───────── */
function Verify() {
  const st = get(useAppState());
  const toast = useToast();
  const [n, setN] = useState("");
  const s = vcStats(st);
  const add = () => {
    const v = n.trim();
    if (!v) return toast("자료 이름을 입력하세요");
    up((d) => void d.vc.push({ n: v, v: C_ITEMS.map(() => null) }));
    setN("");
  };
  return (
    <Two>
      <div>
        <p className="small">
          <b>원서 핵심 질문(p.396):</b> {C_CORE}
        </p>
        <div className="addrow g2">
          <input
            placeholder="공유하려는 자료"
            aria-label="자료 이름"
            value={n}
            onChange={(e) => setN(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <button className="btn primary" type="button" onClick={add}>
            자료 추가
          </button>
        </div>
        {!st.vc.length && <p className="note">자료를 추가하세요.</p>}
        {st.vc.map((x, i) => (
          <div className="cat" key={i}>
            <h4>
              {i + 1}. {x.n} <span className="cnt">{vcVerdict(x) === "ok" ? "공유 가능" : "공유 보류"} · {vcMet(x)}/8</span>
              <button type="button" className="btn small" onClick={() => up((d) => void d.vc.splice(i, 1))}>
                삭제
              </button>
            </h4>
            {C_ITEMS.map((q, k) => (
              <div className="q" key={k}>
                <span className="t small">
                  {CORE.includes(k) ? (
                    <>
                      <b>원서 핵심 · {C_CORE_LABEL[k]}</b> <span className="muted">{q}</span>
                    </>
                  ) : (
                    <>
                      <span className="muted">[노트 보강]</span> {q}
                    </>
                  )}
                </span>
                <Seg
                  name={q}
                  opts={[
                    [1, "확인"],
                    [0, "미확인"],
                  ]}
                  value={x.v[k]}
                  cls="tri"
                  onChange={(v) => up((d) => void (d.vc[i].v[k] = +v))}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
      <Panel>
        <h4>검증 판정</h4>
        {!s.n ? (
          <p className="note">자료마다 8문항을 점검하면 판정이 나옵니다.</p>
        ) : (
          <>
            <Verdict level={s.hold === 0 ? "good" : s.ok > 0 ? "mid" : "bad"}>
              공유 가능 {s.ok} · 공유 보류 {s.hold} / {s.n}건 · 8문항 충족률 {Math.round(s.rate)}%
            </Verdict>
            <Bars>
              {C_ITEMS.map((q, k) => (
                <Bar
                  key={k}
                  label={CORE.includes(k) ? C_CORE_LABEL[k] : q.split(":")[0]}
                  pct={s.per[k]}
                  warn={s.per[k] < 100}
                  txt={Math.round(s.per[k]) + "%"}
                />
              ))}
            </Bars>
            <p className="note">
              앞 3문항(품질·신뢰도·진짜인가)은 원서 p.396의 핵심 질문이고, 나머지 5문항은 서브노트가 원문 여러 문장(pp.392–396)에서
              구성한 보강 목록입니다. 핵심 3문항 중 하나라도 미확인이면 &apos;공유 보류&apos;로 보는 판정은 플랫폼 해석입니다.
            </p>
          </>
        )}
        <p className="note">원서(p.393): {C_RULE}</p>
        <p className="note">15장 A의 데이터 품질 7차원 점검이 이 단계의 앞 단계입니다.</p>
      </Panel>
    </Two>
  );
}

/* ───────── D. 입력·처리·출력 기록지 · 입력 채널 등록부 ───────── */
function Ipo() {
  const S = useAppState();
  const st = get(S);
  const toast = useToast();
  const [f, setF] = useState({ n: "", k: KINDS[0] as string, nc: "1", m: METHODS[0] as string, out: TARGETS[0] as string });
  const s = srcStats(st);
  const b = shStats(st);
  const p = pct(s.off, s.n);
  const add = () => {
    if (!f.n.trim()) return toast("출처 이름을 입력하세요");
    up((d) => void d.src.push({ n: f.n.trim(), k: f.k, nc: +f.nc, m: f.m, out: f.out }));
    setF({ ...f, n: "" });
  };
  return (
    <>
      <div className="tbl">
        <table className="cmp">
          <thead>
            <tr>
              <th className="l">채널</th>
              <th>하는 일</th>
              <th className="r">원문 요점 (p.397)</th>
            </tr>
          </thead>
          <tbody>
            {CHANNELS.map((r) => (
              <tr key={r[0]}>
                <td>{r[0]}</td>
                <td>{r[1]}</td>
                <td className="small">{r[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Two>
        <div>
          <h4>큐레이션 기록지 (9칸)</h4>
          {IPO_FIELDS.map((q, i) => (
            <div style={{ marginBottom: 6 }} key={i}>
              <label htmlFor={"ipo" + i} className="small" style={{ display: "block", marginBottom: 2 }}>
                {i + 1}. {q}
              </label>
              <input
                id={"ipo" + i}
                style={fieldStyle}
                value={st.ipo[i] || ""}
                onChange={(e) => {
                  const v = e.target.value;
                  up((d) => void (d.ipo[i] = v));
                }}
              />
            </div>
          ))}
        </div>
        <div>
          <h4>입력 채널 등록부</h4>
          <div className="addrow custom" style={{ "--cols": "minmax(0,1fr) minmax(0,1fr)" } as React.CSSProperties}>
            <input placeholder="출처 이름" aria-label="출처 이름" value={f.n} onChange={(e) => setF({ ...f, n: e.target.value })} />
            <select aria-label="종류" value={f.k} onChange={(e) => setF({ ...f, k: e.target.value })}>
              {KINDS.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select aria-label="비상업·동료 검토" value={f.nc} onChange={(e) => setF({ ...f, nc: e.target.value })}>
              <option value="1">비상업·동료 검토 예</option>
              <option value="0">광고·판매 섞임</option>
            </select>
            <select aria-label="수집 방법" value={f.m} onChange={(e) => setF({ ...f, m: e.target.value })}>
              {METHODS.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select aria-label="출력 대상" value={f.out} onChange={(e) => setF({ ...f, out: e.target.value })}>
              {TARGETS.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <button className="btn primary" type="button" onClick={add}>
              출처 등록
            </button>
          </div>
          <div className="tbl">
            <table>
              <thead>
                <tr>
                  <th>출처</th>
                  <th>종류</th>
                  <th>비상업</th>
                  <th>수집</th>
                  <th>출력</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {st.src.length ? (
                  st.src.map((r, i) => (
                    <tr key={i}>
                      <td>{r.n}</td>
                      <td className="small">{r.k}</td>
                      <td className="small">{r.nc === 1 ? "예" : r.nc === 0 ? "아니오" : "—"}</td>
                      <td className="small">{r.m}</td>
                      <td className="small">{r.out}</td>
                      <td>
                        <button type="button" className="btn small" onClick={() => up((d) => void d.src.splice(i, 1))}>
                          삭제
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="muted">
                      아직 등록한 출처가 없습니다.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </Two>
      <Panel style={{ marginTop: 12 }}>
        <h4>입력 채널 판정</h4>
        {!s.n ? (
          <p className="note">출처를 등록하면 공식 출처 비율이 나옵니다.</p>
        ) : (
          <>
            <Verdict level={p >= 70 ? "good" : p >= 40 ? "mid" : "bad"}>
              공식 출처 {s.off}/{s.n} ({Math.round(p)}%) · {p >= 70 ? "믿을 만한 입력" : p >= 40 ? "섞인 입력" : "상업·비공식 위주"}
            </Verdict>
            <Bars>
              {KINDS.map((k) => {
                const c = st.src.filter((x) => x.k === k).length;
                return <Bar key={k} label={k} pct={pct(c, s.n)} warn={!OFFICIAL_KINDS.includes(k) && c > 0} txt={c + "개"} />;
              })}
              <Bar label="비상업·동료 검토" pct={pct(s.nc, s.n)} warn={s.nc < s.n} txt={s.nc + "/" + s.n} />
            </Bars>
          </>
        )}
        <p className="note">
          기록지 {s.ipo}/9칸 작성. 대상별 발송(B 공유 기록): {TARGETS.map((t, k) => t + " " + b.byTo[k] + "건").join(" · ")}.
        </p>
        <p className="note">
          공식 출처(정부·규제기관·전문 협회·동료 심사) 비율과 판정선(70%·40%)은 플랫폼 해석입니다(노트 KPI K08·K09). 원서 입력
          채널 기준: 잘 알려진 출처의 동료 검토 정보, 주로 비상업 사이트(p.397). 그림 16.2(p.398)는 RSS 피드 → Feedly → 출력
          대상의 흐름을 보여 줍니다.
        </p>
        <details style={{ marginTop: 8 }}>
          <summary className="small">표 16.3 선별된 RSS 피드 자료 (부록 16.2, 번역본 p.414) — 이름만</summary>
          <ul className="small">
            {T163.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p className="small muted">
            미확인: 표의 피드 주소는 원문 당시 것이고 현재 작동 여부를 확인하지 않아 싣지 않았습니다. 미국·캐나다 기관
            목록이므로 국내에서는 정부·규제기관 보도자료 등으로 바꿔 등록합니다(예시 데이터의 국내 출처도 이름만 적음).
          </p>
          <p className="small muted">{COMMENTATOR.replace(/\s*\(원서 p\.412\)$/, "")} (부록 16.2)</p>
        </details>
      </Panel>
    </>
  );
}

/* ───────── E. 전문성 판정 ───────── */
function Expertise() {
  const st = get(useAppState());
  const e = st.ex;
  const s = exStats(st);
  const setEx = (fn: (x: Ch16State["ex"]) => void) => up((d) => fn(d.ex));
  // 입력 중인 문자열은 따로 들고 있어야 지우거나 "2.5"처럼 소수를 칠 수 있다. 유효한 값만 저장한다.
  const [raw, setRaw] = useState<Partial<Record<"hpw" | "wpy" | "yrs", string>>>({});
  const num = (label: string, val: number, key: "hpw" | "wpy" | "yrs") => (
    <label className="small" style={{ display: "block", marginBottom: 6 }}>
      {label}
      <input
        type="number"
        min={0}
        step={key === "yrs" ? 0.5 : 1}
        style={fieldStyle}
        value={raw[key] ?? String(val)}
        onChange={(ev) => {
          const t = ev.target.value;
          setRaw((r) => ({ ...r, [key]: t }));
          const v = parseFloat(t);
          if (Number.isFinite(v) && v >= 0) setEx((x) => void (x[key] = v));
        }}
        onBlur={() => setRaw((r) => ({ ...r, [key]: undefined }))}
      />
    </label>
  );
  return (
    <Two>
      <div>
        <h4>OSHA 세 정의 — 안전 담당 본인 기준</h4>
        <div className="cat">
          <div className="q">
            <span className="t small">
              <b>{OSHA[0][0]}</b> ({OSHA[0][2]}) {OSHA[0][1]}
            </span>
            <Seg name={OSHA[0][0]} opts={YN} value={e.auth} cls="tri" onChange={(v) => setEx((x) => void (x.auth = +v))} />
          </div>
        </div>
        <div className="cat">
          <p className="small" style={{ margin: 0 }}>
            <b>{OSHA[1][0]}</b> ({OSHA[1][2]}) {OSHA[1][1]}
          </p>
          <p className="small muted" style={{ margin: "2px 0" }}>
            {CP_ELEMENTS}
          </p>
          {["① 식별 능력", "② 시정 권한"].map((l, k) => (
            <div className="q" key={l}>
              <span className="t small">{l}</span>
              <Seg name={l} opts={YN} value={e.cp[k]} cls="tri" onChange={(v) => setEx((x) => void (x.cp[k] = +v))} />
            </div>
          ))}
        </div>
        <div className="cat">
          <div className="q">
            <span className="t small">
              <b>{OSHA[2][0]}</b> ({OSHA[2][2]}) {OSHA[2][1]}
            </span>
            <Seg name={OSHA[2][0]} opts={YN} value={e.qual} cls="tri" onChange={(v) => setEx((x) => void (x.qual = +v))} />
          </div>
        </div>
        <h4 style={{ marginTop: 12 }}>주제 전문가(SME) — {SME_INTRO} (p.394)</h4>
        {SME.map((q, k) => (
          <div className="q" key={k}>
            <span className="t small">{q}</span>
            <Seg name={q} opts={YN} value={e.sme[k]} cls="tri" onChange={(v) => setEx((x) => void (x.sme[k] = +v))} />
          </div>
        ))}
        <h4 style={{ marginTop: 12 }}>Rowse의 팁 3 (p.394)</h4>
        {ROWSE.map((q, k) => (
          <div className="q" key={k}>
            <span className="t small">{q}</span>
            <Seg
              name={q}
              opts={[
                [1, "실천"],
                [0, "미흡"],
              ]}
              value={e.rowse[k]}
              cls="tri"
              onChange={(v) => setEx((x) => void (x.rowse[k] = +v))}
            />
          </div>
        ))}
        <h4 style={{ marginTop: 12 }}>1만 시간 계산 (관찰 상자, p.395)</h4>
        {num("주당 실무 시간 (원문 40)", e.hpw, "hpw")}
        {num("연 근무 주 수 (원문 50)", e.wpy, "wpy")}
        {num("안전 실무 연수", e.yrs, "yrs")}
      </div>
      <Panel>
        <h4>전문성 판정</h4>
        {!s.answered ? (
          <p className="note">정의 항목에 답하거나 근무 시간을 넣으면 판정이 나타납니다.</p>
        ) : (
        <>
        <Verdict level={s.defs === 3 ? "good" : s.defs >= 1 ? "mid" : "bad"}>
          OSHA 정의 충족 {s.defs}/3 · 유능한 자 {s.comp ? "충족" : "미충족"}
        </Verdict>
        {!s.comp && e.cp[0] === 1 && e.cp[1] === 0 && (
          <p className="note" style={{ color: "var(--warn)" }}>
            식별 능력은 있으나 시정 권한이 없습니다. 능력만 있고 권한이 없으면 유능한 자가 아니다(노트, p.393). 7장 B 책임·권한
            정렬과 함께 보세요.
          </p>
        )}
        <h4 style={{ marginTop: 10 }}>1만 시간 진척 (참고값)</h4>
        <Verdict level={s.hrs >= 10000 ? "good" : "mid"}>
          누적 {s.hrs.toLocaleString("ko-KR")}시간 · {Math.round(s.pct)}%
          {s.left != null && s.hrs < 10000 ? " · 남은 기간 약 " + s.left.toFixed(1) + "년" : ""}
        </Verdict>
        <Bars>
          <Bar label="1만 시간" pct={s.pct} warn={s.pct < 50} txt={Math.round(s.pct) + "%"} />
          <Bar label="SME 정의" pct={pct(e.sme.filter((v) => v === 1).length, 3)} txt={e.sme.filter((v) => v === 1).length + "/3"} />
          <Bar label="Rowse 팁" pct={pct(e.rowse.filter((v) => v === 1).length, 3)} warn={e.rowse.some((v) => v === 0)} txt={e.rowse.filter((v) => v === 1).length + "/3"} />
        </Bars>
        <p className="note">
          연 {s.perYr.toLocaleString("ko-KR")}시간 기준 1만 시간까지 {s.toTenK == null ? "—" : s.toTenK.toFixed(1) + "년"}. 원서
          계산(p.395):
        </p>
        <ul className="small">
          {TEN_K.map((l) => {
            const m = /^(.*?\S)(\d[\d,]*시간)$/.exec(l);
            return <li key={l}>{m && !l.includes("=") ? m[1] + " — " + m[2] : l}</li>;
          })}
        </ul>
        <p className="note">반론(p.395): {CAVEAT}</p>
        <p className="note">
          1만 시간 진척을 판정처럼 보여 주는 것은 참고값(플랫폼 해석)입니다. OSHA 정의와 CSP 요건은 미국 제도(원문 2018년
          서술)이며, 국내 안전관리자·관리감독자 제도와의 대응은 원서 근거가 없어 참고 비교로만 씁니다.
        </p>
        </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── F. 인용·표절 점검 ───────── */
function Citation() {
  const st = get(useAppState());
  const toast = useToast();
  const [n, setN] = useState("");
  const s = rpStats(st);
  const add = () => {
    const v = n.trim();
    if (!v) return toast("보고서 이름을 입력하세요");
    up((d) => void d.rp.push({ n: v, v: F_CHECK.map(() => null), wiki: null }));
    setN("");
  };
  return (
    <Two>
      <div>
        <details>
          <summary className="small">원문 근거 문장 7개 (p.396, 398)</summary>
          <ol className="small">
            {F_SRC.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
        </details>
        <div className="addrow g2">
          <input
            placeholder="리더십 팀에 낼 보고서·메모"
            aria-label="보고서 이름"
            value={n}
            onChange={(e) => setN(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <button className="btn primary" type="button" onClick={add}>
            보고서 추가
          </button>
        </div>
        {!st.rp.length && <p className="note">점검할 보고서를 추가하세요.</p>}
        {st.rp.map((r, i) => (
          <div className="cat" key={i}>
            <h4>
              {i + 1}. {r.n} <span className="cnt">{rpMet(r)}/7{r.wiki === 1 ? " · 수정 필요" : ""}</span>
              <button type="button" className="btn small" onClick={() => up((d) => void d.rp.splice(i, 1))}>
                삭제
              </button>
            </h4>
            {F_CHECK.map((q, k) => (
              <div className="q" key={k}>
                <span className="t small" title={F_SRC[k]}>
                  {k + 1}. {q}
                </span>
                <Seg name={q} opts={YN} value={r.v[k]} cls="tri" onChange={(v) => up((d) => void (d.rp[i].v[k] = +v))} />
              </div>
            ))}
            <div className="q">
              <span className="t small">
                <b>위키백과를 출처로 인용했는가</b> (원서 규칙, p.395)
              </span>
              <Seg
                name="위키백과 인용"
                opts={[
                  [0, "아니오"],
                  [1, "예"],
                ]}
                value={r.wiki}
                onChange={(v) => up((d) => void (d.rp[i].wiki = +v))}
              />
            </div>
          </div>
        ))}
      </div>
      <Panel>
        <h4>인용 판정</h4>
        {!s.n ? (
          <p className="note">보고서를 추가하고 점검하면 판정이 나옵니다.</p>
        ) : (
          <>
            <Verdict level={s.fix ? "bad" : s.full === s.n ? "good" : "mid"}>
              7문항 충족 {s.full}/{s.n} · 충족률 {Math.round(s.rate)}%{s.fix ? " · 수정 필요 " + s.fix + "건" : ""}
            </Verdict>
            <Bars>
              {st.rp.map((r, i) => (
                <Bar key={i} label={r.n} pct={pct(rpMet(r), 7)} warn={r.wiki === 1 || rpMet(r) < 5} txt={rpMet(r) + "/7"} />
              ))}
            </Bars>
            {s.fix > 0 && (
              <p className="note" style={{ color: "var(--warn)" }}>
                원서(p.395): {WIKI} 위키백과에 달린 링크를 따라가 원 출처로 바꿔 인용합니다.
              </p>
            )}
          </>
        )}
        <p className="note">
          체크 문항은 원문 근거 문장 7개를 줄인 것으로 문장화와 판정선은 플랫폼 해석입니다. 위키백과 인용을 &apos;수정 필요&apos;로
          보는 것은 원서 규칙입니다.
        </p>
        <p className="note">표절의 정의(p.398): {PLAG}</p>
      </Panel>
    </Two>
  );
}

/* ───────── 16장 종합 ───────── */
function Summary() {
  const S = useAppState();
  const st = get(S);
  const c = scores(S);
  const lp = pct(c.b.link, c.b.n);
  const op = pct(c.d.off, c.d.n);
  const items: [string, string, string][] = [
    ["A 콘텐츠 제작 전략", c.a.n ? c.a.full + "/" + c.a.n + " 주제 완성 · 공백 " + c.a.gap : "—", c.a.n ? (pct(c.a.full, c.a.n) >= 80 ? "문서화" : "빈칸") : ""],
    ["B 큐레이션 공유 기록", c.b.n ? "원문 링크 " + Math.round(lp) + "% · ③④ 누락 " + c.b.viol : "—", c.b.n ? (c.b.viol ? "규칙 위반" : lp >= 90 ? "출처 따라감" : "보완") : ""],
    ["C 공유 전 검증", c.c.n ? "공유 보류 " + c.c.hold + "/" + c.c.n + " · " + Math.round(c.c.rate) + "%" : "—", c.c.n ? (c.c.hold ? "보류 있음" : "공유 가능") : ""],
    ["D 입력 채널", c.d.n ? "공식 출처 " + c.d.off + "/" + c.d.n + " · 기록지 " + c.d.ipo + "/9" : "기록지 " + c.d.ipo + "/9", c.d.n ? (op >= 70 ? "믿을 만함" : op >= 40 ? "섞임" : "비공식 위주") : ""],
    ["E 전문성", "OSHA " + c.e.defs + "/3 · " + c.e.hrs.toLocaleString("ko-KR") + "시간", c.e.answered ? (c.e.comp ? "유능한 자" : "권한·능력 보완") : ""],
    ["F 인용·표절", c.f.n ? c.f.full + "/" + c.f.n + " 충족 · 수정 필요 " + c.f.fix : "—", c.f.n ? (c.f.fix ? "수정 필요" : c.f.full === c.f.n ? "갖춤" : "보완") : ""],
  ];
  const rx: string[] = [];
  if (c.a.n && c.a.gap) rx.push("반론·반론자·검토자가 빈 주제 " + c.a.gap + "개 — 조사 전에 7문항으로 무엇을 이룰지 먼저 정한다(p.394). 큐레이션 전에 콘텐츠 제작 전략부터 세운다(p.390).");
  if (c.b.viol) rx.push("③·④ 공유 " + c.b.viol + "건에 원문 링크를 붙인다 — 큐레이션된 추천은 해설 뒤에 늘 원문 링크(p.393).");
  if (c.b.n && c.b.xc2 < c.b.n) rx.push("같은 정보 요청을 서로 다른 출처로 교차확인한다(p.396). 한 출처에만 기대지 말고 반대 관점도 찾는다(Beach, 2017).");
  if (c.b.personal) rx.push("개인 채널 공유는 기관 SNS·홍보 지침을 확인한다 — 조직에서 내게 허용된 역할을 아는 것이 핵심(p.392).");
  if (c.c.hold) rx.push("공유 보류 " + c.c.hold + "건은 품질·신뢰도·진짜인지 확인될 때까지 내보내지 않는다(p.396). '아무도 믿지 마라'(Crossfield, 2018, p.393).");
  if (c.d.n && op < 70) rx.push("입력 채널을 정부·규제기관·전문 협회·동료 심사 출처 위주로 바꾼다 — 잘 알려진 출처의 동료 검토 정보, 주로 비상업 사이트(p.397).");
  if (c.e.answered && !c.e.comp) rx.push("유능한 자는 재해요인 식별 능력과 즉각적인 시정 권한이 함께 있어야 한다(p.393). 권한이 없다면 7장 책임·권한 정렬에서 위임을 정한다.");
  if (st.ex.rowse.some((v) => v === 0)) rx.push("아는 범위를 넘어 가르치거나 조언하지 않고, 경험을 솔직히 밝히며 계속 배운다(Rowse 팁, p.394).");
  if (c.f.fix) rx.push("위키백과 인용 " + c.f.fix + "건을 원 출처로 바꾼다 — 위키백과는 어떤 서지 인용에서도 출처로 쓰지 않는다(p.395).");
  if (c.f.n && c.f.full < c.f.n) rx.push("리더십 보고서는 주장 뒤에 출처를 밝히고 사실 진술에 학술 출처를 붙인다 — 전문가는 뒷받침 증거 없이 의견을 내지 않는다(p.396).");
  return (
    <>
      <SummaryTable rows={items} />
      <Rx title="16장 처방 (원서 근거)" items={rx} empty="모든 도구에서 양호합니다. 대시보드에서 1~16장 결과를 함께 보세요." />
      <p className="note">
        16장의 판단 기준은 두 가지입니다. 그 정보가 사실인가(검증), 어디서 왔는가(인용). 데밍: &quot;데이터가 없다면, 당신은
        그저 의견을 가진 평범한 사람일 뿐이다&quot;(p.389).
        <SampleNote sample={st.sample} />
      </p>
    </>
  );
}

export default function Ch16View() {
  return (
    <>
      <ModHead
        pg="CHAPTER 16 · 콘텐츠 제작 전략 수립하기 · 번역본 pp.389–414"
        title="콘텐츠 제작 전략"
        steps={[
          ["#ch16-a", "A 콘텐츠 제작 전략 7문항"],
          ["#ch16-b", "B 큐레이션 역할 4유형 공유 기록"],
          ["#ch16-c", "C 공유 전 검증 점검"],
          ["#ch16-d", "D 입력·처리·출력 기록지 · 입력 채널"],
          ["#ch16-e", "E 전문성 판정 (OSHA·SME·1만 시간)"],
          ["#ch16-f", "F 인용·표절 점검"],
          ["#ch16-r", "종합"],
          ["#ch16-q", "복습 질문"],
        ]}
      >
        <p>
          16장의 명제: 인터넷과 소셜 미디어에서 얻은 정보를 <b>검증하고 출처를 붙여</b>, 리더십 팀이 쓸 수 있는 콘텐츠로 다시
          만든다. 순서는 큐레이션 전에 콘텐츠 제작 전략부터(p.390). 15장이 &apos;왜·무엇을&apos; 모으는지 다뤘다면, 16장은 어떻게
          검증하고 내보내는지를 다룹니다. 이 모듈의 리더십 팀은 기관장·간부회의, 출력 대상은 직원과 타 기관 안전 담당자로
          읽습니다.
        </p>
        <p className="small muted">
          장 제목은 원서 &apos;Developing a Content Creation Strategy&apos;, 번역본 &apos;콘텐츠 제작 전략 수립하기&apos;로 확인했습니다. 부록
          16.2는 번역본 p.413–414로 적었습니다(번역본은 414쪽이 두 번 찍혀 있고 원서에서는 pp.412–414).
        </p>
      </ModHead>

      <Tool
        id="ch16-a"
        title="A. 콘텐츠 제작 전략 7문항"
        src="콘텐츠 제작에서 이뤄야 할 것 이해하기 · 과정의 출발점 질문 7개 · p.394"
        lead="조사할 주제마다 원서의 출발점 질문 7개에 답하세요. 누가 읽고, 누가 반박하고, 누가 검토하며, 얼마나 오래 쓸 자료인가를 미리 정합니다."
      >
        <Strategy />
      </Tool>

      <Tool
        id="ch16-b"
        title="B. 큐레이션 역할 4유형 · 공유 기록"
        src="큐레이션 역할의 유형 · pp.392–393 · ③·④는 늘 원문 링크(원서 규칙)"
        lead="리더십 팀·직원·외부 동료에게 보낸 자료를 기록하세요. 아래로 갈수록 내 해석이 많이 들어가고, 해설을 붙이는 순간 해설의 정확성은 내 책임이 됩니다."
      >
        <Shares />
      </Tool>

      <Tool
        id="ch16-c"
        title="C. 공유 전 검증 점검"
        src="정보 조사·선별 · 위키백과와 통계 사례 · pp.392–396 · 원서 핵심 3질문 p.396 + 노트 보강 5"
        lead="공유하려는 자료마다 8문항을 점검하세요. 앞 3문항은 원서의 핵심 질문(품질·신뢰도·진짜인가)이고, 나머지는 서브노트가 원문 문장에서 구성한 보강 문항입니다."
      >
        <Verify />
      </Tool>

      <Tool
        id="ch16-d"
        title="D. 입력·처리·출력 기록지 · 입력 채널 등록부"
        src="입력·처리·출력 모델 · pp.396–397 · 그림 16.2 p.398 · 부록 16.2 표 16.3 번역본 p.414"
        lead="한 주제의 큐레이션을 9칸 기록지에 적고, 정보를 받는 입력 채널(출처)을 등록하세요. 입력은 믿을 만한 출처를 고르고, 처리는 관련 정보를 모아 검토하고, 출력은 고른 대상에게 보냅니다."
      >
        <Ipo />
      </Tool>

      <Tool
        id="ch16-e"
        title="E. 전문성 판정 — OSHA 세 정의 · SME · 1만 시간"
        src="고려해 볼 만한 다른 유형의 전문성 · 주제 전문가 · 관찰 상자 · pp.393–396"
        lead="안전 담당 본인이 OSHA의 세 정의와 SME 정의에 해당하는지 표시하고, 실무 시간으로 1만 시간 진척을 계산하세요. 원서 계산은 주 40시간 × 연 50주 = 연 2,000시간, 1만 시간 ≈ 5년입니다."
      >
        <Expertise />
      </Tool>

      <Tool
        id="ch16-f"
        title="F. 인용·표절 점검 (리더십 보고서용)"
        src="자료 인용과 참고문헌 표기 · 표절 방지 · p.396, 398 · 위키백과 규칙 p.395"
        lead="리더십 팀에 낼 보고서·메모마다 인용 7문항과 위키백과 인용 여부를 점검하세요. 변화의 근거를 세울 때 리더십 팀에 보내는 정보가 적절히 인용되었는지 확인하는 일이 결정적이다(p.396)."
      >
        <Citation />
      </Tool>

      <Tool id="ch16-r" title="16장 종합: 콘텐츠 제작 전략 결과" src="A~F 결과를 한 장으로">
        <Summary />
      </Tool>
    </>
  );
}
