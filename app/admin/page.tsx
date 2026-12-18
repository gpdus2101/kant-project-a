// 관리자 로그인 폼
"use client";

export default function AdminForm({ action, admin }: AdminFormProps) {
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
        {pending ? "저장중..." : "저장"}
      </button>
      <p>{state}</p>
    </form>
  );
}
