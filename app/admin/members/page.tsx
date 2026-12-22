// 관리자가 회원 목록을 조회하는 화면으로, 이름·이메일 검색과 가입일·주문 수 표시 및 회원 상세 이동을 제공한다.
import { getMembers, isAdminLoggedIn } from "@/lib/dal";
import { redirect } from "next/navigation";
import MemberTable from "@/components/admin/MemberTable";
import Form from "next/form";

export default async function AdminDashboardMembersPage(
  props: PageProps<"/admin/members">,
) {
  const loggedIn = await isAdminLoggedIn();
  if (!loggedIn) {
    redirect("/admin/login");
  }

  const query = await props.searchParams;
  const q = typeof query.q === "string" ? query.q : undefined;
  const members = await getMembers(q);
  return (
    <>
      <MemberTable members={members} />
      <Form action="/admin/members" className="flex gap-2">
        <input
          name="q"
          placeholder="회원검색"
          className="border border-gray-300 rounded px-3 py-2 max-w-md w-full"
        />
        <button
          type="submit"
          className="border border-gray-200 rounded px-3 py-2"
        >
          검색
        </button>
      </Form>
    </>
  );
}
