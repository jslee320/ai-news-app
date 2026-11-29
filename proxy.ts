import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isAllowedUser } from "@/lib/access";

// API는 여기서 먼저 막는다. 화면은 로그인 모달을 띄워야 하므로
// 리다이렉트하지 않고 각 페이지의 <AuthGate>가 확인한다.
export default clerkMiddleware(async (auth, request) => {
  if (!/^\/(api|trpc)(\/|$)/.test(request.nextUrl.pathname)) return;

  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }
  if (!isAllowedUser(userId)) {
    return NextResponse.json({ error: "허용되지 않은 계정입니다." }, { status: 403 });
  }
});

export const config = {
  matcher: [
    // Next.js 내부 경로와 정적 파일은 제외
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};
