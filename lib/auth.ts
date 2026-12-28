// 서버에서 세션 정보를 확인해 현재 로그인 회원을 조회하고 회원·관리자 권한 검사를 공통으로 제공하는 인증 유틸 파일이다.

import { redirect } from "next/navigation";
import { getSessionUserId } from "./session";

// 세션 쿠키에 회원 id가 있으면 true, 없으면 false를 반환.
export async function isUserLoggedIn(): Promise<boolean> {
  const result = await getSessionUserId();
  if (result) return true;
  else return false;
}

// 로그인한 회원의 id를 반환하고, 로그인하지 않았으면 로그인 페이지로 보낸다.
export async function requireUserId(): Promise<number> {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");
  return userId;
}
