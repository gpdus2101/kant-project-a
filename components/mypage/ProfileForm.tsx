'use client';

import { useActionState } from 'react';
import { updateProfileAction } from '@/app/(shop)/(contained)/mypage/actions';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import type { MemberProfile, profileActionState } from '@/types/mypage';

type ProfileFormProps = {
  member: MemberProfile;
};

// 회원정보 수정 결과 초기 상태
const initialState: profileActionState = {
  success: false,
  message: '',
};

// 회원정보 수정 폼
export default function ProfileForm({ member }: ProfileFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateProfileAction,
    initialState,
  );

  return (
    <Card>
      <h2 className="mb-5 text-lg font-bold">회원정보 수정</h2>

      <form action={formAction} className="space-y-5">
        {/* 이메일 */}
        <Input
          label="이메일"
          id="email"
          type="email"
          defaultValue={member.email}
          disabled
        />

        {/* 이름 및 연락처 */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="이름"
            id="name"
            name="name"
            defaultValue={member.name}
            required
          />

          <Input
            label="연락처"
            id="phone"
            name="phone"
            type="tel"
            defaultValue={member.phone ?? ''}
          />
        </div>

        {/* 주소 */}
        <Input
          label="주소"
          id="address"
          name="address"
          defaultValue={member.address ?? ''}
        />

        {/* 수정 결과 메시지 */}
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

        {/* 회원정보 수정 버튼 */}
        <div className="flex justify-end">
          <Button variant="primary" type="submit" disabled={isPending}>
            {isPending ? '수정 중...' : '회원정보 수정'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
