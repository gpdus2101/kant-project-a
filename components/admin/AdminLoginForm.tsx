// DB에 저장되어있는 관리자 이메일, 비밀번호를 Formdata의 카와 값으로 받아서 actions.ts로 넘겨준다.
"use client";

import { useActionState } from "react";

type AdminFormProps = {
  action: (prev: string, formData: FormData) => Promise<string>;
};

export default function AdminLoginForm({ action }: AdminFormProps) {
  const [state, formAction, pending] = useActionState(action, "");

  return (
    <form action={formAction} className="admin-form">
      <label>
        이메일 <input name="email" required />
      </label>
      <label>
        비밀번호
        <input type="password" name="password" required />
      </label>
      <button type="submit" disabled={pending}>
        {pending ? "확인중..." : "확인"}
      </button>
      <p>{state}</p>
    </form>
  );
}
