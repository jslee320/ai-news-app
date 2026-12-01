import { describe, expect, it, vi } from "vitest";
import {
  type NotionArticle,
  NotionError,
  saveArticleToNotion,
  toProperties,
} from "./notion";

const config = { token: "test-token", databaseId: "db" };
const article: NotionArticle = {
  url: "https://example.com/a",
  titleKo: "한국어 제목",
  summaryKo: "요약",
  originalTitle: "Original",
  categoryName: "모델·연구",
  source: "TechCrunch",
  publishedAt: new Date("2026-11-30T00:00:00Z"),
};

const respond = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });

describe("toProperties", () => {
  it("긴 글자는 자르고 선택 값의 쉼표는 뺀다", () => {
    const properties = toProperties({
      ...article,
      summaryKo: "가".repeat(2500),
      categoryName: "정책,규제",
      publishedAt: null,
    });
    expect(properties.요약.rich_text[0].text.content).toHaveLength(2000);
    expect(properties.카테고리.select.name).toBe("정책 규제");
    expect(properties.발행일.date).toBeNull();
  });
});

describe("saveArticleToNotion", () => {
  it("같은 링크가 없으면 페이지를 만든다", async () => {
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(respond({ results: [] }))
      .mockResolvedValueOnce(respond({ url: "https://notion.so/new" }));

    await expect(saveArticleToNotion(config, article, request)).resolves.toBe(
      "https://notion.so/new",
    );
    expect(request).toHaveBeenCalledTimes(2);
    expect(request.mock.calls[1][0]).toBe("https://api.notion.com/v1/pages");
  });

  it("같은 링크가 있으면 만들지 않는다", async () => {
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        respond({ results: [{ url: "https://notion.so/old" }] }),
      );

    await expect(saveArticleToNotion(config, article, request)).resolves.toBe(
      "https://notion.so/old",
    );
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("실패 응답은 상태 코드를 담아 던진다", async () => {
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(respond({ code: "unauthorized" }, 401));

    const error = await saveArticleToNotion(config, article, request).catch(
      (caught) => caught,
    );
    expect(error).toBeInstanceOf(NotionError);
    expect(error.status).toBe(401);
  });
});
