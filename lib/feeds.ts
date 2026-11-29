// 뉴스 출처 (PRD 2장).
export type Feed = {
  source: string;
  url: string;
  // 발췌문이 담긴 항목. RSS의 <description>은 content로, Atom의 <summary>는 summary로 읽힌다.
  // The Verge의 content는 본문 전체이므로 쓰지 않는다.
  excerptField: "content" | "summary";
};

export const feeds: Feed[] = [
  {
    source: "TechCrunch",
    url: "https://techcrunch.com/category/artificial-intelligence/feed/",
    excerptField: "content",
  },
  {
    source: "The Verge",
    url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml",
    excerptField: "summary",
  },
];
