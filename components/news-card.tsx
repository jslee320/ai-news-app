import type { DashboardArticle } from "@/lib/news";
import { DeleteButton } from "./delete-button";
import { RetryButton } from "./retry-button";
import { SaveButton, SavedButton } from "./save-button";
import {
  categoryButton,
  categoryColor,
  focusRing,
  secondaryButton,
} from "./styles";

const dateFormat = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "Asia/Seoul",
});

// RSS의 문자열은 데이터일 뿐이므로 http/https 주소만 링크로 만든다.
const isWebUrl = (url: string) => /^https?:\/\//i.test(url);

export function NewsCard({
  article,
  categoryName,
}: {
  article: DashboardArticle;
  categoryName: string;
}) {
  const done = article.status === "done";
  const title = (done && article.titleKo) || article.originalTitle;
  const body = done ? article.summaryKo : article.originalExcerpt;
  // 미분류는 색을 배정하지 않는다.
  const color =
    article.categoryId === null ? null : categoryColor(article.categoryId);

  return (
    // hover·포커스 때 테두리가 카테고리 색이 되고 카드가 살짝 떠오른다 (ui.md 6.5).
    <article
      className={`group flex h-full flex-col rounded-xl border border-border bg-surface p-6 transition-[translate,box-shadow,border-color] duration-200 ease-out focus-within:shadow-(--card-shadow) hover:-translate-y-0.5 hover:shadow-(--card-shadow) motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
        color
          ? `${color} focus-within:border-(--category) hover:border-(--category)`
          : "focus-within:border-control hover:border-control"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            color ? "bg-(--category-soft) text-(--category)" : "bg-accent-soft"
          }`}
        >
          {categoryName}
        </span>
        {article.status === "pending" && (
          <span className="rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted">
            번역 대기
          </span>
        )}
        <DeleteButton articleId={article.id} title={title} />
      </div>
      <h2 className="mt-4 line-clamp-3 text-xl leading-[1.4] font-bold tracking-[-0.01em] break-keep wrap-anywhere">
        {title}
      </h2>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-3 text-[13px] leading-5 text-muted">
        <span className="font-semibold text-foreground">{article.source}</span>
        {article.publishedAt ? (
          <time
            dateTime={article.publishedAt.toISOString()}
            className="tabular-nums"
          >
            {dateFormat.format(article.publishedAt)}
          </time>
        ) : (
          <span>날짜 없음</span>
        )}
      </p>
      {article.status === "failed" ? (
        <p className="mt-4 text-sm font-medium text-danger">
          번역·요약에 실패했습니다.
        </p>
      ) : (
        body && (
          <p className="mt-4 text-[15px] leading-7 text-body break-keep wrap-anywhere">
            {body}
          </p>
        )
      )}
      <div className="mt-auto pt-5">
        <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
          {isWebUrl(article.url) && (
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-accent underline-offset-4 hover:underline ${focusRing}`}
            >
              원문 보기
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
              >
                ↗
              </span>
            </a>
          )}
          {article.notionPageUrl ? (
            <SavedButton />
          ) : (
            <>
              {article.status === "failed" && (
                <RetryButton
                  articleId={article.id}
                  className={
                    color ? `${categoryButton} ${color}` : secondaryButton
                  }
                />
              )}
              {done && <SaveButton articleId={article.id} />}
            </>
          )}
        </div>
      </div>
    </article>
  );
}
