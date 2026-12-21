// 최근 주문 목록 테이블 컴포넌트

import type { RecentOrderTableProps } from "@/types/dashboard";

export default function RecentOrderTable({ orders }: RecentOrderTableProps) {
  // 주문 내역이 없는 경우
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5">
      <h2 className="mb-4 text-lg font-bold">최근 주문</h2>

      {orders.length === 0 ? (
        <p className="py-8 text-center text-gray-500">주문 내역이 없습니다.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead className="border-b border-gray-300 text-gray-500">
              <tr>
                <th className="p-3">주문번호</th>
                <th className="p-3">주문자</th>
                <th className="p-3">총액</th>
                <th className="p-3">주문 상태</th>
                <th className="p-3">주문일시</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-gray-100 hover:bg-gray-50"
                >
                  <td className="p-3">{order.id}</td>
                  <td className="p-3">{order.member_name}</td>
                  <td className="p-3">
                    {order.total_price.toLocaleString("ko-KR")}원
                  </td>
                  <td className="p-3">{order.status}</td>
                  <td className="p-3">
                    {order.created_at.toLocaleString("ko-KR", {
                      timeZone: "Asia/Seoul",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
