// 관리자 로그인 확인 페이지 (로그인이 되어있으면 /admin/page.tsx로 리다이렉트, 로그인이 안되어있으면 로그인창을 띄운다.)

import { checkAdmin } from "./actions";
import { isAdminLoggedIn } from "@/lib/dal";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import Card from "@/components/ui/Card";
import Logo from "@/components/ui/Logo";
import { redirect } from "next/navigation";

export default async function AdminLoginPage() {
  const loggedIn = await isAdminLoggedIn();
  if (loggedIn) {
    redirect("/admin");
  }
  return (
    <div className="flex min-h-[calc(100vh-4rem)] w-full items-center justify-center">
      <Card className="w-full max-w-sm px-8 py-10 shadow-sm">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <Logo width={56} />
          <div>
            <h2 className="text-[22px] font-bold text-[#151821]">관리자 로그인</h2>
            <p className="mt-1 text-sm text-[#5E6472]">관리자 계정으로 로그인해 주세요.</p>
          </div>
        </div>
        <AdminLoginForm action={checkAdmin} />
      </Card>
    </div>
  );
}
