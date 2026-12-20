import { pool } from "@/lib/db";
import { connection } from "next/server";
import { Order } from "@/types/order";

/**
 * [함수 역할] 관리자 대시보드 주문 관리 페이지에서 주문 목록을 만들기 위해 DB에서 데이터를 가져온다.
 * - 사용처: app/admin/dashboard/orders/page.tsx
 * - 반환값: Order 배열
 */
export async function getOrders(): Promise<Order[]> {
  // 캐시를 끄고 요청할 때마다 DB의 최신 데이터를 불러오기 위해 호출
  await connection();
  const result = await pool.query<Order>(
    "SELECT id, recipient_name, status, total_price, created_at FROM public.orders ORDER BY id DESC",
  );
  return result.rows;
}
