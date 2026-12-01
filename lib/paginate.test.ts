import { describe, expect, it } from "vitest";
import { paginate } from "./paginate";

const list = (length: number) => Array.from({ length }, (_, index) => index);

describe("paginate", () => {
  it("한 페이지에 9개씩 나눈다", () => {
    expect(paginate(list(20), 1).items).toEqual(list(9));
    expect(paginate(list(20), 3).items).toEqual([18, 19]);
    expect(paginate(list(20), 1).pageCount).toBe(3);
  });

  it("없는 페이지는 있는 범위로 맞춘다", () => {
    expect(paginate(list(10), 5).page).toBe(2);
    expect(paginate([], 3)).toMatchObject({ page: 1, pageCount: 1 });
  });

  it("페이지 번호는 최대 5개를 보여 준다", () => {
    expect(paginate(list(90), 1).numbers).toEqual([1, 2, 3, 4, 5]);
    expect(paginate(list(90), 6).numbers).toEqual([4, 5, 6, 7, 8]);
    expect(paginate(list(90), 10).numbers).toEqual([6, 7, 8, 9, 10]);
    expect(paginate(list(10), 1).numbers).toEqual([1, 2]);
  });
});
