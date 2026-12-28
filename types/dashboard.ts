// 관리자 대시보드 타입 정의
import type { OrderStatus } from "@/types/order";

// 통계 카드 Props
export type StatCardProps = {
  title: string;
  value: number;
  unit: string;
};

// 최근 주문 데이터
export type RecentOrder = {
  id: number;
  member_id: number;
  member_name: string;
  total_price: number;
  status: OrderStatus;
  created_at: Date;
};

// 최근 주문 테이블 Props
export type RecentOrderTableProps = {
  orders: RecentOrder[];
};

// 월별 통계 데이터 타입
export type MonthlyStats = {
  orderCount: number;
  sales: number;
};

// 일별 주문 수 및 매출 데이터 타입
export type DailyStats = {
  date: string;
  orderCount: number;
  sales: number;
};

// 일별 통계차트 Props
export type DailyStatsChartProps = {
  data: DailyStats[];
};

// 통계 조회 기간
export type StatsPeriod = 7 | 30;

// 카테고리별 판매량 데이터
export type CategorySales = {
  category: string;
  quantity: number;
};

// 인기 상품 데이터
export type TopProduct = {
  id: number;
  name: string;
  quantity: number;
};

// 상품 판매 통계 차트 Props
export type ProductStatsChartProps = {
  categorySales: CategorySales[];
  topProducts: TopProduct[];
};

// 시간대별 주문량 데이터 타입
export type HourlyStats = {
  hour: number;
  orderCount: number;
};

// 시간대별 주문량 차트 Props
export type HourlyStatsChartProps = {
  data: HourlyStats[];
};
