/**
 * [파일 역할]
 * Supabase PostgreSQL(orders, order_items, products)에서 관리자 주문 데이터를 조회하는 DAL 파일.
 * 화면 컴포넌트(page.tsx)와 DB 쿼리 로직을 분리하여 유지보수를 쉽게 하기 위해 만들었다.
 */
import { pool } from "@/lib/db";
import { connection } from "next/server";
import {
  Order,
  OrderItem,
  OrderSortValue,
  OrderStatus,
  OrderStatusCounts,
} from "@/types/order";

// 정렬 코드 → SQL ORDER BY 고정 매핑 (화이트리스트)
// - 사용자 입력 문자열을 SQL에 직접 붙이면 SQL Injection 위험이 있으므로 검증된 코드로만 매핑한다.
// - 같은 시각·같은 금액 주문이 섞이지 않도록 보조 정렬 기준(id)을 함께 둔다.
const ORDER_BY_SQL: Record<OrderSortValue, string> = {
  latest: "created_at DESC, id DESC",
  oldest: "created_at ASC, id ASC",
  price_desc: "total_price DESC, id DESC",
  price_asc: "total_price ASC, id ASC",
};

/**
 * [함수 역할]
 * 관리자 주문 관리 페이지에 표시할 주문 목록과 각 주문의 음료 품목(items)을 함께 조회한다.
 * - status를 생략하면 전체 주문을, OrderStatus를 넘기면 해당 상태의 주문만 필터링해서 가져온다.
 * - sort로 정렬 기준(최신순·오래된순·결제 금액 높은순/낮은순)을 지정하며 기본값은 "latest"이다.
 * - 사용처: app/admin/orders/page.tsx
 * - 반환값: 각 주문 안에 items(OrderItem[])가 묶인 Order 배열
 */
export async function getOrders(
  status?: OrderStatus,
  sort: OrderSortValue = "latest",
): Promise<Order[]> {
  // Next.js 캐시를 비활성화하고 요청할 때마다 DB에서 최신 주문 상태를 불러오기 위해 호출
  await connection();

  // 화이트리스트 매핑 객체에서 현재 정렬 코드에 해당하는 ORDER BY 절을 꺼낸다.
  const orderBy = ORDER_BY_SQL[sort];

  // 1단계: 주문 기본 정보 조회
  // - status가 없으면(전체 탭) 조건 없이 조회하고, status가 있으면 WHERE status = $1로 필터링한다.
  // - 바로 return하지 않고 변수에 담아두는 이유: 아래 2단계 음료 목록과 합치기 위해서다.
  const orderResult = !status
    ? await pool.query<Order>(
        `SELECT id, created_at, status, total_price, recipient_name, recipient_phone, address
        FROM public.orders
        ORDER BY ${orderBy}`,
      )
    : await pool.query<Order>(
        `SELECT id, created_at, status, total_price, recipient_name, recipient_phone, address
        FROM public.orders
        WHERE status = $1
        ORDER BY ${orderBy}`,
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

/**
 * [함수 역할]
 * 관리자 주문 관리 페이지의 상태별 필터 탭에 표시할 전체/상태별 주문 건수를 집계한다.
 * - 현재 필터링된 목록이 아니라 전체 DB 주문 기준 건수를 구해 각 탭에 "주문 접수 (8)" 형태로 보여준다.
 * - DB에 해당 상태의 주문이 0건이어도 그룹 결과에서 누락되지 않도록 모든 상태를 0으로 초기화한다.
 */
export async function getOrderStatusCounts(): Promise<OrderStatusCounts> {
  // 주문 생성·취소·상태 변경 직후 탭 건수도 즉시 갱신되도록 요청마다 DB에서 새로 조회
  await connection();

  // COUNT(*)::int: PostgreSQL COUNT는 기본 bigint(문자열)로 반환되므로 int로 캐스팅해 숫자로 받는다.
  const result = await pool.query<{ status: OrderStatus; count: number }>(
    `SELECT status, COUNT(*)::int AS count
     FROM public.orders
     GROUP BY status`,
  );

  // 모든 상태 키를 0으로 먼저 채워 두면, 아직 없는 상태도 undefined 대신 0으로 안전하게 표시된다.
  const counts: OrderStatusCounts = {
    all: 0,
    paid: 0,
    preparing: 0,
    ready: 0,
    picked_up: 0,
    cancelled: 0,
  };

  // GROUP BY 결과를 상태별 칸에 담고, 동시에 전체 합계(all)에도 누적한다.
  for (const row of result.rows) {
    if (row.status in counts) {
      counts[row.status] = row.count;
      counts.all += row.count;
    }
  }

  return counts;
}
