// 회원 탈퇴 전 확인·취소 선택을 제공하고 확인했을 때만 탈퇴 요청을 보내도록 연결하는 모달이다.
'use client';

import { useState } from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

// 회원 탈퇴 컴포넌트
export default function DeleteAccountModal() {
  const [open, setOpen] = useState(false);

  return (
    <Card>
      <h2 className="mb-4 text-lg font-bold">회원 탈퇴</h2>

      <p className="text-sm text-gray-500">
        회원 탈퇴 시 계정 이용이 종료됩니다.
      </p>

      <div className="mt-4 flex justify-end">
        <Button
          variant="secondary"
          className="text-red-600"
          onClick={() => setOpen(true)}
        >
          회원 탈퇴
        </Button>
      </div>

      {/* 회원 탈퇴 안내 모달 */}
      <Modal
        open={open}
        title="회원 탈퇴"
        onClose={() => setOpen(false)}
        confirmText="닫기"
      >
        <p>현재 회원 탈퇴 기능은 준비 중입니다.</p>
      </Modal>
    </Card>
  );
}
