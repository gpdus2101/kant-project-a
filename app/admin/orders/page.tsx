/**
 * [페이지 역할]
 * 관리자 주문 관리 화면 (/admin/orders)
 * - DB에서 주문 목록을 불러와 표로 보여주고, URL 쿼리(?status=...&from=...&to=...&q=...&orderId=...)로
 *   상태별 탭 필터, 날짜 범위 필터, 주문번호·회원명 검색, 하단 주문 상세 패널을 제공한다.
 * - 서버 컴포넌트이므로 DB 조회 함수(getOrders)를 직접 await로 호출한다.
 */
import { getOrders } from "@/lib/order";
import { ORDER_STATUS_LABEL, OrderStatus } from "@/types/order";
import OrderDetail from "@/components/admin/OrderDetail";
import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import { redirect } from "next/navigation";
import { isAdminLoggedIn } from "@/lib/dal";

export default async function AdminDashboardOrderPage({
  searchParams,
}: PageProps<"/admin/orders">) {
  // 관리자 로그인 확인용
  const loggedIn = await isAdminLoggedIn();
  if (!loggedIn) {
    redirect("/admin/login");
  }
  // URL 쿼리(?status=paid&from=2026-12-01&to=2026-12-21&q=김철수 등)에서 필터 값들을 꺼낸다.
  // 모든 필터 조건을 URL에 두어 새로고침해도 선택한 탭과 검색 조건이 유지되도록 한다.
  const { status, q, from, to, orderId } = await searchParams;

  // searchParams 값은 string | string[] | undefined 타입이므로
  // 문자열일 때만 앞뒤 공백을 제거(.trim())하고, 없으면 빈 문자열("")로 안전하게 초기화한다.
  const keyword = typeof q === "string" ? q.trim() : "";
  const fromDate = typeof from === "string" ? from.trim() : "";
  const toDate = typeof to === "string" ? to.trim() : "";

  // 사용자가 주소창에 임의의 문자열(?status=asdf)을 입력할 수 있으므로
  // 허용된 5개 OrderStatus 중 하나인지 검사한 뒤, 아니면 undefined(전체 조회)로 처리한다.
  const validStatus =
    typeof status === "string" && status in ORDER_STATUS_LABEL
      ? (status as OrderStatus)
      : undefined;

  // 검증된 상태값으로 DB에서 주문 목록(+ 음료 품목) 조회
  const orders = await getOrders(validStatus);

  // URL 쿼리(?orderId=3 등)로 선택된 주문이 있으면 orders에서 해당 주문 1건을 찾아 하단 상세 패널에 넘긴다.
  // URL 값은 문자열이므로 Number(orderId)로 숫자로 변환해 order.id와 비교한다. (없거나 못 찾으면 undefined)
  const selectedOrder = orderId
    ? orders.find((order) => order.id === Number(orderId))
    : undefined;

  // 검색어(주문번호·회원명)와 날짜 범위(시작일~종료일)를 모두 만족하는 주문만 필터링
  const filterOrders = orders.filter((order) => {
    // 주문 일시(Date)를 한국 시간 기준 "YYYY-MM-DD" 문자열로 변환하여 input[type="date"] 값과 직접 비교한다.
    const orderDate = order.created_at.toLocaleDateString("sv-SE", {
      timeZone: "Asia/Seoul",
    });

    // 검색어가 비어 있거나, 주문자명 또는 주문번호에 검색어가 포함되면 통과
    const matchesKeyword =
      !keyword ||
      order.recipient_name.includes(keyword) ||
      String(order.id).includes(keyword);

    // 시작일이 비어 있거나, 주문 날짜가 시작일 이상이면 통과
    const matchesFrom = !fromDate || orderDate >= fromDate;

    // 종료일이 비어 있거나, 주문 날짜가 종료일 이하이면 통과
    const matchesTo = !toDate || orderDate <= toDate;

    // 3가지 조건을 모두 만족하는 주문만 최종 목록에 남긴다.
    return matchesKeyword && matchesFrom && matchesTo;
  });

  return (
    <>
      <PageHeader title="주문 관리" />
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

        {/* 날짜 범위 및 주문번호·회원명 검색 폼: method="GET"으로 제출해 URL 쿼리를 갱신한다 */}
        <form action="/admin/orders" method="GET">
          {/* 현재 선택된 상태 탭이 있을 때 검색해도 status 쿼리가 사라지지 않도록 hidden input으로 함께 전송 */}
          {validStatus && (
            <input type="hidden" name="status" value={validStatus} />
          )}
          {/* 조회 시작일 ~ 종료일 (defaultValue로 검색 후에도 선택한 날짜를 입력창에 유지) */}
          <input type="date" name="from" defaultValue={fromDate} />
          <input type="date" name="to" defaultValue={toDate} />
          {/* 주문번호 또는 회원명 검색어 입력창 */}
          <input
            type="text"
            name="q"
            defaultValue={keyword}
            placeholder="주문번호 / 회원명 검색"
          />
          <button type="submit">검색</button>
        </form>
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
            {filterOrders.map((order) => (
              <tr key={order.id}>
                {/* 주문 번호 */}
                <td>{order.id}</td>
                {/* 주문일시: Date 객체는 JSX에 직접 출력할 수 없어 한국 시간 문자열로 변환 */}
                <td>{order.created_at.toLocaleString("ko-KR")}</td>
                {/* 주문자명 */}
                <td>{order.recipient_name}</td>
                {/* 대표 메뉴·옵션·수량 요약: 품목 수에 따라 0건("-"), 1건(메뉴명·옵션·수량), 2건 이상(첫 품목 + "외 N건")으로 분기 표시 */}
                <td>
                  {order.items.length === 0
                    ? "-"
                    : order.items.length === 1
                      ? `${order.items[0].name} ${order.items[0].options.join(" ")} x ${order.items[0].quantity}`
                      : `${order.items[0].name} ${order.items[0].options.join(" ")} x ${order.items[0].quantity} 외 ${order.items.length - 1}건 `}
                </td>
                {/* 결제 금액: 천 단위 콤마 포맷 적용 */}
                <td>₩{order.total_price.toLocaleString()}</td>
                {/* 주문 상태: DB의 영문 코드를 한글 라벨로 변환하여 표시 */}
                <td>{ORDER_STATUS_LABEL[order.status]}</td>
                {/* 하단 주문 상세 패널을 열기 위한 링크 (같은 페이지에 ?orderId=주문번호 쿼리 전달) */}
                <td>
                  <Link href={`/admin/orders?orderId=${order.id}`}>상세</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* 선택된 주문(selectedOrder)이 있을 때만 목록 하단에 주문 상세 패널을 조건부 렌더링 */}
        {selectedOrder && <OrderDetail order={selectedOrder} />}
      </section>
    </>
  );
}
