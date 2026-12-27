'use client';

import { useState, useTransition } from 'react';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import { cancelOrderAction } from '@/app/(shop)/(contained)/mypage/actions';
import type { CancelOrderState } from '@/types/mypage';
import type { OrderStatus } from '@/types/order';

type CancelOrderButtonProps = {
  orderId: number;
  status: OrderStatus;
};

// 주문 취소 버튼
export default function CancelOrderButton({
  orderId,
  status,
}: CancelOrderButtonProps) {
  // 모달 열림 여부
  const [open, setOpen] = useState(false);

  // 주문 취소 결과
  const [result, setResult] = useState<CancelOrderState>({
    success: false,
    message: '',
  });

  // 주문 취소 처리 상태
  const [isPending, startTransition] = useTransition();

  // 주문 취소 요청
  function handleCancel() {
    if (isPending) return;

    startTransition(async () => {
      try {
        const response = await cancelOrderAction(orderId);

        setResult(response);

        if (response.success) {
          setOpen(false);
        }
      } catch {
        setResult({
          success: false,
          message: '주문 취소 요청에 실패했습니다.',
        });
      }
    });
  }

  return (
    <div className="space-y-2">
      {/* 주문 접수 상태에서만 취소 버튼 표시 */}
      {status === 'paid' && !result.success && (
        <Button
          variant="secondary"
          className="text-red-600"
          disabled={isPending}
          onClick={() => {
            setResult({ success: false, message: '' });
            setOpen(true);
          }}
        >
          주문 취소
        </Button>
      )}

      {/* 주문 취소 성공 메시지 */}
      {result.success && (
        <p role="status" className="text-sm text-green-600">
          {result.message}
        </p>
      )}

      {/* 주문 취소 확인 모달 */}
      <Modal
        open={open}
        title="주문 취소"
        onClose={() => setOpen(false)}
        onConfirm={handleCancel}
        confirmText="주문 취소"
        cancelText="돌아가기"
        pending={isPending}
      >
        <p>정말로 주문을 취소하시겠습니까?</p>

        {result.message && !result.success && (
          <p role="alert" className="mt-2 text-red-600">
            {result.message}
          </p>
        )}
      </Modal>
    </div>
  );
}
