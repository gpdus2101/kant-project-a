/**
 * [컴포넌트 역할]
 * 관리자 주문 상세 패널(OrderDetail) 하단에 들어가는 주문 상태 변경 폼.
 * - useActionState 훅으로 서버 액션(updateOrderStatus)과 연결해
 *   처리 중 상태(pending) 비활성화 및 성공·실패 안내 메시지를 화면에 표시한다.
 * - 훅을 사용하므로 반드시 클라이언트 컴포넌트("use client")로 분리해 작성한다.
 */
"use client";

import { useActionState } from "react";
import { updateOrderStatus } from "@/app/admin/orders/actions";
import {
  OrderStatus,
  ORDER_STATUS_LABEL,
  ALLOWED_NEXT_STATUSES,
} from "@/types/order";
import Button from "../ui/Button";

type OrderStatusFormProps = {
  orderId: number; // 상태를 변경할 대상 주문번호
  currentStatus: OrderStatus; // 현재 DB에 저장된 주문 상태
};

export default function OrderStatusForm({
  orderId,
  currentStatus,
}: OrderStatusFormProps) {
  // state: 서버 액션이 반환한 결과 메시지 / formAction: form에 연결할 제출 함수 / pending: 요청 처리 중 여부
  const [state, formAction, pending] = useActionState(updateOrderStatus, "");

  // 현재 상태에서 이동할 수 있는 다음 상태 목록 조회 (types/order.ts 규칙 참조)
  const nextStatuses = ALLOWED_NEXT_STATUSES[currentStatus];

  // 허용 목록에 "cancelled"가 있을 때만 주문 취소 버튼 노출 (현재 paid 상태만 허용)
  const canCancel = nextStatuses.includes("cancelled");

  // "cancelled"를 제외한 다음 진행 단계 1개 추출 (완료·취소 상태면 undefined → 버튼 숨김)
  const nextStep = nextStatuses.find((s) => s !== "cancelled");

  return (
    <form action={formAction} className="flex flex-col items-end gap-4 pt-4">
      {/* 서버 액션(formData.get("id"))으로 넘길 숨겨진 주문번호 */}
      <input type="hidden" name="id" value={orderId} />

      <div className="flex gap-2">
        {/* 주문 취소 버튼: name="nextStatus"와 value="cancelled"로 서버에 취소 요청 전달 */}
        {canCancel && (
          <Button
            type="submit"
            name="nextStatus"
            value="cancelled"
            variant="secondary"
            size="md"
            disabled={pending}
          >
            주문 취소
          </Button>
        )}

        {/* 다음 단계 진행 버튼: 클릭한 버튼의 value(nextStep)가 formData.get("nextStatus")로 전달됨 */}
        {nextStep && (
          <Button
            type="submit"
            name="nextStatus"
            value={nextStep}
            variant="primary"
            size="md"
            disabled={pending}
          >
            {pending
              ? "변경 중..."
              : `다음 단계로 (${ORDER_STATUS_LABEL[nextStep]})`}
          </Button>
        )}
      </div>

      {/* 서버 액션이 반환한 성공 또는 실패 안내 문구 출력 */}
      {state && <p className="text-xs text-[#5E6472]">{state}</p>}
    </form>
  );
}
