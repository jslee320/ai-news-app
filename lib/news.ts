// 대시보드에 보여 줄 뉴스와 카테고리 조회. 서버에서만 import한다.
import "server-only";
import { asc, sql } from "drizzle-orm";
import { db } from "./db";
import { articles, categories } from "./schema";

// 만든 순 (ui.md 6.3)
export async function getCategoryRows() {
  return db
    .select({
      id: categories.id,
      name: categories.name,
      description: categories.description,
    })
    .from(categories)
    .orderBy(asc(categories.createdAt), asc(categories.id));
}

export type CategoryRow = Awaited<ReturnType<typeof getCategoryRows>>[number];

export async function getDashboardData() {
  const [articleRows, categoryRows] = await Promise.all([
    db
      .select({
        id: articles.id,
        source: articles.source,
        url: articles.url,
        originalTitle: articles.originalTitle,
        originalExcerpt: articles.originalExcerpt,
        publishedAt: articles.publishedAt,
        titleKo: articles.titleKo,
        summaryKo: articles.summaryKo,
        categoryId: articles.categoryId,
        status: articles.status,
        notionPageUrl: articles.notionPageUrl,
      })
      .from(articles)
      // 최신 발행일 순. 발행일이 없는 기사는 뒤로 보낸다.
      .orderBy(
        sql`${articles.publishedAt} desc nulls last`,
        sql`${articles.id} desc`,
      ),
    getCategoryRows(),
  ]);

  return { articles: articleRows, categories: categoryRows };
}

type DashboardData = Awaited<ReturnType<typeof getDashboardData>>;
export type DashboardArticle = DashboardData["articles"][number];
export type DashboardCategory = DashboardData["categories"][number];
