// 뉴스 키워드 검색. 클라이언트에서도 import한다.
type Searchable = {
  titleKo: string | null;
  summaryKo: string | null;
  originalTitle: string;
  originalExcerpt: string;
  status: "pending" | "done" | "failed";
};

const normalize = (text: string) => text.normalize("NFC").toLowerCase();

// 띄어 쓴 단어가 모두 들어 있어야 한다. 검색어가 비어 있으면 모두 통과한다.
export function matchesQuery(article: Searchable, query: string) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const text = normalize(
    [
      article.titleKo,
      article.summaryKo,
      article.originalTitle,
      // 원문 발췌는 카드에 보이는 '번역 대기' 기사만 찾는다.
      article.status === "pending" ? article.originalExcerpt : null,
    ]
      .filter(Boolean)
      .join("\n"),
  );
  return words.every((word) => text.includes(word));
}
