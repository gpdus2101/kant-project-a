/**
 * [컴포넌트 역할]
 * 메뉴 상세 페이지 등에서 재사용할 공용 "장바구니 담기" 버튼 컴포넌트.
 * - 부모로부터 메뉴 ID·수량·선택 옵션·옵션 추가 금액을 props로 전달받아 addToCartAction 서버 액션을 호출한다.
 * - 클릭 이벤트(onClick)와 React 훅(useState, useTransition)을 사용하므로 클라이언트 컴포넌트("use client")로 작성한다.
 */
"use client";

import { useState, useTransition } from "react";
import Button from "../ui/Button";
import { addToCartAction } from "@/app/(shop)/(contained)/cart/actions";
import type { CartActionResult } from "@/types/cart";

type AddToCartButtonProps = {
  productId: number; // 장바구니에 담을 메뉴 고유 ID (products.id)
  quantity?: number; // 담을 수량 (생략 시 기본값 1)
  options?: string[]; // 선택한 옵션 목록 (생략 시 빈 배열 [])
  optionPrice?: number; // 선택한 옵션의 추가 금액 (생략 시 0원)
  disabled?: boolean; // 품절 등 외부 사유로 버튼을 비활성화해야 할 때 true
  className?: string; // 부모에서 너비(w-full 등)나 여백을 추가로 지정할 때 사용
};

export default function AddToCartButton({
  productId,
  quantity = 1,
  options = [],
  optionPrice = 0,
  disabled = false,
  className = "",
}: AddToCartButtonProps) {
  // isPending: 서버 액션이 실행 중인 동안 true (중복 클릭 방지 및 "담는 중..." 표시용)
  const [isPending, startTransition] = useTransition();

  // result: 서버 액션이 반환한 { success, message } 결과를 보관해 화면에 성공/실패 문구를 출력한다.
  const [result, setResult] = useState<CartActionResult | null>(null);

  // 버튼 클릭 시 이전 메시지를 비우고, startTransition 안에서 장바구니 담기 서버 액션을 호출한다.
  const handleClick = () => {
    setResult(null);
    startTransition(async () => {
      const res = await addToCartAction(
        productId,
        quantity,
        options,
        optionPrice,
      );
      setResult(res);
    });
  };

  return (
    <div className="flex flex-col gap-1">
      {/* 품절(disabled)이거나 요청 처리 중(isPending)이면 클릭을 막아 중복 담기를 방지한다. */}
      <Button
        type="button"
        variant="primary"
        size="md"
        onClick={handleClick}
        disabled={disabled || isPending}
        className={className}
      >
        {isPending ? "담는 중..." : "장바구니 담기"}
      </Button>

      {/* 서버 응답 메시지가 있으면 성공(초록) / 실패(빨강) 색상으로 구분해 표시한다. */}
      {result?.message && (
        <p
          className={`text-xs ${result.success ? "text-emerald-600" : "text-red-600"}`}
        >
          {result.message}
        </p>
      )}
    </div>
  );
}
