/**
 * [컴포넌트 역할]
 * 주문서(/checkout)의 클라이언트 입력 폼 컴포넌트.
 * - 선택한 주문 메뉴(OrderItemList), 수령인·연락처·선택 주소 입력창, 모의 결제 수단 안내,
 *   결제 예정 금액 요약 및 모의 결제 제출 버튼을 렌더링한다.
 * - useActionState로 createOrderAction 서버 액션을 연결하고, 처리 중(isPending) 중복 제출을 막는다.
 * - 금액은 화면 표시용으로만 계산하며, 실제 결제 금액은 서버 액션이 DB 기준으로 다시 계산한다.
 */
"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import { createOrderAction } from "@/app/(shop)/(contained)/checkout/actions";
import OrderItemList, {
  type OrderItemDisplay,
} from "@/components/order/OrderItemList";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import type { CartItem } from "@/types/cart";
import type { MemberProfile } from "@/types/mypage";
import type { CheckoutActionState } from "@/types/order";

// CheckoutForm이 서버 컴포넌트(checkout/page.tsx)로부터 전달받는 props 타입
type CheckoutFormProps = {
  items: CartItem[]; // DB에서 조회한 본인 소유 장바구니 항목 목록 (화면 표시용)
  itemIds: number[]; // 실제 주문 대상으로 검증된 장바구니 ID 배열 (hidden input 전송용)
  member: Pick<MemberProfile, "name" | "phone" | "address">; // 입력창 초기 기본값으로 채울 회원정보
};

// useActionState가 첫 렌더링 시 사용할 초기 상태
const initialState: CheckoutActionState = {
  success: false,
  message: "",
};

export default function CheckoutForm({
  items,
  itemIds,
  member,
}: CheckoutFormProps) {
  // state: 서버 액션이 돌려준 검증 실패/오류 결과, formAction: <form action>에 연결할 함수, isPending: 제출 진행 중 여부
  const [state, formAction, isPending] = useActionState(
    createOrderAction,
    initialState,
  );

  // React 19 useActionState는 실패 응답 후 비제어(defaultValue) 입력값을 초기화할 수 있으므로
  // useState 제어 입력으로 관리해 검증 실패 시에도 사용자가 수정한 값이 유지되도록 한다.
  const [recipientName, setRecipientName] = useState(member.name);
  const [recipientPhone, setRecipientPhone] = useState(member.phone ?? "");
  const [address, setAddress] = useState(member.address ?? "");

  // OrderItemList는 unit_price가 포함된 OrderItemDisplay 타입을 받으므로
  // CartItem(price + option_price)을 표시용 형태로 변환한다.
  const orderItems: OrderItemDisplay[] = useMemo(
    () =>
      items.map((item) => ({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        unit_price: item.price + item.option_price,
        options: item.options,
      })),
    [items],
  );

  // 화면 표시용 금액 집계 (실제 결제 금액은 서버 액션이 DB 기준으로 재계산!)
  const summary = useMemo(() => {
    let itemCount = 0;
    let menuTotal = 0;
    let optionTotal = 0;
    for (const item of items) {
      itemCount += item.quantity;
      menuTotal += item.price * item.quantity;
      optionTotal += item.option_price * item.quantity;
    }
    return {
      itemCount,
      menuTotal,
      optionTotal,
      discount: 0, // 쿠폰 할인은 추후 확장 대비 기본값 0 고정
      totalPrice: menuTotal + optionTotal,
    };
  }, [items]);

  return (
    // noValidate: 브라우저 기본 말풍선 대신 Input의 error prop과 서버 검증 메시지로 일관되게 안내한다.
    <form
      action={formAction}
      noValidate
      className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_340px]"
    >
      {/* 서버 액션에 선택된 장바구니 ID 목록만 전달 (가격·총액·옵션은 클라이언트에서 보내지 않음) */}
      <input type="hidden" name="items" value={itemIds.join(",")} />

      {/* 좌측 영역: 주문 메뉴 / 수령인 정보 / 결제 수단 */}
      <div className="flex flex-col gap-4">
        {/* 1. 주문 메뉴 확인 (공용 OrderItemList 재사용) */}
        <Card className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#151821]">
              주문 메뉴 ({items.length}종 · {summary.itemCount}개)
            </h2>
            <Link
              href="/cart"
              className="text-xs font-medium text-[#5E6472] hover:text-(--color-main) hover:underline"
            >
              장바구니로 돌아가기
            </Link>
          </div>
          <OrderItemList items={orderItems} />
        </Card>

        {/* 2. 수령인 정보 (픽업 기준: 이름·연락처 필수, 주소 선택) */}
        <Card className="flex flex-col gap-4">
          <div>
            <h2 className="text-base font-bold text-[#151821]">
              수령인 정보 (픽업 기준)
            </h2>
            <p className="mt-1 text-xs text-[#5E6472]">
              픽업 주문이므로 주소는 선택 입력입니다. 비워두면 빈 값(NULL)으로
              저장됩니다.
            </p>
          </div>

          {/* readOnly={isPending}: disabled를 쓰면 FormData에서 값이 빠질 수 있으므로 readOnly로 안전하게 잠근다. */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="수령인 *"
              name="recipientName"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              readOnly={isPending}
              error={state.fieldErrors?.recipientName}
              placeholder="수령인 이름을 입력해 주세요."
              autoComplete="name"
            />
            <Input
              label="연락처 *"
              name="recipientPhone"
              type="tel"
              value={recipientPhone}
              onChange={(e) => setRecipientPhone(e.target.value)}
              readOnly={isPending}
              error={state.fieldErrors?.recipientPhone}
              placeholder="010-1234-5678"
              autoComplete="tel"
            />
          </div>

          <Input
            label="주소 (선택)"
            name="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            readOnly={isPending}
            error={state.fieldErrors?.address}
            placeholder="픽업 주문은 비워두셔도 됩니다."
            autoComplete="street-address"
          />
        </Card>

        {/* 3. 결제 수단 (모의 결제) */}
        <Card className="flex flex-col gap-1">
          <h2 className="text-base font-bold text-[#151821]">결제 수단</h2>
          <p className="text-sm font-medium text-[#151821]">카드 (모의 결제)</p>
          <p className="text-xs text-[#5E6472]">
            테스트용 모의 결제이므로 실제 금액은 청구되지 않습니다.
          </p>
        </Card>
      </div>

      {/* 우측 영역: 화면 스크롤 시 따라오는 결제 예정 금액 요약 및 모의 결제 제출 버튼 */}
      <aside className="lg:sticky lg:top-24">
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
                +₩{summary.optionTotal.toLocaleString("ko-KR")}
              </dd>
            </div>
            <div className="flex items-center justify-between text-[#5E6472]">
              <dt>쿠폰 할인</dt>
              <dd className="font-medium text-emerald-600 tabular-nums">
                -₩{summary.discount.toLocaleString("ko-KR")}
              </dd>
            </div>

            <div className="my-1 border-t border-gray-200" />

            <div className="flex items-center justify-between">
              <dt className="text-base font-bold text-[#151821]">
                총 결제 금액
              </dt>
              <dd className="text-lg font-bold text-(--color-main) tabular-nums">
                ₩{summary.totalPrice.toLocaleString("ko-KR")}
              </dd>
            </div>
          </dl>

          {/* 서버 검증 실패 또는 트랜잭션 오류 시 전체 안내 배너 표시 */}
          {!state.success && state.message && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600"
            >
              {state.message}
            </p>
          )}

          {/* 제출 중(isPending)에는 버튼을 잠가 중복 클릭 방지 */}
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={isPending}
            className="w-full"
          >
            {isPending
              ? "결제 처리 중..."
              : `₩${summary.totalPrice.toLocaleString("ko-KR")} 모의 결제하기`}
          </Button>
        </Card>
      </aside>
    </form>
  );
}
