# 안전문화 진단·개선 플랫폼 (Next.js)

Roughton·Crutchfield·Waite, *Safety Culture* (2019) 1~16장을 공공기관 안전 담당자용 진단·개선 도구로 옮긴 앱입니다.
1~10장은 기존 단일 HTML 플랫폼(`../공공기관 안전관리 안전문화 진단·개선 플랫폼 복사본.html`)의 문구·계산·디자인을 그대로 Next.js(App Router, TypeScript)로 이식했고, 11~16장은 리서치 서브노트를 바탕으로 같은 형식으로 새로 만들었습니다.

- 서버·DB·로그인 없음. 입력은 사용자 브라우저(localStorage `sc-platform-v1`)에만 저장됩니다.
- 모든 페이지가 정적으로 생성되어 Vercel 무료 플랜에서 그대로 배포됩니다.

## 실행

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # 배포 전 확인
```

## 배포 (Vercel CLI)

```bash
npx vercel         # 처음: 로그인 → 프로젝트 연결 → 미리보기 배포
npx vercel --prod  # 운영 배포
```

GitHub 저장소와 연결해 push마다 자동 배포하려면 Vercel 대시보드에서 Import 하면 됩니다(설정 변경 불필요, Framework: Next.js).

## 구조

```
app/
  layout.tsx          상단 바 + 장 목록(Shell)
  page.tsx            대시보드
  [ch]/page.tsx       /ch1 … /ch16 (정적 생성)
  report/page.tsx     프롬프트 실행 보고서 · 내보내기 · 백업
  globals.css         원본 스타일(굿네이버스 색상 토큰)
src/
  chapters/chN/       data.ts(원문 문항) · logic.ts(점수·판정·Markdown) · View.tsx(화면)
  chapters/registry.ts 장 목록
  components/         Shell, Dashboard, Report, ui(공통 위젯)
  lib/store.ts        상태 저장소(localStorage)
  lib/samples.ts      예시 데이터·빈 상태(원본에서 자동 추출)
  data/report.ts      공통 지침·장별 프롬프트 기록
```

장을 고치거나 추가할 때의 규칙은 [CONVENTIONS.md](CONVENTIONS.md)에 있습니다.
