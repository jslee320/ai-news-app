import { afterEach, describe, expect, it, vi } from "vitest";
import { feeds } from "./feeds";
import { fetchRecentArticles, parseFeed } from "./rss";

const [techCrunch, verge] = feeds;
const now = new Date("2026-11-29T00:00:00Z");

const item = (title: string, link: string, pubDate: string) => `
  <item>
    <title>${title}</title>
    <link>${link}</link>
    ${pubDate && `<pubDate>${pubDate}</pubDate>`}
    <description><![CDATA[<p>First &amp; <b>bold</b>.</p><p>Second&#8230;</p>]]></description>
  </item>`;

const rss = (...items: string[]) =>
  `<?xml version="1.0"?><rss version="2.0"><channel><title>t</title>${items.join("")}</channel></rss>`;

const atom = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>t</title>
  <entry>
    <title type="html"><![CDATA[OpenAI&#8217;s news]]></title>
    <link rel="alternate" type="text/html" href="https://example.com/a" />
    <published>2026-11-28T13:00:00-05:00</published>
    <updated>2026-11-28T14:00:00-05:00</updated>
    <summary type="html"><![CDATA[Short excerpt [&#8230;]]]></summary>
    <content type="html"><![CDATA[<p>Full body</p>]]></content>
  </entry>
  <entry>
    <title>Old but updated</title>
    <link rel="alternate" type="text/html" href="https://example.com/old" />
    <published>2026-11-20T00:00:00Z</published>
    <updated>2026-11-28T23:00:00Z</updated>
    <content type="html"><![CDATA[<p>Full body</p>]]></content>
  </entry>
</feed>`;

describe("parseFeed", () => {
  it("지난 24시간의 기사만 남긴다", async () => {
    const xml = rss(
      item("new", "https://example.com/new", "Sat, 28 Nov 2026 12:00:00 +0000"),
      item("edge", "https://example.com/edge", "Sat, 28 Nov 2026 00:00:00 +0000"),
      item("old", "https://example.com/old", "Fri, 27 Nov 2026 23:59:59 +0000"),
    );
    const result = await parseFeed(xml, techCrunch, now);
    expect(result.map((a) => a.originalTitle)).toEqual(["new", "edge"]);
  });

  it("발행일이 없거나 잘못된 항목, 웹 주소가 아닌 링크는 버린다", async () => {
    const date = "Sat, 28 Nov 2026 12:00:00 +0000";
    const xml = rss(
      item("no date", "https://example.com/1", ""),
      item("bad date", "https://example.com/2", "yesterday"),
      item("bad link", "javascript:alert(1)", date),
      item("", "https://example.com/3", date),
    );
    expect(await parseFeed(xml, techCrunch, now)).toEqual([]);
  });

  it("RSS 발췌의 태그와 엔티티를 텍스트로 바꾼다", async () => {
    const xml = rss(
      item("t", "https://example.com/t", "Sat, 28 Nov 2026 12:00:00 +0000"),
    );
    expect(await parseFeed(xml, techCrunch, now)).toEqual([
      {
        source: "TechCrunch",
        url: "https://example.com/t",
        originalTitle: "t",
        originalExcerpt: "First & bold. Second…",
        publishedAt: new Date("2026-11-28T12:00:00Z"),
      },
    ]);
  });

  it("Atom은 published와 summary를 쓰고 본문은 쓰지 않는다", async () => {
    expect(await parseFeed(atom, verge, now)).toEqual([
      {
        source: "The Verge",
        url: "https://example.com/a",
        originalTitle: "OpenAI’s news",
        originalExcerpt: "Short excerpt […]",
        publishedAt: new Date("2026-11-28T18:00:00Z"),
      },
    ]);
  });
});

describe("fetchRecentArticles", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("한 출처가 실패해도 나머지는 돌려준다", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", async (url: string) =>
      url === verge.url
        ? new Response(atom)
        : new Response("", { status: 503 }),
    );

    const { articles, failedSources } = await fetchRecentArticles(now);
    expect(articles.map((a) => a.source)).toEqual(["The Verge"]);
    expect(failedSources).toEqual(["TechCrunch"]);
  });
});
