// DB에 저장되어있는 관리자 이메일, 비밀번호를 Formdata의 카와 값으로 받아서 actions.ts로 넘겨준다.
"use client";

import { useActionState } from "react";
import Button from "@/components/ui/Button";

type AdminFormProps = {
  action: (prev: string, formData: FormData) => Promise<string>;
};

export default function AdminLoginForm({ action }: AdminFormProps) {
  const [state, formAction, pending] = useActionState(action, "");

  return (
    <form action={formAction} className="flex flex-col gap-4 mx-auto max-w-xs">
      <label className="flex flex-col gap-1">
        이메일{" "}
        <input
          name="email"
          required
          className="border border-gray-300 rounded px-3 py-2"
        />
      </label>
      <label className="flex flex-col gap-1">
        비밀번호
        <input
          type="password"
          name="password"
          required
          className="border border-gray-300 rounded px-3 py-2 w-full"
        />
      </label>
      <Button type="submit" disabled={pending} variant="primary">
        {pending ? "확인중..." : "확인"}
      </Button>
      {state && <p className="text-sm text-red-500">{state}</p>}
    </form>
  );
}
