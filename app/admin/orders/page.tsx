/**
 * [페이지 역할]
 * 관리자 주문 관리 화면 (/admin/orders)
 * - DB에서 주문 목록을 불러와 표로 보여주고, URL 쿼리(?status=...&from=...&to=...&q=...&orderId=...)로
 *   상태별 탭 필터, 날짜 범위 필터, 주문번호·회원명 검색, 하단 주문 상세 패널을 제공한다.
 * - 서버 컴포넌트이므로 DB 조회 함수(getOrders)를 직접 await로 호출한다.
 */
import Button from "@/components/ui/Button";
import { getOrders } from "@/lib/order";
import { Order, ORDER_STATUS_LABEL, OrderStatus } from "@/types/order";
import OrderDetail from "@/components/admin/OrderDetail";
import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import { redirect } from "next/navigation";
import { isAdminLoggedIn } from "@/lib/dal";
import Table, { type TableColumn } from "@/components/ui/Table";
import Card from "@/components/ui/Card";
import OrderStatusForm from "@/components/admin/OrderStatusForm";

export default async function AdminOrderPage({
  searchParams,
}: PageProps<"/admin/orders">) {
  // 관리자 인증 가드: 쿠키로 로그인 여부를 확인하고, 미로그인 시 관리자 로그인 페이지로 리다이렉트
  const loggedIn = await isAdminLoggedIn();
  if (!loggedIn) {
    redirect("/admin/login");
  }
  // URL 쿼리(?status=paid&from=2026-12-01&to=2026-12-21&q=김철수 등)에서 필터 값들을 꺼낸다.
  // 모든 필터 조건을 URL에 두어 새로고침해도 선택한 탭과 검색 조건이 유지되도록 한다.
  const { status, q, from, to, orderId, page } = await searchParams;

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

  // --- 페이지네이션 계산 ---
  // 한 페이지당 표시할 주문 개수
  const PAGE_SIZE = 5;

  // 전체 페이지 수 (소수점 올림으로 마지막 페이지까지 포함)
  const totalPages = Math.ceil(filterOrders.length / PAGE_SIZE);

  // URL의 page 쿼리가 없거나 0 이하·문자열 등 잘못된 값이면 안전하게 1페이지로 보정
  const currentPage = Math.max(1, Number(page) || 1);

  // 현재 페이지에서 잘라낼 배열의 시작 인덱스 (1페이지 → 0, 2페이지 → 5)
  const startIndex = (currentPage - 1) * PAGE_SIZE;

  // 필터링된 주문 중 현재 페이지에 해당하는 구간만 slice로 추출해 Table에 전달
  const pagedOrders = filterOrders.slice(startIndex, startIndex + PAGE_SIZE);

  // 하단 페이지 번호 버튼 렌더링용 배열 생성 (예: totalPages=2 → [1, 2])
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  /**
   * 공용 <Table> 컴포넌트에 전달할 주문 목록 컬럼 정의 (TableColumn<Order>[])
   * - 각 객체 1개가 표의 세로 열 1개를 담당하며, render 함수로 셀에 표시할 값을 반환한다.
   */
  const columns: TableColumn<Order>[] = [
    {
      // 주문 고유 번호 열
      key: "id",
      header: "주문번호",
      render: (m) => m.id,
    },
    {
      // 주문 일시 열: Date 객체를 한국 날짜/시간 문자열로 변환
      key: "created_at",
      header: "주문일시",
      render: (m) => m.created_at.toLocaleString("ko-KR"),
    },
    {
      // 주문자(수령인) 이름 열
      key: "recipient_name",
      header: "주문자명",
      render: (m) => m.recipient_name,
    },
    {
      // 대표 메뉴·옵션·수량 요약 열: 품목 수(0건 / 1건 / 2건 이상)에 따라 분기 표시
      key: "options",
      header: "메뉴 · 옵션 ",
      render: (m) => {
        return m.items.length === 0
          ? "-"
          : m.items.length === 1
            ? `${m.items[0].name} ${m.items[0].options.join(" ")} x ${m.items[0].quantity}`
            : `${m.items[0].name} ${m.items[0].options.join(" ")} x ${m.items[0].quantity} 외 ${m.items.length - 1}건`;
      },
    },
    {
      // 총 결제 금액 열
      key: "total_price",
      header: "결제 금액",
      render: (m) => m.total_price,
    },
    {
      // 주문 상태 열: DB 영문 상태 코드를 한글 라벨로 변환하여 표시
      key: "status",
      header: "상태 변경 (현재 → 다음 단계)",
      render: (m) => (
        <OrderStatusForm
          key={`${m.id}-${m.status}`}
          orderId={m.id}
          currentStatus={m.status}
        />
      ),
    },
    {
      // 하단 주문 상세 패널을 열기 위한 상세 버튼 열 (?orderId=주문번호 쿼리 전달)
      key: "detail",
      header: "",
      render: (m) => (
        <Link href={buildOrdersUrl({ orderId: m.id })}>
          <Button size="xs" variant="primary">
            상세
          </Button>
        </Link>
      ),
      className: "text-center",
    },
  ];

  /**
   * 현재 적용된 필터(status, q, from, to)와 페이지 번호(page)를 유지한 채
   * page 또는 orderId만 교체한 새 URL을 생성하는 도우미 함수.
   * - 2페이지에서 상세 버튼을 눌러도 1페이지로 초기화되지 않도록 하기 위해 사용한다.
   */
  function buildOrdersUrl(next: { page?: number; orderId?: number }) {
    const params = new URLSearchParams();
    if (validStatus) params.set("status", validStatus);
    if (keyword) params.set("q", keyword);
    if (fromDate) params.set("from", fromDate);
    if (toDate) params.set("to", toDate);

    // 새 페이지 번호가 전달되면 그 값을, 아니면 현재 페이지 번호를 유지 (1페이지는 쿼리 생략)
    const targetPage = next.page ?? currentPage;
    if (targetPage > 1) params.set("page", String(targetPage));
    if (next.orderId) params.set("orderId", String(next.orderId));

    return `/admin/orders?${params.toString()}`;
  }

  return (
    <>
      <PageHeader title="주문 관리" />
      <section className="space-y-4">
        {/* 상태별 필터 탭: Link로 URL 쿼리를 바꿔 서버 컴포넌트가 해당 상태만 다시 조회하도록 한다 */}
        <Card>
          <nav className="flex flex-wrap gap-2">
            <Link href="/admin/orders">
              <Button size="sm">전체</Button>
            </Link>
            <Link href="/admin/orders?status=paid">
              <Button size="sm">주문 접수</Button>
            </Link>
            <Link href="/admin/orders?status=preparing">
              <Button size="sm">제조 중</Button>
            </Link>
            <Link href="/admin/orders?status=ready">
              <Button size="sm">픽업 대기</Button>
            </Link>
            <Link href="/admin/orders?status=picked_up">
              <Button size="sm">픽업 완료</Button>
            </Link>
            <Link href="/admin/orders?status=cancelled">
              <Button size="sm">주문 취소</Button>
            </Link>
          </nav>

          {/* 날짜 범위 및 주문번호·회원명 검색 폼: method="GET"으로 제출해 URL 쿼리를 갱신한다 */}
          <form
            action="/admin/orders"
            method="GET"
            className="mt-3 flex items-center gap-2"
          >
            {/* 현재 선택된 상태 탭이 있을 때 검색해도 status 쿼리가 사라지지 않도록 hidden input으로 함께 전송 */}
            <div className="p-2 rounded-lg border border-gray-200 bg-white">
              {validStatus && (
                <input
                  type="hidden"
                  name="status"
                  value={validStatus}
                  className="text-sm"
                />
              )}
              {/* 조회 시작일 ~ 종료일 (defaultValue로 검색 후에도 선택한 날짜를 입력창에 유지) */}
              <input
                type="date"
                name="from"
                defaultValue={fromDate}
                className="text-sm"
              />
              <input
                type="date"
                name="to"
                defaultValue={toDate}
                className="text-sm"
              />
            </div>
            {/* 주문번호 또는 회원명 검색어 입력창 */}
            <div className="p-2 rounded-lg border border-gray-200 bg-white flex flex-1">
              <input
                type="text"
                name="q"
                defaultValue={keyword}
                placeholder="주문번호 / 회원명 검색"
                className="w-full outline-none text-sm"
              />
            </div>

            <Button size="md" type="submit">
              검색
            </Button>
          </form>
        </Card>
        {/* 팀 공용 Table 컴포넌트에 columns와 현재 페이지 구간(pagedOrders) 전달 */}
        <Table
          columns={columns}
          data={pagedOrders}
          rowKey={(m) => m.id}
          emptyMessage="등록된 주문이 없습니다."
        />

        {/* 페이지네이션 버튼 목록: 현재 페이지는 primary(강조), 나머지는 secondary로 표시 */}
        <nav className="flex justify-center gap-2">
          {pageNumbers.map((pageNum) => (
            <Link key={pageNum} href={buildOrdersUrl({ page: pageNum })}>
              <Button
                size="md"
                variant={pageNum === currentPage ? "primary" : "secondary"}
              >
                {pageNum}
              </Button>
            </Link>
          ))}
        </nav>
        {/* 선택된 주문(selectedOrder)이 있을 때만 목록 하단에 주문 상세 패널을 조건부 렌더링 */}
        {selectedOrder && <OrderDetail order={selectedOrder} />}
      </section>
    </>
  );
}
