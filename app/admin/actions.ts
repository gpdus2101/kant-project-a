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
    await pool.query("SELECT ");

    if (!isValidAdminId(id)) return "잘못된 관리자 번호입니다.";
  } catch (error) {}
}

export async function updateMember(
  _prev: string,
  formData: FormData,
): Promise<string> {
  const id = Number(formData.get("id"));
  const email = String(formData.get("email")).trim();
  const name = String(formData.get("name")).trim();

  if (!isValidMemberId(id)) return "잘못된 회원 번호입니다.";

  try {
    await pool.query(
      "UPDATE public.members SET email = $1, name = $2 WHERE id = $3",
      [email, name, id],
    );
    // TODO: 없는 번호나 잘못된 번호(/members/abc/edit)는 not-found 화면
  } catch (error) {
    if (isDuplicateEmail(error)) return "이미 사용중인 이메일 입니다.";
    console.error(error);
    return "회원정보 수정에 실패했습니다.";
  }

  revalidatePath("/members");
  redirect("/members");
}

export async function deleteMember(
  _prev: string,
  formData: FormData,
): Promise<string> {
  const id = Number(formData.get("id"));

  if (!isValidMemberId(id)) return "잘못된 회원 번호입니다.";
  try {
    const result = await pool.query(
      "DELETE FROM public.members WHERE id = $1",
      [id],
    );
    if (result.rowCount === 0) return "삭제할 회원이 없습니다.";
  } catch (error) {
    console.error(error);
    return "회원 삭제에 실패했습니다.";
  }
  revalidatePath("/members");
  revalidatePath(`/members/${id}`);
  redirect("/members");
}
