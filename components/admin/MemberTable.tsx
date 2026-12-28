// 관리자 회원 목록을 이름·이메일·가입일·주문 수 등의 열로 표시하고 각 회원 상세 페이지로 이동할 수 있도록 구성한다.

import type { Members } from "@/types/admin";
import Table, { type TableColumn } from "@/components/ui/Table";
import Badge from "@/components/ui/Badge";

//   id: number;
//   email: string;
//   name: string;
//   phone: string;
//   created_at: Date;
//   address: string | null;

// 1) 컬럼 정의: 컴포넌트 바깥에 선언
const columns: TableColumn<Members>[] = [
  {
    key: "id",
    header: "회원번호",
    render: (m) => m.id,
    href: (m) => `/admin/members/${m.id}`,
  },
  {
    key: "name",
    header: "이름",
    render: (m) => m.name,
    href: (m) => `/admin/members/${m.id}`,
  },
  {
    key: "email",
    header: "이메일",
    render: (m) => m.email,
    href: (m) => `/admin/members/${m.id}`,
  },
  {
    key: "phone",
    header: "휴대폰",
    render: (m) => m.phone,
    href: (m) => `/admin/members/${m.id}`,
  },
  {
    key: "created_at",
    header: "가입일",
    render: (m) => m.created_at.toISOString().slice(0, 10),
    href: (m) => `/admin/members/${m.id}`,
  },
  {
    key: "address",
    header: "주소지",
    render: (m) => m.address,
    href: (m) => `/admin/members/${m.id}`,
  },
  // 회원 탈퇴 상태 표시
  {
    key: "deleted_at",
    header: "회원 상태",
    render: (m) => (
      <Badge color={m.deleted_at ? "red" : "green"}>
        {m.deleted_at ? "탈퇴" : "정상"}
      </Badge>
    ),
  },
];

type MemberTableProps = {
  members: Members[];
};

export default function MemberTable({ members }: MemberTableProps) {
  return (
    <Table
      columns={columns}
      data={members}
      rowKey={(m) => m.id}
      emptyMessage="회원이 없습니다."
    />
  );
}
