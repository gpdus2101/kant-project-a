import "server-only";
import { connection } from "next/server";
import { pool } from "@/lib/db";
import type { MemberProfile, UpdateMemberProfile } from "@/types/mypage";

// 회원 정보 조회
export async function getMemberProfile(
  memberId: number,
): Promise<MemberProfile | null> {
  await connection();

  const result = await pool.query<MemberProfile>(
    `SELECT id, email, name, phone, address
            FROM public.members
            WHERE id=$1`,
    [memberId],
  );

  return result.rows[0] ?? null;
}

// 회원정보 수정
export async function updateMemberProfile(
  memberId: number,
  profile: UpdateMemberProfile,
): Promise<boolean> {
  const result = await pool.query(
    `UPDATE public.members
     SET name = $1,
         phone = $2,
         address = $3
     WHERE id = $4`,
    [profile.name, profile.phone, profile.address, memberId],
  );

  return result.rowCount === 1;
}
