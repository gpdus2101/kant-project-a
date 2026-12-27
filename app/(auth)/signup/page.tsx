// 회원가입 페이지(/signup)로, 이메일·이름·연락처·주소·비밀번호 입력 폼을 배치하고 가입 검증 결과를 안내한다.

import { signupUser } from "./actions";
import { isUserLoggedIn } from "@/lib/auth";
import SignupForm from "@/components/auth/SignupForm";
import Card from "@/components/ui/Card";
import Logo from "@/components/ui/Logo";
import { redirect } from "next/navigation";

export default async function AuthSignupPage() {
  const loggedIn = await isUserLoggedIn();
  if (loggedIn) redirect("/home");

  return (
    <div className="flex min-h-[calc(100vh-128px)] w-full flex-1 items-center justify-center">
      <Card className="w-full max-w-sm px-8 py-10 shadow-sm">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <Logo width={56} />
          <div>
            <h2 className="text-[22px] font-bold text-[#151821]">회원가입</h2>
          </div>
        </div>
        <SignupForm action={signupUser} />
      </Card>
    </div>
  );
}
