import { describe, expect, it } from "vitest";
import { parseCategoryInput } from "./category-input";

describe("parseCategoryInput", () => {
  it("앞뒤 공백과 겹친 공백을 정리한다", () => {
    expect(parseCategoryInput("  로봇   공학 ", " 설명 ")).toEqual({
      ok: true,
      value: { name: "로봇 공학", description: "설명" },
    });
  });

  it("설명은 비워 둘 수 있다", () => {
    expect(parseCategoryInput("로봇", "")).toMatchObject({ ok: true });
  });

  it.each(["", "   ", "전체", " 미분류 ", "가".repeat(21), 3])(
    "이름 %j는 받지 않는다",
    (name) => {
      expect(parseCategoryInput(name, "")).toMatchObject({
        ok: false,
        field: "name",
      });
    },
  );

  it("긴 설명은 받지 않는다", () => {
    expect(parseCategoryInput("로봇", "가".repeat(201))).toMatchObject({
      ok: false,
      field: "description",
    });
  });
});
