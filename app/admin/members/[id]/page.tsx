import { redirect } from "next/navigation";
import { isAdminLoggedIn } from "@/lib/dal";

// 관리자가 특정 회원의 기본 정보와 주문 내역을 조회하는 화면으로, 비밀 정보는 제외하며 비활성화 기능(도전)을 연결한다.

export default async function AdminDashboardMembersIdPage() {
  const loggedIn = await isAdminLoggedIn();
  if (!loggedIn) {
    redirect("/admin/login");
  }

  return <div>/admin/dashboard/members/[id] 페이지 (작업 예정)</div>;
}
