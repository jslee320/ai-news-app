import { describe, expect, it } from "vitest";
import { matchesQuery } from "./search";

const article = {
  titleKo: "오픈AI, 새 모델 공개",
  summaryKo: "추론 성능을 높였습니다.",
  originalTitle: "OpenAI launches a new model",
  originalExcerpt: "The company said on Tuesday.",
  status: "done" as const,
};

describe("matchesQuery", () => {
  it("한국어 제목, 요약, 원제에서 대소문자 구분 없이 찾는다", () => {
    expect(matchesQuery(article, "새 모델")).toBe(true);
    expect(matchesQuery(article, "추론")).toBe(true);
    expect(matchesQuery(article, "openai")).toBe(true);
    expect(matchesQuery(article, "반도체")).toBe(false);
  });

  it("띄어 쓴 단어가 모두 있어야 한다", () => {
    expect(matchesQuery(article, "모델  추론")).toBe(true);
    expect(matchesQuery(article, "모델 반도체")).toBe(false);
  });

  it("빈 검색어는 모두 통과한다", () => {
    expect(matchesQuery(article, "   ")).toBe(true);
  });

  it("원문 발췌는 번역 대기 기사에서만 찾는다", () => {
    expect(matchesQuery(article, "tuesday")).toBe(false);
    expect(matchesQuery({ ...article, status: "pending" }, "tuesday")).toBe(true);
  });
});
