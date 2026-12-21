// 관리자가 주문번호·주문자·대표 메뉴·총액·상태·주문일시를 조회하고 주문 상태별 필터 및 상세 이동을 제공하는 화면이다.

import { getOrders } from "@/lib/order";
import { ORDER_STATUS_LABEL, OrderStatus } from "@/types/order";
import Link from "next/link";

// getOder로 db에서 주문 목록 받아오고 나타내기
export default async function AdminDashboardOrderPage({
  searchParams,
}: PageProps<"/admin/orders">) {
  // {searchParams,}: PageProps<"/admin/dashboard/orders"> URL의 ?status=... 쿼리 값을 받아오는 Next.js 페이지 매개변수
  const { status } = await searchParams; // URL 쿼리에서 status 값만 꺼내기(쿼리가 없으면 undifined)

  // URL 에서 받아온 status 값이 유효한 OrderStatus(5개)인지 검사하고, 아니면 undefined(전체 조회)로 처리
  const validStatus =
    typeof status === "string" && status in ORDER_STATUS_LABEL
      ? (status as OrderStatus)
      : undefined;
  const orders = await getOrders(validStatus);
  return (
    <section>
      <nav>
        {/* 상태 별 필터 네비게이션 */}
        <Link href="/admin/orders">전체</Link>
        <Link href="/admin/orders?status=paid">주문 접수</Link>
        <Link href="/admin/orders?status=preparing">제조 중</Link>
        <Link href="/admin/orders?status=ready">픽업 대기</Link>
        <Link href="/admin/orders?status=picked_up">픽업 완료</Link>
        <Link href="/admin/orders?status=cancelled">주문 취소</Link>
      </nav>
      <table>
        {/* 주문 내역 목록 리스트 테이블 */}
        <thead>
          <tr>
            <th>주문번호</th>
            <th>주문일시</th>
            <th>주문자명</th>
            <th>메뉴 / 옵션</th>
            <th>결제 금액</th>
            <th>상태 변경</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              {/* 주문 번호 */}
              <td>{order.id}</td>
              {/* 주문일시 */}
              <td>{order.created_at.toLocaleString("ko-KR")}</td>
              {/* 주문자명 */}
              <td>{order.recipient_name}</td>
              {/* 메뉴 옵션 데이터 추가 해야함 */}
              {/* 결제 금액 */}
              <td>₩{order.total_price.toLocaleString()}</td>
              {/* 상태 변경 */}
              <td>{ORDER_STATUS_LABEL[order.status]}</td>
              {/* 상세 화면 활성화 버튼 */}
              <td>
                <Link href={`/admin/orders/${order.id}`}>상세</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
