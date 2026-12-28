/**
 * [컴포넌트 역할]
 * 장바구니 우측의 결제 예정 금액 요약 카드.
 * - 체크박스로 선택된 항목 기준으로 집계된 메뉴 금액·옵션 추가 금액·쿠폰 할인(-₩0)·총 결제 금액을 표시한다.
 * - "주문하기 (N)" 버튼 클릭 시 선택된 장바구니 ID 목록을 /checkout?items=1,3 형태로 전달해 이동한다.
 */
"use client";

import { useRouter } from "next/navigation";
import type { CartSummary as CartSummaryType } from "@/types/cart";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

type CartSummaryProps = {
  summary: CartSummaryType; // 선택된 항목들만 합산한 금액·수량 요약 객체
  selectedIds: number[]; // 현재 체크박스로 선택된 cart_items.id 배열
  disabled?: boolean; // 서버 요청 처리 중일 때 주문 버튼 중복 클릭 방지용
};

export default function CartSummary({
  summary,
  selectedIds,
  disabled = false,
}: CartSummaryProps) {
  // 클라이언트에서 버튼 클릭 시 URL 쿼리를 붙여 /checkout으로 이동하기 위해 useRouter 사용
  const router = useRouter();

  // 선택된 항목이 0건이거나 서버 작업 중이면 주문하기 버튼을 비활성화한다.
  const isOrderDisabled = disabled || selectedIds.length === 0;

  // 선택된 장바구니 ID들을 쉼표로 이어 붙여 /checkout?items=1,3 경로로 이동한다.
  const handleCheckout = () => {
    if (isOrderDisabled) return;
    router.push(`/checkout?items=${selectedIds.join(",")}`);
  };

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-base font-bold text-[#151821]">결제 예정 금액</h2>

      {/* 금액 상세 내역 목록 (dl: 용어-값 쌍을 의미적으로 표현) */}
      <dl className="flex flex-col gap-2.5 text-sm">
        <div className="flex items-center justify-between text-[#5E6472]">
          <dt>메뉴 금액</dt>
          <dd className="font-medium text-[#151821] tabular-nums">
            ₩{summary.menuTotal.toLocaleString("ko-KR")}
          </dd>
        </div>

        <div className="flex items-center justify-between text-[#5E6472]">
          <dt>옵션 추가 금액</dt>
          <dd className="font-medium text-[#151821] tabular-nums">
            +₩{summary.optionTotal.toLocaleString("ko-KR")}
          </dd>
        </div>

        {/* 쿠폰 할인은 추후 결제(/checkout) 단계 확장을 위해 현재 -₩0 고정 표시 */}
        <div className="flex items-center justify-between text-[#5E6472]">
          <dt>쿠폰 할인</dt>
          <dd className="font-medium text-emerald-600 tabular-nums">
            -₩{summary.discount.toLocaleString("ko-KR")}
          </dd>
        </div>

        <div className="my-1 border-t border-gray-200" />

        <div className="flex items-center justify-between">
          <dt className="text-base font-bold text-[#151821]">총 결제 금액</dt>
          <dd className="text-lg font-bold text-(--color-main) tabular-nums">
            ₩{summary.totalPrice.toLocaleString("ko-KR")}
          </dd>
        </div>
      </dl>

      {/* 선택된 총 수량(summary.itemCount)을 함께 표시하고 주문서 페이지로 이동 */}
      <Button
        type="button"
        variant="primary"
        size="md"
        disabled={isOrderDisabled}
        onClick={handleCheckout}
        className="w-full"
      >
        주문하기 ({summary.itemCount})
      </Button>
    </Card>
  );
}
