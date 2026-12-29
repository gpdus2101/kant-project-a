/**
 * [파일 역할]
 * 사용자 로그인·로그아웃을 처리하는 서버 액션이다.
 * - 회원가입 시 소문자 정규화(normalizeEmail)되어 저장된 계정과 기존 대소문자 혼용 계정 모두
 *   동일하게 로그인할 수 있도록 이메일 조회 조건을 LOWER(email) 기준으로 맞춘다.
 */

"use server";

import { getAfterLoginHref, parseAnswers, type BalanceAnswers } from "@/lib/balance";
import { pool } from "@/lib/db";
import { clearLoginAttempts, isLoginBlocked, LOGIN_BLOCKED } from "@/lib/login-limit";
import { normalizeEmail } from "@/lib/utils";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSession, deleteSession } from "@/lib/session";

/**
 * [함수 역할]
 * 입력한 이메일·비밀번호로 탈퇴하지 않은 회원을 조회하고, 일치하면 세션 쿠키를 발급한 뒤 /home으로 이동한다.
 * 추천메뉴 화면에서 온 경우(answers)에는 그 추천 결과 화면으로 돌아간다.
 */
export async function checkUser(
  answers: BalanceAnswers,
  _prev: string,
  formData: FormData,
): Promise<string> {
  // 누락 필드가 "null" 문자열로 변환되는 것을 방지하고, 앞뒤 공백 제거 및 소문자 정규화를 적용한다.
  const userEmail = normalizeEmail(formData.get("email"));
  const userPassword = String(formData.get("password") ?? "");

  // 비밀번호 대입을 막기 위해 시도 횟수를 제한한다.
  if (await isLoginBlocked("member", userEmail)) return LOGIN_BLOCKED;

  try {
    // 회원 탈퇴 기능 연동(deleted_at IS NULL) + 대소문자 무관 이메일 조회(LOWER(email) = $1)로
    // 신규 정규화 계정과 기존 대소문자 혼용 계정 모두 일관되게 매칭한다.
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

    // 인증 통과 시 사용자 ID 기반 서명 세션 쿠키를 생성한다.
    await createSession(user.id);
    await clearLoginAttempts("member", userEmail);
  } catch (error) {
    console.error(error);
    return "로그인에 실패했습니다.";
  }

  revalidatePath("/");
  // 브라우저에서 온 값이므로 답변을 다시 검증한 뒤 주소를 만든다.
  redirect(getAfterLoginHref(parseAnswers(answers ?? {})));
}

/**
 * [함수 역할]
 * 현재 사용자 세션 쿠키를 삭제하고 홈 화면(/home)으로 이동한다.
 */
export async function logoutUser(): Promise<void> {
  await deleteSession();
  redirect("/home");
}
