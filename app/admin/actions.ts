// 관리자 로그인 액션

"use server";

import { isValidAdminId } from "@/lib/dal";
import { pool } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { resolve } from "path";
import { DatabaseError } from "pg";

export async function checkAdminId(
  _prev: string,
  formData: FormData,
): Promise<string> {
  const adminId = Number(formData.get("id"));

  try {
    await pool.query("SELECT id FROM public.admin WHERE id = 999");

    if (!isValidAdminId(adminId)) return "잘못된 관리자 번호입니다.";
  } catch (error) {
    console.error(error);
    return "관리자 로그인에 실패했습니다.";
  }

  revalidatePath("/members");
  redirect("/members");
}
