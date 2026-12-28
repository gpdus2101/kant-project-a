// 관리자 로그인 아이디 확인 및 회원 데이터 요청 함수

import { connection } from "next/server";
import { pool } from "@/lib/db";
import { getPaging, type PageParam } from "@/lib/paginate";
import { MemberOrder, Members } from "@/types/admin";
import { getSessionAdminId } from "@/lib/session";

// 회원 목록에서 현재 페이지에 해당하는 회원만 가져온다. (검색어(q)가 있으면 검색어와 맞는 회원만 대상으로 한다.)
export async function getMembers(q: string | undefined, page: PageParam) {
  await connection();

  const where = q
    ? "WHERE email ILIKE $1 OR name ILIKE $1 OR phone ILIKE $1"
    : "";
  const orderBy = q ? "created_at DESC, id DESC" : "id DESC";
  const values = q ? [`%${q}%`] : [];

  // 페이지 번호 계산에 필요한 전체 회원 수
  const countResult = await pool.query(
    `SELECT COUNT(*) AS count FROM public.members ${where}`,
    values,
  );
  const paging = getPaging(Number(countResult.rows[0].count), page);

  const result = await pool.query<Members>(
    `SELECT
     id,
     email,
     name,
     phone,
     created_at,
     address,
     deleted_at
   FROM public.members ${where}
   ORDER BY ${orderBy}
   LIMIT $${values.length + 1}
   OFFSET $${values.length + 2}`,
    [...values, paging.pageSize, (paging.pageNo - 1) * paging.pageSize],
  );

  return { pagedItems: result.rows, paging };
}

// 회원 상세정보 조회 (탈퇴 일시 포함)
export async function getMember(id: string): Promise<Members | undefined> {
  await connection();

  const result = await pool.query<Members>(
    `
    SELECT
      id,
      email,
      name,
      created_at,
      address,
      phone,
      deleted_at
    FROM public.members
    WHERE id = $1
    `,
    [id],
  );

  return result.rows[0];
}

// 회원 결제내역 데이터 가져오기
export async function getMemberOrder(id: string): Promise<MemberOrder[]> {
  await connection();
  const result = await pool.query<MemberOrder>(
    "SELECT id, status, total_price, created_at FROM public.orders WHERE member_id = $1 ORDER BY created_at DESC",
    [id],
  );
  return result.rows;
}

// 관리자 세션(JWT)에 관리자 id가 있으면 true, 없으면 false를 반환
export async function isAdminLoggedIn(): Promise<boolean> {
  const adminId = await getSessionAdminId();
  if (adminId) return true;
  else return false;
}

// 로그인한 관리자 정보 가져오기 (로그인하지 않았으면 undefined)
export async function getCurrentAdmin(): Promise<
  { id: number; name: string } | undefined
> {
  const adminId = await getSessionAdminId();
  if (!adminId) return undefined;

  const result = await pool.query<{ id: number; name: string }>(
    "SELECT id, name FROM public.admin WHERE id = $1",
    [adminId],
  );
  return result.rows[0];
}
