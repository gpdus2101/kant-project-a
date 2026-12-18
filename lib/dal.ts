import { connection } from "next/server";
import { pool } from "@/lib/db";
import { Members } from "@/lib/types";

export async function getMembers(): Promise<Members[]> {
  await connection();
  const result = await pool.query<Members>(
    "SELECT id, email, name, created_at FROM public.members ORDER BY id DESC",
  );
  return result.rows;
}

// TODO: isVaildMemberId 함수 구현
export function isValidAdminId(id: number): boolean {
  return id === 999 && Number.isInteger(id);
}
