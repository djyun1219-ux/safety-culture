/** 3장 점수 계산·내보내기 — 원본 orgqScore / netStats / ppFinal / selfqScore / ch3Scores / exportMd(3장 부분)와 같은 계산 */
import type { AppState } from "@/lib/store";
import { cell } from "@/lib/util";
import { ORGQ, SELFQ, SELFQ_REV, type Role } from "./data";

export type Node3 = { n: string; r: Role };
/** f→t, d: 1 일방향·2 양방향, q: d 매일·w 주간·r 드묾, o: p 긍정·n 부정 */
export type Link3 = { f: number; t: number; d: number; q: "d" | "w" | "r"; o: "p" | "n" };
export type Pipe3 = { n: string; l: number };
export type Meme3 = {
  t: string;
  type: "" | "d" | "s" | "a";
  way: "" | "c" | "k" | "t";
  succ: (number | null)[];
  used: (number | null)[];
};
export type Ch3State = {
  orgq: (number | null)[];
  dist: number | null;
  nodes: Node3[];
  links: Link3[];
  pipe: Pipe3[];
  meme: Meme3;
  selfq: (number | null)[];
  sample?: boolean;
};

export const get = (S: AppState) => S.ch3 as Ch3State;

export const FREQ_N: Record<Link3["q"], string> = { d: "매일", w: "주간", r: "드묾" };

/** A. 조직도 진단 */
export function orgqScore(st: Ch3State): { n: number; g: number } | null {
  const a = st.orgq;
  let n = 0,
    g = 0;
  ORGQ.forEach((_, i) => {
    const v = a[i];
    if (v == null) return;
    n++;
    g += v;
  });
  return n ? { n, g } : null;
}

/** B. 네트워크 통계 — 원본 netStats() */
export function netStats(st: Ch3State) {
  const N = st.nodes,
    L = st.links;
  const n = N.length;
  const pairs = (n * n - n) / 2;
  const deg = N.map((_, i) => L.filter((l) => l.f === i || l.t === i).length);
  const adj: number[][] = N.map(() => []);
  L.forEach((l) => {
    adj[l.f].push(l.t);
    if (l.d == 2) adj[l.t].push(l.f);
  });
  const me = N.findIndex((x) => x.r === "me");
  const dist = N.map(() => -1);
  if (me >= 0) {
    dist[me] = 0;
    const qq = [me];
    while (qq.length) {
      const u = qq.shift() as number;
      adj[u].forEach((v) => {
        if (dist[v] < 0) {
          dist[v] = dist[u] + 1;
          qq.push(v);
        }
      });
    }
  }
  const idx = N.map((_, i) => i);
  const leaders = idx.filter((i) => N[i].r === "L");
  const lead3 = leaders.filter((i) => dist[i] >= 0 && dist[i] <= 3).length;
  const periph = idx.filter((i) => deg[i] === 0 && N[i].r !== "me");
  let hubI = -1,
    hubD = 0;
  deg.forEach((d, i) => {
    if (d > hubD) {
      hubD = d;
      hubI = i;
    }
  });
  const one = L.filter((l) => l.d == 1).length,
    neg = L.filter((l) => l.o === "n").length;
  return {
    n,
    pairs,
    links: L.length,
    hub: hubI >= 0 ? N[hubI].n : "—",
    hubD,
    periph: periph.map((i) => N[i].n),
    leaders: leaders.length,
    lead3,
    one,
    neg,
    dist,
    unreach: idx.filter((i) => dist[i] < 0 && N[i].r !== "me").map((i) => N[i].n),
  };
}

/** C. 파이프라인 최종 도달률 */
export function ppFinal(st: Ch3State): number | null {
  let rem = 100;
  st.pipe.forEach((x) => (rem *= 1 - x.l / 100));
  return st.pipe.length ? rem : null;
}

/** E. 자가진단 — 역문항은 1-v */
export function selfqScore(st: Ch3State): { n: number; g: number; p: number } | null {
  const a = st.selfq;
  let n = 0,
    g = 0;
  SELFQ.forEach((_, i) => {
    let v = a[i];
    if (v == null) return;
    n++;
    if (SELFQ_REV.indexOf(i) >= 0) v = 1 - v;
    g += v;
  });
  return n ? { n, g, p: (g / n) * 100 } : null;
}

export function scores(S: AppState) {
  const s3 = get(S);
  const o = orgqScore(s3),
    st = netStats(s3),
    f = ppFinal(s3),
    sq = selfqScore(s3);
  const m = s3.meme;
  const hit = m.succ.filter((v) => v === 1).length,
    sc = m.succ.filter((v) => v != null).length;
  const done = [o, st.n >= 2 ? 1 : null, f, sc ? 1 : null, sq].filter((v) => v != null).length;
  return { o, st, f, sq, hit, sc, done, dist: s3.dist };
}

export function status(S: AppState): "on" | "part" | "" {
  const d = scores(S).done;
  return d >= 4 ? "on" : d >= 2 ? "part" : "";
}
export const isDone = (S: AppState) => scores(S).done >= 4;

/** 결과 내보내기(Markdown) 3장 부분 */
export function md(S: AppState): string[] {
  const s3 = get(S);
  const c3 = scores(S);
  const L: string[] = ["", "## 3장 네트워크 맵", "", "| 도구 | 결과 |", "|---|---|"];
  L.push("| A 조직도 진단 | " + (c3.o ? "유리 " + c3.o.g + "/" + c3.o.n : "—") + (c3.dist != null ? " · 기관장까지 " + c3.dist + "단계" : "") + " |");
  L.push(
    "| B 네트워크 | 노드 " + c3.st.n + " · 링크 " + c3.st.links + "/" + c3.st.pairs + " · 허브 " + c3.st.hub +
      " · 리더십 3단계 이내 " + c3.st.lead3 + "/" + c3.st.leaders + " · 주변인 " + (c3.st.periph.join(", ") || "없음") + " |",
  );
  s3.links.forEach((l) =>
    L.push(
      "| · " + s3.nodes[l.f].n + (l.d == 2 ? " ⇄ " : " → ") + s3.nodes[l.t].n + " | " + FREQ_N[l.q] + (l.o === "n" ? " · 부정" : "") + " |",
    ),
  );
  L.push("| C 파이프라인 도달률 | " + (c3.f == null ? "—" : Math.round(c3.f) + "%") + " |");
  s3.pipe.forEach((x) => L.push("| · " + x.n + " | 손실 " + x.l + "% |"));
  L.push("| D 메시지 | " + cell(s3.meme.t || "—") + " · SUCCESs " + c3.hit + "/6 |");
  L.push("| E 자가진단 | " + (c3.sq ? Math.round(c3.sq.p) + "%" : "—") + " |");
  return L;
}
