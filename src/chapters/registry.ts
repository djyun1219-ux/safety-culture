/** 장 모듈 목록. 사이드바·대시보드·라우팅·내보내기가 모두 여기서 읽는다. */
import type { ComponentType } from "react";
import type { AppState, ChKey } from "@/lib/store";
import * as ch1 from "./ch1";
import * as ch2 from "./ch2";
import * as ch3 from "./ch3";
import * as ch4 from "./ch4";
import * as ch5 from "./ch5";
import * as ch6 from "./ch6";
import * as ch7 from "./ch7";
import * as ch8 from "./ch8";
import * as ch9 from "./ch9";
import * as ch10 from "./ch10";
import * as ch11 from "./ch11";
import * as ch12 from "./ch12";
import * as ch13 from "./ch13";
import * as ch14 from "./ch14";
import * as ch15 from "./ch15";
import * as ch16 from "./ch16";

export type ChapterModule = {
  View: ComponentType;
  status: (S: AppState) => "on" | "part" | "";
  isDone: (S: AppState) => boolean;
  md: (S: AppState) => string[];
  /** 11~16장: 대시보드 타일 [이름, 값, 설명] */
  tile?: (S: AppState) => [string, string, string];
  /** 11~16장: 내보내기 끝 근거 줄에 붙일 원서 근거 */
  SOURCE?: string;
};

export type ChapterDef = { key: ChKey; no: number; nav: string; full: string; group?: string; mod: ChapterModule };

export const CHAPTER_DEFS: ChapterDef[] = [
  { key: "ch1", no: 1, nav: "안전 인식 진단", full: "1장 안전 인식 진단", group: "진단", mod: ch1 },
  { key: "ch2", no: 2, nav: "조직문화 격차분석", full: "2장 조직문화 격차분석", mod: ch2 },
  { key: "ch3", no: 3, nav: "네트워크 맵", full: "3장 네트워크 맵", mod: ch3 },
  { key: "ch4", no: 4, nav: "방향 설정", full: "4장 방향 설정", group: "방향·실행", mod: ch4 },
  { key: "ch5", no: 5, nav: "SMS 구조 진단", full: "5장 SMS 구조 진단", mod: ch5 },
  { key: "ch6", no: 6, nav: "프로세스 도구함", full: "6장 프로세스 도구함", mod: ch6 },
  { key: "ch7", no: 7, nav: "책임·권한·책임성", full: "7장 책임·권한·책임성", group: "사람", mod: ch7 },
  { key: "ch8", no: 8, nav: "직원 참여·위원회", full: "8장 직원 참여·위원회", mod: ch8 },
  { key: "ch9", no: 9, nav: "위험 인식·평가", full: "9장 위험 인식·평가", group: "위험", mod: ch9 },
  { key: "ch10", no: 10, nav: "위험 관리 원칙", full: "10장 위험 관리 원칙", mod: ch10 },
  { key: "ch11", no: 11, nav: "활동 기반 안전 시스템", full: "11장 활동 기반 안전 시스템(ABSS)", group: "운영 도구", mod: ch11 },
  { key: "ch12", no: 12, nav: "직무재해분석(JHA)", full: "12장 직무재해분석(JHA)", mod: ch12 },
  { key: "ch13", no: 13, nav: "안전 교육 요구", full: "13장 안전 교육 요구 파악", group: "교육·평가", mod: ch13 },
  { key: "ch14", no: 14, nav: "SMS 평가", full: "14장 안전관리시스템 평가", mod: ch14 },
  { key: "ch15", no: 15, nav: "SMS 큐레이션", full: "15장 안전관리시스템 큐레이션", group: "지식·콘텐츠", mod: ch15 },
  { key: "ch16", no: 16, nav: "콘텐츠 제작 전략", full: "16장 콘텐츠 제작 전략", mod: ch16 },
];

export const byKey = (k: string) => CHAPTER_DEFS.find((c) => c.key === k);
export const doneMods = (S: AppState) => CHAPTER_DEFS.filter((c) => c.mod.isDone(S)).length;

export { ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8, ch9, ch10, ch11, ch12, ch13, ch14, ch15, ch16 };
