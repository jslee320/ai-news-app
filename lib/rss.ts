// RSS/Atom 요청과 변환. DB를 다루지 않아 단위 테스트할 수 있다.
// RSS의 문자열은 데이터일 뿐이므로 태그를 걷어낸 텍스트만 남긴다.
import { decodeHTML } from "entities";
import Parser from "rss-parser";
import { type Feed, feeds } from "./feeds";

const WINDOW_MS = 24 * 60 * 60 * 1000;
const TIMEOUT_MS = 10_000;

export type NewArticle = {
  source: string;
  url: string;
  originalTitle: string;
  originalExcerpt: string;
  publishedAt: Date;
};

// 태그를 먼저 지운 뒤 엔티티를 푼다. 순서를 바꾸면 본문의 '&lt;b&gt;' 같은 글자까지 지워진다.
function toPlainText(html: unknown) {
  if (typeof html !== "string") return "";
  const withoutTags = html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/?(p|br|div|li)\b[^>]*>/gi, " ")
    .replace(/<\/?[a-z!][^>]*>/gi, "");
  return decodeHTML(withoutTags).replace(/\s+/g, " ").trim();
}

function toWebUrl(link: unknown) {
  if (typeof link !== "string") return null;
  try {
    const url = new URL(link.trim());
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

// now 기준 지난 24시간의 기사만 돌려준다. 제목, 링크, 발행일이 없는 항목은 버린다.
export async function parseFeed(
  xml: string,
  feed: Feed,
  now: Date,
): Promise<NewArticle[]> {
  const { items } = await new Parser().parseString(xml);
  const since = now.getTime() - WINDOW_MS;

  return items.flatMap((item) => {
    const url = toWebUrl(item.link);
    const originalTitle = toPlainText(item.title);
    // Atom은 <published>가 있으면 그 값이, 없으면 <updated>가 isoDate가 된다.
    const publishedAt = new Date(item.isoDate ?? "");
    // 날짜가 잘못되면 getTime()이 NaN이라 비교가 거짓이 된다.
    if (!url || !originalTitle || !(publishedAt.getTime() >= since)) return [];

    return [
      {
        source: feed.source,
        url,
        originalTitle,
        originalExcerpt: toPlainText(item[feed.excerptField]),
        publishedAt,
      },
    ];
  });
}

async function fetchFeed(feed: Feed, now: Date) {
  const response = await fetch(feed.url, {
    cache: "no-store",
    headers: { "User-Agent": "ai-news-collector" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return parseFeed(await response.text(), feed, now);
}

// 한 출처가 실패해도 나머지 결과는 돌려준다.
export async function fetchRecentArticles(now = new Date()) {
  const results = await Promise.allSettled(
    feeds.map((feed) => fetchFeed(feed, now)),
  );

  const articles: NewArticle[] = [];
  const failedSources: string[] = [];
  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      articles.push(...result.value);
    } else {
      console.error(`RSS 수집 실패: ${feeds[index].source}`, result.reason);
      failedSources.push(feeds[index].source);
    }
  });

  return { articles, failedSources };
}
