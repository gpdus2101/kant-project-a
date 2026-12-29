import "server-only";
import { connection } from "next/server";
import { pool, withTransaction } from "@/lib/db";
import { restoreOrderStock } from "@/lib/stock";
import { MIN_PASSWORD_LENGTH } from "@/lib/utils";
import type {
  MemberProfile,
  UpdateMemberProfile,
  profileActionState,
  MyOrder,
  MyOrderDetail,
  ChangePasswordState,
} from "@/types/mypage";

import type { OrderItem } from "@/types/order";

// 회원 정보 조회
export async function getMemberProfile(
  memberId: number,
): Promise<MemberProfile | null> {
  await connection();

  const result = await pool.query<MemberProfile>(
    `SELECT id, email, name, phone, address
   FROM public.members
   WHERE id = $1
     AND deleted_at IS NULL`,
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
   WHERE id = $4
     AND deleted_at IS NULL`,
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
      message: "이름을 입력해 주세요.",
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
      : "회원정보 수정에 실패했습니다.",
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
      created_at
    FROM public.orders
    WHERE member_id = $1
    ORDER BY created_at DESC, id DESC`,
    [memberId],
  );

  return result.rows;
}

// 회원별 주문 상세 조회
export async function getMyOrderDetail(
  memberId: number,
  orderId: number,
): Promise<MyOrderDetail | null> {
  await connection();

  // 1. 주문 기본정보 및 소유자 확인
  const orderResult = await pool.query<MyOrder>(
    `SELECT
      id,
      total_price,
      status,
      created_at
    FROM public.orders
    WHERE id = $1 AND member_id = $2`,
    [orderId, memberId],
  );

  const order = orderResult.rows[0];

  // 2. 주문이 없거나 본인의 주문이 아닌 경우
  if (!order) {
    return null;
  }

  // 3. 주문에 포함된 상품 조회
  const itemResult = await pool.query<OrderItem>(
    `SELECT
      oi.id,
      oi.order_id,
      p.name,
      oi.quantity,
      oi.unit_price,
      oi.options
    FROM public.order_items AS oi
    JOIN public.products AS p
      ON p.id = oi.product_id
    JOIN public.orders AS o
      ON o.id = oi.order_id
    WHERE oi.order_id = $1 AND o.member_id = $2
    ORDER BY oi.id ASC`,
    [orderId, memberId],
  );

  // 4. 주문 기본정보와 주문 상품을 합쳐서 반환
  return {
    ...order,
    items: itemResult.rows,
  };
}

// 회원별 주문 취소 (재고도 함께 복구)
export async function cancelMyOrder(
  memberId: number,
  orderId: number,
): Promise<boolean> {
  return withTransaction(async (client) => {
    const result = await client.query(
      `UPDATE public.orders
       SET status = 'cancelled'
       WHERE id = $1
         AND member_id = $2
         AND status = 'paid'`,
      [orderId, memberId],
    );
    if (result.rowCount !== 1) return false;

    await restoreOrderStock(client, orderId);
    return true;
  });
}

// 회원 비밀번호 변경
// 개발용 임시 구현: 추후 비밀번호 해싱 방식 적용 필요
export async function changeMemberPassword(
  memberId: number,
  formData: FormData,
): Promise<ChangePasswordState> {
  const currentPassword = String(formData.get("currentPassword") ?? "");

  const newPassword = String(formData.get("newPassword") ?? "");

  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  // 필수 입력 검증
  if (!currentPassword || !newPassword || !confirmPassword) {
    return {
      success: false,
      message: "모든 항목을 입력해 주세요.",
    };
  }

  // 새 비밀번호 일치 여부 확인
  if (newPassword !== confirmPassword) {
    return {
      success: false,
      message: "새 비밀번호가 일치하지 않습니다.",
    };
  }

  // 새 비밀번호 길이 검증
  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return {
      success: false,
      message: `새 비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상 입력해 주세요.`,
    };
  }

  // 기존 비밀번호와 동일한지 확인
  if (currentPassword === newPassword) {
    return {
      success: false,
      message: "기존 비밀번호와 다른 비밀번호를 입력해 주세요.",
    };
  }

  // 현재 비밀번호 검증 및 변경
  // 탈퇴한 회원은 비밀번호 변경 불가
  const result = await pool.query(
    `UPDATE public.members
   SET password = $1
   WHERE id = $2
     AND password = $3
     AND deleted_at IS NULL`,
    [newPassword, memberId, currentPassword],
  );
  const success = result.rowCount === 1;

  return {
    success,
    message: success
      ? "비밀번호가 변경되었습니다."
      : "현재 비밀번호가 일치하지 않거나 회원정보를 찾을 수 없습니다.",
  };
}
// 회원 탈퇴 (Soft Delete)
// 기존 회원 및 주문 기록을 보존하고 탈퇴 일시만 저장한다.
export async function deleteMemberAccount(memberId: number): Promise<boolean> {
  const result = await pool.query(
    `
    UPDATE public.members AS m
    SET deleted_at = NOW()
    WHERE m.id = $1
      AND m.deleted_at IS NULL
      AND NOT EXISTS (
        SELECT 1
        FROM public.orders AS o
        WHERE o.member_id = m.id
          AND o.status IN (
            'paid',
            'preparing',
            'ready'
          )
      )
    `,
    [memberId],
  );

  return result.rowCount === 1;
}
