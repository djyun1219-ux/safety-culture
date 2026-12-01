/**
 * 예시 데이터·빈 상태 모음.
 * 1~10장: 원본 플랫폼에서 자동 추출한 samples.ts (1장 F는 이 앱에서 보탠 도구라 ch1/sample-extra.ts)
 * 11~16장: 각 장 폴더의 sample.ts (이 앱에서 새로 만든 가상 공공기관 예시)
 */
import { BLANK as B10, SAMPLES as S10 } from "./samples";
import { BLANK_EXTRA as B1X, SAMPLE_EXTRA as S1X } from "@/chapters/ch1/sample-extra";
import * as c11 from "@/chapters/ch11/sample";
import * as c12 from "@/chapters/ch12/sample";
import * as c13 from "@/chapters/ch13/sample";
import * as c14 from "@/chapters/ch14/sample";
import * as c15 from "@/chapters/ch15/sample";
import * as c16 from "@/chapters/ch16/sample";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const SAMPLES: Record<string, any> = {
  ...S10,
  ch1: { ...S10.ch1, ...S1X },
  ch11: c11.SAMPLE, ch12: c12.SAMPLE, ch13: c13.SAMPLE, ch14: c14.SAMPLE, ch15: c15.SAMPLE, ch16: c16.SAMPLE,
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const BLANK: Record<string, any> = {
  ...B10,
  ch1: { ...B10.ch1, ...B1X },
  ch11: c11.BLANK, ch12: c12.BLANK, ch13: c13.BLANK, ch14: c14.BLANK, ch15: c15.BLANK, ch16: c16.BLANK,
};
