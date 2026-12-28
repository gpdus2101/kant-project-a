/**
 * [컴포넌트 역할]
 * 주문 품목의 메뉴명·선택 옵션·단가·수량·소계를 일관된 형식으로 표시하는 공용 목록 컴포넌트.
 * - 주문서(/checkout), 주문 완료(/checkout/complete), 사용자·관리자 주문 상세 화면에서 재사용한다.
 * - 데이터 표시 전용 컴포넌트이므로 서버/클라이언트 어디서나 사용 가능하다.
 */
import type { OrderItem } from "@/types/order";

/**
 * 화면 표시에 필요한 최소 주문 품목 타입 (OrderItem에서 order_id 제외)
 * - 결제 전 주문서(/checkout) 시점에는 아직 order_id가 없으므로, 필요한 5개 필드만 Pick으로 좁혀 둔다.
 * - OrderItem[]은 위 5개 필드를 모두 포함하므로 주문 완료·상세 화면에서도 변환 없이 그대로 전달할 수 있다.
 */
export type OrderItemDisplay = Pick<
  OrderItem,
  "id" | "name" | "quantity" | "unit_price" | "options"
>;

// OrderItemList가 전달받는 props 타입
type OrderItemListProps = { items: OrderItemDisplay[] };

export default function OrderItemList({ items }: OrderItemListProps) {
  // 빈 배열 가드: 표시할 품목이 없을 때 빈 <ul> 대신 안내 문구를 먼저 반환한다.
  if (items.length === 0)
    return (
      <p className="py-4 text-center  text-sm text-[#5E6472]">
        "주문 품목 정보가 없습니다.";
      </p>
    );

  return (
    // divide-y divide-gray-200: 각 주문 품목 사이에 얇은 가로 구분선을 자동으로 표시한다.
    <ul className="divide-y divide-gray-200">
      {items.map((item) => {
        // 항목별 소계 = 옵션 추가금이 반영된 1잔 단가 × 주문 수량
        const subtotal = item.unit_price * item.quantity;

        return (
          <li
            key={item.id}
            // 좌측(메뉴 정보)과 우측(소계 금액)을 양 끝으로 배치하고 첫/마지막 항목의 바깥 여백을 정리한다.
            className="flex items-start justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
          >
            {/* 좌측 영역: min-w-0을 주어 메뉴명이 길어져도 우측 금액 영역을 밀어내지 않도록 한다. */}
            <div className="min-w-0 space-y-1">
              {/* 메뉴명 */}
              <p className="text-sm font-semibold text-[#151821] sm:text-base">
                {item.name}
              </p>

              {/* 선택한 옵션이 1개 이상일 때만 ' · ' 구분자로 이어서 표시 (빈 배열이면 불필요한 빈 줄 방지) */}
              {item.options.length > 0 && (
                <p className="text-xs text-[#5E6472]">
                  {item.options.join(" · ")}
                </p>
              )}

              {/* 1잔 단가 및 주문 수량 (tabular-nums로 숫자 폭을 일정하게 맞춤) */}
              <p className="text-xs text-[#5E6472] tabular-nums">
                ₩{item.unit_price.toLocaleString("ko-KR")}
                {item.quantity}개
              </p>
            </div>

            {/* 우측 영역: 항목 소계 금액 (shrink-0으로 메뉴명이 길어도 금액 폭이 줄어들지 않게 고정) */}
            <p className="shrink-0 text-sm font-bold text-[#151821] tabular-nums sm:text-base">
              ₩{subtotal.toLocaleString("ko-KR")}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
