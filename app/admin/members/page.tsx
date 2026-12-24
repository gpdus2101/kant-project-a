// 관리자가 회원 목록을 조회하는 화면으로, 이름·이메일 검색과 가입일·주문 수 표시 및 회원 상세 이동을 제공한다.
import { getMembers, isAdminLoggedIn } from "@/lib/dal";
import { redirect } from "next/navigation";
import MemberTable from "@/components/admin/MemberTable";
import Paging from "@/components/layout/Paging";
import Form from "next/form";
import Button from "@/components/ui/Button";
import PageHeader from "@/components/admin/PageHeader";
import type { Members } from "@/types/admin";
import Link from "next/link";

export default async function AdminDashboardMembersPage(
  props: PageProps<"/admin/members">,
) {
  const loggedIn = await isAdminLoggedIn();
  if (!loggedIn) {
    redirect("/admin/login");
  }

  const query = await props.searchParams;
  const q = typeof query.q === "string" ? query.q : undefined;

  // 현재 페이지에 보여줄 회원만 조회
  const { pagedItems, paging } = await getMembers(q, query.page);

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title="회원관리"
        count={paging.totalCount}
        actions={
          <Form action="/admin/members" className="flex gap-3">
            {q && (
              <Link
                href="/admin/members"
                className="shrink-0 border border-gray-300 rounded px-3 py-2"
              >
                뒤로
              </Link>
            )}
            <input
              name="q"
              placeholder="이름/이메일/휴대폰 검색"
              className="border border-gray-300 rounded px-3 py-2 max-w-md w-full"
              key={q}
              defaultValue={q}
            />
            <Button type="submit" variant="primary" className="shrink-0">
              검색
            </Button>
          </Form>
        }
      />
      <MemberTable members={pagedItems} />
      <Paging {...paging} />
    </div>
  );
}
