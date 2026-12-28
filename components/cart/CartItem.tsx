/**
 * [컴포넌트 역할]
 * 장바구니 목록의 개별 상품 1건을 카드로 렌더링하는 UI 컴포넌트.
 * - 선택 체크박스, 메뉴 썸네일, 메뉴명, 선택 옵션, 단가, 수량 스텝퍼(1~99), 소계 금액, 개별 삭제(X) 버튼을 제공한다.
 * - 실제 상태 변경과 서버 액션 호출은 부모(CartClient)에서 전달받은 콜백(onToggle, onChangeQuantity, onRemove)에 위임한다.
 */
"use client";

import type { CartItem as CartItemType } from "@/types/cart";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import QuantityStepper from "@/components/ui/QuantityStepper";
import { CloseIcon } from "@/components/ui/Icons";

type CartItemProps = {
  item: CartItemType; // DB에서 조회한 장바구니 항목 1건 데이터
  maxQuantity: number; // 재고 안에서 늘릴 수 있는 최대 수량 (옵션이 다른 같은 메뉴의 수량 제외)
  checked: boolean; // 현재 이 항목이 체크박스로 선택되어 있는지 여부
  disabled?: boolean; // 서버 요청 진행 중일 때 중복 조작을 막기 위한 비활성화 플래그
  onToggle: (id: number) => void; // 체크박스 토글 시 호출
  onChangeQuantity: (id: number, quantity: number) => void; // 수량 스텝퍼 변경 시 호출
  onRemove: (id: number) => void; // 우측 상단 X(개별 삭제) 클릭 시 호출
};

export default function CartItem({
  item,
  maxQuantity,
  checked,
  disabled = false,
  onToggle,
  onChangeQuantity,
  onRemove,
}: CartItemProps) {
  // 1잔 단가 = 메뉴 기본가 + 옵션 추가금, 소계 = 1잔 단가 × 수량
  const unitPrice = item.price + item.option_price;
  const subtotal = unitPrice * item.quantity;

  const soldOut = item.stock === 0;
  const overStock = !soldOut && item.quantity > maxQuantity;

  return (
    <Card padding="sm" className="flex items-start gap-3 sm:items-center sm:gap-4 sm:p-4">
      {/* 개별 선택 체크박스: 선택 여부에 따라 우측 결제 예정 금액과 주문 대상에 반영된다. */}
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled || soldOut}
        onChange={() => onToggle(item.id)}
        aria-label={`${item.name} 선택`}
        className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-(--color-main) disabled:cursor-not-allowed sm:mt-0"
      />

      {/* 메뉴 썸네일 이미지 (이미지 URL이 비어 있을 경우 대체 문구 표시) */}
      <div className={`h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-gray-50 ${soldOut ? "opacity-40" : ""}`}>
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
            이미지 없음
          </div>
        )}
      </div>

      {/* 우측 본문: 상단(메뉴명·옵션·단가·삭제버튼) + 하단(수량 스텝퍼·소계 금액) */}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-[#151821] sm:text-base">
              {item.name}
            </h3>

            {/* 선택한 옵션이 1개 이상일 때만 ' · '로 이어서 표시하고, 옵션 추가금이 있으면 함께 표기 */}
            {item.options.length > 0 && (
              <p className="mt-0.5 text-xs text-[#5E6472]">
                {item.options.join(" · ")}
                {item.option_price > 0 &&
                  ` (+₩${item.option_price.toLocaleString("ko-KR")})`}
              </p>
            )}

            <p className="mt-0.5 text-xs text-[#5E6472]">
              단가 ₩{unitPrice.toLocaleString("ko-KR")}
            </p>

            {/* 재고 안내: 품절이면 선택할 수 없고, 재고보다 많으면 수량을 줄여야 주문할 수 있다. */}
            {soldOut && (
              <Badge color="red" className="mt-1.5">
                품절
              </Badge>
            )}
            {overStock && (
              <p className="mt-1 text-xs font-medium text-red-600">
                이 메뉴는 {item.stock}개 남았습니다. 수량을 줄여 주세요.
              </p>
            )}
          </div>

          {/* 개별 삭제(X) 버튼: 클릭 시 이 장바구니 항목 1건만 DB에서 삭제한다. */}
          <button
            type="button"
            disabled={disabled}
            onClick={() => onRemove(item.id)}
            aria-label={`${item.name} 삭제`}
            className="shrink-0 cursor-pointer rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-[#151821] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        {/* 하단 영역: 좌측 수량 스텝퍼(1~99) + 우측 항목 소계 금액 */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <QuantityStepper
            value={item.quantity}
            max={maxQuantity}
            disabled={disabled}
            onChange={(nextQuantity) => onChangeQuantity(item.id, nextQuantity)}
          />
          <p className="text-sm font-bold text-[#151821] tabular-nums sm:text-base">
            ₩{subtotal.toLocaleString("ko-KR")}
          </p>
        </div>
      </div>
    </Card>
  );
}
