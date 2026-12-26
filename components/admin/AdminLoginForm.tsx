// DB에 저장되어있는 관리자 이메일, 비밀번호를 Formdata의 카와 값으로 받아서 actions.ts로 넘겨준다.
"use client";

import { useActionState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

type AdminFormProps = {
  action: (prev: string, formData: FormData) => Promise<string>;
};

export default function AdminLoginForm({ action }: AdminFormProps) {
  const [state, formAction, pending] = useActionState(action, "");

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <Input
        id="admin-email"
        type="email"
        name="email"
        label="이메일"
        size="xl"
        autoComplete="username"
        placeholder="admin@example.com"
        required
      />
      <Input
        id="admin-password"
        type="password"
        name="password"
        label="비밀번호"
        size="xl"
        autoComplete="current-password"
        placeholder="비밀번호를 입력하세요"
        required
      />
      {state && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {state}
        </p>
      )}
      <Button type="submit" disabled={pending} variant="primary" className="mt-1 h-11 w-full text-[15px]">
        {pending ? "로그인 중..." : "로그인"}
      </Button>
    </form>
  );
}
