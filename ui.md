# UI 가이드: AI 뉴스 편집기

해외 AI 뉴스를 한국어 요약 카드로 읽는 1인용 대시보드의 화면 기준. 기능 요구사항은 `PRD.md`가 기준이고, 이 문서는 모양과 동작 방식을 정한다. Tailwind CSS 4를 사용한다.

## 1. 디자인 원칙

1. **읽기가 먼저다.** 제목과 요약이 가장 먼저 보이고, 출처·날짜·버튼은 그 뒤에 온다.
2. **여백으로 구분한다.** 선과 그림자는 최소로 쓴다. 그라데이션과 장식 이미지는 쓰지 않는다.
3. **강조색은 하나다.** 파란 계열 `accent`는 주요 버튼, 선택 상태, 링크, 포커스에만 쓴다. 예외는 카테고리를 구분하는 색이다(2장).
4. **상태는 글자로도 알린다.** 색만으로 '저장됨', '실패'를 구분하지 않는다.
5. **UI 언어는 한국어다.**

## 2. 색상

라이트·다크는 `<html>`의 `.dark` 클래스로 바뀐다. 처음에는 시스템 설정을 따르고, 헤더 오른쪽 끝의 테마 토글(6.1)을 누를 때마다 바뀌며 고른 값은 `localStorage`의 `theme`에 남는다. 그리기 전에 `app/layout.tsx`의 테마 스크립트(`lib/theme.ts`)가 클래스를 붙여 깜빡임을 막는다. 색은 아래 토큰으로만 쓰고, 컴포넌트에 `bg-blue-600`, `text-gray-500` 같은 팔레트 색이나 `dark:` 변형을 직접 쓰지 않는다. 예외로 `dark:`는 테마 토글의 아이콘처럼 테마에 따라 보이거나 숨기는 데만 쓴다.

| 토큰 | 용도 | 라이트 | 다크 |
|---|---|---|---|
| `background` | 페이지 바탕 | `#f7f7f8` | `#0f1012` |
| `surface` | 카드, 헤더, 모달 | `#ffffff` | `#18191c` |
| `foreground` | 제목, 본문 | `#18181b` | `#ececee` |
| `body` | 카드 요약 (제목보다 한 단계 옅게) | `#3f3f46` | `#c9cad1` |
| `muted` | 출처, 날짜, 설명 | `#5f6068` | `#a1a2ab` |
| `border` | 카드·구분선 (장식) | `#e4e4e7` | `#2c2d32` |
| `control` | 입력칸·칩·보조 버튼 테두리 | `#85868f` | `#6b6c75` |
| `accent` | 주요 버튼, 선택, 링크 | `#1d4ed8` | `#8ab4ff` |
| `accent-foreground` | `accent` 위 글자 | `#ffffff` | `#0b1220` |
| `accent-soft` | 카테고리 배지 바탕 | `#e8eefc` | `#1c2740` |
| `success` | 저장됨 | `#166534` | `#6ee7a0` |
| `danger` | 오류, 실패, 삭제 | `#b91c1c` | `#fca5a5` |

본문·보조 글자는 놓이는 바탕과 4.5:1 이상, `control` 테두리는 3:1 이상의 대비를 유지한다. 색을 바꾸면 다시 확인한다.

### 카테고리 색

카테고리 필터 칩과, 그 카테고리에 속한 카드의 배지와 '다시 시도' 버튼에 쓴다. 'Notion 저장'은 카테고리와 관계없이 보조 버튼이다. 미분류 카드는 색을 배정하지 않는다. `.category-1`~`.category-8` 클래스가 `--category`(글자·테두리)와 `--category-soft`(바탕)를 정하며, 번호는 `((id - 1) % 8) + 1`이다. 8개를 넘으면 색이 반복되므로 이름으로 구분한다. 값은 `app/globals.css`에 있다.

| 번호 | 색 | 라이트 | 다크 | 초기 카테고리 |
|---|---|---|---|---|
| 1 | 보라 | `#6d28d9` | `#c4b5fd` | 모델·연구 |
| 2 | 청록 | `#0f766e` | `#5eead4` | 제품·서비스 |
| 3 | 주황 | `#c2410c` | `#fdba74` | 기업·투자 |
| 4 | 장미 | `#be123c` | `#fda4af` | 정책·규제 |
| 5 | 연두 | `#4d7c0f` | `#bef264` | 하드웨어·인프라 |
| 6 | 자홍 | `#a21caf` | `#f0abfc` | |
| 7 | 갈색·노랑 | `#92400e` | `#fcd34d` | |
| 8 | 하늘 | `#0e7490` | `#67e8f9` | |

### 기본 설정

`app/globals.css`에 둔다. `tailwind.config`는 만들지 않는다.

```css
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

:root {
  color-scheme: light;
  --background: #f7f7f8;
  --surface: #ffffff;
  --foreground: #18181b;
  --body: #3f3f46;
  --muted: #5f6068;
  --border: #e4e4e7;
  --control: #85868f;
  --accent: #1d4ed8;
  --accent-foreground: #ffffff;
  --accent-soft: #e8eefc;
  --success: #166534;
  --danger: #b91c1c;
  --card-shadow: 0 10px 28px rgb(24 24 27 / 0.1);
}

/* <html class="dark">일 때. 카테고리 색도 .dark .category-N으로 바꾼다. */
:root.dark {
  color-scheme: dark;
  --background: #0f1012;
  --surface: #18191c;
  --foreground: #ececee;
  --body: #c9cad1;
  --muted: #a1a2ab;
  --border: #2c2d32;
  --control: #6b6c75;
  --accent: #8ab4ff;
  --accent-foreground: #0b1220;
  --accent-soft: #1c2740;
  --success: #6ee7a0;
  --danger: #fca5a5;
  --card-shadow: 0 10px 28px rgb(0 0 0 / 0.5);
}

@theme inline {
  --color-background: var(--background);
  --color-surface: var(--surface);
  --color-foreground: var(--foreground);
  --color-body: var(--body);
  --color-muted: var(--muted);
  --color-border: var(--border);
  --color-control: var(--control);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-accent-soft: var(--accent-soft);
  --color-success: var(--success);
  --color-danger: var(--danger);
  --font-sans: var(--font-geist-sans), "Pretendard", "Apple SD Gothic Neo",
    "Malgun Gothic", "Noto Sans KR", system-ui, sans-serif;
  --font-mono: var(--font-geist-mono), ui-monospace, monospace;
}

body {
  background: var(--background);
  color: var(--foreground);
  font-family: var(--font-sans);
}
```

## 3. 타이포그래피

영문·숫자는 Geist, 한글은 시스템 한글 글꼴을 쓴다(Pretendard는 설치된 경우에만 적용된다).

| 용도 | 클래스 |
|---|---|
| 앱 이름 | `text-lg font-bold` |
| 화면·모달 제목 | `text-xl font-bold` |
| 카드 제목 | `text-xl font-bold leading-[1.4] tracking-[-0.01em]` |
| 요약 본문 | `text-[15px] leading-7 text-body` |
| 카드의 출처·날짜 | `text-[13px] leading-5` (출처 `font-semibold text-foreground`, 날짜 `text-muted tabular-nums`) |
| 버튼, 칩, 입력칸 | `text-sm font-medium` |
| 출처·날짜·도움말 | `text-sm text-muted` |
| 배지 | `text-xs font-medium` |

- 한글 제목과 본문에는 `break-keep`을 써서 단어 중간에서 줄이 바뀌지 않게 한다. 긴 영문·URL이 들어올 수 있는 곳에는 `wrap-anywhere`를 함께 쓴다.
- 12px(`text-xs`)보다 작은 글자는 쓰지 않는다.
- 날짜는 `2026. 11. 29.` 형식(`ko-KR`, `Asia/Seoul`)으로 쓴다. 발행일이 없으면 '날짜 없음'.

## 4. 레이아웃

| 항목 | 값 |
|---|---|
| 콘텐츠 최대 너비 | `mx-auto w-full max-w-6xl` |
| 좌우 여백 | `px-4 sm:px-6` |
| 영역 사이 간격 | `gap-6` |
| 카드 그리드 | `grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3` |
| 카드 안쪽 여백 | `p-6` |
| 모서리 | 카드·모달 `rounded-xl`, 버튼·입력칸 `rounded-lg`, 칩·배지 `rounded-full` |
| 그림자 | 모달의 `shadow-xl`, 카드 hover·포커스의 `shadow-(--card-shadow)`만 |

## 5. 화면 구성

### 5.1 대시보드 `/` (메인 화면)

```
┌──────────────────────────────────────────────────────────────┐
│ AI 뉴스 편집기                              카테고리 관리  (👤) │  헤더
├──────────────────────────────────────────────────────────────┤
│  뉴스 (총 32개의 뉴스)                        [ 뉴스 가져오기 ] │  도구 줄
│  (처리 중일 때: 진행률 막대 '10 / 23건 처리 중')              │
│                                                              │
│  (전체)(모델·연구)(제품·서비스)(기업·투자)(정책·규제)          │  카테고리 줄
│  (하드웨어·인프라)(미분류)(+ 카테고리 추가)                    │
│                                                              │
│  ┌────────────┐   ┌────────────┐   ┌────────────┐            │  카드 그리드
│  │ 뉴스 카드   │   │ 뉴스 카드   │   │ 뉴스 카드   │            │
│  └────────────┘   └────────────┘   └────────────┘            │
└──────────────────────────────────────────────────────────────┘
```

위에서 아래 순서는 **헤더 → 도구 줄 → 알림(있을 때) → 카테고리 줄(오른쪽에 검색 줄) → 카드 목록**으로 고정한다. 카드는 최신 발행일 순이다.

도구 줄의 제목 '뉴스' 옆에는 전체 기사 수 배지 '총 N개의 뉴스'를 둔다(`rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-medium text-muted`). 카테고리나 검색을 바꿔도 값은 그대로다.

### 5.2 카테고리 관리 `/categories`

`max-w-3xl` 한 열. 카테고리마다 이름, 설명, '수정', '삭제'를 한 줄에 둔다. 위쪽에 '카테고리 추가'와 '미분류 재분류' 버튼을 둔다. 삭제 전에는 "이 카테고리의 뉴스는 '미분류'가 됩니다."를 확인받는다.

## 6. 컴포넌트

모든 버튼·링크·입력칸에는 아래 포커스 표시를 붙인다. 예시에서는 `{focus}`로 줄여 쓴다.

```
focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
```

### 6.1 헤더

```tsx
<header className="border-b border-border bg-surface">
  <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
    <span className="text-lg font-bold">AI 뉴스 편집기</span>
    {/* 메뉴 링크(text-sm text-muted hover:text-foreground), Clerk <UserButton />, 맨 오른쪽에 <ThemeToggle /> */}
  </div>
</header>
```

테마 토글(`components/theme-toggle.tsx`)은 `size-9 rounded-lg` 보조 버튼 모양의 아이콘 버튼이다. 라이트에서는 달, 다크에서는 해 아이콘을 보이고, 화면 읽기 프로그램에는 '다크 모드로 전환'/'라이트 모드로 전환'으로 읽힌다. 헤더가 없는 로그인·접근 불가 화면에서는 오른쪽 위(`absolute top-3 right-4 sm:right-6`)에 둔다.

### 6.2 버튼

| 종류 | 용도 | 클래스 |
|---|---|---|
| 주요 | 뉴스 가져오기, 모달의 '추가' | `bg-accent text-accent-foreground hover:opacity-90` |
| 보조 | Notion 저장, 취소, 다시 시도 | `border border-control bg-surface hover:bg-background` |
| 위험 | 삭제, 연결 해제 | `border border-danger text-danger hover:bg-background` |

공통: `inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50 {focus}`

한 영역에 주요 버튼은 하나만 둔다(검색 줄의 '검색'은 별도 영역이다). 실행 중에는 비활성화하고 글자를 바꾼다('가져오는 중…', '저장 중…').

### 6.3 카테고리 줄

순서: **전체 → 등록된 카테고리(만든 순) → 미분류 → + 카테고리 추가**. '+ 카테고리 추가'는 항상 맨 끝이다. 좁은 화면에서는 가로 스크롤 대신 줄을 바꿔, 추가 버튼이 가려지지 않게 한다.

```tsx
<nav aria-label="카테고리" className="flex flex-wrap items-center gap-2">
  <button
    type="button"
    aria-pressed={selected}
    className="category-1 min-h-10 cursor-pointer rounded-full border border-(--category) bg-(--category-soft) px-4 text-sm font-medium text-(--category) aria-pressed:bg-(--category) aria-pressed:text-surface {focus}"
  >
    모델·연구
  </button>
  {/* …나머지 카테고리, 미분류 */}
  <button
    type="button"
    aria-haspopup="dialog"
    className="min-h-10 cursor-pointer rounded-full border border-dashed border-control px-4 text-sm font-medium text-muted hover:text-foreground {focus}"
  >
    + 카테고리 추가
  </button>
</nav>
```

- 한 번에 하나만 선택한다. 처음에는 '전체'.
- 카테고리 칩은 평소에 연한 바탕, 선택하면 진한 바탕이다. '전체'와 '미분류'는 색을 배정하지 않고 `border-control bg-surface`, 선택 시 `accent`를 쓴다.
- 추가 버튼은 점선 테두리로 필터 칩과 구분한다.

### 6.4 카테고리 추가 모달

'+ 카테고리 추가'를 누르면 대시보드 위에 연다. 화면은 이동하지 않는다. 수정·삭제는 `/categories`에서 한다.

```
┌ 카테고리 추가 ───────────────┐
│ 이름                         │
│ [                          ] │
│ 설명 (분류 기준)              │
│ [                          ] │
│ AI가 분류할 때 참고합니다.     │
│              [취소]  [추가]   │
└──────────────────────────────┘
```

| 부분 | 클래스 |
|---|---|
| 창 (`<dialog>`) | `m-auto w-[min(28rem,calc(100%-2rem))] rounded-xl border border-border bg-surface p-6 text-foreground shadow-xl backdrop:bg-black/50` |
| 라벨 | `text-sm font-medium` |
| 입력칸 | `w-full rounded-lg border border-control bg-surface px-3 py-2 text-base {focus}` |
| 오류 문구 | `text-sm text-danger` |

- `<dialog>`와 `showModal()`을 쓴다. 열면 이름 칸에 포커스, `Esc`와 '취소'로 닫고, 닫으면 추가 버튼으로 포커스가 돌아간다.
- 이름은 필수이며 중복할 수 없다. 오류는 입력칸 아래에 보여 주고 입력값을 지우지 않는다. 예: "이미 있는 이름입니다."
- '전체', '미분류'는 필터에서 쓰는 말이므로 카테고리 이름으로 받지 않는다.
- 저장에 성공하면 모달을 닫고, 새 카테고리를 '미분류' 앞에 추가한다. 선택 중인 필터는 유지한다.
- 기존 뉴스를 자동으로 다시 분류하지 않는다.

### 6.5 뉴스 카드

```
┌──────────────────────────────┐
│ [모델·연구]                 ✕ │  분류, 삭제
│                              │
│ 한국어 제목 (최대 3줄)         │  가장 크고 굵게
│ TechCrunch   2026. 11. 29.   │  출처, 발행일
│                              │
│ 2~3문장 한국어 요약.          │  본문
│                              │
│ ──────────────────────────── │
│ 원문 보기 ↗    [Notion 저장]  │  행동
└──────────────────────────────┘
```

구현은 `components/news-card.tsx`, 자리 표시는 `components/news-card-skeleton.tsx`다. 배치를 바꾸면 둘 다 고친다.

- 읽는 순서는 **분류 → 제목 → 출처 → 요약 → 행동**이다. 제목과 출처는 붙이고(`mt-2`), 다른 묶음 사이는 `mt-4` 이상 띄운다.
- 출처와 날짜는 가운뎃점 없이 간격(`gap-x-3`)과 굵기로 구분한다. 날짜는 `<time>`으로 쓴다.
- hover하거나 카드 안에 포커스가 있으면 테두리가 카테고리 색(미분류는 `control`)이 되고 `shadow-(--card-shadow)`가 생긴다. hover 때만 2px 떠오르고 '↗'가 오른쪽 위로 움직인다. 전환은 200ms이며 `motion-reduce`에서는 움직이지 않는다.
- 카드 전체는 링크가 아니다. 원문은 '원문 보기'로 연다.
- 요약은 자르지 않고 모두 보여 준다. 카드 높이는 같은 줄에서 맞추고, 하단 영역은 `mt-auto`로 바닥에 붙인다.
- 오른쪽 위의 ✕ 버튼(`aria-label` '뉴스 삭제: 제목', 보이는 상자는 28px이고 누르는 영역은 40px, 평소에는 테두리 없이 `muted`, hover·포커스 때 `danger` 글자와 테두리)은 확인 없이 바로 DB에서 기사를 지운다. 삭제 중에는 비활성화하고, 실패하면 배지 줄 아래에 `text-danger`로 알린다. Notion에 저장한 페이지는 남는다.
- 카테고리가 없으면 배지에 '미분류'라고 쓴다.
- 저장 중에는 버튼을 비활성화하고 '저장 중…'으로 바꾼다. 저장한 카드는 `text-success`의 비활성 버튼 '✓ 저장됨'을 보여 준다. 다시 저장할 수 없다.
- 저장에 실패하면 버튼 아래에 `text-danger`로 알린다.
- RSS와 AI가 만든 문자열은 텍스트로만 렌더링한다. `dangerouslySetInnerHTML`을 쓰지 않는다. 원문 링크는 `http`/`https` 주소만 연결한다.

### 6.6 페이지 이동

- 카드는 한 페이지에 9개씩 보여 준다. 고른 카테고리의 기사만 나눈다.
- 카드 목록 아래 가운데에 `이전 · 페이지 번호(최대 5개) · 다음`을 둔다. 한 페이지뿐이면 숨긴다.
- '이전', '다음'은 보조 버튼이며 첫 페이지와 마지막 페이지에서 비활성화한다. 현재 번호는 `accent` 바탕이고 `aria-current="page"`로 알린다.
- 카테고리를 바꾸면 1페이지로 돌아간다. 페이지를 넘기면 카테고리 줄이 보이게 올린다.

### 6.7 키워드 검색

- 카테고리 줄 오른쪽에 입력칸과 '검색' 버튼을 둔다(`lg` 미만에서는 카테고리 줄 아래). '검색' 버튼은 선택된 '전체' 칩과 같은 `accent` 색(주요 버튼)이다. '검색' 버튼이나 `Enter`를 눌러야 적용한다.
- 한국어 제목, 요약, 원제에서 대소문자 구분 없이 찾는다('번역 대기' 기사는 원문 발췌도). 띄어 쓴 단어는 모두 들어 있어야 한다.
- 선택한 카테고리 안에서 찾으며, 카테고리를 바꿔도 검색어는 유지한다. 검색하면 1페이지로 돌아간다.
- 적용 중에는 '초기화' 버튼과 "'검색어' 검색 결과 N건"을 보여 준다. 결과가 없으면 "'검색어' 검색 결과가 없습니다."
- 빈 검색어로 검색하면 전체를 다시 보여 준다.

### 6.8 푸터

- 로그인·접근 거부 화면을 포함한 모든 화면 아래에 둔다. 구현은 `components/footer.tsx`이며 `app/layout.tsx`에서 렌더링한다.
- 문구는 "Copyright 2026 AI 뉴스 편집기. Powered by Claude." 한 줄이고 링크는 없다.
- 헤더와 같은 `bg-surface`에 위쪽 구분선(`border-t border-border`)을 두고, 글자는 `text-sm text-muted`로 가운데 정렬한다.
- 내용이 짧으면 화면 바닥에 붙고(`mt-auto`), 길면 내용 뒤에 온다. 화면에 고정하지 않는다.

## 7. 상태별 화면

| 상황 | 표시 | 문구 예 |
|---|---|---|
| 화면 불러오는 중 | 카드 모양 스켈레톤 3~6개 (`animate-pulse motion-reduce:animate-none`) | |
| 기사가 하나도 없음 | 가운데 안내 | "아직 뉴스가 없습니다. '뉴스 가져오기'를 눌러 보세요." |
| 선택한 카테고리가 비어 있음 | 가운데 안내 | "이 카테고리의 뉴스가 없습니다." |
| 가져오기 진행 중 | 버튼 비활성화 + 진행률 막대(`role="progressbar"`) | "10 / 23건 처리 중" |
| 새 기사 없음 | 알림 | "새 뉴스가 없습니다." |
| 출처 일부 실패 | 알림 (`danger`), 나머지 결과는 그대로 표시 | "The Verge에서 가져오지 못했습니다." |
| 처리 대기 (`pending`) | 원제와 원문 발췌를 보여 주고 배지 표시. Notion 저장 버튼 없음 | "번역 대기" |
| 처리 실패 (`failed`) | 원제, `danger` 문구, '다시 시도' 버튼 | "번역·요약에 실패했습니다." |
| Notion 저장 실패 | 해당 카드의 버튼 아래에 오류 (`danger`) | "Notion에 연결할 수 없습니다. 토큰과 데이터베이스 연결을 확인해 주세요." |

알림은 도구 줄 아래에 `rounded-lg border border-border bg-surface px-4 py-3 text-sm`으로 둔다. 일반 알림은 `role="status"`, 오류는 `role="alert"`를 쓰고, 사용자가 읽기 전에 자동으로 사라지지 않게 한다.

## 8. 접근성과 문구

- 모든 조작은 키보드로 할 수 있어야 하고 포커스가 보여야 한다.
- 버튼과 칩의 누르는 영역은 높이 40px 이상(`min-h-10`).
- 선택 상태는 `aria-pressed`로 알린다.
- 아이콘만 있는 버튼에는 `aria-label`을 붙인다.
- 문장은 '~습니다/~해 주세요'로 쓰고, 버튼은 짧은 명사형('뉴스 가져오기', 'Notion 저장')으로 쓴다.
- 오류에는 무엇이 실패했는지와 다음에 할 일을 함께 쓴다. 내부 오류 메시지를 그대로 보여 주지 않는다.

## 9. 현재 코드와 다른 점 (구현할 때 맞출 것)

- 앱 이름이 'AI 뉴스 수집'으로 되어 있다: `app/layout.tsx`의 `metadata.title`, `components/auth-gate.tsx`의 헤더, `components/sign-in-screen.tsx`의 제목.
- `app/globals.css`에는 `background`, `foreground`만 있고, `body` 글꼴이 Arial로 지정되어 있다. 2장의 내용으로 바꾼다.
- 로그인·접근 거부 화면의 버튼(`rounded-full bg-foreground`)은 6.2의 주요 버튼 형식으로 바꾼다.
