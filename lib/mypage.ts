import "server-only";
import { connection } from "next/server";
import { pool } from "@/lib/db";
import type { MemberProfile } from "@/types/mypage";

// 회원 정보 조회
export async function getMemberProfile(
  memberId: number,
): Promise<MemberProfile | null> {
  await connection();

  const result = await pool.query<MemberProfile>(
    `SELECT id, email, name, phone, address
            FROM public.membets
            WHERE id=$1`,
    [memberId],
  );

  return result.rows[0] ?? null;
}
