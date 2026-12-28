/**
 * [페이지 역할]
 * 모의 결제 완료 후 이동하는 주문 완료 페이지 (/checkout/complete?orderId=...)
 * - 로그인 여부와 본인 소유 주문 여부를 서버에서 검증한다. (타인 주문·없는 주문·잘못된 ID는 모두 404 처리)
 * - 주문번호, 픽업 상태 배지(OrderStatusBadge), 주문 품목(OrderItemList), 총 결제 금액 및 이동 링크를 표시한다.
 */
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUserId } from "@/lib/auth";
import { getMyOrderDetail } from "@/lib/mypage";
import { parsePositiveIntId } from "@/lib/utils";
import OrderStatusBadge from "@/components/order/OrderStatusBadge";
import OrderItemList from "@/components/order/OrderItemList";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Loading from "@/components/ui/Loading";

// Next.js 16에서 searchParams는 Promise 형태로 전달되며, 중복 쿼리(?orderId=1&orderId=2)는 string[]로 들어올 수 있다.
type CompleteSearchParams = Promise<{
  orderId?: string | string[];
}>;

/**
 * [겉껍데기 컴포넌트]
 * - cacheComponents: true 설정에 맞춰 세션·searchParams·DB 조회를 담당하는 OrderCompleteSection을 <Suspense>로 감싼다.
 */
export default function ShopCheckoutCompletePage({
  searchParams,
}: {
  searchParams: CompleteSearchParams;
}) {
  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-6">
      <Suspense fallback={<Loading message="주문 정보를 불러오는 중입니다." />}>
        <OrderCompleteSection searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

/**
 * [동적 데이터 조회 및 렌더링 서버 컴포넌트]
 * - 로그인 검증 → ?orderId 유효성 검사 → 본인 소유 주문 상세 조회 → 주문 완료 화면 출력
 */
async function OrderCompleteSection({
  searchParams,
}: {
  searchParams: CompleteSearchParams;
}) {
  // 1. 로그인 확인 (비로그인이면 /login 자동 리다이렉트)
  const memberId = await requireUserId();

  // 2. ?orderId 쿼리 검증 (문자·음수·0·배열·int4 범위 초과 시 DB 조회 전에 404 차단)
  const params = await searchParams;
  const orderId = parsePositiveIntId(params.orderId);
  if (!orderId) notFound();

  // 3. 본인 소유 주문 상세 조회: getMyOrderDetail 내부의 WHERE id = $1 AND member_id = $2 조건으로
  // 없는 주문과 타인 주문을 한 번에 null로 걸러 404 처리한다.
  const order = await getMyOrderDetail(memberId, orderId);
  if (!order) notFound();

  return (
    <div className="flex flex-col gap-4">
      {/* 주문 완료 안내 카드 (완료 아이콘, 주문번호, 상태 배지, 한국 시간 기준 주문 일시) */}
      <Card className="flex flex-col items-center gap-3 py-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <svg
            width={24}
            height={24}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-[#151821]">
          주문이 완료되었습니다
        </h1>

        {/* 공용 OrderStatusBadge로 DB 영문 상태 코드("paid")를 한글 배지("주문 접수")로 표시 */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-[#5E6472]">
            주문번호 #{order.id}
          </span>
          <OrderStatusBadge status={order.status} />
        </div>

        {/* 서버 타임존(UTC 등)과 무관하게 한국 시간(Asia/Seoul)으로 고정 표시 */}
        <p className="text-xs text-[#5E6472]">
          {order.created_at.toLocaleString("ko-KR", {
            timeZone: "Asia/Seoul",
          })}
        </p>
      </Card>

      {/* 주문 품목 목록 (공용 OrderItemList 재사용) */}
      <Card className="flex flex-col gap-4">
        <h2 className="text-base font-bold text-[#151821]">주문 상품</h2>
        <OrderItemList items={order.items} />
      </Card>

      {/* 총 결제 금액 요약 */}
      <Card className="flex items-center justify-between">
        <h2 className="text-base font-bold text-[#151821]">총 결제 금액</h2>
        <p className="text-xl font-bold text-(--color-main) tabular-nums">
          ₩{order.total_price.toLocaleString("ko-KR")}
        </p>
      </Card>

      {/* 후속 이동 링크: 마이페이지 주문 내역 / 메뉴 목록 */}
      <div className="flex justify-center gap-3 pt-2">
        <Link href="/mypage/orders">
          <Button variant="primary" size="md">
            주문 내역 보기
          </Button>
        </Link>
        <Link href="/menu">
          <Button variant="secondary" size="md">
            메뉴 더 보기
          </Button>
        </Link>
      </div>
    </div>
  );
}
