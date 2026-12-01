// Notion API로 기사 한 건을 데이터베이스에 저장한다. DB를 다루지 않아 단위 테스트할 수 있다.
// 토큰은 넘겨받는 설정에만 있다.

export type NotionConfig = { token: string; databaseId: string };

export type NotionArticle = {
  url: string;
  titleKo: string | null;
  summaryKo: string | null;
  originalTitle: string;
  categoryName: string;
  source: string;
  publishedAt: Date | null;
};

export class NotionError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

// Notion은 글자 하나의 블록을 2000자로 제한한다.
const text = (content: string) => [
  { text: { content: content.slice(0, 2000) } },
];
// 선택 속성의 값에는 쉼표를 쓸 수 없다.
const option = (name: string) => ({
  name: name.replaceAll(",", " ").slice(0, 100),
});

// 속성 이름은 Notion 데이터베이스의 열 이름과 같아야 한다.
export function toProperties(article: NotionArticle) {
  return {
    제목: { title: text(article.titleKo || article.originalTitle) },
    요약: { rich_text: text(article.summaryKo ?? "") },
    원제: { rich_text: text(article.originalTitle) },
    카테고리: { select: option(article.categoryName) },
    출처: { select: option(article.source) },
    발행일: {
      date: article.publishedAt
        ? { start: article.publishedAt.toISOString() }
        : null,
    },
    원문링크: { url: article.url },
  };
}

async function post(
  config: NotionConfig,
  path: string,
  body: unknown,
  request: typeof fetch,
) {
  const response = await request(`https://api.notion.com/v1/${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Notion-Version": "2022-06-28",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    throw new NotionError(response.status, await response.text());
  }
  return response.json();
}

// 저장한 Notion 페이지의 주소를 돌려준다. 원문 링크가 같은 페이지가 이미 있으면
// 만들지 않는다(Notion에는 저장됐지만 앱에 기록하지 못한 경우의 중복 방지).
export async function saveArticleToNotion(
  config: NotionConfig,
  article: NotionArticle,
  request: typeof fetch = fetch,
): Promise<string> {
  const found = (await post(
    config,
    `databases/${config.databaseId}/query`,
    {
      filter: { property: "원문링크", url: { equals: article.url } },
      page_size: 1,
    },
    request,
  )) as { results: { url: string }[] };
  if (found.results.length > 0) return found.results[0].url;

  const page = (await post(
    config,
    "pages",
    {
      parent: { database_id: config.databaseId },
      properties: toProperties(article),
    },
    request,
  )) as { url: string };
  return page.url;
}
