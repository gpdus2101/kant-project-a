/**
 * [파일 역할]
 * 사용자 회원가입(/signup) 요청을 처리하는 서버 액션이다.
 * - 클라이언트 검증을 우회한 직접 요청도 차단하기 위해 DB 조회 전에 서버에서 동일한 기준으로 입력값을 검증한다.
 */

"use server";

import { pool } from "@/lib/db";
import { isValidEmail, MIN_PASSWORD_LENGTH, normalizeEmail } from "@/lib/utils";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

/**
 * [함수 역할]
 * 회원가입 폼 데이터를 검증한 뒤 public.members 테이블에 신규 회원을 등록하고 /login으로 이동한다.
 * - 검증 실패 시 사용자에게 표시할 한국어 오류 문구를 반환하고, 성공 시 redirect("/login")을 수행한다.
 */
export async function signupUser(
  _prev: string,
  formData: FormData,
): Promise<string> {
  // 1단계(안전한 FormData 파싱): 누락 필드가 String(null) → "null"로 변환되지 않도록 normalizeEmail과 ?? ""를 사용한다.
  const userEmail = normalizeEmail(formData.get("email"));
  const userPassword = String(formData.get("password") ?? "");
  const userPasswordConfirm = String(formData.get("password-confirm") ?? "");
  const userName = String(formData.get("name") ?? "").trim();
  const userPhone = String(formData.get("phone") ?? "").trim() || null;
  const userAddress = String(formData.get("address") ?? "").trim() || null;

  // 2단계(DB 조회 전 입력값 검증): 잘못된 이메일·빈 비밀번호·불일치 비밀번호·이름 길이 위반은 DB 접근 없이 즉시 차단한다.
  if (!userEmail) return "이메일을 입력해 주세요.";
  if (!isValidEmail(userEmail)) return "올바른 이메일 형식을 입력해 주세요.";
  if (!userPassword) return "비밀번호를 입력해 주세요.";
  if (userPassword.length < MIN_PASSWORD_LENGTH)
    return `비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상 입력해 주세요.`;
  if (userPassword !== userPasswordConfirm)
    return "비밀번호가 일치하지 않습니다.";
  if (userName.length > 20 || userName.length < 2)
    return "이름은 2~20자로 입력해 주세요.";

  try {
    // 3단계(대소문자 무관 중복 이메일 확인): 기존 대문자 포함 계정과도 중복 가입이 되지 않도록 LOWER(email)로 비교한다.
    const checkEmail = await pool.query(
      "SELECT id FROM public.members WHERE LOWER(email) = $1",
      [userEmail],
    );
    const emailVerify = checkEmail.rows[0];

    if (emailVerify) return "이미 가입된 이메일 입니다.";

    // 정규화된 소문자 이메일로 신규 회원 정보를 저장한다.
    await pool.query(
      "INSERT INTO public.members (email, password, name, phone, address) VALUES ($1, $2, $3, $4, $5)",
      [userEmail, userPassword, userName, userPhone, userAddress],
    );
  } catch (error) {
    console.error(error);
    return "회원가입에 실패했습니다.";
  }

  // 4단계(완료 처리): 로그인 페이지 캐시를 갱신한 뒤 로그인 화면으로 이동한다.
  revalidatePath("/login");
  redirect("/login");
}
