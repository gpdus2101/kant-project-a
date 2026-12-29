import { redirect } from "next/navigation";
import { isAdminLoggedIn } from "@/lib/dal";
import { getMember } from "@/lib/dal";
import { getMemberOrder } from "@/lib/dal";
import { notFound } from "next/navigation";
import MemberDetail from "@/components/admin/MemberDetail";
import { parsePositiveIntId } from "@/lib/utils";
import PageHeader from "@/components/admin/PageHeader";

// 관리자가 특정 회원의 기본 정보와 주문 내역을 조회하는 화면으로, 비밀 정보는 제외하며 비활성화 기능(도전)을 연결한다.

export default async function AdminDashboardMembersIdPage(
  props: PageProps<"/admin/members/[id]">,
) {
  const loggedIn = await isAdminLoggedIn();
  if (!loggedIn) {
    redirect("/admin/login");
  }

  const query = await props.params;
  // 숫자가 아니거나 범위를 벗어난 주소는 DB 오류가 나기 전에 404로 처리
  if (parsePositiveIntId(query.id) === null) notFound();
  const member = await getMember(query.id);
  if (!member) notFound();
  const orders = await getMemberOrder(query.id);

  return (
    <div>
      <PageHeader
        title={`${member.name}님의 주문 내역`}
        count={orders.length}
      />
      <MemberDetail orders={orders} />
    </div>
  );
}
