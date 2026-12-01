// 기사를 Notion에 저장하고 저장한 페이지 주소를 기록한다. 서버에서만 import한다.
import "server-only";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { saveArticleToNotion } from "./notion";
import { articles, categories } from "./schema";

function notionConfig() {
  const token = process.env.NOTION_API_TOKEN;
  const databaseId = process.env.NOTION_DATABASE_ID;
  if (!token || !databaseId) return null;
  return { token, databaseId };
}

export type SaveArticleResult = "saved" | "unconfigured" | "missing";

export async function saveArticle(id: number): Promise<SaveArticleResult> {
  const config = notionConfig();
  if (!config) return "unconfigured";

  const [article] = await db
    .select({
      url: articles.url,
      titleKo: articles.titleKo,
      summaryKo: articles.summaryKo,
      originalTitle: articles.originalTitle,
      categoryName: categories.name,
      source: articles.source,
      publishedAt: articles.publishedAt,
      status: articles.status,
      notionPageUrl: articles.notionPageUrl,
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(eq(articles.id, id));
  // 번역·요약이 끝난 기사만 저장한다.
  if (!article || article.status !== "done") return "missing";
  if (article.notionPageUrl) return "saved";

  const notionPageUrl = await saveArticleToNotion(config, {
    ...article,
    categoryName: article.categoryName ?? "미분류",
  });
  await db
    .update(articles)
    .set({ notionPageUrl })
    .where(eq(articles.id, id));
  return "saved";
}
