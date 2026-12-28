// 회원 탈퇴 확인 및 처리 컴포넌트
"use client";

import { useState, useTransition } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";

import { deleteAccountAction } from "@/app/(shop)/(contained)/mypage/actions";

export default function DeleteAccountModal() {
  // 모달 열림 상태
  const [open, setOpen] = useState(false);

  // 실패 안내 메시지
  const [message, setMessage] = useState("");

  // 탈퇴 요청 처리 상태
  const [isPending, startTransition] = useTransition();

  // 모달 열기
  const handleOpen = () => {
    setMessage("");
    setOpen(true);
  };

  // 모달 닫기
  const handleClose = () => {
    if (isPending) return;

    setMessage("");
    setOpen(false);
  };

  // 회원 탈퇴 요청
  const handleDelete = () => {
    setMessage("");

    startTransition(async () => {
      const result = await deleteAccountAction();

      if (!result.success) {
        setMessage(result.message);
      }
    });
  };

  return (
    <Card>
      <h2 className="mb-4 text-lg font-bold">회원 탈퇴</h2>

      <p className="text-sm text-gray-500">
        회원 탈퇴 시 계정 이용이 종료됩니다.
      </p>

      <div className="mt-4 flex justify-end">
        <Button
          variant="secondary"
          type="button"
          className="text-red-600"
          disabled={isPending}
          onClick={handleOpen}
        >
          회원 탈퇴
        </Button>
      </div>

      {/* 회원 탈퇴 확인 모달 */}
      <Modal
        open={open}
        title="회원 탈퇴"
        onClose={handleClose}
        onConfirm={handleDelete}
        confirmText={isPending ? "처리 중..." : "회원 탈퇴"}
        cancelText="취소"
        pending={isPending}
      >
        <div className="space-y-3">
          <p>정말 회원 탈퇴하시겠습니까?</p>

          <ul className="list-disc space-y-1 pl-5">
            <li>탈퇴 후 계정에 로그인할 수 없습니다.</li>
            <li>기존 주문 내역은 보존됩니다.</li>
            <li>진행 중인 주문이 있으면 탈퇴할 수 없습니다.</li>
            <li>동일 이메일로 재가입할 수 없습니다.</li>
          </ul>

          {message && (
            <p role="alert" className="text-sm text-red-600">
              {message}
            </p>
          )}
        </div>
      </Modal>
    </Card>
  );
}
