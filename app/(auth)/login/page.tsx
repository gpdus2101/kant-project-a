// 사용자 로그인 페이지(/login)로, 로그인 폼을 배치하고 인증 성공 시 홈(추천메뉴에서 왔으면 추천메뉴 화면)으로 이동하며 실패 시 안내 메시지를 보여 준다.

import { checkUser } from "./actions";
import { isUserLoggedIn } from "@/lib/auth";
import { getAfterLoginHref, parseAnswers } from "@/lib/balance";
import LoginForm from "@/components/auth/LoginForm";
import Card from "@/components/ui/Card";
import Logo from "@/components/ui/Logo";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function AuthLoginPage({ searchParams }: PageProps<"/login">) {
  const answers = parseAnswers(await searchParams);
  const loggedIn = await isUserLoggedIn();
  if (loggedIn) redirect(getAfterLoginHref(answers));

  return (
    <div className="flex min-h-[calc(100vh-128px)] w-full flex-1 items-center justify-center">
      <Card className="w-full max-w-sm px-8 py-10 shadow-sm">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <Logo width={56} />
          <div>
            <h2 className="text-[22px] font-bold text-[#151821]">
              회원 로그인
            </h2>
            <p className="mt-1 text-sm text-[#5E6472]">
              반가워요! 이메일과 비밀번호를 입력해주세요.
            </p>
          </div>
        </div>
        <LoginForm action={checkUser.bind(null, answers)} />
        <p className="mt-6 text-center text-sm text-[#5E6472]">
          아직 회원이 아니신가요?{" "}
          <Link
            href="/signup"
            className="font-medium text-(--color-main) hover:underline"
          >
            회원가입
          </Link>
        </p>
      </Card>
    </div>
  );
}
