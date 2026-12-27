// 관리자가 회원 목록을 조회하는 화면으로, 이름·이메일 검색과 가입일·주문 수 표시 및 회원 상세 이동을 제공한다.
import { getMembers, isAdminLoggedIn } from "@/lib/dal";
import { redirect } from "next/navigation";
import MemberTable from "@/components/admin/MemberTable";
import Paging from "@/components/layout/Paging";
import Form from "next/form";
import Button from "@/components/ui/Button";
import { SearchIcon } from "@/components/ui/Icons";
import Input from "@/components/ui/Input";
import PageHeader from "@/components/admin/PageHeader";
import ResetLink from "@/components/admin/ResetLink";
import type { Members } from "@/types/admin";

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
          <Form action="/admin/members" className="flex gap-2">
            <Input
              key={q}
              type="search"
              name="q"
              aria-label="회원 검색"
              icon={<SearchIcon size={18} />}
              placeholder="이름/이메일/휴대폰 검색"
              defaultValue={q}
              className="w-70"
            />
            <Button type="submit" variant="primary" className="shrink-0">
              검색
            </Button>
            {q && <ResetLink href="/admin/members" />}
          </Form>
        }
      />
      <MemberTable members={pagedItems} />
      <Paging {...paging} />
    </div>
  );
}
