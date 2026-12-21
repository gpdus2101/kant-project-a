/**
 * [페이지 역할]
 * 관리자 주문 관리 화면 (/admin/orders)
 * - DB에서 주문 목록을 불러와 표로 보여주고, URL 쿼리(?status=...)로 상태별 필터링을 제공한다.
 * - 서버 컴포넌트이므로 DB 조회 함수(getOrders)를 직접 await로 호출한다.
 */
import { getOrders } from "@/lib/order";
import { ORDER_STATUS_LABEL, OrderStatus } from "@/types/order";
import Link from "next/link";

export default async function AdminDashboardOrderPage({
  searchParams,
}: PageProps<"/admin/orders">) {
  // URL 쿼리(?status=paid 등)에서 status 값을 꺼낸다. 쿼리가 없으면 undefined.
  // 필터 상태를 URL에 두어 새로고침해도 선택한 탭이 유지되도록 한다.
  const { status } = await searchParams;

  // 사용자가 주소창에 임의의 문자열(?status=asdf)을 입력할 수 있으므로
  // 허용된 5개 OrderStatus 중 하나인지 검사한 뒤, 아니면 undefined(전체 조회)로 처리한다.
  const validStatus =
    typeof status === "string" && status in ORDER_STATUS_LABEL
      ? (status as OrderStatus)
      : undefined;

  // 검증된 상태값으로 DB에서 주문 목록(+ 음료 품목) 조회
  const orders = await getOrders(validStatus);

  return (
    <section>
      {/* 상태별 필터 탭: Link로 URL 쿼리를 바꿔 서버 컴포넌트가 해당 상태만 다시 조회하도록 한다 */}
      <nav>
        <Link href="/admin/orders">전체</Link>
        <Link href="/admin/orders?status=paid">주문 접수</Link>
        <Link href="/admin/orders?status=preparing">제조 중</Link>
        <Link href="/admin/orders?status=ready">픽업 대기</Link>
        <Link href="/admin/orders?status=picked_up">픽업 완료</Link>
        <Link href="/admin/orders?status=cancelled">주문 취소</Link>
      </nav>

      {/* 주문 내역 목록 테이블 */}
      <table>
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
              {/* 주문일시: Date 객체는 JSX에 직접 출력할 수 없어 한국 시간 문자열로 변환 */}
              <td>{order.created_at.toLocaleString("ko-KR")}</td>
              {/* 주문자명 */}
              <td>{order.recipient_name}</td>
              {/* 대표 메뉴 및 옵션 요약: 품목 수에 따라 0건("-"), 1건(메뉴명), 2건 이상(첫 메뉴 + 옵션 + "외 N건")으로 분기 표시 */}
              <td>
                {order.items.length === 0
                  ? "-"
                  : order.items.length === 1
                    ? order.items[0].name
                    : `${order.items[0].name} ${order.items[0].options.join(" ")} 외 ${order.items.length - 1}건 `}
              </td>
              {/* 결제 금액: 천 단위 콤마 포맷 적용 */}
              <td>₩{order.total_price.toLocaleString()}</td>
              {/* 주문 상태: DB의 영문 코드를 한글 라벨로 변환하여 표시 */}
              <td>{ORDER_STATUS_LABEL[order.status]}</td>
              {/* 상세 화면 이동 버튼 */}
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
