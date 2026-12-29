// 관리자 로그인 액션

"use server";

import { pool } from "@/lib/db";
import { clearLoginAttempts, isLoginBlocked, LOGIN_BLOCKED } from "@/lib/login-limit";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminSession, deleteAdminSession } from "@/lib/session";

export async function checkAdmin(
  _prev: string,
  formData: FormData,
): Promise<string> {
  const adminEmail = String(formData.get("email")).trim();
  const adminPassword = String(formData.get("password"));

  // 비밀번호 대입을 막기 위해 시도 횟수를 제한한다.
  if (await isLoginBlocked("admin", adminEmail)) return LOGIN_BLOCKED;

  try {
    const results = await pool.query(
      "SELECT id, email, password FROM public.admin WHERE email = $1",
      [adminEmail],
    );
    const admin = results.rows[0];

    if (!admin) return "등록된 관리자 계정과 다릅니다.";
    if (admin.password !== adminPassword)
      return "등록된 관리자 계정과 다릅니다.";

    await createAdminSession(admin.id);
    await clearLoginAttempts("admin", adminEmail);
  } catch (error) {
    console.error(error);
    return "관리자 로그인에 실패했습니다.";
  }

  // 아무문제 없으면 관리자 메인 페이지로 리다이렉트
  revalidatePath("/admin");
  redirect("/admin");
}

// 로그아웃용 쿠키삭제 함수
export async function logoutAdmin(): Promise<void> {
  await deleteAdminSession();
  redirect("/admin/login");
}
