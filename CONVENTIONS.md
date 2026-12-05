# 장 모듈 이식 규칙

원본은 단일 HTML 플랫폼(`../공공기관 안전관리 안전문화 진단·개선 플랫폼 복사본.html`)이다.
이 앱은 그 화면·문구·계산을 **그대로** React(Next.js App Router, TypeScript strict)로 옮긴다.
새 기능·새 문구·새 기준을 만들지 않는다. 원본의 문구(번역본 인용, 쪽 번호, 판정 문구)는 한 글자도 바꾸지 않는다.

## 원본 조각 (작업용 사본)
`$SRC` = 원본 HTML을 `app.js`(마지막 `<script>` 내용)와 `body.html`(`<body>` ~ `<script>` 앞)로 나눠 둔 작업 폴더. 처음 이식할 때만 쓴 것으로 저장소에는 없다.

- `$SRC/app.js` — 원본 JS. 장별 블록(줄 번호):
  ch2 206–307 · ch3 308–404 · ch4 405–471 · ch5 472–521 · ch6 522–583 · ch7 584–636 · ch8 637–683 · ch9 684–724 · ch10 725–771
  · 공통 위젯 76–81 · 대시보드 772–798 · `exportMd()`(장별 Markdown, `## N장` 으로 검색) 약 870–930 · 이벤트 바인딩 943–1034 (`$("#…")` id로 검색)
- `$SRC/body.html` — 원본 정적 마크업. 장별 `<section class="view" id="view-chN">`:
  ch2 337 · ch3 417 · ch4 511 · ch5 581 · ch6 632 · ch7 686 · ch8 741 · ch9 800 · ch10 874 (다음 section 전까지)
- 상태 모양·예시 데이터: `src/lib/samples.ts` (원본 SAMPLE2…SAMPLE10, blank() 자동 추출). 같은 모양을 그대로 쓴다.

## 장 폴더 구조 (`src/chapters/chN/`)
1. `data.ts` — 원본 장 블록의 상수(문항·표). 손으로 옮기지 말고 node `vm`으로 해당 줄을 실행해 `JSON.stringify` 결과를 `export const`로 쓰는 방식을 권장(ch1/data.ts 참고). 타입을 붙인다.
2. `logic.ts` — React 없는 순수 함수.
   - `export function scores(S: AppState)` — 원본 `chNScores()`와 **같은 필드 이름·같은 계산**. 대시보드가 이 필드를 읽는다(아래 표).
   - `export function status(S): "on"|"part"|""` — 원본 `homeRender`의 `st` 기준 그대로 (예: ch3 `done>=4?"on":done>=2?"part":""`).
   - `export const isDone = (S) => …` — 원본 `doneMods()` 기준 그대로.
   - `export function md(S): string[]` — 원본 `exportMd()`의 해당 장 부분(빈 줄 + `## N장 …` 머리부터 그 장 마지막 줄까지)을 그대로.
   - 원본 보조 함수(예: `stdScore`, `ly7Score`, `spTop`)도 여기에.
   - 상태 타입 `ChNState` 정의, `export const get = (S: AppState) => S.chN as ChNState`.
3. `View.tsx` — `"use client"`, `export default function ChNView()`. 원본 section 마크업을 JSX로, 원본 `…Render()`/`…Out()`/`chNSummary()`를 상태 기반 컴포넌트로.
4. `index.ts` — 이미 있음(`export { default as View } from "./View"; export * from "./logic";`). 그대로 둔다.

## 사용할 공통 부품
- `src/lib/store.ts`: `useAppState()`로 전체 상태 읽기, `update("chN", d => { … })`로 쓰기(저장·리렌더 자동, 그 장의 `sample`을 false로 — 원본 `clearSampleN()`과 같음). 원본이 clearSample을 부르지 않던 화면 전환용 변경(탭 선택 등)은 `update("chN", fn, { keepSample: true })`.
- `src/components/ui.tsx`: `Seg`(원본 `seg()`; `cls="tri"` 지원), `Bar`/`Bars`(원본 `bar()`), `Verdict`(원본 `verdict()`), `Panel`, `Tool`(`.tool` 카드, id·title·src·lead), `Two`, `ModHead`(pg·title·steps), `SampleNote`, `SummaryTable`, `Rx`, `useToast()`.
- `src/lib/util.ts`: `avg`, `sum`, `cell`(Markdown `|`→`/`), `answered`, `Level`.
- **참고 구현: `src/chapters/ch1/`** — 패턴을 그대로 따른다.

## 규칙
- 클래스 이름·id를 원본과 같게(`tool`, `two`, `panel`, `q`, `addrow lk6`, `gap-row`, `rgm` …). CSS는 `app/globals.css`(원본 그대로)에 이미 있다. 새 CSS가 꼭 필요하면 인라인 style로.
- 섹션 id는 원본 그대로(`ch2-a` …). `steps` 링크는 `#ch2-a` 형식.
- 원본 문자열 안의 `<b>`, `<i>`, `<br>` 등은 JSX 요소로. `dangerouslySetInnerHTML` 금지.
- 다른 장 상태를 읽어야 하면 `useAppState()`로 읽는다(쓰기는 자기 장만).
- 원본 SVG(예: 3장 네트워크 맵)는 같은 좌표 계산으로 JSX `<svg>`로.
- 입력용 임시 값(추가 행 입력칸 등)은 `useState`; 저장되는 값만 store에.
- TypeScript strict 통과. `any`는 최소화(원본 상태가 느슨한 곳만).
- 다른 장 폴더, `src/components`, `src/lib`, `app/`은 고치지 않는다(필요하면 보고에 적는다).

## 대시보드가 읽는 `scores()` 필드 (원본 homeRender)
| 장 | 필드 |
|---|---|
| ch2 | `chk`(number\|null), `flagsRaw`({s,max}\|null), `done` |
| ch3 | `st`{n, lead3, leaders, links, pairs, hub, periph}, `f`(number\|null), `done` |
| ch4 | `g`{n, full}, `done` |
| ch5 | `gn`, `gm`, `done` |
| ch6 | `pd`{ans, stage}, `done` |
| ch7 | `rw`{n, al}, `done` |
| ch8 | `e`({p}\|null), `done` |
| ch9 | `log`, `red`, `done` |
| ch10 | `st`{n}, `stDone`, `done` |

## 확인
- `npx tsc --noEmit` 통과.
- 자기 장 화면에서 예시 데이터로 원본과 같은 점수·판정 문구가 나오는지, 입력→판정 갱신이 되는지 코드로 대조.

---

# 11~16장 신규 모듈 규칙

11~16장은 원본 플랫폼에 없던 장이다. 이식이 아니라 **사용자의 리서치 서브노트를 바탕으로 1~10장과 같은 형식으로 새로 만든다.**
1~10장(특히 ch2·ch5·ch9·ch10)의 화면 구성·문체·판정 방식을 그대로 따른다.

## 자료
`$INV` = 장별 설계 인벤토리(`invNN.md` 구성안, `invNN.json` 원문 문항). 처음 제작할 때 쓴 작업 폴더로 저장소에는 없다.
문항은 `invNN.json`에서 **글자 그대로** 옮긴다(스크립트로 생성 권장). 다시 쓰지 않는다.

## 결정된 사항
1. 노트가 고쳐 쓴 문구와 원서 질문 문구가 다르면 **원서 질문 문구**를 쓴다(15장 A, 16장 A·C 등. JSON에 둘 다 있다).
2. JHA 표기: **직무재해분석(JHA)**. 장 머리말에 한 번 "번역본: 작업 위험 분석"을 병기한다.
3. 쪽 번호는 **번역본 기준**. 15장은 p.384 이후 번역본이 1쪽 밀림(2단계 질문 p.385, 그림 15.4 p.386). 부록 16.2는 번역본 p.413–414.
4. 원서에 없는 점수 구간·판정 기준은 화면에 '플랫폼 해석'이라고 밝힌다. 원서 기준을 쓰는 곳: 12장 E(부록 12.11 매트릭스, III–C 칸 "2–3"은 2를 쓰고 플랫폼 해석 표시), 14장 A(부록 14.1 채점 지침 0~3/NA·등급 정의), 15장 B(일관·최신·포괄 3기준).
5. 14장 부록 14.3 인식 설문지(Lapidus & Waite): 저작권자가 변경과 다른 이용을 제한하므로 앱에 넣지 않는다(문항·응답 열·집계 계산기 모두 제외). 그 자리는 부록 14.4 평가·실행계획 전략 로드맵(F)이 채운다.
6. 14장 B 부록 14.2: 18묶음 131문항(원서 pp.360–363과 대조해 확인). 제목의 "58가지"는 인용 출처의 제목이다.
7. 용어: hazard = 재해요인, risk = 위험, emerging property = 창발적 속성. 노트의 '재해요인를' 같은 오타는 '재해요인을'로 바로잡는다(문구 수정은 이것만).
8. 노트의 작성자 개인 기관(비영리·교회 등) 맥락 예시·KPI는 넣지 않는다. 예시 데이터는 1~10장과 같은 **가상 공공기관(○○공단, 시설팀·행사 담당 등)** 맥락으로 새로 만든다.
9. 장마다 도구 6개(A~F) + 종합(`chNN-r`). 섹션 id는 `ch11-a` … `ch11-f`, `ch11-r`.

## 장 폴더 구조 (`src/chapters/chNN/`)
- `data.ts` — 원문 문항·표(invNN.json에서 생성).
- `sample.ts` — `export const SAMPLE` (예시 데이터, `sample: true`), `export const BLANK` (빈 상태, `sample: false`). **React·store를 import하지 않는 순수 데이터.**
- `logic.ts` — 1~10장과 같은 `scores`, `status`, `isDone`, `md`, `get`에 더해
  - `export function tile(S): [string, string, string]` — 대시보드 타일 [이름, 값, 설명(근거)], 값이 없으면 "—".
  - `export const SOURCE: string` — 내보내기 근거 줄 조각, 예: `"11장 — 그림 11.1, 부록 11.2·11.4·11.6·11.7·11.8"`.
  - `md()`는 `""`, `"## 11장 …"`으로 시작.
  - `get()`은 빠진 필드를 BLANK로 채워 예전 저장값도 열리게 한다.
- `View.tsx` — `ModHead`(pg: `"CHAPTER 11 · <번역본 장 제목> · 번역본 pp.…"`), 도구마다 `Tool`(title·src·lead), 결과는 `Panel` + `Verdict` + `Bars`, 종합은 `SummaryTable` + `Rx` + `SampleNote`.
- `index.ts` — 그대로 둔다.


## 원문 대조 뒤에 보탠 것

1. 장별 복습 질문: 원서 각 장 끝의 Chapter Review Questions를 `src/lib/review.ts`에 옮기고 `ReviewQuestions` 컴포넌트가 모든 장 화면 맨 아래(`chN-q`)에 붙인다. 답은 그 장 상태의 `rv` 배열에 저장하고(keepSample) 완료 판정·대시보드에는 넣지 않는다. 내보내기에는 답을 적은 문항만 싣는다.
2. 1장 F 정보원 점검(표 1.4): 원본 플랫폼에 없던 도구. 상태 필드 `src`·`srcMemo`는 예전 저장값에 없을 수 있으므로 읽을 때 `|| []`로 받는다. 예시 데이터는 `ch1/sample-extra.ts`에 두고 `samples-all.ts`에서 합친다(자동 생성 파일 samples.ts는 건드리지 않는다).
3. 14장 F 평가 전략 로드맵(부록 14.4): 18묶음 157항목. 단계(완료·진행 중·미착수), 고위험 통제 프로그램(해당 없음 포함), 인적 성과 도구의 세 종류로 나눈다. 원서에 점수 기준이 없어 진행률과 구간은 '플랫폼 해석'으로 밝힌다.
4. 프롬프트 보기: 각 장 화면의 종합과 복습 질문 사이에 '이 모듈을 만든 프롬프트 보기'를 둔다(`ChapterView`). 내용은 `src/data/report.ts`의 `PROMPTS`이고 제출용 실행 보고서와 같은 원본에서 생성한다. 앱 안의 전체 보고서 화면은 두지 않는다.
