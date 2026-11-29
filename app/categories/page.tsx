import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGate } from "@/components/auth-gate";
import { CategoryManager } from "@/components/category-manager";
import { getCategoryRows } from "@/lib/news";
import { countUncategorized } from "@/lib/process";

export const metadata: Metadata = {
  title: "카테고리 관리 · AI 뉴스 편집기",
};

export default function CategoriesPage() {
  return (
    <Suspense fallback={<p className="p-6 text-center">불러오는 중…</p>}>
      <AuthGate>
        <Categories />
      </AuthGate>
    </Suspense>
  );
}

// AuthGate가 통과시킨 경우에만 렌더링되므로, DB는 허용된 계정일 때만 읽는다.
async function Categories() {
  const [categories, uncategorized] = await Promise.all([
    getCategoryRows(),
    countUncategorized(),
  ]);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
      <CategoryManager categories={categories} uncategorized={uncategorized} />
    </main>
  );
}
