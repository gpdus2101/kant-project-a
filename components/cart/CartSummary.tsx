/**
 * [컴포넌트 역할]
 * 장바구니 우측의 결제 예정 금액 요약 카드.
 * - 선택된 항목 기준으로 계산된 메뉴 금액, 옵션 추가 금액, 쿠폰 할인(-₩0), 총 결제 금액을 표시한다.
 * - 주문하기(N) 클릭 시 선택된 장바구니 ID 목록을 /checkout?items=... 쿼리로 전달한다.
 */
"use client";

import { useRouter } from "next/navigation";
import type { CartSummary as CartSummaryType } from "@/types/cart";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

type CartSummaryProps = {
  summary: CartSummaryType;
  selectedIds: number[];
  hasShortage: boolean; // 선택한 항목 중 재고보다 많이 담은 메뉴가 있는지
  disabled?: boolean;
};

export default function CartSummary({
  summary,
  selectedIds,
  hasShortage,
  disabled = false,
}: CartSummaryProps) {
  const router = useRouter();
  const isOrderDisabled = disabled || hasShortage || selectedIds.length === 0;

  const handleCheckout = () => {
    if (isOrderDisabled) return;
    router.push(`/checkout?items=${selectedIds.join(",")}`);
  };

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-base font-bold text-[#151821]">결제 예정 금액</h2>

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
            ₩{summary.optionTotal.toLocaleString("ko-KR")}
          </dd>
        </div>

        {/* <div className="flex items-center justify-between text-[#5E6472]">
          <dt>쿠폰 할인</dt>
          <dd className="font-medium text-emerald-600 tabular-nums">
            -₩{summary.discount.toLocaleString("ko-KR")}
          </dd>
        </div> */}

        <div className="my-1 border-t border-gray-200" />

        <div className="flex items-center justify-between">
          <dt className="text-base font-bold text-[#151821]">총 결제 금액</dt>
          <dd className="text-lg font-bold text-(--color-main) tabular-nums">
            ₩{summary.totalPrice.toLocaleString("ko-KR")}
          </dd>
        </div>
      </dl>

      {hasShortage && (
        <p role="alert" className="text-xs text-red-600">
          재고보다 많이 담은 메뉴가 있습니다. 수량을 줄이면 주문할 수 있습니다.
        </p>
      )}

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
