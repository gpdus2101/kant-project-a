// 회원 로그인 쿠키 확인용 함수

import "server-only";
import { cookies } from "next/headers";

export async function createSession(userId: number): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set("session", String(userId), {
    httpOnly: true,
    path: "/",
    maxAge: 60 * 60 * 24,
    sameSite: "lax",
  });
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete({ name: "session", path: "/" });
}

export async function getSessionUserId(): Promise<number | undefined> {
  const cookieStore = await cookies();
  const session = cookieStore.get("session");
  if (!session) return undefined;
  return Number(session.value);
}
