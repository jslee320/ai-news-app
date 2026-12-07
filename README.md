# AI 뉴스 편집기

해외 AI 뉴스를 RSS로 가져와 Claude가 한국어로 번역·요약·분류하고, 카드로 보여 주며, 고른 기사를 Notion에 저장하는 1인용 웹 앱입니다. 허용된 본인 계정 하나만 접속할 수 있습니다.

## 주요 기능

- **뉴스 가져오기:** 버튼을 누르면 TechCrunch AI와 The Verge AI의 최근 24시간 기사를 가져옵니다. 같은 URL은 다시 저장하지 않습니다.
- **번역·요약·분류:** 새 기사를 5건씩 나눠 한국어 제목, 2~3문장 요약, 카테고리 1개로 만듭니다. 실패한 기사는 다시 시도할 수 있습니다.
- **카드 목록:** 최신 발행일 순으로 한 페이지에 9개씩 보여 주고, 카테고리별로 걸러 볼 수 있습니다.
- **카테고리 관리:** 추가·수정·삭제와 '미분류 재분류'(`/categories`).
- **Notion 저장:** 카드의 'Notion 저장' 버튼으로 데이터베이스에 저장하고, 저장하면 '저장됨'으로 바뀝니다.

## 기술 구성

| 구분 | 사용 |
|---|---|
| 프레임워크 | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| 로그인 | Clerk (허용한 계정 1개만 접근) |
| 데이터베이스 | Neon (PostgreSQL) + Drizzle ORM |
| 번역·요약·분류 | Claude API (`@anthropic-ai/sdk`, 기본 모델 `claude-haiku-5-5`) |
| 뉴스 수집 | rss-parser |
| Notion 저장 | Notion REST API (내부 통합 토큰) |
| 테스트 | Vitest |

## 시작하기

### 1. 설치

```bash
npm install
```

### 2. 환경 변수

프로젝트 루트에 `.env.local`을 만들고 값을 직접 입력합니다. 이 파일은 Git에 올라가지 않습니다.

```bash
# Clerk (대시보드 > API keys)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# 접근을 허용할 본인 계정의 Clerk 사용자 ID (대시보드 > Users, user_ 로 시작)
ALLOWED_USER_ID=

# Neon PostgreSQL 연결 주소
DATABASE_URL=

# Claude API
CLAUDE_API_KEY=
# 선택: 기본 모델(claude-haiku-5-5) 대신 쓸 모델
# CLAUDE_MODEL=

# Notion 내부 통합 토큰과 저장할 데이터베이스 ID
NOTION_API_TOKEN=
NOTION_DATABASE_ID=
```

### 3. Notion 준비

1. Notion에서 [내부 통합](https://www.notion.so/profile/integrations)을 만들고 토큰을 `NOTION_API_TOKEN`에 넣습니다. 콘텐츠 읽기·삽입 권한이 필요합니다.
2. 아래 속성을 가진 데이터베이스를 만들고, 그 데이터베이스에 통합을 연결(Connections)합니다.
3. 데이터베이스 주소의 ID를 `NOTION_DATABASE_ID`에 넣습니다.

| 속성 이름 | 종류 |
|---|---|
| 제목 | 제목 |
| 요약, 원제 | 텍스트 |
| 카테고리, 출처 | 선택 |
| 발행일 | 날짜 |
| 원문링크 | URL |

속성 이름이 다르면 저장에 실패합니다. 이름을 바꿨다면 `lib/notion.ts`도 함께 고칩니다.

### 4. 데이터베이스 준비와 실행

```bash
npm run db:migrate   # 테이블과 초기 카테고리 생성
npm run dev          # http://localhost:3000
```

처음 접속해 로그인했을 때 '접근할 수 없는 계정입니다'가 나오면, 화면에 표시된 사용자 ID를 `ALLOWED_USER_ID`에 넣고 서버를 다시 시작합니다.

## 명령어

| 명령어 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run build` | 프로덕션 빌드 |
| `npm test` | 단위 테스트 |
| `npx next typegen && npx tsc --noEmit` | 빌드 없이 타입 검사 |
| `npm run lint` | 린트 |
| `npm run db:generate` | `lib/schema.ts` 변경분으로 마이그레이션 생성 |
| `npm run db:migrate` | 마이그레이션 적용 |

## 폴더 구조

| 경로 | 내용 |
|---|---|
| `app/` | 화면(`/dashboard`, `/categories`)과 Server Action |
| `components/` | 카드, 카테고리 칩, 페이지 이동, 버튼 등 화면 컴포넌트 |
| `lib/` | 수집(`rss`, `collect`), 처리(`process`, `summarize`), Notion(`notion`, `save-article`), 스키마와 DB |
| `drizzle/` | 마이그레이션 |
| `proxy.ts` | 로그인하지 않은 `/api` 접근 차단 |

## 문서

- [`PRD.md`](PRD.md): 요구사항과 구현 단계
- [`ui.md`](ui.md): 색상, 레이아웃, 컴포넌트 등 화면 기준
- [`CLAUDE.md`](CLAUDE.md): 코드 구조와 작업 규칙 (Claude Code용)

## 보안

- 모든 화면과 API는 `ALLOWED_USER_ID`와 일치하는 Clerk 계정만 쓸 수 있습니다. Server Action도 실행 때마다 다시 확인합니다.
- API 키와 토큰은 서버 환경 변수에만 두고, 저장소에 올리지 않습니다.
- RSS 내용은 지시가 아닌 데이터로만 다룹니다.

## 범위 밖

자동 수집, 알림, 다중 사용자, 자동 재분류, 기사 본문 페이지 수집은 하지 않습니다.

## 사용한 플러그인

- FrontEnd Design: UI 디자인 품질 향상
- commit-commands: 깃 워크플로 자동화
