// 관리자 로그인 액션

"use server";

import { pool } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export async function checkAdmin(
  _prev: string,
  formData: FormData,
): Promise<string> {
  const adminEmail = String(formData.get("email")).trim();
  const adminPassword = String(formData.get("password"));

  try {
    const results = await pool.query(
      "SELECT id, email, password FROM public.admin WHERE email = $1",
      [adminEmail],
    );
    const admin = results.rows[0];

    if (!admin) return "등록된 관리자 계정과 다릅니다.";
    if (Number(admin.id) !== 999) return "관리자 id와 다릅니다.";
    if (admin.password !== adminPassword)
      return "등록된 관리자 계정과 다릅니다.";
  } catch (error) {
    console.error(error);
    return "관리자 로그인에 실패했습니다.";
  }

  // 관리자 로그인 확인용 쿠키 생성
  const cookieStore = await cookies();
  cookieStore.set("admin_session", "admin", {
    httpOnly: true,
    path: "/admin",
    maxAge: 60 * 60 * 24,
  });

  // 아무문제 없으면 관리자 메인 페이지로 리다이렉트
  revalidatePath("/admin");
  redirect("/admin");
}

// 로그아웃용 쿠키삭제 함수
export async function logoutAdmin(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete({ name: "admin_session", path: "/admin" });
  redirect("/admin/login");
}
