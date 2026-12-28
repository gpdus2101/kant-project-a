// 관리자 대시보드 데이터 조회 함수

import "server-only";
import { connection } from "next/server";
import { pool } from "@/lib/db";
import type {
  RecentOrder,
  MonthlyStats,
  DailyStats,
  StatsPeriod,
  CategorySales,
  TopProduct,
  HourlyStats,
} from "@/types/dashboard";

// 탈퇴하지 않은 전체 회원 수 조회
export async function getMemberCount(): Promise<number> {
  await connection();

  const memberResult = await pool.query(
    `
    SELECT COUNT(*) AS count
    FROM public.members
    WHERE deleted_at IS NULL
    `,
  );

  return Number(memberResult.rows[0].count);
}

// 전체 메뉴 수 조회
export async function getMenuCount(): Promise<number> {
  await connection();

  const productResult = await pool.query(
    "SELECT COUNT(*) AS count FROM products",
  );

  return Number(productResult.rows[0].count);
}

// 오늘 주문 수 조회 (한국 시간 기준)
export async function getTodayOrderCount(): Promise<number> {
  await connection();

  const todayOrderResult = await pool.query(`
    SELECT COUNT(*) AS count
    FROM orders
    WHERE (created_at AT TIME ZONE 'Asia/Seoul')::date
    = (NOW() AT TIME ZONE 'Asia/Seoul')::date
  `);

  return Number(todayOrderResult.rows[0].count);
}

// 오늘 매출 조회 (취소 주문 제외)
export async function getTotalSales(): Promise<number> {
  await connection();

  const salesResult = await pool.query(`
    SELECT COALESCE(SUM(total_price), 0) AS total
    FROM orders
    WHERE status != 'cancelled'
    AND (created_at AT TIME ZONE 'Asia/Seoul')::date
    = (NOW() AT TIME ZONE 'Asia/Seoul')::date
  `);

  return Number(salesResult.rows[0].total);
}

// 최근 주문 5건 및 주문자 이름 조회
export async function getRecentOrders(): Promise<RecentOrder[]> {
  await connection();

  const recentOrdersResult = await pool.query<RecentOrder>(`
    SELECT
      o.id,
      o.member_id,
      m.name AS member_name,
      o.total_price,
      o.status,
      o.created_at
    FROM orders AS o
    JOIN members AS m ON o.member_id = m.id
    ORDER BY o.created_at DESC, o.id DESC
    LIMIT 5
  `);

  return recentOrdersResult.rows;
}

// 이번 달 주문 수 및 매출 조회 (한국 시간 기준)
export async function getMonthlyStats(): Promise<MonthlyStats> {
  await connection();

  const result = await pool.query(`
    SELECT
      COUNT(*) AS monthly_order_count,
      COALESCE(
        SUM(total_price) FILTER (
          WHERE status <> 'cancelled'
        ), 0
      ) AS monthly_sales
    FROM orders
    WHERE DATE_TRUNC(
      'month', created_at AT TIME ZONE 'Asia/Seoul'
    ) = DATE_TRUNC(
      'month', NOW() AT TIME ZONE 'Asia/Seoul'
    )
  `);

  return {
    orderCount: Number(result.rows[0].monthly_order_count),
    sales: Number(result.rows[0].monthly_sales),
  };
}

// 일별 주문 수 및 매출 조회
export async function getDailyStats(
  days: StatsPeriod = 7,
): Promise<DailyStats[]> {
  await connection();

  const result = await pool.query<{
    date: string;
    order_count: string;
    sales: string | number;
  }>(
    `
    WITH dates AS (
      SELECT
        (NOW() AT TIME ZONE 'Asia/Seoul')::date
        - day_offset AS date
      FROM generate_series(
        0, $1::integer - 1
      ) AS offsets(day_offset)
    )
    SELECT
      TO_CHAR(dates.date, 'YYYY-MM-DD') AS date,
      COUNT(o.id) AS order_count,
      COALESCE(
        SUM(o.total_price) FILTER (
          WHERE o.status <> 'cancelled'
        ), 0
      ) AS sales
    FROM dates
    LEFT JOIN public.orders AS o
      ON dates.date
      = (o.created_at AT TIME ZONE 'Asia/Seoul')::date
    GROUP BY dates.date
    ORDER BY dates.date ASC
    `,
    [days],
  );

  return result.rows.map((row) => ({
    date: row.date,
    orderCount: Number(row.order_count),
    sales: Number(row.sales),
  }));
}

// 카테고리별 판매량 조회
export async function getCategorySales(
  days: StatsPeriod = 7,
): Promise<CategorySales[]> {
  await connection();

  const result = await pool.query<{
    category: string;
    quantity: string;
  }>(
    `
    SELECT
      COALESCE(p.category[1], '미분류') AS category,
      SUM(oi.quantity) AS quantity
    FROM public.order_items AS oi
    JOIN public.products AS p
      ON p.id = oi.product_id
    JOIN public.orders AS o
      ON o.id = oi.order_id
    WHERE o.status <> 'cancelled'
      AND (o.created_at AT TIME ZONE 'Asia/Seoul')::date
      BETWEEN
        (NOW() AT TIME ZONE 'Asia/Seoul')::date
        - ($1::integer - 1)
        AND (NOW() AT TIME ZONE 'Asia/Seoul')::date
    GROUP BY COALESCE(p.category[1], '미분류')
    ORDER BY quantity DESC
    `,
    [days],
  );

  return result.rows.map((row) => ({
    category: row.category,
    quantity: Number(row.quantity),
  }));
}

// 인기 상품 TOP 5 조회
export async function getTopProducts(
  days: StatsPeriod = 7,
): Promise<TopProduct[]> {
  await connection();

  const result = await pool.query<{
    id: number;
    name: string;
    quantity: string;
  }>(
    `
    SELECT
      p.id,
      p.name,
      SUM(oi.quantity) AS quantity
    FROM public.order_items AS oi
    JOIN public.products AS p
      ON p.id = oi.product_id
    JOIN public.orders AS o
      ON o.id = oi.order_id
    WHERE o.status <> 'cancelled'
      AND (o.created_at AT TIME ZONE 'Asia/Seoul')::date
      BETWEEN
        (NOW() AT TIME ZONE 'Asia/Seoul')::date
        - ($1::integer - 1)
        AND (NOW() AT TIME ZONE 'Asia/Seoul')::date
    GROUP BY p.id, p.name
    ORDER BY quantity DESC, p.id ASC
    LIMIT 5
    `,
    [days],
  );

  return result.rows.map((row) => ({
    id: row.id,
    name: row.name,
    quantity: Number(row.quantity),
  }));
}

// 시간대별 주문량 조회 (한국 시간 기준)
export async function getHourlyStats(
  days: StatsPeriod = 7,
): Promise<HourlyStats[]> {
  await connection();

  const result = await pool.query<{
    hour: number;
    order_count: string;
  }>(
    `
    WITH hours AS (
      SELECT generate_series(0, 23) AS hour
    ),
    hourly_orders AS (
      SELECT
        EXTRACT(
          HOUR FROM created_at AT TIME ZONE 'Asia/Seoul'
        )::integer AS hour,
        COUNT(*) AS order_count
      FROM public.orders
      WHERE
        (created_at AT TIME ZONE 'Asia/Seoul')::date
        BETWEEN
          (NOW() AT TIME ZONE 'Asia/Seoul')::date
          - ($1::integer - 1)
          AND (NOW() AT TIME ZONE 'Asia/Seoul')::date
      GROUP BY hour
    )
    SELECT
      h.hour,
      COALESCE(o.order_count, 0) AS order_count
    FROM hours AS h
    LEFT JOIN hourly_orders AS o
      ON h.hour = o.hour
    ORDER BY h.hour ASC
    `,
    [days],
  );

  return result.rows.map((row) => ({
    hour: row.hour,
    orderCount: Number(row.order_count),
  }));
}
