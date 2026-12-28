// 사용자 로그인 액션

"use server";

import { pool } from "@/lib/db";
import { normalizeEmail } from "@/lib/utils";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSession, deleteSession } from "@/lib/session";

export async function checkUser(
  _prev: string,
  formData: FormData,
): Promise<string> {
  const userEmail = normalizeEmail(formData.get("email"));
  const userPassword = String(formData.get("password") ?? "");

  try {
    // 회원 탈퇴 기능 연동:
    // 탈퇴하지 않은 회원만 로그인할 수 있도록 조회 조건 추가
    const results = await pool.query(
      `
  SELECT id, email, password
  FROM public.members
  WHERE LOWER(email) = $1
    AND deleted_at IS NULL
  `,
      [userEmail],
    );
    const user = results.rows[0];

    if (!user) return "등록된 회원님의 계정과 다릅니다.";
    if (user.password !== userPassword)
      return "등록된 회원님의 계정과 다릅니다.";

    await createSession(user.id);
  } catch (error) {
    console.error(error);
    return "로그인에 실패했습니다.";
  }

  revalidatePath("/");
  redirect("/home");
}

export async function logoutUser(): Promise<void> {
  await deleteSession();
  redirect("/home");
}
