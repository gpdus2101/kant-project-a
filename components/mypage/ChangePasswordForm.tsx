'use client';

import { useActionState } from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { changePasswordAction } from '@/app/(shop)/(contained)/mypage/actions';
import type { ChangePasswordState } from '@/types/mypage';

// 초기 상태
const initialState: ChangePasswordState = {
  success: false,
  message: '',
};

// 비밀번호 변경 폼
export default function ChangePasswordForm() {
  const [state, formAction, isPending] = useActionState(
    changePasswordAction,
    initialState,
  );

  return (
    <Card>
      <h2 className="mb-5 text-lg font-bold">비밀번호 변경</h2>

      <form action={formAction} className="space-y-5">
        {/* 현재 비밀번호 */}
        <Input
          label="현재 비밀번호"
          id="currentPassword"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          placeholder="현재 비밀번호를 입력해 주세요."
          required
        />

        {/* 새 비밀번호 및 확인 */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="새 비밀번호"
            id="newPassword"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            placeholder="8자 이상 입력"
            minLength={8}
            required
          />

          <Input
            label="새 비밀번호 확인"
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="새 비밀번호 재입력"
            minLength={8}
            required
          />
        </div>

        {/* 변경 결과 메시지 */}
        {state.message && (
          <p
            role="status"
            className={
              state.success ? 'text-sm text-green-600' : 'text-sm text-red-600'
            }
          >
            {state.message}
          </p>
        )}

        {/* 비밀번호 변경 버튼 */}
        <div className="flex justify-end">
          <Button variant="primary" type="submit" disabled={isPending}>
            {isPending ? '변경 중...' : '비밀번호 변경'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
