import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGate } from "@/components/auth-gate";
import { NewsBoard } from "@/components/news-board";
import { primaryButton } from "@/components/styles";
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">뉴스 {articles.length}건</h1>
        {/* 뉴스 가져오기는 3단계에서 연결한다. */}
        <button
          type="button"
          disabled
          title="아직 준비 중인 기능입니다."
          className={primaryButton}
        >
          뉴스 가져오기
        </button>
      </div>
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
