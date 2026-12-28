/**
 * [페이지 역할]
 * 관리자 주문 관리 화면 (/admin/orders)
 * - DB에서 주문 목록을 불러와 표로 보여주고, URL 쿼리(?status=...&sort=...&from=...&to=...&q=...&orderId=...)로
 *   상태별 탭 필터(건수 포함), 정렬, 날짜 범위 필터, 주문번호·회원명 검색, 전체 초기화, 목록 옆 주문 상세 패널을 제공한다.
 * - 서버 컴포넌트이므로 DB 조회 함수(getOrders, getOrderStatusCounts)를 직접 await로 호출한다.
 */
import Button from "@/components/ui/Button";
import { getOrders, getOrderStatusCounts } from "@/lib/order";
import {
  Order,
  ORDER_STATUS_LABEL,
  OrderStatus,
  parseOrderSort,
} from "@/types/order";
import OrderDetail from "@/components/admin/OrderDetail";
import OrderSortSelect from "@/components/admin/OrderSortSelect";
import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import ResetLink from "@/components/admin/ResetLink";
import { redirect } from "next/navigation";
import { isAdminLoggedIn } from "@/lib/dal";
import { paginate } from "@/lib/paginate";
import Table, { type TableColumn } from "@/components/ui/Table";
import Card from "@/components/ui/Card";
import { SearchIcon } from "@/components/ui/Icons";
import Input from "@/components/ui/Input";
import OrderStatusForm from "@/components/admin/OrderStatusForm";
import Paging from "@/components/layout/Paging";

// 상태별 필터 탭 (status가 없으면 전체)
const STATUS_TABS: { label: string; status?: OrderStatus }[] = [
  { label: "전체" },
  { label: "주문 접수", status: "paid" },
  { label: "제조 중", status: "preparing" },
  { label: "픽업 대기", status: "ready" },
  { label: "픽업 완료", status: "picked_up" },
  { label: "주문 취소", status: "cancelled" },
];

export default async function AdminOrderPage({
  searchParams,
}: PageProps<"/admin/orders">) {
  // 관리자 인증 가드: 쿠키로 로그인 여부를 확인하고, 미로그인 시 관리자 로그인 페이지로 리다이렉트
  const loggedIn = await isAdminLoggedIn();
  if (!loggedIn) {
    redirect("/admin/login");
  }
  // URL 쿼리(?status=paid&sort=latest&from=2026-12-01&to=2026-12-21&q=김철수 등)에서 필터·정렬 값들을 꺼낸다.
  // 모든 조건을 URL에 두어 새로고침·페이지 이동 시에도 선택한 탭과 정렬·검색 조건이 유지되도록 한다.
  const { status, sort, q, from, to, orderId, page } = await searchParams;

  // searchParams 값은 string | string[] | undefined 타입이므로
  // 문자열일 때만 앞뒤 공백을 제거(.trim())하고, 없으면 빈 문자열("")로 안전하게 초기화한다.
  const keyword = typeof q === "string" ? q.trim() : "";
  const fromDate = typeof from === "string" ? from.trim() : "";
  const toDate = typeof to === "string" ? to.trim() : "";

  // 사용자가 주소창에 임의의 문자열(?status=asdf, ?sort=asdf)을 입력할 수 있으므로
  // 허용된 값인지 검사한 뒤, 아니면 기본값(전체 조회 / 최신순)으로 처리한다.
  const validStatus =
    typeof status === "string" && status in ORDER_STATUS_LABEL
      ? (status as OrderStatus)
      : undefined;
  const validSort = parseOrderSort(sort);

  // 주문 목록(+ 음료 품목)과 상태별 전체 건수를 병렬로 조회
  const [orders, statusCounts] = await Promise.all([
    getOrders(validStatus, validSort),
    getOrderStatusCounts(),
  ]);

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

  // 필터링된 주문 중 현재 페이지에 보여줄 주문만 추출
  const { pagedItems, paging } = paginate(filterOrders, page);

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
      // 총 결제 금액 열 (천 단위 콤마 + 원 단위 표기)
      key: "total_price",
      header: "결제 금액",
      render: (m) => `${m.total_price.toLocaleString("ko-KR")}원`,
      className: "tabular-nums",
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
      // 주문 상세 패널을 열기 위한 상세 버튼 열 (?orderId=주문번호 쿼리 전달)
      key: "detail",
      header: "",
      render: (m) => (
        <Link href={buildOrdersUrl({ orderId: m.id })} scroll={false}>
          <Button size="xs" variant="primary">
            상세
          </Button>
        </Link>
      ),
      className: "text-center",
    },
  ];

  // 상세 패널이 열리면 테이블의 메뉴·결제 금액 숨김
  const visibleColumns = selectedOrder
    ? columns.filter((c) => c.key !== "options" && c.key !== "total_price")
    : columns;

  /**
   * 현재 적용된 필터(status, sort, q, from, to)와 페이지 번호(page)를 유지한 채
   * page 또는 orderId만 교체한 새 URL을 생성하는 도우미 함수.
   * - 2페이지에서 상세 버튼을 눌러도 1페이지로 초기화되지 않도록 하기 위해 사용한다.
   */
  function buildOrdersUrl(next: { page?: number; orderId?: number }) {
    const params = new URLSearchParams();
    if (validStatus) params.set("status", validStatus);
    if (validSort !== "latest") params.set("sort", validSort);
    if (keyword) params.set("q", keyword);
    if (fromDate) params.set("from", fromDate);
    if (toDate) params.set("to", toDate);

    // 새 페이지 번호가 전달되면 그 값을, 아니면 현재 페이지 번호를 유지 (1페이지는 쿼리 생략)
    const targetPage = next.page ?? paging.pageNo;
    if (targetPage > 1) params.set("page", String(targetPage));
    if (next.orderId) params.set("orderId", String(next.orderId));

    const query = params.toString();
    return query ? `/admin/orders?${query}` : "/admin/orders";
  }

  // 상태 필터 탭 이동 시 현재 검색·날짜·정렬 조건은 유지하고 status만 바꾸는 URL 생성 함수
  // - 탭 전환 시 page와 orderId는 의도적으로 제외해 항상 1페이지부터 새로 보여준다.
  function buildStatusTabUrl(nextStatus?: OrderStatus) {
    const params = new URLSearchParams();
    if (nextStatus) params.set("status", nextStatus);
    if (validSort !== "latest") params.set("sort", validSort);
    if (keyword) params.set("q", keyword);
    if (fromDate) params.set("from", fromDate);
    if (toDate) params.set("to", toDate);

    // 쿼리 파라미터가 하나도 없으면 깔끔하게 "/admin/orders"만 반환한다.
    const query = params.toString();
    return query ? `/admin/orders?${query}` : "/admin/orders";
  }

  // hasSearchCondition: 목록이 비었을 때 "검색 결과 없음" vs "등록된 주문 없음" 문구를 구분하는 기준
  const hasSearchCondition = Boolean(validStatus || keyword || fromDate || toDate);
  // hasActiveFilter: 정렬 변경까지 포함해 기본 상태와 달라졌을 때 "초기화" 버튼을 노출하는 기준
  const hasActiveFilter = hasSearchCondition || validSort !== "latest";

  return (
    <>
      <PageHeader title="주문 관리" />
      <section>
        {/* 상태별 필터 탭: Link로 URL 쿼리를 바꿔 서버 컴포넌트가 해당 상태만 다시 조회하도록 한다 */}
        <Card className="mb-4">
          <nav className="flex flex-wrap gap-2">
            {STATUS_TABS.map((tab) => {
              const isActive = tab.status === validStatus;
              const count = tab.status
                ? statusCounts[tab.status]
                : statusCounts.all;
              return (
                <Link
                  key={tab.label}
                  href={buildStatusTabUrl(tab.status)}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Button size="sm" variant={isActive ? "primary" : "secondary"}>
                    {tab.label} ({count.toLocaleString("ko-KR")})
                  </Button>
                </Link>
              );
            })}
          </nav>

          {/* 날짜 범위·검색어·정렬 폼: method="GET"으로 제출해 URL 쿼리를 갱신한다 */}
          <form
            key={`${validStatus ?? "all"}|${keyword}|${fromDate}|${toDate}|${validSort}`} // 초기화하면 입력값도 함께 비우기
            action="/admin/orders"
            method="GET"
            className="mt-3 flex flex-wrap items-center gap-2"
          >
            {/* 현재 선택된 상태 탭이 있을 때 검색·정렬해도 status 쿼리가 사라지지 않도록 hidden input으로 함께 전송 */}
            {validStatus && (
              <input type="hidden" name="status" value={validStatus} />
            )}
            {/* 조회 시작일 ~ 종료일 (defaultValue로 검색 후에도 선택한 날짜를 입력창에 유지) */}
            <Input
              type="date"
              name="from"
              aria-label="조회 시작일"
              defaultValue={fromDate}
              className="w-40 shrink-0"
            />
            <span className="text-[#5E6472]">~</span>
            <Input
              type="date"
              name="to"
              aria-label="조회 종료일"
              defaultValue={toDate}
              className="w-40 shrink-0"
            />
            {/* 주문번호 또는 회원명 검색어 입력창 (좁은 화면에서 정렬 셀렉트가 줄바꿈될 수 있도록 min-w-48 부여) */}
            <Input
              type="search"
              name="q"
              aria-label="주문 검색"
              icon={<SearchIcon size={18} />}
              defaultValue={keyword}
              placeholder="주문번호 / 회원명 검색"
              className="min-w-48 flex-1"
            />

            {/* 값 변경 시 즉시 폼을 제출해 URL의 sort 쿼리를 갱신하는 정렬 셀렉트박스 */}
            <OrderSortSelect sort={validSort} />

            <Button size="md" type="submit">
              검색
            </Button>
            {/* 적용된 상태·날짜·검색어·정렬 조건을 한 번에 비우고 기본 화면(/admin/orders)으로 복귀 */}
            {hasActiveFilter && <ResetLink href="/admin/orders" />}
          </form>
        </Card>

        {/* 목록 + 상세 좌우 분할 */}
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
          <div className="min-w-0 xl:flex-1">
            {/* 현재 상태·검색·날짜 필터가 모두 반영된 총 주문 건수 표시 (tabular-nums로 숫자 폭 고정) */}
            <div className="mb-2 flex items-center justify-between text-sm text-[#5E6472]">
              <p>
                총{" "}
                <span className="font-semibold text-[#151821] tabular-nums">
                  {filterOrders.length.toLocaleString("ko-KR")}
                </span>
                건
              </p>
            </div>

            {/* 팀 공용 Table 컴포넌트에 columns와 현재 페이지 구간(pagedItems) 전달 */}
            {/* 필터·검색 조건 유무에 따라 빈 결과 안내 문구를 다르게 표시 */}
            <Table
              columns={visibleColumns}
              data={pagedItems}
              rowKey={(m) => m.id}
              emptyMessage={
                hasSearchCondition
                  ? "검색 조건에 맞는 주문이 없습니다."
                  : "등록된 주문이 없습니다."
              }
              rowClassName={(m) => (m.id === selectedOrder?.id ? "bg-blue-50" : "")}
            />

            {/* 페이지네이션 버튼 목록: 현재 페이지는 primary(강조), 나머지는 secondary로 표시 */}
            <Paging {...paging} resetParams={["orderId"]} />
          </div>

          {/* 선택된 주문 상세 */}
          {selectedOrder && (
            <aside
              aria-label="주문 상세"
              className="xl:sticky xl:top-6 xl:w-90 xl:shrink-0"
            >
              <OrderDetail order={selectedOrder} closeHref={buildOrdersUrl({})} />
            </aside>
          )}
        </div>
      </section>
    </>
  );
}
