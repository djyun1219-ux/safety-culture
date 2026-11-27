"use client";
/** 3장 네트워크 맵 — 원본 view-ch3 섹션과 orgqRender~ch3Summary를 React로 옮김 */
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
import { MEMES, ORGQ, ROLE_C, ROLE_N, SELFQ, SELFQ_REV, SUCC, type Role } from "./data";
import {
  FREQ_N,
  get,
  netStats,
  orgqScore,
  ppFinal,
  scores,
  selfqScore,
  type Ch3State,
  type Link3,
  type Meme3,
  type Node3,
} from "./logic";

const up = (fn: (d: Ch3State) => void) => update("ch3", fn);
const YN = [
  [1, "예"],
  [0, "아니오"],
] as const;
const fieldStyle = {
  width: "100%",
  border: "1px solid var(--line)",
  borderRadius: 6,
  padding: 6,
  background: "var(--sheet)",
} as const;

/* ───────── A. 조직도 ───────── */
function OrgChart() {
  const st = get(useAppState());
  const r = orgqScore(st);
  const d = st.dist;
  const dmsg =
    d == null
      ? ""
      : d <= 2
        ? "기관장까지 " + d + "단계 — 직접 소통 경로가 짧다"
        : d <= 3
          ? "기관장까지 " + d + "단계 — 3단계 영향력의 경계"
          : "기관장까지 " + d + "단계 — 영향력이 희석되는 거리";
  return (
    <Two>
      <div id="orgq">
        {ORGQ.map((x, i) => (
          <div className="cat" key={i}>
            <div className="q">
              <span className="t">
                {i + 1}. {x.q}
              </span>
              <Seg name={x.q} opts={x.o} value={st.orgq[i]} onChange={(v) => up((dd) => void (dd.orgq[i] = +v))} />
            </div>
            <p className="small muted" style={{ margin: 0 }}>
              {x.g}
            </p>
          </div>
        ))}
        <div className="q" style={{ marginTop: 8 }}>
          <span className="t">안전 담당자에서 기관장까지 보고 단계 수 (조직도상)</span>
          <input
            id="orgDist"
            type="number"
            min={0}
            max={10}
            style={{ width: 80, border: "1px solid var(--line)", borderRadius: 6, padding: "5px 8px", background: "var(--sheet)" }}
            value={d == null ? "" : d}
            aria-label="보고 단계 수"
            onChange={(e) => {
              const v = parseInt(e.target.value, 10);
              up((dd) => void (dd.dist = isNaN(v) ? null : v));
            }}
          />
        </div>
      </div>
      <Panel id="orgqOut">
        <h4>판정</h4>
        {!r ? (
          <p className="note">다섯 질문에 답하세요.</p>
        ) : (
          <>
            <Verdict level={r.g >= 4 ? "good" : r.g >= 2 ? "mid" : "bad"}>
              {"유리한 조건 " + r.g + "/" + r.n + (d != null ? " · " + dmsg : "")}
            </Verdict>
            <Bars>
              {ORGQ.map((x, i) => {
                const v = st.orgq[i];
                return (
                  <Bar
                    key={i}
                    label={i + 1 + ". " + x.o[0][1]}
                    pct={v == null ? 0 : v ? 100 : 0}
                    warn={v === 0}
                    txt={v == null ? "—" : v ? "유리" : "불리"}
                  />
                );
              })}
            </Bars>
            <p className="note">
              원서(p.56): 조직도는 공식 구조만 보여 준다. &quot;막후 실세&quot;와 성격 지도(우군·방해자·통제광·규정대로형)는
              B의 네트워크 맵으로 보완한다.
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── B. 네트워크 맵 (원본 drawMap과 같은 좌표 계산) ───────── */
function NetMap({ N, L }: { N: Node3[]; L: Link3[] }) {
  const W = 560,
    H = 360,
    cx = W / 2,
    cy = H / 2,
    R = Math.min(W, H) / 2 - 46;
  const others = N.filter((x) => x.r !== "me");
  const pos = N.map((n): [number, number] => {
    if (n.r === "me") return [cx, cy];
    const k = others.indexOf(n),
      m = N.length - 1;
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / Math.max(m, 1);
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  });
  return (
    <svg
      viewBox={"0 0 " + W + " " + H}
      role="img"
      aria-label="네트워크 맵"
      style={{ width: "100%", height: "auto", display: "block", maxWidth: "100%" }}
    >
      <defs>
        <marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="var(--fg2)" />
        </marker>
        <marker id="arn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="#F16521" />
        </marker>
      </defs>
      {L.map((l, i) => {
        const a = pos[l.f],
          b = pos[l.t];
        if (!a || !b) return null;
        const dx = b[0] - a[0],
          dy = b[1] - a[1],
          len = Math.sqrt(dx * dx + dy * dy) || 1;
        const r = 20;
        const x1 = a[0] + (dx / len) * r,
          y1 = a[1] + (dy / len) * r,
          x2 = b[0] - (dx / len) * r,
          y2 = b[1] - (dy / len) * r;
        const dash = l.q === "d" ? undefined : l.q === "w" ? "7 5" : "2 5";
        const col = l.o === "n" ? "#F16521" : "var(--fg2)";
        const mk = "url(#" + (l.o === "n" ? "arn" : "ar") + ")";
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={col}
            strokeWidth={2}
            strokeDasharray={dash}
            markerEnd={mk}
            markerStart={l.d == 2 ? mk : undefined}
          />
        );
      })}
      {N.map((n, i) => {
        const p = pos[i];
        return (
          <g key={i}>
            <circle cx={p[0]} cy={p[1]} r={18} fill={ROLE_C[n.r]} stroke="#FFFFFF" strokeWidth={2} />
            <text
              x={p[0]}
              y={p[1] + 32}
              fontSize={11.5}
              textAnchor="middle"
              fill="var(--fg)"
              fontFamily="IBM Plex Sans KR, sans-serif"
            >
              {n.n}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Network() {
  const st = get(useAppState());
  const toast = useToast();
  const N = st.nodes,
    L = st.links;
  const [ndName, setNdName] = useState("");
  const [ndRole, setNdRole] = useState<Role>("S");
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(1);
  const [dir, setDir] = useState("2");
  const [freq, setFreq] = useState<Link3["q"]>("w");
  const [tone, setTone] = useState<Link3["o"]>("p");
  /** 원본 nodeOpts(): 다시 그릴 때마다 보내는 노드는 첫째, 받는 노드는 둘째로 돌아간다 */
  const resetSel = () => {
    setFrom(0);
    setTo(1);
  };
  const fromV = from < N.length ? from : 0;
  const toV = to < N.length ? to : N.length > 1 ? 1 : 0;

  const addNode = () => {
    const n = ndName.trim();
    if (!n) return toast("노드 이름을 입력하세요");
    up((d) => void d.nodes.push({ n, r: ndRole }));
    setNdName("");
    resetSel();
  };
  const addLink = () => {
    const f = fromV,
      t = toV;
    if (f === t) return toast("서로 다른 노드를 고르세요");
    if (L.some((l) => (l.f === f && l.t === t) || (l.f === t && l.t === f))) return toast("이미 있는 링크입니다");
    up((d) => void d.links.push({ f, t, d: +dir, q: freq, o: tone }));
    resetSel();
  };
  const delNode = (i: number) => {
    up((d) => {
      d.links = d.links
        .filter((l) => l.f !== i && l.t !== i)
        .map((l) => ({ f: l.f > i ? l.f - 1 : l.f, t: l.t > i ? l.t - 1 : l.t, d: l.d, q: l.q, o: l.o }));
      d.nodes.splice(i, 1);
    });
    resetSel();
  };
  const delLink = (i: number) => {
    up((d) => void d.links.splice(i, 1));
    resetSel();
  };

  const ns = netStats(st);
  const cov = ns.pairs ? (ns.links / ns.pairs) * 100 : 0;

  return (
    <>
      <div className="addrow nd3">
        <input
          id="ndName"
          placeholder="노드 이름 (예: 기관장, 시설팀장)"
          aria-label="노드 이름"
          value={ndName}
          onChange={(e) => setNdName(e.target.value)}
        />
        <select id="ndRole" aria-label="역할" value={ndRole} onChange={(e) => setNdRole(e.target.value as Role)}>
          <option value="L">리더십 팀</option>
          <option value="M">관리자</option>
          <option value="S">감독자</option>
          <option value="E">직원</option>
          <option value="X">외부(협력사·기관)</option>
        </select>
        <button className="btn primary" id="ndAdd" type="button" onClick={addNode}>
          노드 추가
        </button>
      </div>
      <div className="addrow lk6">
        <select id="lkFrom" aria-label="보내는 노드" value={fromV} onChange={(e) => setFrom(+e.target.value)}>
          {N.map((n, i) => (
            <option key={i} value={i}>
              {n.n}
            </option>
          ))}
        </select>
        <select id="lkTo" aria-label="받는 노드" value={toV} onChange={(e) => setTo(+e.target.value)}>
          {N.map((n, i) => (
            <option key={i} value={i}>
              {n.n}
            </option>
          ))}
        </select>
        <select id="lkDir" aria-label="방향" value={dir} onChange={(e) => setDir(e.target.value)}>
          <option value="2">양방향</option>
          <option value="1">일방향</option>
        </select>
        <select id="lkFreq" aria-label="빈도" value={freq} onChange={(e) => setFreq(e.target.value as Link3["q"])}>
          <option value="d">매일</option>
          <option value="w">주 1회 이상</option>
          <option value="r">드물게</option>
        </select>
        <select id="lkTone" aria-label="성격" value={tone} onChange={(e) => setTone(e.target.value as Link3["o"])}>
          <option value="p">긍정</option>
          <option value="n">부정</option>
        </select>
        <button className="btn primary" id="lkAdd" type="button" onClick={addLink}>
          링크 추가
        </button>
      </div>
      <Two>
        <div>
          <div
            id="netMap"
            style={{ background: "var(--bg)", border: "1px solid var(--line)", borderRadius: 6, overflow: "hidden" }}
          >
            <NetMap N={N} L={L} />
          </div>
          <div className="chips small" style={{ marginTop: 8 }}>
            <span>■ 나</span>
            <span>■ 리더십</span>
            <span>■ 관리자</span>
            <span>■ 감독자</span>
            <span>■ 직원</span>
            <span>■ 외부</span>
            <span>실선 매일 · 파선 주간 · 점선 드묾 · 주황 부정</span>
          </div>
          <div className="tbl" style={{ marginTop: 10 }}>
            <table id="lkTable">
              <tbody>
                <tr>
                  <th>노드</th>
                  <th>역할</th>
                  <th>링크</th>
                  <th></th>
                </tr>
                {N.map((n, i) => {
                  const deg = L.filter((l) => l.f === i || l.t === i).length;
                  return (
                    <tr key={"n" + i}>
                      <td>{n.n}</td>
                      <td>{ROLE_N[n.r]}</td>
                      <td className="mono">{deg}</td>
                      <td>
                        {n.r === "me" ? null : (
                          <button type="button" className="btn small" onClick={() => delNode(i)}>
                            삭제
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {L.length > 0 && (
                  <tr>
                    <th colSpan={4} style={{ textAlign: "left" }}>
                      다이애드 (그림 3.6)
                    </th>
                  </tr>
                )}
                {L.map((l, i) => (
                  <tr key={"l" + i}>
                    <td colSpan={2}>
                      {N[l.f]?.n}
                      {l.d == 2 ? " ⇄ " : " → "}
                      {N[l.t]?.n}
                    </td>
                    <td className="small">
                      {FREQ_N[l.q]}
                      {l.o === "n" ? " · 부정" : ""}
                    </td>
                    <td>
                      <button type="button" className="btn small" onClick={() => delLink(i)}>
                        삭제
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <Panel id="netOut">
          <h4>맵 분석</h4>
          {ns.n < 2 ? (
            <p className="note">노드를 추가하고 링크를 이으면 허브·주변인·리더십 도달 거리가 계산됩니다.</p>
          ) : (
            <>
              <Verdict
                level={ns.leaders && ns.lead3 === ns.leaders && !ns.periph.length ? "good" : ns.lead3 > 0 ? "mid" : "bad"}
              >
                {(ns.leaders ? "리더십 " + ns.lead3 + "/" + ns.leaders + "명이 3단계 이내" : "리더십 노드 없음") +
                  (ns.periph.length ? " · 주변인 " + ns.periph.length + "명" : "")}
              </Verdict>
              <div className="tbl">
                <table>
                  <tbody>
                    <tr>
                      <th>연결 수 공식 (p.63)</th>
                      <td className="mono">
                        {"(" + ns.n + "² − " + ns.n + ") / 2 = " + ns.pairs + "쌍 · 양방향 " + ns.pairs * 2}
                      </td>
                    </tr>
                    <tr>
                      <th>실제 링크</th>
                      <td className="mono">{ns.links + "쌍 (" + Math.round(cov) + "%)"}</td>
                    </tr>
                    <tr>
                      <th>허브 (그림 3.8)</th>
                      <td>{ns.hub + " · 링크 " + ns.hubD}</td>
                    </tr>
                    <tr>
                      <th>일방향 링크</th>
                      <td className="mono">{ns.one}</td>
                    </tr>
                    <tr>
                      <th>부정적 링크</th>
                      <td className="mono">{ns.neg}</td>
                    </tr>
                    <tr>
                      <th>주변인 (링크 0)</th>
                      <td>{ns.periph.length ? ns.periph.join(", ") : "없음"}</td>
                    </tr>
                    <tr>
                      <th>나에게서 닿지 않음</th>
                      <td>{ns.unreach.length ? ns.unreach.join(", ") : "없음"}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="note">
                역할 4가지(pp.67–68): <b>중심 연결자</b>(다수와 연결된 허브) · <b>경계 넘나드는 자</b>(모든 영역 이동) ·{" "}
                <b>정보 중개자</b>(둘을 겸한 멘토·자문) · <b>주변 인물</b>(네트워크 밖 매버릭, 구식 기준을 따를 수 있음).
                안전 담당자는 초기에 SMS를 붙드는 &quot;접착제&quot;(중심 연결자)여야 한다.
              </p>
              <p className="note">
                관찰 5(p.67): 역량 있는 안전 전문가도 맵을 그리자 몇 분 만에 핵심 리더와 연결이 없고 일방향 소통뿐인 지점이
                드러났다.
              </p>
            </>
          )}
        </Panel>
      </Two>
    </>
  );
}

/* ───────── C. 파이프라인 ───────── */
function Pipeline() {
  const st = get(useAppState());
  const toast = useToast();
  const P = st.pipe;
  const [name, setName] = useState("");
  const [loss, setLoss] = useState("");
  const add = () => {
    const n = name.trim(),
      l = parseFloat(loss);
    if (!n) return toast("단계명을 입력하세요");
    if (!(l >= 0 && l <= 100)) return toast("손실 비율은 0~100");
    up((d) => void d.pipe.push({ n, l }));
    setName("");
    setLoss("");
  };
  const f = ppFinal(st);
  const worst = P.slice().sort((a, b) => b.l - a.l)[0];
  return (
    <>
      <div className="addrow pp3">
        <input id="ppName" placeholder="단계 (예: 팀장 보고)" aria-label="단계명" value={name} onChange={(e) => setName(e.target.value)} />
        <input
          id="ppLoss"
          type="number"
          min={0}
          max={100}
          step={5}
          placeholder="손실 %"
          aria-label="손실 비율"
          value={loss}
          onChange={(e) => setLoss(e.target.value)}
        />
        <button className="btn primary" id="ppAdd" type="button" onClick={add}>
          단계 추가
        </button>
      </div>
      <Two>
        <div className="tbl">
          <table id="ppTable">
            <tbody>
              <tr>
                <th>단계</th>
                <th>손실</th>
                <th>남는 정보</th>
                <th></th>
              </tr>
              {P.length ? (
                P.map((x, i) => {
                  let rem = 100;
                  for (let k = 0; k <= i; k++) rem *= 1 - P[k].l / 100;
                  return (
                    <tr key={i}>
                      <td>{x.n}</td>
                      <td className="mono">{x.l}%</td>
                      <td className="mono">{Math.round(rem)}%</td>
                      <td>
                        <button type="button" className="btn small" onClick={() => up((d) => void d.pipe.splice(i, 1))}>
                          삭제
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={4} className="muted">
                    단계를 추가하세요.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Panel id="ppOut">
          {f == null ? (
            <>
              <h4>도달률</h4>
              <p className="note">현장 보고 100%에서 시작해 단계마다 걸러지는 비율을 곱합니다.</p>
            </>
          ) : (
            <>
              <h4>의사결정자 도달률</h4>
              <Verdict level={f >= 60 ? "good" : f >= 30 ? "mid" : "bad"}>{Math.round(f) + "% · " + P.length + "단계"}</Verdict>
              <Bars>
                <Bar label="최종 도달" pct={f} warn={f < 30} txt={Math.round(f) + "%"} />
              </Bars>
              <p className="note">
                가장 많이 새는 단계: <b>{worst.n}</b> ({worst.l}%). 원서(p.69): 위험이 &apos;수용 가능&apos;하다고 가정되면
                손실 가능성이 조직 안에 숨는다. 손실 비율은 추정치이며, 2장의 체크리스트 &quot;보고 부담&quot; 항목과 함께
                읽습니다.
              </p>
            </>
          )}
        </Panel>
      </Two>
    </>
  );
}

/* ───────── D. 메시지 ───────── */
const MEME_TY: Record<string, string> = {
  d: "구별 밈: 무엇이 안전/불안전인지 분류한다. 뜻이 제각각일 위험 — '안전'이 무엇인지 모두 안다고 가정하지 말 것",
  s: "전략 밈: 'X를 이렇게 하면 안전'이라는 인과 규칙. 환경이 바뀌면 옛 규칙(옛집 전등 스위치)이 남을 위험",
  a: "연관 밈: 하나가 켜지면 다른 밈도 켜진다. '연기=불' 가정이 유독 증기를 놓치게 할 위험",
};
const MEME_WY: Record<string, string> = {
  c: "조건화: 근무 전 점검·일·주·월 활동에 실어 반복한다 (활동 기반 안전 시스템, 11장)",
  k: "인지 부조화: 현재의 바람직하지 않은 상태와 비전 사이의 압박을 만든다 (4장 비전·미션)",
  t: "트로이 목마: 안전 밈을 선도로 품질·창의성·고객 관계까지 끌고 간다 (Alcoa)",
};
function Meme() {
  const m = get(useAppState()).meme;
  const sc = m.succ.filter((v) => v != null);
  const hit = sc.filter((v) => v === 1).length;
  const used = m.used.filter((v) => v === 1).length;
  const ty = MEME_TY[m.type] || "";
  const wy = MEME_WY[m.way] || "";
  return (
    <Two>
      <div>
        <label htmlFor="memeText" className="small" style={{ display: "block", marginBottom: 3 }}>
          전하려는 메시지
        </label>
        <input
          id="memeText"
          style={{ width: "100%", border: "1px solid var(--line)", borderRadius: 6, padding: "7px 10px", background: "var(--sheet)" }}
          placeholder="예: 장비 안으로 손을 넣기 전에 멈추고, 생각하고, 물어보라"
          value={m.t || ""}
          onChange={(e) => {
            const v = e.target.value;
            up((d) => void (d.meme.t = v));
          }}
        />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, margin: "10px 0" }}>
          <div>
            <label className="small" htmlFor="memeType">
              밈 유형
            </label>
            <select
              id="memeType"
              style={fieldStyle}
              value={m.type || ""}
              onChange={(e) => {
                const v = e.target.value as Meme3["type"];
                up((d) => void (d.meme.type = v));
              }}
            >
              <option value="">선택</option>
              <option value="d">구별 밈 — 분류·명명 (&apos;안전&apos;, &apos;Be Safe&apos;)</option>
              <option value="s">전략 밈 — &apos;X를 이렇게 하면 안전&apos; 인과 규칙</option>
              <option value="a">연관 밈 — 하나가 켜지면 다른 밈도 켜짐 (&apos;연기=불&apos;)</option>
            </select>
          </div>
          <div>
            <label className="small" htmlFor="memeWay">
              침투 방법
            </label>
            <select
              id="memeWay"
              style={fieldStyle}
              value={m.way || ""}
              onChange={(e) => {
                const v = e.target.value as Meme3["way"];
                up((d) => void (d.meme.way = v));
              }}
            >
              <option value="">선택</option>
              <option value="c">조건화 — 같은 메시지의 반복 (근무 전 점검, 일·주·월 활동)</option>
              <option value="k">인지 부조화 — 현재와 비전 사이의 압박</option>
              <option value="t">트로이 목마 — 선도 밈이 숨은 밈들을 끌고 들어옴 (Alcoa)</option>
            </select>
          </div>
        </div>
        <div id="succ">
          <h4 style={{ marginTop: 6 }}>붙는 메시지 6원칙 (SUCCESs)</h4>
          {SUCC.map((x, i) => (
            <div className="q" key={i}>
              <span className="t">
                <b>{x[0]}</b> <span className="small muted">{x[1]}</span>
              </span>
              <Seg
                name={x[0]}
                opts={[
                  [1, "충족"],
                  [0, "미흡"],
                ]}
                value={m.succ[i]}
                onChange={(v) => up((d) => void (d.meme.succ[i] = +v))}
              />
            </div>
          ))}
        </div>
        <h4 style={{ marginTop: 14 }}>흔한 안전 밈 점검표 (p.60)</h4>
        <p className="small muted">
          우리 기관에서 쓰고 있는 것에 표시하세요. 원서: 배너와 자수로 쓰이지만 사고 예방 효과가 검증된 경우가 거의 없다.
        </p>
        <div id="memeList">
          {MEMES.map((x, i) => (
            <div className="q" key={i}>
              <span className="t">{x}</span>
              <Seg
                name={x}
                opts={[
                  [1, "쓰고 있음"],
                  [0, "안 씀"],
                ]}
                value={m.used[i]}
                onChange={(v) => up((d) => void (d.meme.used[i] = +v))}
              />
            </div>
          ))}
        </div>
      </div>
      <Panel id="memeOut">
        <h4>메시지 판정</h4>
        {!m.t && !sc.length ? (
          <p className="note">메시지를 적고 6원칙을 점검하세요.</p>
        ) : (
          <>
            {m.t ? (
              <p className="small" style={{ borderLeft: "3px solid var(--gn-green)", paddingLeft: 10 }}>
                {m.t}
              </p>
            ) : null}
            {sc.length > 0 && (
              <>
                <Verdict level={hit >= 5 ? "good" : hit >= 3 ? "mid" : "bad"}>{"6원칙 중 " + hit + "/" + sc.length + " 충족"}</Verdict>
                <Bars>
                  <Bar label="SUCCESs" pct={(hit / 6) * 100} warn={hit < 3} txt={hit + "/6"} />
                </Bars>
              </>
            )}
            {ty ? <p className="note">{ty}</p> : null}
            {wy ? <p className="note">{wy}</p> : null}
            {m.used.length > 0 && (
              <p className="note">
                흔한 안전 밈 사용 {used}/{MEMES.length}. 원서(p.60): 이들은 효과가 검증된 적이 거의 없다. &quot;안전 제일&quot;은
                1906년 US Steel에서 시작된 구별 밈이며, 위험 인식 밈(&quot;멈추고, 생각하고, 물어보라&quot;)이 생산
                밈(&quot;장비를 계속 가동하라&quot;)을 대체해야 한다(p.61).
              </p>
            )}
            <p className="note">Harrell(2010): 메시지를 만든 뒤 조직에 제대로 launch 해야 한다 — 이메일 한 통은 launch가 아니다.</p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── E. 자가진단 ───────── */
function SelfCheck() {
  const st = get(useAppState());
  const r = selfqScore(st);
  return (
    <Two>
      <div id="selfq">
        {SELFQ.map((q, i) => (
          <div className="q" key={i}>
            <span className="t">
              {i + 1}. {q}
              {SELFQ_REV.indexOf(i) >= 0 && (
                <>
                  {" "}
                  <span className="muted small">(아니오가 좋음)</span>
                </>
              )}
            </span>
            <Seg name={q} opts={YN} value={st.selfq[i]} onChange={(v) => up((d) => void (d.selfq[i] = +v))} />
          </div>
        ))}
      </div>
      <Panel id="selfqOut">
        <h4>판정</h4>
        {!r ? (
          <p className="note">질문에 답하세요.</p>
        ) : (
          <>
            <Verdict level={r.p >= 80 ? "good" : r.p >= 50 ? "mid" : "bad"}>
              {r.g + "/" + r.n + " · " + Math.round(r.p) + "%"}
            </Verdict>
            <Bars>
              <Bar label="긍정" pct={r.p} warn={r.p < 50} txt={Math.round(r.p) + "%"} />
            </Bars>
            <p className="note">
              4번(중대 위험 메시지의 신속한 상향)이 &apos;아니오&apos;라면 다른 항목보다 먼저 고칠 지점입니다. 원서는
              챌린저호·컬럼비아호·BP 호라이즌을 그 사례로 듭니다(p.67).
            </p>
          </>
        )}
      </Panel>
    </Two>
  );
}

/* ───────── 3장 종합 ───────── */
function Summary() {
  const S = useAppState();
  const c = scores(S);
  const items: [string, string, string][] = [
    [
      "A 조직도 진단",
      c.o ? "유리 " + c.o.g + "/" + c.o.n + (c.dist != null ? " · 기관장까지 " + c.dist + "단계" : "") : "—",
      c.o ? (c.o.g >= 4 ? "유리" : c.o.g >= 2 ? "보통" : "불리") : "",
    ],
    [
      "B 네트워크 맵",
      c.st.n >= 2
        ? "노드 " + c.st.n + " · 링크 " + c.st.links + "/" + c.st.pairs + " · 리더십 3단계 이내 " + c.st.lead3 + "/" + c.st.leaders
        : "—",
      c.st.n >= 2 ? (c.st.periph.length ? "주변인 " + c.st.periph.length + "명" : "주변인 없음") : "",
    ],
    ["C 파이프라인", c.f == null ? "—" : "도달률 " + Math.round(c.f) + "%", c.f == null ? "" : c.f >= 60 ? "양호" : c.f >= 30 ? "손실 큼" : "거의 막힘"],
    ["D 메시지 설계", c.sc ? "SUCCESs " + c.hit + "/6" : "—", c.sc ? (c.hit >= 5 ? "붙는 메시지" : c.hit >= 3 ? "보완" : "다시 설계") : ""],
    ["E 자가진단", c.sq ? Math.round(c.sq.p) + "%" : "—", c.sq ? (c.sq.p >= 80 ? "양호" : c.sq.p >= 50 ? "보완" : "단절") : ""],
  ];
  const rx: string[] = [];
  if (c.st.n >= 2 && c.st.leaders && c.st.lead3 < c.st.leaders)
    rx.push("3단계 밖에 있는 리더십과 링크를 만든다 — 관찰 3(p.58)의 '중립 공간 점심'처럼 회의실 밖에서 시작한다.");
  if (c.st.periph.length)
    rx.push("주변인(" + c.st.periph.join(", ") + ")에게 최신 위험 정보를 직접 전달한다. 네트워크 밖에서는 구식 기준을 따르기 쉽다(p.67).");
  if (c.st.one >= 2) rx.push("일방향 링크 " + c.st.one + "개를 양방향으로 — 관찰 5가 지적한 '일방적 소통'이 상향 위험 신호를 막는다.");
  if (c.f != null && c.f < 60)
    rx.push("가장 많이 새는 단계를 우회하는 대체 경로(허브)를 둔다. 네트워크 맵은 장애물을 우회할 경로를 제시해야 한다(p.67).");
  if (c.o && c.o.g <= 2) rx.push("지원 부서 소속이라면 운영 부서와의 신뢰 구축·의사소통 개선을 최우선 과제로 둔다(p.55).");
  if (c.sc && c.hit < 3) rx.push("메시지를 6원칙으로 다시 쓰고, 근무 전 점검 같은 반복 활동(조건화)에 싣는다.");
  return (
    <div id="ch3Summary">
      <SummaryTable rows={items} />
      <Rx title="3장 처방 (원서 근거)" items={rx} empty="모든 도구에서 양호합니다. 4장 방향 설정으로 넘어가세요." />
      <p className="note">
        3장 요약(p.68): 개인 네트워크와 조직 네트워크를 함께 설계해야 하며, 네트워크의 목표는 검증된 안전 정보를 바이러스처럼
        빠르게 퍼뜨리는 것이다.
        <SampleNote sample={get(S).sample} />
      </p>
    </div>
  );
}

export default function Ch3View() {
  return (
    <>
      <ModHead
        pg="CHAPTER 3 · 네트워크 분석 및 활용 · 번역본 pp.53–69"
        title="네트워크 맵"
        steps={[
          ["#ch3-a", "A 조직도 진단 (5질문)"],
          ["#ch3-b", "B 네트워크 맵 그리기 (그림 3.4~3.8)"],
          ["#ch3-c", "C 소통 파이프라인 (그림 3.9)"],
          ["#ch3-d", "D 안전 메시지 설계기 (밈)"],
          ["#ch3-e", "E 네트워크 자가진단 (p.67)"],
          ["#ch3-r", "종합"],
        ]}
      >
        <p>
          3장의 명제: 안전문화는 안전 정보가 <b>얼마나 잘 전달되느냐</b>에 달려 있다. 정보가 걸러지거나 희석되거나 막히면 잘
          설계된 절차도 실패한다. 이 모듈은 조직도 진단에서 시작해 우리 네트워크를 직접 그리고, 리더십까지 3단계 안에 닿는지,
          정보가 파이프라인에서 얼마나 새는지를 계산합니다.
        </p>
      </ModHead>

      <Tool
        id="ch3-a"
        title="A. 조직도로 네트워크 평가하기"
        src="본문 '네트워크 평가를 위한 조직도 분석' · pp.55–56 · 5가지 고려 사항"
        lead='원서: "최고 경영진과의 직선적 거리 및 안전 전문가가 조직 계층 구조에서 어느 정도 아래에 위치하는지는 안전 직책의 전반적인 영향력을 가늠하는 지표가 될 수 있다." 다섯 질문에 답하고 기관장까지의 단계 수를 적으세요.'
      >
        <OrgChart />
      </Tool>

      <Tool
        id="ch3-b"
        title="B. 네트워크 맵 그리기"
        src="그림 3.4~3.8 · pp.63–67 · 노드·링크·다이애드·허브"
        lead={
          <>
            원서의 기본 요소대로 그립니다. 개인·부서는 <b>노드</b>, 연결은 <b>링크</b>, 두 노드와 한 링크가 <b>다이애드</b>(그림
            3.6: 화살표로 방향, 선 종류로 빈도·긍부정), 여러 노드를 잇는 노드가 <b>허브</b>(그림 3.8). 자신을 &apos;나&apos;로
            두고 매주 대화하는 사람부터 적으세요.
          </>
        }
      >
        <Network />
      </Tool>

      <Tool
        id="ch3-c"
        title="C. 소통 파이프라인 손실 계산기"
        src="그림 3.9 · pp.68–69"
        lead="원서: 위험 정보는 조직을 통과할수록 좁아지는 파이프라인을 흐르며, 각 영역의 구성원이 편견에 따라 정보를 걸러내거나 왜곡한다. 현장 보고가 의사결정자에게 닿기까지 거치는 단계와, 각 단계에서 빠지는 비율(추정)을 적으세요."
      >
        <Pipeline />
      </Tool>

      <Tool
        id="ch3-d"
        title="D. 안전 메시지 설계기"
        src="밈의 유형·침투 방법 (Brodie, pp.59–61) · 붙는 메시지 6원칙 (Heath & Heath, pp.61–62) · 흔한 안전 밈 (p.60)"
        lead={
          <>
            원서는 안전 메시지를 조직 안에 퍼지는 <b>밈</b>으로 봅니다. 전하려는 메시지를 적고 유형과 침투 방법을 고른 뒤,
            6원칙으로 점검하세요. 아래에는 원서가 &quot;효과가 검증된 경우가 거의 없다&quot;고 한 흔한 안전 밈 점검표가
            있습니다.
          </>
        }
      >
        <Meme />
      </Tool>

      <Tool
        id="ch3-e"
        title="E. 네트워크 자가진단"
        src="본문 '주변 인물' 다음의 질문 9개 · p.67 · 관찰 4 수평 전개"
        lead="원서가 네트워크 맵을 완성한 뒤 던지는 질문입니다. 챌린저호·컬럼비아호·BP 호라이즌은 모두 의사소통 흐름의 단절이 재앙으로 이어진 사례입니다."
      >
        <SelfCheck />
      </Tool>

      <Tool id="ch3-r" title="3장 종합: 네트워크 진단 결과" src="A~E 결과를 한 장으로">
        <Summary />
        <PromptView idx={2} />
      </Tool>
    </>
  );
}
