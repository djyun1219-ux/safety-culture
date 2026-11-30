"use client";
/** 상단 바 + 왼쪽 장 목록 + 본문. 원본 header.top / nav.side 그대로 */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { CHAPTER_DEFS } from "@/chapters/registry";
import { hydrate, resetAll, useAppState } from "@/lib/store";
import { ToastProvider, useToast } from "./ui";

function ResetButton() {
  const toast = useToast();
  const [armed, setArmed] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  return (
    <button
      className="btn danger"
      type="button"
      onClick={() => {
        if (armed) {
          resetAll();
          setArmed(false);
          toast("모든 입력을 지웠습니다");
        } else {
          setArmed(true);
          if (t.current) clearTimeout(t.current);
          t.current = setTimeout(() => setArmed(false), 3000);
        }
      }}
    >
      {armed ? "한 번 더 누르면 초기화" : "전체 초기화"}
    </button>
  );
}

function SideNav() {
  const S = useAppState();
  const path = usePathname();
  const cur = path === "/" ? "home" : path.replace(/^\//, "").replace(/\/$/, "");
  return (
    <nav className="side" aria-label="장 목록">
      <Link href="/" className={cur === "home" ? "active" : undefined}>
        <span className="no">⌂</span>대시보드
      </Link>
      {CHAPTER_DEFS.map((c) => (
        <Fragment key={c.key}>
          {c.group && <div className="grp">{c.group}</div>}
          <Link href={`/${c.key}`} className={cur === c.key ? "active" : undefined}>
            <span className="no">{c.no}</span>
            {c.nav}
            <span className={`st ${c.mod.status(S)}`} />
          </Link>
        </Fragment>
      ))}
      <div className="grp">제출</div>
      <Link href="/report" className={cur === "report" ? "active" : undefined}>
        <span className="no">▤</span>프롬프트 실행 보고서
      </Link>
    </nav>
  );
}

export default function Shell({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    hydrate();
    setReady(true);
  }, []);

  // 저장값을 불러온 뒤 그려지므로, 주소의 #앵커로 직접 스크롤한다.
  useEffect(() => {
    if (!ready) return;
    const h = decodeURIComponent(window.location.hash.slice(1));
    if (h) requestAnimationFrame(() => document.getElementById(h)?.scrollIntoView());
    else window.scrollTo({ top: 0 });
  }, [ready, path]);

  return (
    <ToastProvider>
      <header className="top">
        <div className="in">
          <div className="brand">
            <h1>안전문화 진단·개선 플랫폼</h1>
            <span className="eyebrow">
              Roughton·Crutchfield·Waite, <i>Safety Culture</i> (2019) 1~16장 기반 · 공공기관용
            </span>
          </div>
          <div className="tools">
            <button className="btn" type="button" onClick={() => router.push("/report#rp-6")}>
              결과 내보내기
            </button>
            {ready && <ResetButton />}
          </div>
        </div>
      </header>
      <div className="wrap">
        {ready ? <SideNav /> : <nav className="side" aria-label="장 목록" />}
        <main>{ready ? children : <p className="muted small">불러오는 중…</p>}</main>
      </div>
    </ToastProvider>
  );
}
