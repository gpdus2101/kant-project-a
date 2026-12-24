// 사용자 사이드바 하단 -> 헤더 사용자 메뉴

import { isUserLoggedIn } from "@/lib/auth";
import { logoutUser } from "@/app/(auth)/login/actions";
import Link from "next/link";

export default async function UserMenu() {
  const loggedIn = await isUserLoggedIn();
  if (!loggedIn)
    return (
      <Link href="/login" className="font-medium">
        로그인
      </Link>
    );

  return (
    <div className="flex items-center gap-3">
      <Link href="/mypage" className="font-medium">
        내정보
      </Link>
      <form action={logoutUser}>
        <button type="submit" className="font-medium cursor-pointer">
          로그아웃
        </button>
      </form>
    </div>
  );
}
