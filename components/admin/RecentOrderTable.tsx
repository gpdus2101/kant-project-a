// 최근 주문 목록 테이블 컴포넌트

import type { RecentOrderTableProps } from '@/types/dashboard';

export default function RecentOrderTable({ orders }: RecentOrderTableProps) {
  // 주문 내역이 없는 경우
  if (orders.length === 0) {
    return (
      <div>
        <h2>최근 주문</h2>
        <p>주문 내역이 없습니다.</p>
      </div>
    );
  }

  return (
    <div>
      <h2>최근 주문</h2>

      <table>
        <thead>
          <tr>
            <th>주문번호</th>
            <th>주문자</th>
            <th>총액</th>
            <th>주문 상태</th>
            <th>주문일시</th>
          </tr>
        </thead>

        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>{order.id}</td>
              <td>{order.member_name}</td>
              <td>{order.total_price.toLocaleString('ko-KR')}원</td>
              <td>{order.status}</td>
              <td>
                {order.created_at.toLocaleString('ko-KR', {
                  timeZone: 'Asia/Seoul',
                })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
