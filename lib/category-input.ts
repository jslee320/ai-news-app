// 카테고리 이름·설명 검사. DB를 다루지 않아 단위 테스트할 수 있고, 화면에서도 쓴다.
export const NAME_MAX = 20;
export const DESCRIPTION_MAX = 200;
// 필터에서 쓰는 말이므로 카테고리 이름으로 받지 않는다.
const RESERVED_NAMES = ["전체", "미분류"];

export type CategoryInput = { name: string; description: string };
export type CategoryField = keyof CategoryInput;

type Parsed =
  | { ok: true; value: CategoryInput }
  | { ok: false; field: CategoryField; message: string };

const invalid = (field: CategoryField, message: string): Parsed => ({
  ok: false,
  field,
  message,
});

// Server Action의 인자는 무엇이든 올 수 있으므로 unknown으로 받는다.
export function parseCategoryInput(
  name: unknown,
  description: unknown,
): Parsed {
  const value = {
    name: typeof name === "string" ? name.replace(/\s+/g, " ").trim() : "",
    description: typeof description === "string" ? description.trim() : "",
  };

  if (!value.name) return invalid("name", "이름을 입력해 주세요.");
  if (value.name.length > NAME_MAX) {
    return invalid("name", `이름은 ${NAME_MAX}자까지 입력할 수 있습니다.`);
  }
  if (RESERVED_NAMES.includes(value.name)) {
    return invalid("name", `'${value.name}'은(는) 사용할 수 없는 이름입니다.`);
  }
  if (value.description.length > DESCRIPTION_MAX) {
    return invalid(
      "description",
      `설명은 ${DESCRIPTION_MAX}자까지 입력할 수 있습니다.`,
    );
  }
  return { ok: true, value };
}
