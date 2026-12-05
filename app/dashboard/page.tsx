import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGate } from "@/components/auth-gate";
import { FetchNewsToolbar } from "@/components/fetch-news-button";
import { NewsBoard } from "@/components/news-board";
import { getDashboardData } from "@/lib/news";

export const metadata: Metadata = {
  title: "대시보드 · AI 뉴스 편집기",
};

const container =
  "mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6";

export default function DashboardPage() {
  return (
    <Suspense fallback={<Skeleton />}>
      <AuthGate>
        <Dashboard />
      </AuthGate>
    </Suspense>
  );
}

// AuthGate가 통과시킨 경우에만 렌더링되므로, DB는 허용된 계정일 때만 읽는다.
async function Dashboard() {
  const { articles, categories } = await getDashboardData();

  return (
    <main className={container}>
      <FetchNewsToolbar>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-bold">뉴스</h1>
          {/* 카테고리·검색과 관계없이 DB에 저장된 전체 기사 수 */}
          <span className="rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-medium text-muted">
            총 {articles.length}개의 뉴스
          </span>
        </div>
      </FetchNewsToolbar>
      <NewsBoard articles={articles} categories={categories} />
    </main>
  );
}

function Skeleton() {
  return (
    <main className={container} aria-busy="true">
      <p className="sr-only">불러오는 중…</p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((key) => (
          <div
            key={key}
            className="h-64 animate-pulse rounded-xl border border-border bg-surface motion-reduce:animate-none"
          />
        ))}
      </div>
    </main>
  );
}
