/**
 * [파일 역할]
 * Supabase PostgreSQL(orders, order_items, products)에서 관리자 주문 데이터를 조회하는 DAL 파일.
 * 화면 컴포넌트(page.tsx)와 DB 쿼리 로직을 분리하여 유지보수를 쉽게 하기 위해 만들었다.
 */
import { pool } from "@/lib/db";
import { connection } from "next/server";
import { Order, OrderItem, OrderStatus } from "@/types/order";

/**
 * [함수 역할]
 * 관리자 주문 관리 페이지에 표시할 주문 목록과 각 주문의 음료 품목(items)을 함께 조회한다.
 * - status를 생략하면 전체 주문을, OrderStatus를 넘기면 해당 상태의 주문만 필터링해서 가져온다.
 * - 사용처: app/admin/orders/page.tsx
 * - 반환값: 각 주문 안에 items(OrderItem[])가 묶인 Order 배열
 */
export async function getOrders(status?: OrderStatus): Promise<Order[]> {
  // Next.js 캐시를 비활성화하고 요청할 때마다 DB에서 최신 주문 상태를 불러오기 위해 호출
  await connection();

  // 1단계: 주문 기본 정보 조회
  // - status가 없으면(전체 탭) 조건 없이 조회하고, status가 있으면 WHERE status = $1로 필터링한다.
  // - 바로 return하지 않고 변수에 담아두는 이유: 아래 2단계 음료 목록과 합치기 위해서다.
  const orderResult = !status
    ? await pool.query<Order>(
        `SELECT id, created_at, status, total_price, recipient_name, recipient_phone, address
        FROM public.orders`,
      )
    : await pool.query<Order>(
        `SELECT id, created_at, status, total_price, recipient_name, recipient_phone, address
        FROM public.orders
        WHERE status = $1`,
        [status],
      );

  // 2단계: 주문에 포함된 음료 품목 조회
  // - order_items에는 메뉴명 대신 product_id만 있으므로 products 테이블과 JOIN하여 메뉴명(p.name)을 함께 가져온다.
  // - orders와 직접 JOIN하지 않고 따로 조회하는 이유: 음료가 여러 잔인 주문이 결과에서 중복 행으로 불어나는 것을 막기 위해서다.
  const itemResult = await pool.query<OrderItem>(
    `SELECT oi.id, oi.order_id, p.name, oi.quantity, oi.unit_price, oi.options
        FROM public.order_items oi
        JOIN public.products p ON p.id = oi.product_id
        ORDER BY oi.id ASC`,
  );

  // 3단계: 주문 1건마다 자신의 음료 품목만 묶어서 최종 Order[] 형태로 조립
  return orderResult.rows.map((order) => {
    // 전체 음료 목록(itemResult) 중 현재 주문(order.id)에 속한 음료만 filter로 골라낸다.
    const myItems = itemResult.rows.filter(
      (item) => item.order_id === order.id,
    );

    // 주문 기본 정보에 골라낸 음료 배열(myItems)을 붙여 완성된 Order 객체를 반환한다.
    return {
      id: order.id,
      created_at: order.created_at,
      status: order.status,
      total_price: order.total_price,
      recipient_name: order.recipient_name,
      recipient_phone: order.recipient_phone,
      address: order.address,
      items: myItems,
    };
  });
}
