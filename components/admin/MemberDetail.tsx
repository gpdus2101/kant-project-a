// 관리자가 조회한 회원 정보·가입일·주문 내역을 정리해 표시하며 비밀번호 등 비밀 정보는 전달받지 않는 상세 UI다.

import type { MemberOrder } from "@/types/admin";
import Table, { type TableColumn } from "@/components/ui/Table";
import { ORDER_STATUS_LABEL } from "@/types/order";

const columns: TableColumn<MemberOrder>[] = [
  {
    key: "id",
    header: "주문번호",
    render: (o) => o.id,
    href: (o) => `/admin/orders/${o.id}`,
  },
  {
    key: "created_at",
    header: "주문일시",
    render: (o) =>
      o.created_at.toLocaleString("ko-KR", { timeZone: "Asia/Seoul" }),
    href: (o) => `/admin/orders/${o.id}`,
  },
  {
    key: "status",
    header: "주문상태",
    render: (o) => ORDER_STATUS_LABEL[o.status],
    href: (o) => `/admin/orders/${o.id}`,
  },
  {
    key: "total_price",
    header: "주문총액",
    render: (o) => o.total_price,
    href: (o) => `/admin/orders/${o.id}`,
  },
];

type MemberDetailProps = {
  orders: MemberOrder[];
};

export default function MemberDetail({ orders }: MemberDetailProps) {
  return (
    <Table
      columns={columns}
      data={orders}
      rowKey={(o) => o.id}
      emptyMessage="주문 내역이 없습니다."
    />
  );
}
