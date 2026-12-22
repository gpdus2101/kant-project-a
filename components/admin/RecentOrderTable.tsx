// 최근 주문 목록 테이블 컴포넌트
import Table, { type TableColumn } from "@/components/ui/Table";
import type { RecentOrder, RecentOrderTableProps } from "@/types/dashboard";
import { ORDER_STATUS_LABEL } from "@/types/order";

// 최근 주문 테이블 컬럼 정의
const columns: TableColumn<RecentOrder>[] = [
  { key: "id", header: "주문번호", render: (order) => order.id },
  {
    key: "member_name",
    header: "주문자",
    render: (order) => order.member_name,
  },
  {
    key: "total_price",
    header: "총액",
    render: (order) => `${order.total_price.toLocaleString("ko-KR")}원`,
  },
  {
    key: "status",
    header: "주문 상태",
    render: (order) => ORDER_STATUS_LABEL[order.status],
  },
  {
    key: "created_at",
    header: "주문일시",
    render: (order) =>
      order.created_at.toLocaleString("ko-KR", { timeZone: "Asia/Seoul" }),
  },
];

export default function RecentOrderTable({ orders }: RecentOrderTableProps) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5">
      <h2 className="mb-4 text-lg font-bold">최근 주문</h2>

      <Table
        columns={columns}
        data={orders}
        rowKey={(order) => order.id}
        emptyMessage="주문 내역이 없습니다."
      />
    </div>
  );
}
