"use client";

import { useRef, useState } from "react";
import type { DashboardArticle, DashboardCategory } from "@/lib/news";
import { paginate } from "@/lib/paginate";
import { matchesQuery } from "@/lib/search";
import { CategoryDialog } from "./category-dialog";
import { NewsCard } from "./news-card";
import { Pagination } from "./pagination";
import { SearchForm } from "./search-form";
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
  const [selected, setFilter] = useState<Filter>("all");
  const [adding, setAdding] = useState(false);
  const [requestedPage, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const filterNav = useRef<HTMLElement>(null);

  const names = new Map(categories.map(({ id, name }) => [id, name]));
  // 선택해 둔 카테고리가 삭제됐으면 '전체'를 보여 준다.
  const filter =
    typeof selected === "number" && !names.has(selected) ? "all" : selected;
  const inCategory = articles.filter((article) => {
    if (filter === "all") return true;
    if (filter === "none") return article.categoryId === null;
    return article.categoryId === filter;
  });
  const visible = inCategory.filter((article) => matchesQuery(article, query));
  const { items, page, pageCount, numbers } = paginate(visible, requestedPage);

  // 페이지 아래에서 넘기므로 목록의 처음이 보이게 올린다.
  function changePage(next: number) {
    setPage(next);
    filterNav.current?.scrollIntoView({ block: "start" });
  }

  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: "전체" },
    ...categories.map(({ id, name }) => ({ value: id, label: name })),
    { value: "none", label: "미분류" },
  ];

  return (
    <>
      {/* 넓은 화면에서는 검색 줄이 카테고리 줄 오른쪽, 좁으면 아래에 온다. */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <nav
          ref={filterNav}
          aria-label="카테고리"
          className="flex min-w-0 flex-1 scroll-mt-4 flex-wrap items-center gap-2"
        >
          {filters.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => {
                setFilter(value);
                setPage(1);
              }}
              className={
                typeof value === "number"
                  ? `${categoryChip} ${categoryColor(value)}`
                  : plainChip
              }
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => setAdding(true)}
            className={`min-h-10 cursor-pointer rounded-full border border-dashed border-control px-4 text-sm font-medium text-muted hover:text-foreground ${focusRing}`}
          >
            + 카테고리 추가
          </button>
        </nav>
        <SearchForm
          query={query}
          onSearch={(next) => {
            setQuery(next);
            setPage(1);
          }}
        />
      </div>
      {adding && <CategoryDialog onClose={() => setAdding(false)} />}
      {/* 결과가 바뀐 것을 화면 읽기 프로그램도 알 수 있게 항상 둔다. */}
      <p role="status" className="text-sm text-muted wrap-anywhere empty:sr-only">
        {query && visible.length > 0
          ? `'${query}' 검색 결과 ${visible.length}건`
          : query
            ? `'${query}' 검색 결과가 없습니다.`
            : ""}
      </p>

      {visible.length === 0 ? (
        // 검색 결과가 없는 경우는 위의 문구로 알린다.
        (!query || articles.length === 0) && (
          <p className="py-16 text-center break-keep text-muted">
            {articles.length === 0
              ? "아직 뉴스가 없습니다. '뉴스 가져오기'를 눌러 보세요."
              : "이 카테고리의 뉴스가 없습니다."}
          </p>
        )
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((article) => (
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
      {pageCount > 1 && (
        <Pagination
          page={page}
          pageCount={pageCount}
          numbers={numbers}
          onChange={changePage}
        />
      )}
    </>
  );
}
