// 관리자 로그인 확인 페이지 (로그인이 되어있으면 /admin/page.tsx로 리다이렉트, 로그인이 안되어있으면 로그인창을 띄운다.)

import { checkAdmin } from "./actions";
import { isAdminLoggedIn } from "@/lib/dal";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import PageHeader from "@/components/admin/PageHeader";
import { redirect } from "next/navigation";

export default async function AdminLoginPage() {
  const loggedIn = await isAdminLoggedIn();
  if (loggedIn) {
    redirect("/admin");
  }
  return (
    <div className="w-full">
      <PageHeader title="관리자 로그인" />
      <AdminLoginForm action={checkAdmin} />
    </div>
  );
}
