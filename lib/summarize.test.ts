import Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "vitest";
import { classifyBatch, summarizeBatch } from "./summarize";

const categories = [{ id: 7, name: "모델·연구", description: "새 모델" }];

const article = (id: number, title = `title ${id}`) => ({
  id,
  originalTitle: title,
  originalExcerpt: "excerpt",
});

const reply = (output: object, stop_reason = "end_turn") => ({
  stop_reason,
  content: [
    { type: "thinking", thinking: "" },
    { type: "text", text: JSON.stringify(output) },
  ],
});

const good = { titleKo: "제목", summaryKo: "요약", category: "모델·연구" };

// 제목에 따라 응답을 정하는 가짜 클라이언트
function fakeClient(respond: (title: string) => unknown) {
  return {
    messages: {
      create: async (params: { messages: { content: string }[] }) =>
        respond(JSON.parse(params.messages[0].content).title),
    },
  } as unknown as Anthropic;
}

const run = (respond: (title: string) => unknown, titles: string[]) =>
  summarizeBatch(
    fakeClient(respond),
    "test-model",
    titles.map((title, i) => article(i + 1, title)),
    categories,
  );

const badRequest = () =>
  new Anthropic.BadRequestError(400, undefined, "bad", new Headers());

const statuses = async (outcomes: ReturnType<typeof run>) =>
  (await outcomes).map((o) => o.status);

describe("summarizeBatch", () => {
  it("카테고리 이름을 id로 바꾼다", async () => {
    const [outcome] = await run(() => reply(good), ["a"]);
    expect(outcome).toEqual({
      id: 1,
      status: "done",
      summary: { titleKo: "제목", summaryKo: "요약", categoryId: 7 },
    });
  });

  it("미분류는 categoryId를 비운다", async () => {
    const [outcome] = await run(
      () => reply({ ...good, category: "미분류" }),
      ["a"],
    );
    expect(outcome).toMatchObject({ summary: { categoryId: null } });
  });

  it("거절, 잘림, 목록에 없는 카테고리는 failed", async () => {
    const respond = (title: string) =>
      title === "refusal" || title === "max_tokens"
        ? reply(good, title)
        : reply({ ...good, category: "없는 분류" });
    expect(
      await statuses(run(respond, ["refusal", "max_tokens", "unknown"])),
    ).toEqual(["failed", "failed", "failed"]);
  });

  it("기사 탓이 아닌 오류는 pending으로 둔다", async () => {
    const respond = () => {
      throw new Anthropic.APIConnectionError({ message: "offline" });
    };
    expect(await statuses(run(respond, ["a"]))).toEqual(["pending"]);
  });

  it("모두 400이면 pending으로 둔다", async () => {
    const respond = () => {
      throw badRequest();
    };
    expect(await statuses(run(respond, ["a", "b"]))).toEqual([
      "pending",
      "pending",
    ]);
  });

  it("다른 기사가 성공했는데 400이면 그 기사만 failed", async () => {
    const respond = (title: string) => {
      if (title === "bad") throw badRequest();
      return reply(good);
    };
    expect(await statuses(run(respond, ["a", "bad"]))).toEqual([
      "done",
      "failed",
    ]);
  });
});

describe("classifyBatch", () => {
  const classify = (respond: (title: string) => unknown, titles: string[]) =>
    classifyBatch(
      fakeClient(respond),
      "test-model",
      titles.map((title, i) => article(i + 1, title)),
      categories,
    );

  it("카테고리 id만 돌려주고, 맞는 것이 없으면 null", async () => {
    const respond = (title: string) =>
      reply({ category: title === "a" ? "모델·연구" : "미분류" });
    expect(await classify(respond, ["a", "b"])).toEqual([
      { id: 1, status: "done", categoryId: 7 },
      { id: 2, status: "done", categoryId: null },
    ]);
  });

  it("기사 탓이 아닌 오류는 pending", async () => {
    const respond = () => {
      throw new Anthropic.APIConnectionError({ message: "offline" });
    };
    expect(await classify(respond, ["a"])).toMatchObject([
      { status: "pending" },
    ]);
  });
});
