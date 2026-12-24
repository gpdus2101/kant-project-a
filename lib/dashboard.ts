// 관리자 대시보드 데이터 조회 함수

import "server-only";
import { connection } from "next/server";
import { pool } from "@/lib/db";
import type { RecentOrder, MonthlyStats, DailyStats } from "@/types/dashboard";

// 전체 회원 수 조회
export async function getMemberCount(): Promise<number> {
  await connection();

  const memberResult = await pool.query(
    "SELECT COUNT(*) AS count FROM members",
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
