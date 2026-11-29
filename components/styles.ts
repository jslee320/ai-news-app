// 여러 화면이 함께 쓰는 클래스 (ui.md 6장)
export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const button = `inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;

export const primaryButton = `${button} bg-accent text-accent-foreground hover:opacity-90`;
export const secondaryButton = `${button} border border-control bg-surface hover:bg-background`;
export const dangerButton = `${button} border border-danger text-danger hover:bg-background`;
// 카테고리 색 버튼. categoryColor()가 돌려준 클래스와 함께 쓴다.
export const categoryButton = `${button} border border-(--category) bg-(--category-soft) text-(--category) hover:opacity-80`;

// id로 정하므로 다른 카테고리를 지워도 색이 유지된다. 색은 globals.css에 8개.
export const categoryColor = (id: number) => `category-${((id - 1) % 8) + 1}`;
