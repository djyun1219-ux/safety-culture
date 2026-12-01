"use client";
/**
 * 전역 상태 저장소.
 * 원본 플랫폼과 같은 localStorage 키(sc-platform-v1)와 같은 JSON 모양을 쓴다.
 * 그래서 원본 HTML에서 입력하던 값이 같은 브라우저·같은 주소라면 그대로 이어진다
 * (주소가 다르면 '결과 내보내기·백업 > 백업 불러오기'로 옮긴다).
 */
import { useSyncExternalStore } from "react";
import { BLANK, SAMPLES } from "./samples-all";

export const KEY = "sc-platform-v1";
export const CHAPTERS = [
  "ch1", "ch2", "ch3", "ch4", "ch5", "ch6", "ch7", "ch8", "ch9", "ch10",
  "ch11", "ch12", "ch13", "ch14", "ch15", "ch16",
] as const;
export type ChKey = (typeof CHAPTERS)[number];

/** 각 장의 상태 모양은 장별 logic.ts에서 타입으로 정의하고 꺼낼 때 캐스팅한다. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AppState = Record<ChKey, any>;

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

export function sampleState(): AppState {
  return clone(SAMPLES) as AppState;
}
export function blankState(): AppState {
  return clone(BLANK) as AppState;
}

/**
 * 앱이 나중에 보탠 필드를 예전 저장값·백업에 채운다. 그 장이 아직 예시 데이터(sample: true)면 예시 값으로,
 * 사용자가 고친 장이면 빈 값으로 채워서 '예시 데이터' 안내와 화면 내용이 어긋나지 않게 한다.
 */
function fillMissing(o: AppState) {
  for (const k of CHAPTERS) {
    const cur = o[k];
    if (!cur || typeof cur !== "object") continue;
    const base = cur.sample === true ? SAMPLES[k] : BLANK[k];
    for (const f of Object.keys(base || {})) if (cur[f] === undefined) cur[f] = clone(base[f]);
  }
}

/** 원본 load(): 저장값이 있으면 쓰고, 빠진 장은 예시 데이터로 채운다. */
function load(): AppState {
  try {
    const v = localStorage.getItem(KEY);
    if (v) {
      const o = JSON.parse(v);
      if (o && o.ch1) {
        for (const k of CHAPTERS) if (!o[k]) o[k] = clone(SAMPLES[k]);
        fillMissing(o as AppState);
        return o as AppState;
      }
    }
  } catch {
    /* 저장소 접근 불가: 예시 데이터로 시작 */
  }
  return sampleState();
}

let S: AppState = sampleState();
let hydrated = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch {
    /* 사생활 보호 모드 등: 화면은 계속 동작 */
  }
}

export function hydrate() {
  if (hydrated) return;
  hydrated = true;
  S = load();
  emit();
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** 전체 상태를 읽는다. 상태가 바뀔 때마다 새 객체이므로 리렌더가 일어난다. */
export function useAppState(): AppState {
  return useSyncExternalStore(
    subscribe,
    () => S,
    () => S,
  );
}

export function getState(): AppState {
  return S;
}

/**
 * 한 장의 상태를 고친다. 원본의 clearSampleN()처럼 사용자가 무엇이든 고치면
 * 그 장의 sample 표시(예시 데이터)를 끈다. 화면 전환용 값처럼 원본이 sample을
 * 끄지 않던 변경은 { keepSample: true }.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function update(ch: ChKey, fn: (draft: any) => void, opts?: { keepSample?: boolean }) {
  const next = clone(S);
  fn(next[ch]);
  if (next[ch] && !opts?.keepSample) next[ch].sample = false;
  S = next;
  save();
  emit();
}

export function replaceAll(next: AppState) {
  S = clone(next);
  for (const k of CHAPTERS) if (!S[k]) S[k] = clone(BLANK[k]);
  fillMissing(S);
  save();
  emit();
}

export function resetAll() {
  replaceAll(blankState());
}
export function loadSamples() {
  replaceAll(sampleState());
}
