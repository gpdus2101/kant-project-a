/**
 * [파일 역할]
 * Supabase PostgreSQL(orders, order_items, products)에서 관리자 주문 데이터를 조회하는 DAL 파일.
 * 화면 컴포넌트(page.tsx)와 DB 쿼리 로직을 분리하여 유지보수를 쉽게 하기 위해 만들었다.
 */
import { pool } from "@/lib/db";
import { getPaging, type PageParam } from "@/lib/paginate";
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

const ORDER_COLUMNS =
  "id, created_at, status, total_price, recipient_name, recipient_phone, address";

type OrderFilters = {
  status?: OrderStatus; // 없으면 전체
  sort?: OrderSortValue;
  keyword?: string; // 주문번호 또는 주문자명
  from?: string; // 시작일 (YYYY-MM-DD, 한국 시간)
  to?: string; // 종료일
  page?: PageParam;
};

/**
 * [함수 역할]
 * 주문 목록에 각 주문의 음료 품목(items)을 붙인다.
 * - 품목은 전달받은 주문의 것만 조회하고, 메뉴명은 products와 JOIN하여 가져온다.
 */
async function attachItems(orders: Omit<Order, "items">[]): Promise<Order[]> {
  if (orders.length === 0) return [];

  const itemResult = await pool.query<OrderItem>(
    `SELECT oi.id, oi.order_id, p.name, oi.quantity, oi.unit_price, oi.options
     FROM public.order_items oi
     JOIN public.products p ON p.id = oi.product_id
     WHERE oi.order_id = ANY($1::int[])
     ORDER BY oi.id ASC`,
    [orders.map((order) => order.id)],
  );
  return orders.map((order) => ({
    ...order,
    items: itemResult.rows.filter((item) => item.order_id === order.id),
  }));
}

/**
 * [함수 역할]
 * 관리자 주문 관리 페이지에 표시할 주문을 조건에 맞춰 현재 페이지만큼만 조회한다.
 * - 주문이 많아져도 느려지지 않도록 검색·날짜 필터와 페이징을 모두 DB에서 처리한다.
 * - 사용처: app/admin/orders/page.tsx
 */
export async function getOrders({
  status,
  sort = "latest",
  keyword,
  from,
  to,
  page,
}: OrderFilters) {
  // 요청할 때마다 DB에서 최신 주문 상태를 불러오기 위해 호출
  await connection();

  const conditions: string[] = [];
  const values: string[] = [];
  // 값은 SQL에 직접 붙이지 않고 $1, $2...로 전달한다. (SQL Injection 방지)
  const addCondition = (value: string | undefined, toSql: (param: string) => string) => {
    if (!value) return;
    values.push(value);
    conditions.push(toSql(`$${values.length}`));
  };
  const orderDate = `to_char(created_at AT TIME ZONE 'Asia/Seoul', 'YYYY-MM-DD') COLLATE "C"`;

  addCondition(status, (param) => `status = ${param}`);
  addCondition(
    keyword,
    (param) =>
      `(strpos(recipient_name, ${param}) > 0 OR strpos(id::text, ${param}) > 0)`,
  );
  addCondition(from, (param) => `${orderDate} >= ${param}`);
  addCondition(to, (param) => `${orderDate} <= ${param}`);

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const countResult = await pool.query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM public.orders ${where}`,
    values,
  );
  const paging = getPaging(countResult.rows[0].count, page);

  const orderResult = await pool.query<Omit<Order, "items">>(
    `SELECT ${ORDER_COLUMNS} FROM public.orders ${where}
     ORDER BY ${ORDER_BY_SQL[sort]}
     LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
    [...values, paging.pageSize, (paging.pageNo - 1) * paging.pageSize],
  );

  return { pagedItems: await attachItems(orderResult.rows), paging };
}

/**
 * [함수 역할]
 * 상세 패널에 표시할 주문 1건을 조회한다. (status를 넘기면 그 상태일 때만)
 */
export async function getOrder(
  id: number,
  status?: OrderStatus,
): Promise<Order | undefined> {
  await connection();

  const result = await pool.query<Omit<Order, "items">>(
    `SELECT ${ORDER_COLUMNS} FROM public.orders
     WHERE id = $1 AND ($2::text IS NULL OR status = $2)`,
    [id, status ?? null],
  );
  return (await attachItems(result.rows))[0];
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
