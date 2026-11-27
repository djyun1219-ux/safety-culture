"use client";
/** 8장 직원 참여·안전위원회 — 원본 view-ch8 섹션과 base8Render~ch8Summary를 React로 옮김 */
import { useState, type CSSProperties } from "react";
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
} from "@/components/ui";
import { BASE8, CH8, CHQ8, EL8, FU8, LEAD8, PROB8, ROLE8, SUB8, WI8 } from "./data";
import { WE8, base8Score, cnt, get, pct3, scores, type Ch8State } from "./logic";

const up = (fn: (d: Ch8State) => void) =>
  update("ch8", (d: Ch8State) => {
    for (const k of ["lead", "base", "el", "prob", "role", "sub", "fu", "wi"] as const) if (!d[k]) d[k] = [];
    if (!d.charter) d.charter = {};
    fn(d);
  });

type ArrKey = "lead" | "base" | "el" | "prob" | "role" | "sub" | "fu" | "wi";
const setAt = (k: ArrKey, i: number) => (v: string) => up((d) => void (d[k][i] = +v));

const YN: [number, string][] = [
  [1, "있음"],
  [0, "없음"],
];
const fieldStyle: CSSProperties = {
  width: "100%",
  border: "1px solid var(--line)",
  borderRadius: 6,
  padding: "6px 9px",
  background: "var(--sheet)",
};
const warnNote: CSSProperties = { color: "var(--warn)" };

/* ───────── A. 참여 기반 ───────── */
function Base() {
  const st = get(useAppState());
  const r = base8Score(st);
  const p = r ? (r.g / r.n) * 100 : 0;
  return (
    <Two>
      <div id="base8">
        <div className="cat">
          <h4>리더십의 가시적 조치 (p.173)</h4>
          {LEAD8.map((x, i) => (
            <div className="q" key={i}>
              <span className="t small">{x}</span>
              <Seg name={x} opts={YN} value={st.lead[i]} cls="lead" onChange={setAt("lead", i)} />
            </div>
          ))}
        </div>
        <div className="cat">
          <h4>참여 유도 기본 조치 (p.170)</h4>
          {BASE8.map((x, i) => (
            <div className="q" key={i}>
              <span className="t small">{x}</span>
              <Seg name={x} opts={YN} value={st.base[i]} cls="base" onChange={setAt("base", i)} />
            </div>
          ))}
        </div>
      </div>
      <Panel id="base8Out">
        <h4>판정</h4>
        {!r ? (
          <p className="note">항목에 답하세요.</p>
        ) : (
          <>
            <Verdict level={p >= 75 ? "good" : p >= 45 ? "mid" : "bad"}>
              {r.g + "/" + r.n + " · " + Math.round(p) + "%"}
            </Verdict>
            <Bars>
              <Bar label="기반 조치" pct={p} warn={p < 45} txt={Math.round(p) + "%"} />
            </Bars>
            <p className="note">
              6번째 조치(제안 수집·전달과 지연·거부 이유 설명)가 없으면 참여는 곧 식습니다. 관찰 1(p.172): 눈에 들어간
              먼지 하나로 전사 보안경을 바꾸고 베인 사고 하나로 커터를 금지하는 식의 과잉 대응도 직원이 물러서게 하는
              원인입니다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── B. 참여 13요소 ───────── */
function Elements() {
  const st = get(useAppState());
  const r = pct3(st.el, EL8.length);
  const no: string[] = [];
  st.el.forEach((v, i) => {
    if (v === 0) no.push(i + 1 + "번");
  });
  return (
    <Two>
      <div id="el8">
        {EL8.map((x, i) => (
          <div className="q" key={i}>
            <span className="t small">{i + 1 + ". " + x}</span>
            <Seg
              name={x}
              opts={[
                [0, "없음"],
                [1, "부분"],
                [2, "있음"],
              ]}
              value={st.el[i]}
              cls="tri"
              onChange={setAt("el", i)}
            />
          </div>
        ))}
      </div>
      <Panel id="el8Out">
        <h4>판정</h4>
        {!r ? (
          <p className="note">13요소를 점검하세요.</p>
        ) : (
          <>
            <Verdict level={r.p >= 75 ? "good" : r.p >= 45 ? "mid" : "bad"}>
              {r.s + "/" + r.n * 2 + " · " + Math.round(r.p) + "%"}
            </Verdict>
            <Bars>
              <Bar label="13요소" pct={r.p} warn={r.p < 45} txt={Math.round(r.p) + "%"} />
            </Bars>
            {no.length > 0 && (
              <p className="note">
                <b>없음</b>: {no.join(", ")}
              </p>
            )}
            <p className="note">
              {
                '원서(p.174): 의무적 참여가 아니라 자발적 참여여야 한다. "간단한 시작이 큰 영향을 만든다" — 참여를 네트워크(3장)로 보면 소수의 참여도 확산된다(요약 S5). 4·5번(보고 절차와 신속한 대응)은 7장 책임 체계의 "자원"과 같은 자리입니다.'
              }
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── C. 경청 ───────── */
const WE_NOTE = [
  '"그들이" — 안전을 남의 일로 봄. 교훈 2(p.174)처럼 직접 물어보는 것부터.',
  '섞임 — 부서·직급에 따라 다름. 어느 집단이 "그들"이라고 하는지 3장 네트워크 맵으로 확인.',
  '"우리가" — 주인의식이 있음. 소위원회로 참여의 폭을 넓힐 때.',
];

function Listen() {
  const st = get(useAppState());
  const [raw, setRaw] = useState<string | null>(null);
  const t = st.talk,
    w = st.we,
    a = st.ask;
  const segBtn = (id: string, cur: number | null, opts: [number, string][], set: (d: Ch8State, v: number) => void) => (
    <div className={id === "weSeg" ? "seg tri" : "seg"} id={id}>
      {opts.map(([v, l]) => (
        <button
          key={v}
          type="button"
          data-v={v}
          className={String(cur) === String(v) ? "on" : undefined}
          aria-pressed={String(cur) === String(v)}
          onClick={() => up((d) => set(d, v))}
        >
          {l}
        </button>
      ))}
    </div>
  );
  return (
    <Two>
      <div>
        <div className="q">
          <span className="t">최근 안전 회의에서 리더(진행자)가 말한 시간 비율 (%)</span>
          <input
            id="talkPct"
            type="number"
            min={0}
            max={100}
            style={{
              width: 80,
              border: "1px solid var(--line)",
              borderRadius: 6,
              padding: "5px 8px",
              background: "var(--sheet)",
            }}
            aria-label="리더 발언 비율"
            value={raw ?? (t == null ? "" : String(t))}
            onChange={(e) => {
              setRaw(e.target.value);
              const v = parseInt(e.target.value, 10);
              up((d) => void (d.talk = isNaN(v) ? null : Math.max(0, Math.min(100, v))));
            }}
            onBlur={() => setRaw(null)}
          />
        </div>
        <div className="q">
          <span className="t">직원들이 안전 이야기를 할 때 주로 쓰는 말</span>
          {segBtn(
            "weSeg",
            w,
            [
              [0, '"그들이"'],
              [1, "섞임"],
              [2, '"우리가"'],
            ],
            (d, v) => void (d.we = v),
          )}
        </div>
        <div className="q">
          <span className="t">최근 1년 안에 직원들에게 &quot;어떻게 하면 참여하겠는가&quot;를 직접 물어본 적이 있다</span>
          {segBtn(
            "askSeg",
            a,
            [
              [1, "예"],
              [0, "아니오"],
            ],
            (d, v) => void (d.ask = v),
          )}
        </div>
      </div>
      <Panel id="listen8Out">
        <h4>판정</h4>
        {t == null && w == null && a == null ? (
          <p className="note">세 항목에 답하세요.</p>
        ) : (
          <>
            {t != null && (
              <>
                <Verdict level={t <= 20 ? "good" : t <= 50 ? "mid" : "bad"}>
                  {"리더 발언 " + t + "% · " + (t <= 20 ? "80/20 충족" : t <= 50 ? "듣는 시간을 더" : "정보 일방 전달")}
                </Verdict>
                <Bars>
                  <Bar label="듣는 시간" pct={100 - t} warn={t > 50} txt={100 - t + "%"} />
                </Bars>
              </>
            )}
            {w != null && <p className="note">{WE_NOTE[w]}</p>}
            {a === 0 && (
              <p className="note" style={warnNote}>
                {'교훈 2(p.174): "그들에게 직접 물어보신 적은 없습니까?" — 참여 방법을 직원에게 묻는 것이 가장 간단한 시작이다.'}
              </p>
            )}
            <p className="note">
              교훈 1(p.173): 리더가 토론 시간 대부분을 쓰면 얻는 것은 지도자의 성취감뿐이고, 근본 원인과 프로세스 실효성
              정보는 사라진다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── D. 안전위원회 ───────── */
const ROLE_MAP = [
  [2, 3, 4],
  [0, 8],
  [3, 6],
];

function Committee() {
  const st = get(useAppState());
  const pa = st.prob.filter((v) => v != null);
  const pn = pa.filter((v) => v === 1).length;
  const ra = st.role.filter((v) => v != null);
  const rn = ra.filter((v) => v === 1).length;
  const miss: string[] = [];
  ROLE8.forEach((r, i) => {
    if (st.role[i] === 0) {
      const hits = ROLE_MAP[i].filter((k) => st.prob[k] === 1);
      if (hits.length) miss.push(r[0] + " 없음 → 문제 " + hits.map((k) => k + 1).join("·") + "번과 연결");
    }
  });
  let out: React.ReactNode;
  if (st.hasCom === 0) {
    out = (
      <>
        <Verdict level="bad">안전위원회 없음</Verdict>
        <p className="note">
          원서(p.174–175): 안전위원회는 참여의 중심축이다. 만들기 전에 기존 위원회를 본뜨고, 집단 의사결정의 한계를
          알고, E의 헌장부터 쓴다. 국내 공공기관은 산업안전보건위원회가 법정 최소선입니다(플랫폼 주석).
        </p>
      </>
    );
  } else if (!pa.length && !ra.length) {
    out = <p className="note">항목에 답하세요.</p>;
  } else {
    out = (
      <>
        <Verdict level={pn <= 1 && rn === 3 ? "good" : pn <= 4 ? "mid" : "bad"}>
          {"문제 " + pn + "/" + pa.length + " · 역할 " + rn + "/3"}
        </Verdict>
        <Bars>
          <Bar label="실패 모습" pct={pa.length ? (pn / 9) * 100 : 0} warn={pn >= 4} txt={pn + "/9"} />
          <Bar label="세 역할" pct={(rn / 3) * 100} warn={rn < 3} txt={rn + "/3"} />
        </Bars>
        {miss.length > 0 && (
          <ul className="small">
            {miss.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        )}
        <p className="note">
          {
            '원서(p.177): 리더십을 순환시켜 위원 모두가 세 역할을 경험하게 한다. 관찰 2(p.176): 위원은 "추천의 사슬"로 뽑는다. 관찰 3(p.178): 35쪽으로 불어난 규칙서가 징계의 성경이 된 위원회 — 규칙·절차 소위원회는 규칙을 늘리는 곳이 아니라 다듬는 곳이다.'
          }
        </p>
      </>
    );
  }
  return (
    <Two>
      <div id="com8">
        <div className="q">
          <span className="t">안전위원회가 있는가</span>
          <div className="seg" id="hasComSeg">
            {YN.map(([v, l]) => (
              <button
                key={v}
                type="button"
                data-v={v}
                className={st.hasCom === v ? "on" : undefined}
                aria-pressed={st.hasCom === v}
                onClick={() => up((d) => void (d.hasCom = v))}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <div className="cat">
          <h4>실패하는 아홉 가지 모습 (p.175)</h4>
          {PROB8.map((x, i) => (
            <div className="q" key={i}>
              <span className="t small">{i + 1 + ". " + x}</span>
              <Seg
                name={x}
                opts={[
                  [1, "해당"],
                  [0, "아님"],
                ]}
                value={st.prob[i]}
                cls="tri prob"
                onChange={setAt("prob", i)}
              />
            </div>
          ))}
        </div>
        <div className="cat">
          <h4>세 역할 (p.177)</h4>
          {ROLE8.map((x, i) => (
            <div className="q" key={i}>
              <span className="t">
                <b>{x[0]}</b> <span className="small muted">{x[1]}</span>
              </span>
              <Seg
                name={x[0]}
                opts={[
                  [1, "지정됨"],
                  [0, "없음"],
                ]}
                value={st.role[i]}
                cls="role"
                onChange={setAt("role", i)}
              />
            </div>
          ))}
        </div>
      </div>
      <Panel id="com8Out">
        <h4>판정</h4>
        {out}
      </Panel>
    </Two>
  );
}

/* ───────── E. 팀 헌장 ───────── */
const LONG = [2, 3, 4, 5, 6, 18];

function CharterForm() {
  const st = get(useAppState());
  return (
    <>
      <details style={{ marginBottom: 10 }}>
        <summary className="small">헌장의 기본 내용을 구성하는 13질문 보기</summary>
        <ol className="small" id="chq8">
          {CHQ8.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ol>
      </details>
      <div id="ch8Form">
        {CH8.map((f, i) => {
          const k = f.indexOf(" (");
          const val = st.charter[i] || "";
          const onChange = (e: { target: { value: string } }) => up((d) => void (d.charter[i] = e.target.value));
          return (
            <div style={{ marginBottom: 8 }} key={i}>
              <label htmlFor={"chf" + i} className="small" style={{ display: "block", marginBottom: 2 }}>
                <b>{i + 1 + ". " + f.split(" (")[0]}</b>
                {k > 0 && (
                  <>
                    {" "}
                    <span className="muted">{f.slice(k + 2).replace(/\)$/, "")}</span>
                  </>
                )}
              </label>
              {LONG.includes(i) ? (
                <textarea id={"chf" + i} rows={2} style={fieldStyle} value={val} onChange={onChange} />
              ) : (
                <input id={"chf" + i} style={fieldStyle} value={val} onChange={onChange} />
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

/* ───────── F. 소위원회·후속 ───────── */
function Sub() {
  const st = get(useAppState());
  const sb = cnt(st.sub),
    fu = cnt(st.fu),
    wi = cnt(st.wi);
  return (
    <Two>
      <div id="sub8">
        <div className="cat">
          <h4>상임 소위원회 (p.177) — 우리 기관에 담당(사람·팀)이 있는가</h4>
          {SUB8.map((x, i) => (
            <div className="q" key={i}>
              <span className="t">{i + 1 + ". " + x}</span>
              <Seg name={x} opts={YN} value={st.sub[i]} cls="sub" onChange={setAt("sub", i)} />
            </div>
          ))}
        </div>
        <div className="cat">
          <h4>후속 조치 절차 (p.180)</h4>
          {FU8.map((x, i) => (
            <div className="q" key={i}>
              <span className="t small">{x}</span>
              <Seg
                name={x}
                opts={[
                  [1, "하고 있음"],
                  [0, "안 함"],
                ]}
                value={st.fu[i]}
                cls="fu"
                onChange={setAt("fu", i)}
              />
            </div>
          ))}
        </div>
        <div className="cat">
          <h4>위스콘신 지침의 위원회 기능 7 (부록 8.2, p.184)</h4>
          {WI8.map((x, i) => (
            <div className="q" key={i}>
              <span className="t small">{x}</span>
              <Seg
                name={x}
                opts={[
                  [1, "충족"],
                  [0, "미충족"],
                ]}
                value={st.wi[i]}
                cls="wi"
                onChange={setAt("wi", i)}
              />
            </div>
          ))}
        </div>
      </div>
      <Panel id="sub8Out">
        <h4>판정</h4>
        {!sb.n && !fu.n && !wi.n ? (
          <p className="note">항목에 답하세요.</p>
        ) : (
          <>
            <Verdict
              level={
                sb.n && sb.g / sb.n >= 0.6 && fu.n && fu.g / fu.n >= 0.75 ? "good" : sb.g || fu.g ? "mid" : "bad"
              }
            >
              {"소위원회 " +
                sb.g +
                "/" +
                SUB8.length +
                " · 후속 조치 " +
                fu.g +
                "/" +
                FU8.length +
                " · 기능 " +
                wi.g +
                "/" +
                WI8.length}
            </Verdict>
            <Bars>
              <Bar label="소위원회" pct={(sb.g / 8) * 100} warn={sb.g < 3} txt={sb.g + "/8"} />
              <Bar label="후속 조치" pct={(fu.g / 4) * 100} warn={fu.g < 3} txt={fu.g + "/4"} />
              <Bar label="위원회 기능" pct={(wi.g / 7) * 100} warn={wi.g < 4} txt={wi.g + "/7"} />
            </Bars>
            {st.sub[7] === 0 && (
              <p className="note" style={warnNote}>
                8번 후속 조치 소위원회가 없으면 다른 소위원회의 결정이 현장에 닿지 않습니다. 원서의 후속 절차는 요청한
                직원과 함께 확인하고 서명하는 것으로 끝납니다(p.180).
              </p>
            )}
            <p className="note">
              임시(특별) 위원회(p.180)는 단기 프로젝트용입니다. 부록 8.2 몬태나 모범 사례의 전형적 업무: 안전 작업 관행
              개발 · 서면 안전 프로그램 개발 · 안전 교육 촉진 · 자체 점검 · 사고 조사.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── 8장 종합 ───────── */
function Summary() {
  const S = useAppState();
  const st = get(S);
  const c = scores(S);
  const items: [string, string, string][] = [
    [
      "A 참여 기반",
      c.b ? c.b.g + "/" + c.b.n : "—",
      c.b ? (c.b.g / c.b.n >= 0.75 ? "갖춤" : c.b.g / c.b.n >= 0.45 ? "부분" : "신뢰 기반 부족") : "",
    ],
    ["B 참여 13요소", c.e ? Math.round(c.e.p) + "%" : "—", c.e ? (c.e.p >= 75 ? "양호" : c.e.p >= 45 ? "부분" : "미흡") : ""],
    [
      "C 경청",
      c.talk == null ? "—" : "리더 발언 " + c.talk + "%" + (c.we != null ? " · " + WE8[c.we] : ""),
      c.talk == null ? "" : c.talk <= 20 ? "80/20" : "일방 전달",
    ],
    [
      "D 안전위원회",
      c.hasCom === 0 ? "없음" : c.pa.n ? "문제 " + c.pa.g + "/9 · 역할 " + c.ra.g + "/3" : "—",
      c.hasCom === 0
        ? "구성 필요"
        : c.pa.n
          ? c.pa.g <= 1 && c.ra.g === 3
            ? "건강"
            : c.pa.g <= 4
              ? "보완"
              : "재정비"
          : "",
    ],
    ["E 헌장", c.cc + "/20 칸", c.cc >= 15 ? "완성 근접" : c.cc ? "작성 중" : ""],
    [
      "F 소위원회·후속",
      c.sb.n || c.fu.n ? "소위 " + c.sb.g + "/8 · 후속 " + c.fu.g + "/4 · 기능 " + c.wi.g + "/7" : "—",
      "",
    ],
  ];
  const rx: string[] = [];
  if (c.b && c.b.g / c.b.n < 0.45)
    rx.push("제안을 수집·전달하고 지연·거부 이유를 설명하는 통로부터 만든다(p.173) — 보고가 사라지면 참여도 사라진다.");
  if (c.talk != null && c.talk > 50) rx.push("다음 안전 회의부터 80% 듣고 20% 말한다. 질문 전에 모든 사실을 듣는다(교훈 1).");
  if (st.ask === 0) rx.push("직원들에게 '어떻게 하면 참여하겠는가'를 직접 묻는다(교훈 2, p.174).");
  if (c.hasCom === 0)
    rx.push("안전위원회를 만들기 전에 E의 헌장(부록 8.1)을 먼저 쓴다 — 모호한 헌장은 임무 확장을 낳는다(p.176).");
  if (c.hasCom === 1 && c.ra.n && c.ra.g < 3) rx.push("의장·기록 담당자·시간 관리자 세 역할을 지정하고 순환시킨다(p.177).");
  if (c.sb.n && st.sub[7] === 0)
    rx.push("후속 조치 소위원회를 두고, 요청 직원과 함께 시정 확인·서명하는 절차를 만든다(p.180).");
  if (c.e && c.e.p < 45) rx.push("13요소 중 4(보고 절차)·5(신속 대응)·13(의사결정 참여)을 먼저 — 7장의 책임 체계와 맞물린다.");
  return (
    <>
      <SummaryTable rows={items} />
      <Rx title="8장 처방 (원서 근거)" items={rx} empty="모든 도구에서 양호합니다. 9장 위험 인식·평가로 넘어가세요." />
      <p className="note">
        8장 요약(p.181): 안전위원회는 자문기구지만, 막힌 정보를 경계 너머로 빠르게 전달하는 통로다. 리 아이아코카(p.169):
        인재 확보·규칙·소통·동기·보상.
        <SampleNote sample={st.sample} />
      </p>
      <PromptView idx={7} />
    </>
  );
}

export default function Ch8View() {
  return (
    <>
      <ModHead
        pg="CHAPTER 8 · 안전 관리 시스템에 직원의 참여를 유도하기 · 번역본 pp.169–185"
        title="직원 참여·안전위원회"
        steps={[
          ["#ch8-a", "A 참여 기반 (pp.170, 173)"],
          ["#ch8-b", "B 참여 13요소 (p.174)"],
          ["#ch8-c", "C 경청 비율·우리/그들 (pp.172–173)"],
          ["#ch8-d", "D 안전위원회 건강 진단 (pp.175, 177)"],
          ["#ch8-e", "E 팀 헌장 작성기 (부록 8.1)"],
          ["#ch8-f", "F 소위원회·후속 조치 (pp.177–180, 부록 8.2)"],
          ["#ch8-r", "종합"],
        ]}
      >
        <p>
          8장의 명제: 참여 의지가 있는 숙련 직원은 실제·잠재 위험에 <b>가장 가까이 있기 때문에</b> 없어서는 안 될 문제
          해결자다(p.169–170). 가장 직접적인 방법은 직원의 의견을 &apos;경청&apos;하는 것이고(80/20), 안전위원회는
          헌장·회의 교육·SMS 교육을 갖춰야 효과가 유지된다(요약 p.181).
        </p>
      </ModHead>

      <Tool
        id="ch8-a"
        title="A. 참여의 기반: 리더십의 가시적 조치"
        src="리더십 팀의 가시적이고 긍정적인 조치 6 (p.173) · 직원 참여를 유도하는 기본 조치 4 (p.170)"
        lead="원서: 신뢰 수준이 SMS의 성공 가능성을 알려 준다(요약 S4). 직원이 참여하지 않는 이유는 조직의 '안전' 정의에 있다 — PPE 선정 하나로도 참여 수준이 드러난다(p.171–172)."
      >
        <Base />
      </Tool>

      <Tool id="ch8-b" title="B. 참여도를 높이는 13가지 핵심 요소" src="직원 참여 지침 · p.174">
        <Elements />
      </Tool>

      <Tool
        id="ch8-c"
        title="C. 경청 비율과 '우리/그들'"
        src={'교훈 1 80/20 경험칙 (p.173) · Daniel Pink 인용 (p.173) · 교훈 2 "그들에게 직접 물어보신 적은 없습니까?" (p.174)'}
        lead={
          '원서: 80% 듣고 20% 말한다. 질문하기 전에 모든 사실을 듣는다. 직원이 회사를 말할 때 "우리"를 쓰는가, "그들"을 쓰는가가 참여의 지표다.'
        }
      >
        <Listen />
      </Tool>

      <Tool
        id="ch8-d"
        title="D. 안전위원회 건강 진단"
        src={'팀이 직면하는 문제와 쟁점 9 (p.175) · 세 가지 리더십 역할 (p.177) · 관찰 3 "35쪽 안전 규칙서" (p.178)'}
        lead="원서는 위원회가 실패하는 아홉 가지 모습과, 이를 막는 세 역할(의장·기록 담당자·시간 관리자)을 제시합니다. 위원회가 없으면 '없음'으로 두고 E로 가세요."
      >
        <Committee />
      </Tool>

      <Tool
        id="ch8-e"
        title="E. 안전위원회 팀 헌장 작성기"
        src="부록 8.1 기본 안전 위원회 팀 헌장 예시 (pp.182–183) · 헌장 질문 13 (Turner & Turner, 1998, p.176)"
        lead={
          'Roughton & Crutchfield(2016): 첫 단계가 가장 중요하다. 모호한 헌장은 "임무 확장"을 낳는다(p.176). 20칸을 채우면 결과 내보내기에 헌장 전문이 들어갑니다. 아래 13질문은 각 칸을 쓸 때의 길잡이입니다.'
        }
      >
        <CharterForm />
      </Tool>

      <Tool
        id="ch8-f"
        title="F. 소위원회 배치와 후속 조치"
        src="상임 소위원회 8 (p.177) · 후속 조치의 절차 4 (p.180) · 부록 8.2 위스콘신 지침의 기능 7 (p.184)"
        lead="원서: 소위원회와 임시 위원회로 참여의 폭을 넓힌다(요약 S8). 후속 조치 소위원회는 작업 지시서를 낸 직원과 함께 시정 여부를 확인하고 서명한다."
      >
        <Sub />
      </Tool>

      <Tool id="ch8-r" title="8장 종합: 참여·위원회 진단 결과" src="A~F 결과를 한 장으로">
        <Summary />
      </Tool>
    </>
  );
}
