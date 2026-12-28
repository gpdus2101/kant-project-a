/**
 * [컴포넌트 역할]
 * 관리자 주문 상세 패널(OrderDetail) 하단에 들어가는 강제 상태 변경 드롭다운 폼.
 * - 목록의 원클릭 순차 버튼(OrderStatusForm)과 역할을 분리하여,
 *   주문 취소나 오조작 복구 등 예외적인 상태 변경은 상세 내용을 확인한 뒤 드롭다운으로 처리하도록 한다.
 * - 주문 취소는 실수를 막기 위해 공용 Modal로 한 번 더 확인한 뒤 실행한다.
 * - useActionState 훅을 사용하므로 클라이언트 컴포넌트("use client")로 작성한다.
 */
"use client";

import { startTransition, useActionState, useRef, useState, type FormEvent } from "react";
import { forceUpdateOrderStatus } from "@/app/admin/orders/actions";
import { OrderStatus, ORDER_STATUS_LABEL } from "@/types/order";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import Select from "../ui/Select";

// 드롭다운에 표시할 주문 상태 5개 (접수 → 취소 순서)
const STATUS_OPTIONS = Object.entries(ORDER_STATUS_LABEL).map(([value, label]) => ({ value, label }));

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
  const formRef = useRef<HTMLFormElement>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // 주문 취소를 선택했으면 바로 제출하지 않고 확인 모달을 먼저 띄운다
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    const nextStatus = new FormData(e.currentTarget).get("nextStatus");
    if (nextStatus === "cancelled" && currentStatus !== "cancelled") {
      e.preventDefault();
      setConfirmOpen(true);
    }
  };

  // 모달에서 확인하면 막아두었던 제출을 실행한다
  const handleConfirm = () => {
    if (!formRef.current) return;
    const formData = new FormData(formRef.current);
    setConfirmOpen(false);
    startTransition(() => formAction(formData));
  };

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={handleSubmit}
      className="flex flex-col items-end gap-2 pt-4"
    >
      {/* 서버 액션(formData.get("id"))으로 넘길 숨겨진 주문번호 */}
      <input type="hidden" name="id" value={orderId} />

      <div className="flex items-center gap-2">
        {/* 5개 주문 상태 중 원하는 값을 선택하는 드롭다운 */}
        <Select
          name="nextStatus"
          aria-label="변경할 주문 상태"
          defaultValue={currentStatus}
          disabled={pending}
          options={STATUS_OPTIONS}
        />

        {/* 선택한 상태로 강제 변경을 실행하는 제출 버튼 */}
        <Button type="submit" variant="primary" size="md" disabled={pending}>
          {pending ? "변경 중..." : "상태 변경"}
        </Button>
      </div>

      {/* 서버 액션이 반환한 성공·실패 안내 메시지 표시 */}
      {state && <p className="text-xs text-[#5E6472]">{state}</p>}

      <Modal
        open={confirmOpen}
        title="주문을 취소할까요?"
        confirmText="주문 취소"
        cancelText="돌아가기"
        onConfirm={handleConfirm}
        onClose={() => setConfirmOpen(false)}
      >
        {orderId}번 주문이 취소 상태로 변경됩니다.
      </Modal>
    </form>
  );
}
