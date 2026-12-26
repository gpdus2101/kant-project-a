/**
 * [컴포넌트 역할]
 * 관리자 주문 목록 테이블(status 열)에 표시되는 원클릭 순차 상태 변경 버튼 폼.
 * - 오클릭 취소를 방지하기 위해 목록에서는 취소 버튼을 제외하고, 다음 진행 단계 1개만 표시한다.
 * - 버튼 내부에 "현재 상태 → 다음 상태"를 각 상태별 텍스트 색상(ORDER_STATUS_TEXT_COLOR)으로 구분해 표시한다.
 * - useActionState 훅으로 서버 액션(updateOrderStatus)과 연결하므로 클라이언트 컴포넌트("use client")로 작성한다.
 */
"use client";

import { useActionState } from "react";
import { updateOrderStatus } from "@/app/admin/orders/actions";
import {
  OrderStatus,
  ORDER_STATUS_LABEL,
  ORDER_STATUS_TEXT_COLOR,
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

  // "cancelled"를 제외한 다음 진행 단계 1개 추출 (완료·취소 상태면 undefined → 버튼 숨김)
  const nextStep = nextStatuses.find((s) => s !== "cancelled");

  return (
    <form action={formAction} className="flex items-center justify-center">
      {/* 서버 액션(formData.get("id"))으로 넘길 숨겨진 주문번호 */}
      <input type="hidden" name="id" value={orderId} />

      <div className="flex gap-2">
        {/* 다음 단계 진행 버튼: 클릭한 버튼의 value(nextStep)가 formData.get("nextStatus")로 전달됨 */}
        {nextStep ? (
          <Button
            type="submit"
            name="nextStatus"
            value={nextStep}
            variant="secondary"
            size="xs"
            disabled={pending}
          >
            {pending ? (
              "변경 중..."
            ) : (
              <>
                <span className={ORDER_STATUS_TEXT_COLOR[currentStatus]}>
                  {ORDER_STATUS_LABEL[currentStatus]}
                </span>
                <span className="mx-1 text-gray-400">→</span>
                <span className={ORDER_STATUS_TEXT_COLOR[nextStep]}>
                  {ORDER_STATUS_LABEL[nextStep]}
                </span>
              </>
            )}
          </Button>
        ) : (
          <Button type="button" variant="secondary" size="xs" disabled>
            <span className={ORDER_STATUS_TEXT_COLOR[currentStatus]}>
              {ORDER_STATUS_LABEL[currentStatus]}
            </span>
          </Button>
        )}
      </div>
      {/* 서버 액션이 반환한 성공 또는 실패 안내 문구 출력 */}
      {state && <p className="text-xs text-[#5E6472]">{state}</p>}
    </form>
  );
}
