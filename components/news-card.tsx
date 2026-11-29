import type { DashboardArticle } from "@/lib/news";
import { RetryButton } from "./retry-button";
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
    <article className="flex h-full flex-col gap-3 rounded-xl border border-border bg-surface p-5">
      <div className="flex flex-wrap gap-2">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
            color
              ? `${color} bg-(--category-soft) text-(--category)`
              : "bg-accent-soft"
          }`}
        >
          {categoryName}
        </span>
        {article.status === "pending" && (
          <span className="rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted">
            번역 대기
          </span>
        )}
      </div>
      <h2 className="line-clamp-3 text-lg font-semibold leading-snug break-keep wrap-anywhere">
        {title}
      </h2>
      {article.status === "failed" ? (
        <p className="text-sm text-danger">번역·요약에 실패했습니다.</p>
      ) : (
        body && (
          <p className="text-[15px] leading-7 break-keep wrap-anywhere">
            {body}
          </p>
        )
      )}
      <div className="mt-auto flex flex-col gap-3 border-t border-border pt-3">
        <p className="text-sm text-muted">
          {article.source} ·{" "}
          {article.publishedAt
            ? dateFormat.format(article.publishedAt)
            : "날짜 없음"}
        </p>
        <div className="flex min-h-10 flex-wrap items-center justify-between gap-2">
          {isWebUrl(article.url) && (
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`text-sm font-medium text-accent hover:underline ${focusRing}`}
            >
              원문 보기 ↗
            </a>
          )}
          {article.notionPageUrl ? (
            <span className="ml-auto text-sm font-medium text-success">
              ✓ 저장됨
            </span>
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
              {done && (
                // Notion 저장(6단계)은 아직 동작하지 않는다.
                <button
                  type="button"
                  disabled
                  title="아직 준비 중인 기능입니다."
                  className={`ml-auto ${secondaryButton}`}
                >
                  Notion 저장
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
}
