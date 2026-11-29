"use client";

import { useState } from "react";
import type { DashboardArticle, DashboardCategory } from "@/lib/news";
import { NewsCard } from "./news-card";
import { categoryColor, focusRing } from "./styles";

type Filter = number | "all" | "none";

const chip = `min-h-10 cursor-pointer rounded-full border px-4 text-sm font-medium ${focusRing}`;
// '전체'와 '미분류'는 카테고리가 아니므로 기본 색을 쓴다.
const plainChip = `${chip} border-control bg-surface aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-accent-foreground`;
const categoryChip = `${chip} border-(--category) bg-(--category-soft) text-(--category) aria-pressed:bg-(--category) aria-pressed:text-surface`;

export function NewsBoard({
  articles,
  categories,
}: {
  articles: DashboardArticle[];
  categories: DashboardCategory[];
}) {
  const [filter, setFilter] = useState<Filter>("all");

  const names = new Map(categories.map(({ id, name }) => [id, name]));
  const visible = articles.filter((article) => {
    if (filter === "all") return true;
    if (filter === "none") return article.categoryId === null;
    return article.categoryId === filter;
  });
  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: "전체" },
    ...categories.map(({ id, name }) => ({ value: id, label: name })),
    { value: "none", label: "미분류" },
  ];

  return (
    <>
      <nav aria-label="카테고리" className="flex flex-wrap items-center gap-2">
        {filters.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className={
              typeof value === "number"
                ? `${categoryChip} ${categoryColor(value)}`
                : plainChip
            }
          >
            {label}
          </button>
        ))}
        {/* 카테고리 추가는 5단계에서 연결한다. */}
        <button
          type="button"
          disabled
          title="아직 준비 중인 기능입니다."
          className="min-h-10 rounded-full border border-dashed border-control px-4 text-sm font-medium text-muted disabled:cursor-not-allowed disabled:opacity-50"
        >
          + 카테고리 추가
        </button>
      </nav>

      {visible.length === 0 ? (
        <p className="py-16 text-center break-keep text-muted">
          {articles.length === 0
            ? "아직 뉴스가 없습니다. '뉴스 가져오기'를 눌러 보세요."
            : "이 카테고리의 뉴스가 없습니다."}
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((article) => (
            <li key={article.id} className="min-w-0">
              <NewsCard
                article={article}
                categoryName={
                  (article.categoryId !== null &&
                    names.get(article.categoryId)) ||
                  "미분류"
                }
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
