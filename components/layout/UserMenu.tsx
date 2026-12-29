// 사용자 사이드바 하단 -> 헤더 사용자 메뉴

import { isUserLoggedIn } from "@/lib/auth";
import { logoutUser } from "@/app/(auth)/login/actions";
import LoginLink from "./LoginLink";

export default async function UserMenu() {
  const loggedIn = await isUserLoggedIn();
  if (!loggedIn)
    return <LoginLink />;

  return (
    <form action={logoutUser}>
      <button type="submit" className="font-medium cursor-pointer">
        로그아웃
      </button>
    </form>
  );
}
