"use client";
/**
 * 원본 플랫폼의 공통 위젯(seg, bar, verdict, 도구 카드 등)을 React로 옮긴 것.
 * 마크업·클래스 이름을 원본과 같게 유지해 globals.css가 그대로 적용된다.
 */
import Link from "next/link";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { LOGS } from "@/data/report";

/* ───────── 판정 색 ───────── */
export type Level = "good" | "mid" | "bad" | "";

/** [값, 라벨] 쌍. 원본 seg()의 opts와 같은 모양. */
export type Opt = readonly [string | number, string];

/** 버튼 묶음 선택. 원본 seg(): 값이 같으면 on, 다시 눌러도 같은 값 유지. */
export function Seg({
  name,
  opts,
  value,
  onChange,
  cls = "",
}: {
  name: string;
  opts: readonly Opt[];
  value: unknown;
  onChange: (v: string) => void;
  cls?: string;
}) {
  return (
    <div className={`seg ${cls}`} role="group" aria-label={name}>
      {opts.map(([v, label]) => (
        <button
          key={String(v)}
          type="button"
          data-v={v}
          className={value != null && String(value) === String(v) ? "on" : undefined}
          aria-pressed={value != null && String(value) === String(v)}
          onClick={() => onChange(String(v))}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** 원본 bar(label, pct, warn, txt) */
export function Bar({ label, pct, warn, txt }: { label: string; pct: number; warn?: boolean; txt: string }) {
  const w = Math.max(0, Math.min(100, Number.isFinite(pct) ? pct : 0));
  return (
    <div className="bar">
      <span>{label}</span>
      <div className="tr">
        <div className={`fi${warn ? " w" : ""}`} style={{ width: `${w}%` }} />
      </div>
      <span className="v">{txt}</span>
    </div>
  );
}

export function Bars({ children }: { children: ReactNode }) {
  return <div className="bars">{children}</div>;
}

/** 원본 verdict(cls, txt) */
export function Verdict({ level, children }: { level: Level; children: ReactNode }) {
  return (
    <div className="verdict">
      <span className={`dot ${level}`} />
      {children}
    </div>
  );
}

/** 결과 패널 (.panel) */
export function Panel({ children, style, id }: { children: ReactNode; style?: React.CSSProperties; id?: string }) {
  return (
    <div className="panel" style={style} id={id}>
      {children}
    </div>
  );
}

/** 도구 카드 (.tool) — 원본: <div class="tool" id><div class="tool-h"><h3/><span class="src"/></div><p class="lead"/>… */
export function Tool({
  id,
  title,
  src,
  lead,
  children,
}: {
  id: string;
  title: ReactNode;
  src?: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="tool" id={id}>
      <div className="tool-h">
        <h3>{title}</h3>
        {src != null && <span className="src">{src}</span>}
      </div>
      {lead != null && <p className="lead">{lead}</p>}
      {children}
    </div>
  );
}

/** 2단 배치 (.two) — 왼쪽 입력, 오른쪽 결과 패널 */
export function Two({ children }: { children: ReactNode }) {
  return <div className="two">{children}</div>;
}

/** 모듈 머리 (.mod-head) + 섹션 바로가기(.steps) */
export function ModHead({
  pg,
  title,
  children,
  steps,
}: {
  pg: string;
  title: string;
  children?: ReactNode;
  steps?: readonly (readonly [string, string])[];
}) {
  return (
    <div className="mod-head">
      <div className="pg">{pg}</div>
      <h2>{title}</h2>
      {children}
      {steps && steps.length > 0 && (
        <div className="steps">
          {steps.map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

/** 각 장 종합 끝의 '이 모듈을 만든 프롬프트 보기'. idx = 장 번호 - 1 */
export function PromptView({ idx }: { idx: number }) {
  const log = LOGS[idx];
  if (!log) return null;
  return (
    <details style={{ marginTop: 12 }}>
      <summary className="small muted">이 모듈을 만든 프롬프트 보기</summary>
      <pre className="prompt">{log.prompt}</pre>
    </details>
  );
}

/** 예시 데이터 안내 문구 */
export function SampleNote({ sample }: { sample?: boolean }) {
  return sample ? (
    <>
      {" "}
      <b>지금 보이는 값은 예시 데이터입니다.</b>
    </>
  ) : null;
}

/** 요약 표 [도구, 결과, 판정] */
export function SummaryTable({ rows }: { rows: readonly (readonly [ReactNode, ReactNode, ReactNode])[] }) {
  return (
    <div className="tbl">
      <table>
        <thead>
          <tr>
            <th>도구</th>
            <th>결과</th>
            <th>판정</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td>{r[0]}</td>
              <td className="mono">{r[1]}</td>
              <td>{r[2]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 처방 목록. 비어 있으면 대체 문구 */
export function Rx({ title, items, empty }: { title: string; items: string[]; empty: ReactNode }) {
  return (
    <>
      <h4>{title}</h4>
      {items.length ? (
        <ul>
          {items.map((w, i) => (
            <li key={i}>{w}</li>
          ))}
        </ul>
      ) : (
        <p className="note">{empty}</p>
      )}
    </>
  );
}

export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href}>{children}</Link>;
}

/* ───────── 토스트 ───────── */
const ToastCtx = createContext<(msg: string) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState("");
  const [show, setShow] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toast = useCallback((m: string) => {
    setMsg(m);
    setShow(true);
    if (t.current) clearTimeout(t.current);
    t.current = setTimeout(() => setShow(false), 1800);
  }, []);
  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className={`toast${show ? " show" : ""}`} role="status" aria-live="polite">
        {msg}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() {
  return useContext(ToastCtx);
}
