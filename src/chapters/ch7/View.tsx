"use client";
/** 7장 책임·권한·책임성 — 원본 view-ch7 섹션과 vis7Render~ch7Summary를 React로 옮김 */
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
import { ACC7, CONS7, EXP7, LY7, MBWA7, MSG7, SCALE, type LyKey } from "./data";
import { LY_KEYS, get, ly7Score, lyShort, rwStats, scores, vis7Score, type Ch7State, type RwRow } from "./logic";

const up = (fn: (d: Ch7State) => void, keepSample?: boolean) => update("ch7", fn, keepSample ? { keepSample: true } : undefined);
type ArrKey = "msg" | "mbwa" | "acc" | "cons" | "exp";
const setAt = (k: ArrKey, i: number, v: number) =>
  up((d) => {
    if (!d[k]) d[k] = [];
    d[k][i] = v;
  });
/** 원본 비교식을 그대로 쓰기 위한 캐스트 (null<2 는 true, undefined<2 는 false — 원본 JS와 같음) */
const num = (x: unknown) => x as number;

/* ───────── A. 리더십 가시성 ───────── */
function Vis7() {
  const st = get(useAppState());
  const r = vis7Score(st);
  return (
    <Two>
      <div>
        <div className="cat">
          <h4>7가지 메시지 (p.154)</h4>
          {MSG7.map((m, i) => (
            <div className="q" key={i}>
              <span className="t">
                {i + 1}. {m}
              </span>
              <Seg
                name={m}
                opts={[
                  [0, "없음"],
                  [1, "부분"],
                  [2, "있음"],
                ]}
                value={st.msg[i]}
                cls="tri msg"
                onChange={(v) => setAt("msg", i, +v)}
              />
            </div>
          ))}
        </div>
        <div className="cat">
          <h4>MBWA 점검 (p.156)</h4>
          {MBWA7.map((m, i) => (
            <div className="q" key={i}>
              <span className="t">{m}</span>
              <Seg
                name={m}
                opts={[
                  [1, "예"],
                  [0, "아니오"],
                ]}
                value={st.mbwa[i]}
                cls="mbwa"
                onChange={(v) => setAt("mbwa", i, +v)}
              />
            </div>
          ))}
        </div>
      </div>
      <Panel>
        <h4>가시성</h4>
        {!r.m && r.bp == null ? (
          <p className="note">항목에 답하세요.</p>
        ) : (
          <>
            {r.m && (
              <Verdict level={r.m.p >= 75 ? "good" : r.m.p >= 45 ? "mid" : "bad"}>
                {"7가지 메시지 " + r.m.s + "/" + r.m.n * 2 + " · " + Math.round(r.m.p) + "%"}
              </Verdict>
            )}
            <Bars>
              {r.m && <Bar label="7가지 메시지" pct={r.m.p} warn={r.m.p < 45} txt={Math.round(r.m.p) + "%"} />}
              {r.bp != null && <Bar label="MBWA" pct={r.bp} warn={r.bp < 50} txt={Math.round(r.bp) + "%"} />}
            </Bars>
            <p className="note">
              원서(p.155): 안전전문가는 예산·자원을 요청하는 &quot;수많은 구성원 중 한 명&quot;이다. 리더십이 안전을 낮게 보면
              예산은 최소로 제한된다. 그래서 요약(p.165)의 결론은 &quot;개인적 영향력을 높여라&quot;다. 교훈(p.155)의 James는
              일방적 소통을 양방향으로 바꿔 이직률을 안정시켰다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── B. 삼위일체 정렬 워크시트 ───────── */
const HAS: [number, string][] = [
  [2, "있음"],
  [0, "없음"],
];
function Rw() {
  const st = get(useAppState());
  const R = st.rows;
  const s = rwStats(st);
  const toast = useToast();
  const [task, setTask] = useState("");
  const [who, setWho] = useState("");
  const [acc, setAcc] = useState("");
  const [lim, setLim] = useState("");
  const add = () => {
    const t = task.trim();
    if (!t) return toast("안전 업무를 입력하세요");
    up((d) => {
      if (!d.rows) d.rows = [];
      d.rows.push({ t, who: who.trim(), acc: acc.trim(), lim: lim.trim(), r: null, a: null, s: null });
    });
    setTask("");
    setWho("");
    setAcc("");
    setLim("");
  };
  const flag = (i: number, k: "r" | "a" | "s", label: string, val: RwRow["r"]) => (
    <Seg
      name={label}
      opts={HAS}
      value={val === 1 ? 2 : val}
      cls="tri rw"
      onChange={(v) => up((d) => void (d.rows[i][k] = +v === 2 ? 1 : 0))}
    />
  );
  return (
    <>
      <div className="addrow ap4">
        <input
          id="rwTask"
          placeholder="안전 업무 (예: 행사장 설치 전 안전 점검)"
          aria-label="업무"
          value={task}
          onChange={(e) => setTask(e.target.value)}
        />
        <input id="rwWho" placeholder="담당 직책" aria-label="담당" value={who} onChange={(e) => setWho(e.target.value)} />
        <input
          id="rwAcc"
          placeholder="책임성(설명 의무) 소재"
          aria-label="책임성 소재"
          value={acc}
          onChange={(e) => setAcc(e.target.value)}
        />
        <input
          id="rwLimit"
          placeholder="권한 한계 (예: 50만원까지)"
          aria-label="권한 한계"
          value={lim}
          onChange={(e) => setLim(e.target.value)}
        />
        <button className="btn primary" id="rwAdd" type="button" onClick={add}>
          업무 추가
        </button>
      </div>
      <div className="tbl">
        <table id="rwTable">
          <thead>
            <tr>
              <th>안전 업무</th>
              <th>담당</th>
              <th>책임</th>
              <th>
                권한
                <br />
                <span className="small muted">사전 승인 없이</span>
              </th>
              <th>자원</th>
              <th>책임성 소재</th>
              <th>권한 한계</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {R.length ? (
              R.map((r, i) => (
                <tr key={i}>
                  <td>{r.t}</td>
                  <td>{r.who}</td>
                  <td>{flag(i, "r", "책임", r.r)}</td>
                  <td>{flag(i, "a", "권한", r.a)}</td>
                  <td>{flag(i, "s", "자원", r.s)}</td>
                  <td>{r.acc ? r.acc : <span className="muted small">미정</span>}</td>
                  <td className="small">{r.lim || "—"}</td>
                  <td>
                    <button type="button" className="btn small" onClick={() => up((d) => void d.rows.splice(i, 1))}>
                      삭제
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="muted">
                  업무를 추가하세요.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Panel id="rwOut">
        {!s.n ? (
          <p className="note">
            표 7.2: 권한은 위에서 아래로, 책임·책임성은 아래에서 위로 흐른다. A가 B에게 위임하면 책임은 B, 책임성은 A에 남는다(p.160).
          </p>
        ) : (
          <>
            <Verdict level={s.al === s.n ? "good" : s.al / s.n >= 0.5 ? "mid" : "bad"}>{"네 요소 모두 정렬 " + s.al + "/" + s.n}</Verdict>
            <Bars>
              <Bar label="정렬률" pct={(s.al / s.n) * 100} warn={s.al / s.n < 0.5} txt={s.al + "/" + s.n} />
            </Bars>
            <ul className="small">
              {s.noAuth > 0 && (
                <li>
                  <b>권한 없는 책임</b> {s.noAuth}건 — 불만·좌절·부정적 스트레스 (p.160)
                </li>
              )}
              {s.noRes > 0 && (
                <li>
                  <b>자원 없는 책임</b> {s.noRes}건 — DOE-VPP: 자원 배정은 문서화되어야 한다 (p.162)
                </li>
              )}
              {s.noAcc > 0 && (
                <li>
                  <b>책임성 소재 미정</b> {s.noAcc}건 — 책임성이 없으면 아무도 결과에 관심을 두지 않고 SMS는 실패한다 (p.162)
                </li>
              )}
            </ul>
            <p className="note">
              위임의 4단계(p.161): 업무 배정 → 권한 부여 → 책임과 책임성의 창출(&quot;권한은 위임되고, 책임은 형성되며, 책임성은
              부과된다&quot;) → 체계. 위임 후에는 정기 보고·성과 평가·대면 논의로 확인한다(p.160).
            </p>
          </>
        )}
      </Panel>
    </>
  );
}

/* ───────── C. 계층별 책임 체크리스트 ───────── */
function Ly7() {
  const st = get(useAppState());
  const k = st.ly;
  const L = LY7[k];
  const v = st.lyv[k] || [];
  const rows = LY_KEYS.map((x) => [x, ly7Score(st, x)] as const);
  const cur = ly7Score(st, k);
  const ps = rows.filter((r) => r[1]).map((r) => r[1]!.p);
  const spread = ps.length > 1 ? Math.max(...ps) - Math.min(...ps) : 0;
  const tabs: [LyKey, string][] = [
    ["L", "리더십 팀"],
    ["M", "관리자"],
    ["S", "감독자"],
    ["E", "직원"],
  ];
  return (
    <>
      <div style={{ marginBottom: 10 }}>
        <div className="seg" id="lySeg">
          {tabs.map(([key, label]) => (
            <button
              key={key}
              type="button"
              data-v={key}
              className={key === k ? "on" : undefined}
              aria-pressed={key === k}
              onClick={() => up((d) => void (d.ly = key), true)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <Two>
        <div>
          <h4>{L.n}</h4>
          {L.items.map((x, i) => (
            <div className="q" key={k + i}>
              <span className="t small">
                {i + 1}. {x}
              </span>
              <Seg
                name={x}
                opts={[
                  [0, "미이행"],
                  [1, "부분"],
                  [2, "이행"],
                ]}
                value={v[i]}
                cls="tri"
                onChange={(val) =>
                  up((d) => {
                    if (!d.lyv) d.lyv = {};
                    if (!d.lyv[d.ly]) d.lyv[d.ly] = [];
                    d.lyv[d.ly]![i] = +val;
                  })
                }
              />
            </div>
          ))}
        </div>
        <Panel>
          <h4>계층별 이행률</h4>
          {!rows.some((r) => r[1]) ? (
            <p className="note">항목에 답하세요.</p>
          ) : (
            <>
              {cur && (
                <Verdict level={cur.p >= 75 ? "good" : cur.p >= 45 ? "mid" : "bad"}>
                  {lyShort(k) + " " + Math.round(cur.p) + "%"}
                </Verdict>
              )}
              <Bars>
                {rows.map(([x, sc]) => (
                  <Bar
                    key={x}
                    label={lyShort(x)}
                    pct={sc ? sc.p : 0}
                    warn={!!sc && sc.p < 45}
                    txt={sc ? Math.round(sc.p) + "%" : "—"}
                  />
                ))}
              </Bars>
              {spread >= 30 && (
                <p className="note" style={{ color: "var(--warn)" }}>
                  계층 간 차이 {Math.round(spread)}%p. 원서: 관리자는 경영진과 감독자 사이의 가교, 감독자는 관리자와 직원 사이의 연결
                  고리다(p.163–164). 차이가 크면 이 두 계층을 먼저 본다.
                </p>
              )}
              <p className="note">
                계층마다 동사가 다릅니다. 리더십 팀은 수립·제공, 관리자는 이행·가교, 감독자는 보장·연결, 직원은 보고·제안(플랫폼
                해석).
              </p>
            </>
          )}
        </Panel>
      </Two>
    </>
  );
}

/* ───────── D. 책임 체계 5요소 ───────── */
function Acc7() {
  const a = get(useAppState()).acc;
  const ans = a.filter((v): v is number => v != null);
  const tot = ans.reduce((x, y) => x + y, 0);
  let first = -1;
  for (let i = 0; i < 5; i++) {
    if (!(num(a[i]) >= 2)) {
      first = i;
      break;
    }
  }
  const W: string[] = [];
  if (first >= 0) W.push("막힌 지점: " + (first + 1) + ". " + ACC7[first][0] + " — 이 요소가 먼저 갖춰져야 뒤 요소가 작동한다.");
  if (num(a[3]) >= 2 && (num(a[0]) < 2 || num(a[1]) < 2))
    W.push("역순 운영: 기준이나 자원이 약한데 결과(징계·보상)를 먼저 적용하고 있다 — 과잉 대응 → 은폐 구조 (p.164).");
  if (a[4] != null && a[4] < 2) W.push("일관성 부족은 불공정 인식과 냉소로 이어진다.");
  return (
    <Two>
      <div>
        {ACC7.map((x, i) => (
          <div className="q" key={i}>
            <span className="t">
              <b>
                {i + 1}. {x[0]}
              </b>
              <br />
              <span className="small muted">{x[1]}</span>
            </span>
            <Seg
              name={x[0]}
              opts={[
                [0, "0 없음"],
                [1, "1 형식만"],
                [2, "2 부분"],
                [3, "3 잘 작동"],
              ]}
              value={a[i]}
              onChange={(v) => setAt("acc", i, +v)}
            />
          </div>
        ))}
      </div>
      <Panel>
        <h4>판정</h4>
        {!ans.length ? (
          <p className="note">점수를 고르세요.</p>
        ) : (
          <>
            <Verdict level={tot >= 12 ? "good" : tot >= 8 ? "mid" : "bad"}>
              {tot + "/15 · " + (tot >= 12 ? "효과적인 책임 체계" : tot >= 8 ? "부분 작동" : "책임 체계 취약")}
            </Verdict>
            <Bars>
              {ACC7.map((x, i) => {
                const v = a[i];
                return (
                  <Bar
                    key={i}
                    label={i + 1 + ". " + x[0]}
                    pct={((v || 0) / 3) * 100}
                    warn={v != null && v < 2}
                    txt={v == null ? "—" : String(v)}
                  />
                );
              })}
            </Bars>
            {W.length > 0 && (
              <ul className="small">
                {W.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            )}
            <p className="note">
              Geigle(2017): 책임성 체계는 장벽보다 해결책을 찾게 만든다. Connors &amp; Smith(2004): 많은 사람은 책임성이 잘못되었을
              때만 제기된다고 여긴다 — 같은 책임성도 설계에 따라 참여를 낳거나 위축을 낳는다(p.162–163).
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── E. 결과 설정 ───────── */
function Cons7() {
  const cons = get(useAppState()).cons;
  const a = cons.filter((v) => v != null);
  const g = a.filter((v) => v === 1).length;
  return (
    <Two>
      <div>
        <div className="tbl">
          <table className="cmp">
            <thead>
              <tr>
                <th>비교 기준</th>
                <th className="l">과잉 대응</th>
                <th className="r">균형 잡힌 결과</th>
                <th>우리</th>
              </tr>
            </thead>
            <tbody>
              {CONS7.map((r, i) => (
                <tr key={i}>
                  <th>{r[0]}</th>
                  <td>{r[1]}</td>
                  <td>{r[2]}</td>
                  <td>
                    <Seg
                      name={r[0]}
                      opts={[
                        [0, "과잉"],
                        [1, "균형"],
                      ]}
                      value={cons[i]}
                      cls="tri"
                      onChange={(v) => setAt("cons", i, +v)}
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
        {!a.length ? (
          <p className="note">행마다 가까운 쪽을 고르세요.</p>
        ) : (
          <>
            <Verdict level={g === a.length ? "good" : g >= 3 ? "mid" : "bad"}>{"균형 " + g + "/" + a.length}</Verdict>
            <Bars>
              <Bar label="균형 쪽" pct={(g / a.length) * 100} warn={g / a.length < 0.5} txt={g + "/" + a.length} />
            </Bars>
            <p className="note">
              Mager &amp; Pipe(1983)의 핵심 질문: &quot;이것이 기술 부족인가?&quot; 기술 부족이면 교육, 아니면 장애물·결과 구조·자원을
              보고 징계는 마지막 선택지다. 요약(p.165): 직원이 결과를 주로 부정적으로 인식하면 조직은 안전을 부정적 관점에서 본다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── F. 리더십 기대 ───────── */
function Exp7() {
  const exp = get(useAppState()).exp;
  const a = exp.filter((v): v is number => v != null);
  const avg = a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const low: string[] = [];
  EXP7.forEach((x, i) => {
    const v = exp[i];
    if (v != null && v <= 2) low.push(i + 1 + ". " + x);
  });
  return (
    <Two>
      <div>
        {EXP7.map((x, i) => (
          <div className="q" key={i}>
            <span className="t">
              {i + 1}. {x}
            </span>
            <Seg name={x} opts={SCALE} value={exp[i]} onChange={(v) => setAt("exp", i, +v)} />
          </div>
        ))}
      </div>
      <Panel>
        <h4>판정</h4>
        {!a.length ? (
          <p className="note">1~5점을 매기세요.</p>
        ) : (
          <>
            <Verdict level={avg >= 4 ? "good" : avg >= 3 ? "mid" : "bad"}>{"평균 " + avg.toFixed(1) + " / 5"}</Verdict>
            <Bars>
              {EXP7.map((x, i) => {
                const v = exp[i];
                return (
                  <Bar
                    key={i}
                    label={i + 1 + ". " + x.slice(0, 14) + (x.length > 14 ? "…" : "")}
                    pct={v ? (v / 5) * 100 : 0}
                    warn={v != null && v <= 2}
                    txt={v == null ? "—" : String(v)}
                  />
                );
              })}
            </Bars>
            {low.length > 0 && (
              <p className="note">
                <b>2점 이하</b>: {low.join(" / ")}
              </p>
            )}
            <p className="note">
              브래들리 장군(p.153): 리더십은 엄격함이 아닌 단호함, 약함이 아닌 이해, 이기심이 아닌 관대함, 자만심이 아닌 자부심이다.
              리더십은 개발될 수 있다 — 개인이 원하고, 상사가 지원하며, 조직문화가 배움을 중시할 때(FM 6-22).
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── 7장 종합 ───────── */
function Summary() {
  const S = useAppState();
  const st = get(S);
  const c = scores(S);
  const items: [string, string, string][] = [
    [
      "A 리더십 가시성",
      c.v.m ? Math.round(c.v.m.p) + "%" + (c.v.bp != null ? " · MBWA " + Math.round(c.v.bp) + "%" : "") : "—",
      c.v.m ? (c.v.m.p >= 75 ? "보임" : c.v.m.p >= 45 ? "부분" : "부정적 신호") : "",
    ],
    [
      "B 삼위일체 정렬",
      c.rw.n ? c.rw.al + "/" + c.rw.n + " 정렬" : "—",
      c.rw.n ? (c.rw.al === c.rw.n ? "정렬" : c.rw.noAuth ? "권한 없는 책임 " + c.rw.noAuth : "보완") : "",
    ],
    ["C 계층별 책임", c.lyN ? "평균 " + Math.round(c.lyAvg as number) + "% (" + c.lyN + "계층)" : "—", ""],
    ["D 책임 체계 5요소", c.acN ? c.acT + "/15" : "—", c.acN ? (c.acT >= 12 ? "효과적" : c.acT >= 8 ? "부분" : "취약") : ""],
    ["E 결과 설정", c.csN ? "균형 " + c.csG + "/" + c.csN : "—", c.csN ? (c.csG === c.csN ? "균형" : "과잉 대응 요소") : ""],
    ["F 리더십 기대", c.exAvg == null ? "—" : c.exAvg.toFixed(1) + " / 5", ""],
  ];
  const rx: string[] = [];
  if (c.v.m && c.v.m.p < 45)
    rx.push("7가지 메시지 중 '없음'부터: 정기 안전 회의 참석과 우려를 진지하게 받아들이는 것이 가장 눈에 보이는 행동이다(p.154).");
  if (c.rw.noAuth)
    rx.push("권한 없는 책임 " + c.rw.noAuth + "건에 '사전 승인 없이 할 수 있는 범위'를 문서로 준다. 작업 중단 권한은 모든 직무 설명서에(p.161).");
  if (c.rw.noAcc) rx.push("책임성 소재가 비어 있는 업무 " + c.rw.noAcc + "건에 설명 의무자를 한 명 정한다 — 책임성은 위임될 수 없다(표 7.2).");
  if (c.acN && c.acT < 8) rx.push("표 7.3의 1(기준)·2(자원)부터 세운다. 자원 없이 결과(4)부터 적용하면 숨기는 문화가 된다(p.164).");
  if (c.csN && c.csG < c.csN)
    rx.push("징계 전에 기술·지식·자원·통제 여부를 먼저 확인하는 절차를 둔다(Mager & Pipe). 신규 책임에는 학습 기간을 둔다(p.164).");
  if (c.lyN >= 2 && (c.lyAvg as number) < 50)
    rx.push(
      "계층별 체크리스트의 '미이행'을 직무 설명서(부록 7.1 워크시트)에 넣어 평가와 연결한다 — SMS 책임이 서면에 없는 것이 조직의 취약점이다(p.157).",
    );
  return (
    <>
      <SummaryTable rows={items} />
      <Rx title="7장 처방 (원서 근거)" items={rx} empty="모든 도구에서 양호합니다. 8장 직원 참여로 넘어가세요." />
      <p className="note">
        7장 요약(p.165): 권한 위임은 &quot;책임 전가&quot;가 아니다. 리더십은 최종 결과에 책임을 지며, 책임·권한·책임성의
        삼위일체는 분리될 수 없다.
        <SampleNote sample={st.sample} />
      </p>
      <PromptView idx={6} />
    </>
  );
}

export default function Ch7View() {
  return (
    <>
      <ModHead
        pg="CHAPTER 7 · 리더십과 안전 문화 평가 · 번역본 pp.149–169"
        title="책임·권한·책임성"
        steps={[
          ["#ch7-a", "A 리더십 가시성 (7가지 메시지·MBWA)"],
          ["#ch7-b", "B 삼위일체 정렬 워크시트 (부록 7.1·표 7.2)"],
          ["#ch7-c", "C 계층별 책임 체크리스트 (부록 7.2~7.5)"],
          ["#ch7-d", "D 책임 체계 5요소 (표 7.3)"],
          ["#ch7-e", "E 결과 설정 점검 (p.164)"],
          ["#ch7-f", "F 리더십 기대 8항목 (표 7.1)"],
          ["#ch7-r", "종합"],
        ]}
      >
        <p>
          7장의 명제: 리더십 팀의 <b>눈에 보이는 존재감과 행동</b>이 SMS의 분위기를 만들고, 역할·책임·위임·권한과 책임성 구조가
          이를 지속시킨다. 책임·권한·책임성은 분리할 수 없는 삼위일체이며, 성과에 따른 결과를 어떻게 설정하느냐가 안전문화를
          높이거나 해친다(요약 p.165).
        </p>
      </ModHead>

      <Tool
        id="ch7-a"
        title="A. 리더십 가시성 점검"
        src="리더십 팀이 보내는 7가지 메시지 (p.154) · MBWA 주의점 (p.156)"
        lead="원서: 이 사항들이 제대로 마련·활용되지 않으면 조직에 강력한 부정적 신호를 보낸다. MBWA(현장 순회 관리)는 소통과 행동이며, 순회 중 규칙 위반·질책은 영향력을 약화시킨다. 청소기 일화(p.156)처럼 들은 것을 바로 고쳐야 일화가 퍼진다."
      >
        <Vis7 />
      </Tool>

      <Tool
        id="ch7-b"
        title="B. 책임·권한·책임성 정렬 워크시트"
        src="부록 7.1 안전 책임 예시 워크시트 (p.165–166) · 표 7.2 (p.161–162) · Frost의 권한 정의 (p.162)"
        lead={
          <>
            안전 업무 하나씩 적고 네 가지를 점검합니다. <b>권한</b>은 &quot;상급 관리자의 사전 승인 없이 행동할 수 있는
            권리&quot;(Frost)여야 &apos;있음&apos;입니다. 권한 없는 책임은 부정적 스트레스를 만들고(Petraeus &amp; Amos, p.160),
            책임성은 위임될 수 없습니다(표 7.2).
          </>
        }
      >
        <Rw />
      </Tool>

      <Tool
        id="ch7-c"
        title="C. 계층별 책임 체크리스트"
        src="부록 7.2 리더십 팀(22) · 7.3 관리자(22) · 7.4 감독자(14) · 7.5 직원(10) · pp.166–168"
        lead="원서: 부록의 책임은 최소 기대 사항이다(p.165). 계층 사이에 이행률 차이가 크면 관리자(가교)·감독자(연결 고리)를 먼저 봅니다(p.163–164). 계층을 골라 항목마다 표시하세요."
      >
        <Ly7 />
      </Tool>

      <Tool
        id="ch7-d"
        title="D. 효과적인 책임 체계의 5요소"
        src="표 7.3 (OSHA, 2017) · p.163"
        lead="다섯 요소는 순서가 있습니다. 기준 → 자원 → 측정 → 결과 → 일관성. 앞이 없으면 뒤가 성립하지 않습니다(플랫폼 해석). 자원 없이 결과부터 적용하면 과잉 대응이 됩니다(p.164)."
      >
        <Acc7 />
      </Tool>

      <Tool
        id="ch7-e"
        title="E. 성과에 대한 결과 설정 점검"
        src="과잉 대응과 균형 잡힌 결과 · p.164"
        lead='원서: 이해 없는 징계는 "문제를 피하려면 손실 사고를 숨겨야 한다"는 메시지를 준다. 긍정 피드백에 중점을 두면서 균형을 맞추고, 신규 책임에는 처벌 없는 학습 기간을 둔다. 우리 기관이 어느 쪽에 가까운지 고르세요.'
      >
        <Cons7 />
      </Tool>

      <Tool
        id="ch7-f"
        title="F. 리더십 기대 사항 자가평가"
        src="표 7.1 (FM 6-22, 2015) · p.152"
        lead="우리 기관 리더십 팀(또는 자신)이 여덟 기대를 얼마나 보이는지 1~5로 매기세요. 6번(권한 부여와 위험 감수)이 B의 '권한' 열과 이어집니다."
      >
        <Exp7 />
      </Tool>

      <Tool id="ch7-r" title="7장 종합: 리더십·책임 구조 진단 결과" src="A~F 결과를 한 장으로">
        <Summary />
      </Tool>
    </>
  );
}
