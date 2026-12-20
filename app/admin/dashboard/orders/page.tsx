// 관리자가 주문번호·주문자·대표 메뉴·총액·상태·주문일시를 조회하고 주문 상태별 필터 및 상세 이동을 제공하는 화면이다.

import { getOrders } from "@/lib/order";
import { ORDER_STATUS_LABEL } from "@/types/order";
import Link from "next/link";

// getOder로 db에서 주문 목록 받아오고 나타내기
export default async function AdminDashboardOrderPage() {
  const orders = await getOrders();
  return (
    <section>
      <div>
        <table>
          <thead>
            <tr>
              <th>주문번호</th>
              <th>주문일시</th>
              <th>주문자명</th>
              {/* <th>메뉴 / 옵션</th> */}
              <th>결제 금액</th>
              <th>상태 변경</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>{order.id}</td> {/* 주문 번호 */}
                <td>{order.created_at.toLocaleString("ko-KR")}</td>{" "}
                {/* 주문일시 */}
                <td>{order.recipient_name}</td> {/* 주문자명 */}
                {/* 메뉴 옵션 데이터 추가 해야함 */}
                <td>₩{order.total_price.toLocaleString()}</td> {/* 결제 금액 */}
                <td>{ORDER_STATUS_LABEL[order.status]}</td> {/* 상태 변경 */}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
