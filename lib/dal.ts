// 관리자 로그인 아이디 확인 및 회원 데이터 요청 함수

import { connection } from "next/server";
import { pool } from "@/lib/db";
import { Members } from "@/types/admin";
import { cookies } from "next/headers";

// 회원 데이터를 서버로 부터 가져온다. (검색(q)이 있으면 검색어와 맞는 회원을, 없으면 전체회원을 가져온다.)
export async function getMembers(q?: string): Promise<Members[]> {
  await connection();
  if (!q) {
    const result = await pool.query<Members>(
      "SELECT id, email, name, phone, created_at FROM public.members ORDER BY id DESC",
    );
    return result.rows;
  }
  const result = await pool.query<Members>(
    "SELECT id, email, name, phone, created_at FROM public.members WHERE email ILIKE $1 OR name ILIKE $1 OR phone ILIKE $1 ORDER BY created_at DESC",
    [`%${q}%`],
  );
  return result.rows;
}

// 액션에서 로그인 확인후 생성한 쿠키의 값과 맞는지 확인후 boolean으로 반환
export async function isAdminLoggedIn(): Promise<boolean> {
  const cookieStore = await cookies();
  const session = cookieStore.get("admin_session");
  return session?.value === "admin";
}
