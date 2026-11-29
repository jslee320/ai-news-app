// Server Action용 허용 계정 확인. 서버에서만 import한다.
import "server-only";
import { auth } from "@clerk/nextjs/server";
import { isAllowedUser } from "./access";

export const deniedMessage = "허용된 계정으로 다시 로그인해 주세요.";

// Server Action은 직접 호출할 수 있으므로 액션마다 확인한다.
export async function isAllowedRequest() {
  const { userId } = await auth();
  return !!userId && isAllowedUser(userId);
}
