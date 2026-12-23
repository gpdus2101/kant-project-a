/**
 * [컴포넌트 역할]
 * 관리자 주문 상세 패널(OrderDetail) 하단에 들어가는 강제 상태 변경 드롭다운 폼.
 * - 목록의 원클릭 순차 버튼(OrderStatusForm)과 역할을 분리하여,
 *   주문 취소나 오조작 복구 등 예외적인 상태 변경은 상세 내용을 확인한 뒤 드롭다운으로 처리하도록 한다.
 * - useActionState 훅을 사용하므로 클라이언트 컴포넌트("use client")로 작성한다.
 */
"use client";

import { useActionState } from "react";
import { forceUpdateOrderStatus } from "@/app/admin/orders/actions";
import { OrderStatus, ORDER_STATUS_LABEL } from "@/types/order";
import Button from "../ui/Button";

type OrderForceStatusFormProps = {
  orderId: number; // 상태를 변경할 대상 주문번호
  currentStatus: OrderStatus; // 현재 DB에 저장된 주문 상태 (드롭다운 초기 선택값)
};

export default function OrderForceStatusForm({
  orderId,
  currentStatus,
}: OrderForceStatusFormProps) {
  // state: 서버 액션 응답 메시지 / formAction: 폼 제출 함수 / pending: 처리 중 여부
  const [state, formAction, pending] = useActionState(
    forceUpdateOrderStatus,
    "",
  );

  return (
    <form action={formAction} className="flex flex-col items-end gap-2 pt-4">
      {/* 서버 액션(formData.get("id"))으로 넘길 숨겨진 주문번호 */}
      <input type="hidden" name="id" value={orderId} />

      <div className="flex items-center gap-2">
        {/* 5개 주문 상태 중 원하는 값을 선택하는 드롭다운 (hover·focus 강조 포함) */}
        <select
          name="nextStatus"
          defaultValue={currentStatus}
          disabled={pending}
          className="h-10 cursor-pointer rounded-lg border border-[#D7DBE3] bg-white px-3 text-sm text-[#151821] transition-colors duration-200 hover:border-[#2557D6] hover:bg-[#f8fafc] focus:border-[#2557D6] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="paid">{ORDER_STATUS_LABEL.paid}</option>
          <option value="preparing">{ORDER_STATUS_LABEL.preparing}</option>
          <option value="ready">{ORDER_STATUS_LABEL.ready}</option>
          <option value="picked_up">{ORDER_STATUS_LABEL.picked_up}</option>
          <option value="cancelled">{ORDER_STATUS_LABEL.cancelled}</option>
        </select>

        {/* 선택한 상태로 강제 변경을 실행하는 제출 버튼 */}
        <Button type="submit" variant="primary" size="md" disabled={pending}>
          {pending ? "변경 중..." : "상태 변경"}
        </Button>
      </div>

      {/* 서버 액션이 반환한 성공·실패 안내 메시지 표시 */}
      {state && <p className="text-xs text-[#5E6472]">{state}</p>}
    </form>
  );
}
