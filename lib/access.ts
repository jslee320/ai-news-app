// proxy.ts와 서버 컴포넌트가 함께 쓰는 허용 계정 판정.
// ALLOWED_USER_ID가 비어 있으면 아무도 통과시키지 않는다.
export function isAllowedUser(userId: string) {
  const allowedUserId = process.env.ALLOWED_USER_ID?.trim();
  return Boolean(allowedUserId) && userId === allowedUserId;
}
