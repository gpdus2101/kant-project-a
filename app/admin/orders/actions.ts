/**
 * [파일 역할]
 * 관리자 주문 상태 변경을 처리하는 Next.js Server Action 파일.
 * - 클라이언트 컴포넌트(OrderStatusForm)의 폼 제출을 받아 서버에서 권한·상태 규칙을 검증한 뒤
 *   Supabase PostgreSQL(public.orders)의 status를 업데이트하고 화면을 즉시 갱신한다.
 * - DB 비밀번호·접근 로직이 브라우저에 노출되지 않도록 반드시 "use server"로 서버에서만 실행한다.
 */
"use server";

import { pool } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { isAdminLoggedIn } from "@/lib/dal";
import { ALLOWED_NEXT_STATUSES, OrderStatus } from "@/types/order";
import { ORDER_STATUS_LABEL } from "@/types/order";

/**
 * [함수 역할]
 * 주문 1건의 상태(paid → preparing → ready → picked_up / cancelled)를 DB에서 변경한다.
 * - useActionState 훅에 연결해 사용하므로 첫 번째 인자(_prev: 이전 안내 메시지)와
 *   두 번째 인자(formData: 폼에서 넘어온 id, nextStatus)를 받는다.
 * - 반환값: 화면에 보여줄 성공 또는 실패 안내 문구 (string)
 */
export async function updateOrderStatus(
  _prev: string,
  formData: FormData,
): Promise<string> {
  // 폼에서 전달받은 주문번호(id)와 변경할 목표 상태(nextStatus)를 꺼낸다.
  const id = Number(formData.get("id"));
  const nextStatus = String(formData.get("nextStatus"));

  // 1단계(보안): 화면 접근 제한과 별개로, 서버 액션 호출 시에도 관리자 로그인 여부를 반드시 재검사한다.
  if (!(await isAdminLoggedIn())) {
    return "관리자 로그인이 필요합니다.";
  }

  try {
    // 2단계(조회): 현재 DB에 저장된 이 주문의 상태를 먼저 확인한다.
    const currentResult = await pool.query<{ status: OrderStatus }>(
      "SELECT status FROM public.orders WHERE id = $1",
      [id],
    );
    if (currentResult.rows.length === 0) return "주문을 찾을 수 없습니다.";

    // 3단계(상태 전이 검증): 화면에서 버튼을 숨기는 것 외에 서버에서도 허용된 다음 상태인지 검사한다.
    // (예: 완료/취소된 주문을 되돌리거나 단계를 건너뛰는 잘못된 요청을 차단)
    const currentStatus = currentResult.rows[0].status;
    if (
      !ALLOWED_NEXT_STATUSES[currentStatus].includes(nextStatus as OrderStatus)
    ) {
      return "변경할 수 없는 주문 상태입니다.";
    }

    // 4단계(DB 수정): 검증을 통과한 경우에만 orders 테이블의 status 컬럼을 새 상태로 업데이트한다.
    const result = await pool.query(
      "UPDATE public.orders SET status = $1 WHERE id = $2",
      [nextStatus, id],
    );
    if (result.rowCount === 0) return "주문을 찾을 수 없습니다.";

    // 5단계(화면 갱신): /admin/orders 경로의 서버 데이터를 다시 불러오게 해서
    // 새로고침 없이 위쪽 주문 목록과 아래쪽 주문 상세가 동시에 최신 상태로 바뀌도록 한다.
    revalidatePath("/admin/orders");
    return "주문 상태가 변경되었습니다.";
  } catch (error) {
    // DB 연결 오류 등 예기치 못한 에러 발생 시 서버 로그를 남기고 사용자에게 안내 문구를 반환한다.
    console.error(`상태 변경 실패`, error);
    return `상태 변경 실패`;
  }
}

/**
 * [함수 역할]
 * 관리자 주문 상세 패널(OrderForceStatusForm)에서 사용하는 강제 상태 변경 서버 액션.
 * - 목록의 순차 변경(updateOrderStatus)과 달리, 오조작 복구·예외 취소 등을 위해
 *   허용된 5개 OrderStatus 중 원하는 상태로 자유롭게 변경할 수 있다.
 * - 단, 관리자 로그인 여부와 유효한 상태 코드 여부는 서버에서 반드시 검증한다.
 */
export async function forceUpdateOrderStatus(
  _prev: string,
  formData: FormData,
): Promise<string> {
  // 폼에서 전달받은 주문번호(id)와 드롭다운에서 선택한 목표 상태(nextStatus)를 꺼낸다.
  const id = Number(formData.get("id"));
  const nextStatus = String(formData.get("nextStatus"));

  // 1단계(보안): 관리자 로그인 권한 재검사
  if (!(await isAdminLoggedIn())) {
    return "관리자 로그인이 필요합니다.";
  }

  // 2단계(유효성 검사): DB 제약조건에 정의된 5개 상태 코드 중 하나인지 확인
  if (!(nextStatus in ORDER_STATUS_LABEL)) {
    return "유효하지 않은 주문 상태입니다.";
  }

  try {
    // 3단계(DB 수정): orders 테이블의 status를 선택한 상태로 업데이트
    const result = await pool.query(
      "UPDATE public.orders SET status = $1 WHERE id = $2",
      [nextStatus, id],
    );
    if (result.rowCount === 0) return "주문을 찾을 수 없습니다.";

    // 4단계(화면 갱신): /admin/orders 경로 캐시 무효화로 목록·상세 화면 즉시 반영
    revalidatePath("/admin/orders");
    return "주문 상태가 변경되었습니다.";
  } catch (error) {
    console.error("상태 강제 변경 실패", error);
    return "상태 변경에 실패했습니다.";
  }
}
