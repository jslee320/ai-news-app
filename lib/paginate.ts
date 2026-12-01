// 목록을 페이지로 나눈다. 클라이언트에서도 import한다.
export const PAGE_SIZE = 9;
// 한 번에 보여 줄 페이지 번호 수
const NUMBER_COUNT = 5;

export function paginate<T>(items: T[], requestedPage: number) {
  const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  // 항목이 줄어 요청한 페이지가 없어졌으면 마지막 페이지를 보여 준다.
  const page = Math.min(Math.max(1, requestedPage), pageCount);
  // 현재 페이지를 가운데에 두되 처음과 끝에서는 밀어 개수를 유지한다.
  const first = Math.max(
    1,
    Math.min(page - Math.floor(NUMBER_COUNT / 2), pageCount - NUMBER_COUNT + 1),
  );
  const numbers = Array.from(
    { length: Math.min(NUMBER_COUNT, pageCount) },
    (_, index) => first + index,
  );

  return {
    items: items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    page,
    pageCount,
    numbers,
  };
}
