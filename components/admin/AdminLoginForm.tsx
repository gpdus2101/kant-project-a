"use client";

import { useActionState } from "react";
import type { Admin } from "@/types/admin";

type AdminFormProps = {
  action: (prev: string, formData: FormData) => Promise<string>;
  admin?: Admin;
};

export default function MemberForm({ action, admin }: AdminFormProps) {
  const [state, formAction, pending] = useActionState(action, "");

  return (
    <form action={formAction} className="admin-form">
      {admin && <input type="hidden" name="id" value={admin.id} />}
      <label>
        이메일 <input name="email" required defaultValue={admin?.email} />
      </label>
      <label>
        이름 <input name="name" required defaultValue={admin?.name} />
      </label>
      {!admin && (
        <>
          <label>
            비밀번호
            <input type="password" name="password" required />
          </label>
          <label>
            비밀번호 확인
            <input type="password" name="passwordConfirm" required />
          </label>
        </>
      )}
      <button type="submit" disabled={pending}>
        {pending ? "확인중..." : "확인"}
      </button>
      <p>{state}</p>
    </form>
  );
}
