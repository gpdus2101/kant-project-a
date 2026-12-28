/**
 * [컴포넌트 역할]
 * 장바구니 페이지(/cart)의 전체 클라이언트 상호작용을 총괄하는 컨테이너 컴포넌트.
 * - 서버 컴포넌트(cart/page.tsx)가 DB에서 읽어온 items를 props로 받아,
 *   전체 선택(N/M)·개별 체크박스·수량 변경·개별 삭제·선택 삭제·전체 비우기·선택 합계 계산을 처리한다.
 * - 장바구니가 비어 있으면 빈 장바구니 안내 화면과 "+ 메뉴 더 담기" 링크를 렌더링한다.
 */
"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import type { CartItem as CartItemType, CartSummary as CartSummaryType } from "@/types/cart";
import {
  clearCartAction,
  removeCartItemAction,
  removeCartItemsAction,
  updateCartQuantityAction,
} from "@/app/(shop)/(contained)/cart/actions";
import CartItem from "@/components/cart/CartItem";
import CartSummary from "@/components/cart/CartSummary";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { BagIcon } from "@/components/ui/Icons";

type CartClientProps = {
  items: CartItemType[]; // 서버 컴포넌트(cart/page.tsx)에서 조회해 넘겨준 최신 장바구니 목록
};

export default function CartClient({ items }: CartClientProps) {
  // 품절된 항목은 선택할 수 없다.
  const selectableItems = useMemo(
    () => items.filter((item) => item.stock > 0),
    [items],
  );

  // 초기 진입 시 장바구니의 모든 항목을 기본 선택 상태로 둔다.
  const [selectedIds, setSelectedIds] = useState<number[]>(() =>
    selectableItems.map((item) => item.id),
  );

  // 서버 액션 실패 시 상단에 보여줄 에러 안내 문구
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 수량 변경·삭제 등 서버 액션 실행 중 여부 (true인 동안 버튼·스텝퍼를 잠가 중복 요청 방지)
  const [isPending, startTransition] = useTransition();

  // 삭제 등으로 items 목록에서 사라진 ID가 selectedIds에 남아있더라도
  // 현재 실제로 존재하는 항목 ID만 걸러내어 선택 개수·합계가 어긋나지 않도록 유지한다.
  const validSelectedIds = useMemo(() => {
    const itemIdSet = new Set(selectableItems.map((item) => item.id));
    return selectedIds.filter((id) => itemIdSet.has(id));
  }, [selectableItems, selectedIds]);

  // 메뉴별 장바구니 총수량 (옵션이 다르면 여러 줄로 담기므로 합쳐서 재고와 비교)
  const cartQuantity = (productId: number, onlySelected = false) =>
    items.reduce(
      (sum, item) =>
        item.product_id === productId &&
        (!onlySelected || validSelectedIds.includes(item.id))
          ? sum + item.quantity
          : sum,
      0,
    );

  // 선택한 항목 중 재고보다 많이 담은 메뉴가 있으면 주문할 수 없다.
  const hasShortage = items.some(
    (item) =>
      validSelectedIds.includes(item.id) &&
      cartQuantity(item.product_id, true) > item.stock,
  );

  // 전체 선택 체크박스 상태: 항목이 1개 이상이고 모든 항목이 선택되었을 때만 true
  const isAllSelected =
    selectableItems.length > 0 &&
    validSelectedIds.length === selectableItems.length;

  // 선택된 항목(validSelectedIds)만 순회하며 메뉴 금액·옵션 추가 금액·총 결제 금액을 계산한다.
  // items나 선택 목록이 바뀔 때만 다시 계산하도록 useMemo로 감싼다.
  const summary: CartSummaryType = useMemo(() => {
    const selectedSet = new Set(validSelectedIds);
    let itemCount = 0;
    let menuTotal = 0;
    let optionTotal = 0;

    for (const item of items) {
      if (!selectedSet.has(item.id)) continue;
      itemCount += item.quantity;
      menuTotal += item.price * item.quantity;
      optionTotal += item.option_price * item.quantity;
    }

    const discount = 0;
    return {
      itemCount,
      menuTotal,
      optionTotal,
      discount,
      totalPrice: menuTotal + optionTotal - discount,
    };
  }, [items, validSelectedIds]);

  // 상단 "전체 선택" 체크박스 토글: 모두 선택된 상태면 전체 해제, 아니면 전체 선택
  const handleToggleAll = () => {
    if (isAllSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(selectableItems.map((item) => item.id));
    }
  };

  // 개별 항목 체크박스 토글: 이미 선택돼 있으면 제거, 없으면 추가
  const handleToggleItem = (id: number) => {
    setSelectedIds((prev) => {
      const current = prev.filter((itemId) =>
        items.some((item) => item.id === itemId),
      );
      return current.includes(id)
        ? current.filter((itemId) => itemId !== id)
        : [...current, id];
    });
  };

  // 수량 스텝퍼 변경 시 DB 수량을 업데이트하는 서버 액션 호출
  const handleChangeQuantity = (id: number, quantity: number) => {
    setErrorMessage(null);
    startTransition(async () => {
      const res = await updateCartQuantityAction(id, quantity);
      if (!res.success && res.message) {
        setErrorMessage(res.message);
      }
    });
  };

  // 항목 카드의 개별 삭제(X) 버튼 클릭 시 해당 항목 1건 삭제
  const handleRemoveItem = (id: number) => {
    setErrorMessage(null);
    startTransition(async () => {
      const res = await removeCartItemAction(id);
      if (!res.success && res.message) {
        setErrorMessage(res.message);
      } else {
        setSelectedIds((prev) => prev.filter((itemId) => itemId !== id));
      }
    });
  };

  // 상단 "선택 삭제" 버튼 클릭 시 현재 체크된 항목들만 일괄 삭제
  const handleRemoveSelected = () => {
    if (validSelectedIds.length === 0) return;
    setErrorMessage(null);
    const targetIds = [...validSelectedIds];
    startTransition(async () => {
      const res = await removeCartItemsAction(targetIds);
      if (!res.success && res.message) {
        setErrorMessage(res.message);
      } else {
        setSelectedIds([]);
      }
    });
  };

  // 상단 "전체 비우기" 버튼 클릭 시 내 장바구니 항목 전체 삭제
  const handleClearCart = () => {
    if (items.length === 0) return;
    setErrorMessage(null);
    startTransition(async () => {
      const res = await clearCartAction();
      if (!res.success && res.message) {
        setErrorMessage(res.message);
      } else {
        setSelectedIds([]);
      }
    });
  };

  // 장바구니가 비어 있을 때의 빈 상태 안내 화면 (+ 메뉴 더 담기 버튼)
  if (items.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400">
          <BagIcon size={28} />
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-base font-semibold text-[#151821]">
            장바구니가 비어 있습니다.
          </p>
          <p className="text-sm text-[#5E6472]">
            원하는 메뉴를 담아 주문을 시작해 보세요.
          </p>
        </div>
        <Link href="/menu">
          <Button variant="primary" size="md">
            + 메뉴 더 담기
          </Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 서버 액션 실패 시 화면 상단에 에러 알림 배너 표시 */}
      {errorMessage && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600"
        >
          {errorMessage}
        </p>
      )}

      {/* 상단 컨트롤 바: 전체 선택 (선택수/전체수) · 선택 삭제 · 전체 비우기 */}
      <Card padding="sm" className="flex flex-wrap items-center justify-between gap-2 px-4">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-[#151821]">
          <input
            type="checkbox"
            checked={isAllSelected}
            disabled={isPending || selectableItems.length === 0}
            onChange={handleToggleAll}
            className="h-4 w-4 cursor-pointer accent-(--color-main)"
          />
          <span>
            전체 선택 ({validSelectedIds.length}/{selectableItems.length})
          </span>
        </label>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={isPending || validSelectedIds.length === 0}
            onClick={handleRemoveSelected}
          >
            선택 삭제
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={isPending}
            onClick={handleClearCart}
          >
            전체 비우기
          </Button>
        </div>
      </Card>

      {/* 본문 2단 레이아웃: 좌측 장바구니 상품 목록 + 우측 고정(sticky) 결제 예정 금액 요약 */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-3">
          {items.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              maxQuantity={Math.min(
                99,
                item.stock - (cartQuantity(item.product_id) - item.quantity),
              )}
              checked={validSelectedIds.includes(item.id)}
              disabled={isPending}
              onToggle={handleToggleItem}
              onChangeQuantity={handleChangeQuantity}
              onRemove={handleRemoveItem}
            />
          ))}

          {/* 메뉴 목록 페이지로 돌아가 추가 상품을 담을 수 있는 링크 */}
          <div className="pt-2">
            <Link
              href="/menu"
              className="inline-flex items-center text-sm font-medium text-(--color-main) hover:underline"
            >
              + 메뉴 더 담기
            </Link>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24">
          <CartSummary
            summary={summary}
            selectedIds={validSelectedIds}
            hasShortage={hasShortage}
            disabled={isPending}
          />
        </aside>
      </div>
    </div>
  );
}
