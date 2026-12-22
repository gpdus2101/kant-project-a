import "server-only";
import { connection } from "next/server";
import { pool } from "@/lib/db";
import type {
  MemberProfile,
  UpdateMemberProfile,
  profileActionState,
  MyOrder,
} from "@/types/mypage";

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

// 회원정보 입력값 검증 및 수정
// memberId는 추후 서버에서 검증한 로그인 세션으로 전달
export async function saveMemberProfile(
  memberId: number,
  formData: FormData,
): Promise<profileActionState> {
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();

  // 이름 필수 입력 검증
  if (!name) {
    return {
      success: false,
      message: "이름을 임력해 주세요",
    };
  }
  // 회원정보 수정
  const success = await updateMemberProfile(memberId, {
    name,
    phone: phone || null,
    address: address || null,
  });

  return {
    success,
    message: success
      ? "회원정보가 수정되었습니다."
      : "회원정보가 수정에 실패했습니다.",
  };
}

// 회원별 주문 내역 조회
export async function getMyOrders(memberId: number): Promise<MyOrder[]> {
  await connection();

  const result = await pool.query<MyOrder>(
    `SELECT
    id,
    total_price,
    status,
    create_at
    FROM public.orders
    WHERE member_id =$1
    ORDER BY create_at DESC, id DESC`,
    [memberId],
  );

  return result.rows;
}
