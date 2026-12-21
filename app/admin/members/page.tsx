// 관리자가 회원 목록을 조회하는 화면으로, 이름·이메일 검색과 가입일·주문 수 표시 및 회원 상세 이동을 제공한다.
import { getMembers } from "@/lib/dal";
import { isValidAdminId } from "@/lib/dal";

export async default function AdminDashboardMembersPage() {
    const members = await getMembers();
  return (
    <ul>
      {members.map((m) => (
        <li key={m.id}>
          {m.name} ({m.email})
        </li>
      ))}
    </ul>
  );
}