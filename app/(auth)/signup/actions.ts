// 사용자 회원가입 서버 액션

"use server";

import { pool } from "@/lib/db";
import { isValidEmail, normalizeEmail } from "@/lib/utils";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function signupUser(
  _prev: string,
  formData: FormData,
): Promise<string> {
  const userEmail = normalizeEmail(formData.get("email"));
  const userPassword = String(formData.get("password") ?? "");
  const userPasswordConfirm = String(formData.get("password-confirm") ?? "");
  const userName = String(formData.get("name") ?? "").trim();
  const userPhone = String(formData.get("phone") ?? "").trim() || null;
  const userAddress = String(formData.get("address") ?? "").trim() || null;

  if (!userEmail) return "이메일을 입력해 주세요.";
  if (!isValidEmail(userEmail)) return "올바른 이메일 형식을 입력해 주세요.";
  if (!userPassword) return "비밀번호를 입력해 주세요.";
  if (userPassword !== userPasswordConfirm)
    return "비밀번호가 일치하지 않습니다.";
  if (userName.length > 20 || userName.length < 2)
    return "이름은 2~20자로 입력해 주세요.";

  try {
    const checkEmail = await pool.query(
      "SELECT id FROM public.members WHERE LOWER(email) = $1",
      [userEmail],
    );
    const emailVerify = checkEmail.rows[0];

    if (emailVerify) return "이미 가입된 이메일 입니다.";

    await pool.query(
      "INSERT INTO public.members (email, password, name, phone, address) VALUES ($1, $2, $3, $4, $5)",
      [userEmail, userPassword, userName, userPhone, userAddress],
    );
  } catch (error) {
    console.error(error);
    return "회원가입에 실패했습니다.";
  }

  revalidatePath("/login");
  redirect("/login");
}
