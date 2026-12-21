// 관리자가 회원 목록을 조회하는 화면으로, 이름·이메일 검색과 가입일·주문 수 표시 및 회원 상세 이동을 제공한다.
import { getMembers, isAdminLoggedIn } from "@/lib/dal";
import { redirect } from "next/navigation";
import MemberTable from "@/components/admin/MemberTable";

export default async function AdminDashboardMembersPage() {
  const loggedIn = await isAdminLoggedIn();
  if (!loggedIn) {
    redirect("/admin/login");
  }

  const members = await getMembers();
  return <MemberTable members={members} />;
}
