// 사용자의 가입 정보를 입력받고 비밀번호 확인·이메일 중복 등 서버 검증 결과와 제출 중 상태를 표시하는 회원가입 폼이다.

"use client";

import { useActionState } from "react";
import Button from "@/components/ui/Button";

type UserSignupFormProps = {
  action: (prev: string, formData: FormData) => Promise<string>;
};

const inputClass =
  "h-11 w-full rounded-lg border border-[#D7DBE3] bg-white px-3.5 text-sm text-[#151821] placeholder:text-[#A0A6B3] outline-none duration-200 focus:border-(--color-main) focus:ring-2 focus:ring-(--color-main)/15";

export default function LoginForm({ action }: UserSignupFormProps) {
  const [state, formAction, pending] = useActionState(action, "");

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="user-email"
          className="text-sm font-medium text-[#151821]"
        >
          이메일
        </label>
        <input
          id="user-email"
          type="email"
          name="email"
          autoComplete="username"
          placeholder="user@example.com"
          required
          className={inputClass}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="user-password"
          className="text-sm font-medium text-[#151821]"
        >
          비밀번호
        </label>
        <input
          id="user-password"
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="비밀번호를 입력하세요"
          required
          className={inputClass}
        />
      </div>
      {state && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
        >
          {state}
        </p>
      )}
      <Button
        type="submit"
        disabled={pending}
        variant="primary"
        className="mt-1 h-11 w-full text-[15px]"
      >
        {pending ? "회원가입 중..." : "회원가입 완료"}
      </Button>
    </form>
  );
}
