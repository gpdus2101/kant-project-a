// DB에 저장되어있는 관리자 이메일, 비밀번호를 Formdata의 카와 값으로 받아서 actions.ts로 넘겨준다.
"use client";

import { useActionState } from "react";
import Button from "@/components/ui/Button";

type AdminFormProps = {
  action: (prev: string, formData: FormData) => Promise<string>;
};

const inputClass =
  "h-11 w-full rounded-lg border border-[#D7DBE3] bg-white px-3.5 text-sm text-[#151821] placeholder:text-[#A0A6B3] outline-none duration-200 focus:border-(--color-main) focus:ring-2 focus:ring-(--color-main)/15";

export default function AdminLoginForm({ action }: AdminFormProps) {
  const [state, formAction, pending] = useActionState(action, "");

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="admin-email" className="text-sm font-medium text-[#151821]">
          이메일
        </label>
        <input
          id="admin-email"
          type="email"
          name="email"
          autoComplete="username"
          placeholder="admin@example.com"
          required
          className={inputClass}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="admin-password" className="text-sm font-medium text-[#151821]">
          비밀번호
        </label>
        <input
          id="admin-password"
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="비밀번호를 입력하세요"
          required
          className={inputClass}
        />
      </div>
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
