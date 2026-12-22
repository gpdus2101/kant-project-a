// 관리자가 회원 목록을 조회하는 화면으로, 이름·이메일 검색과 가입일·주문 수 표시 및 회원 상세 이동을 제공한다.
import { getMembers, isAdminLoggedIn } from "@/lib/dal";
import { redirect } from "next/navigation";
import MemberTable from "@/components/admin/MemberTable";
import Form from "next/form";
import Button from "@/components/ui/Button";
import PageHeader from "@/components/admin/PageHeader";
import Table, { type TableColumn } from "@/components/ui/Table";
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
  const members = await getMembers(q);
  return (
    <div className="w-full">
      <PageHeader
        title="회원관리"
        count={members.length}
        actions={
          <Form action="/admin/members" className="flex gap-2">
            <input
              name="q"
              placeholder="회원검색"
              className="border border-gray-300 rounded px-3 py-2 max-w-md w-full"
            />
            <Button type="submit" variant="primary">
              검색
            </Button>
          </Form>
        }
      />
      <MemberTable members={members} />
    </div>
  );
}

// // 1) 컬럼 정의: 컴포넌트 바깥에 선언
// const columns: TableColumn<Members>[] = [
//   { key: "id", header: "ID", render: (m) => m.id },
//   {
//     key: "id",
//     header: "회원번호",
//     render: (m) => m.id,
//     href: (m) => `/admin/members/${m.id}`,
//   },
//   { key: "name", header: "NAME", render: (m) => m.name },
//   {
//     key: "name",
//     header: "이름",
//     render: (m) => m.name,
//     href: (m) => `/admin/members/${m.id}`,
//   },
//   { key: "email", header: "EMAIL", render: (m) => m.email },
//   {
//     key: "email",
//     header: "이메일",
//     render: (m) => m.email,
//     href: (m) => `/admin/members/${m.id}`,
//   },
//   { key: "id", header: "ID", render: (m) => m.id },
//   {
//     key: "name",
//     header: "이름",
//     render: (m) => m.name,
//     href: (m) => `/admin/members/${m.id}`,
//   },
//   { key: "id", header: "ID", render: (m) => m.id },
//   {
//     key: "name",
//     header: "이름",
//     render: (m) => m.name,
//     href: (m) => `/admin/members/${m.id}`,
//   },
// ];

// // 2) 페이지: PageHeader + Table
// export default async function MenusPage() {
//   const menus = await getMenus();

//   return (
//     <div className="w-full">
//       <PageHeader
//         title="메뉴 관리"
//         count={menus.length}
//         actions={<Button variant="primary">+ 메뉴 등록</Button>}
//       />

//       <Table
//         columns={columns}
//         data={menus}
//         rowKey={(m) => m.id}
//         emptyMessage="등록된 메뉴가 없습니다."
//       />
//     </div>
//   );
// }
