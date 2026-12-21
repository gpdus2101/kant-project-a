import { pool } from "@/lib/db";
import { connection } from "next/server";
import { Order, OrderStatus } from "@/types/order";

/**
 * [함수 역할]
 * 1. 관리자 대시보드 주문 관리 페이지에서 주문 목록을 만들기 위해 DB에서 데이터를 가져온다.
 * 2. 상태별 필터 목록을 만들기 위해 매개변수 옵셔널 OrderStatus 타입으로 데이터를 가져온다.
 * - 사용처: app/admin/dashboard/orders/page.tsx
 * - 반환값: Order 배열
 */
export async function getOrders(status?: OrderStatus): Promise<Order[]> {
  // 캐시를 끄고 요청할 때마다 DB의 최신 데이터를 불러오기 위해 호출
  await connection();
  if (!status) {
    const result = await pool.query<Order>(
      //   "SELECT id, recipient_name, status, total_price, created_at FROM public.orders ORDER BY id DESC",
      `SELECT o.id, o.recipient_name, o.status, o.total_price, o.created_at, (ARRAY_AGG(p.name ORDER BY oi.id))[1] AS first_item, COUNT(oi.id):: int AS item_count
      FROM public.orders AS o 
      JOIN public.order_items AS oi ON oi.order_id = o.id
      JOIN public.products AS p ON p.id = oi.product_id
      GROUP BY o.id ORDER BY o.created_at DESC;`,
    );
    return result.rows;
  } else {
    const result = await pool.query<Order>(
      `SELECT o.id, o.recipient_name, o.status, o.total_price, o.created_at, (ARRAY_AGG(p.name ORDER BY oi.id))[1] AS first_item, COUNT(oi.id):: int AS item_count
      FROM public.orders AS o 
      JOIN public.order_items AS oi ON oi.order_id = o.id
      JOIN public.products AS p ON p.id = oi.product_id
      GROUP BY o.id ORDER BY o.created_at DESC;`,
      [status],
    );
    return result.rows;
  }
}
