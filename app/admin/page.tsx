// 관리자 대시보드 메인 페이지

import { Suspense } from "react";
import Link from "next/link";
import { isAdminLoggedIn } from "@/lib/dal";
import { redirect } from "next/navigation";

import {
  getMemberCount,
  getMenuCount,
  getTodayOrderCount,
  getTotalSales,
  getRecentOrders,
  getMonthlyStats,
  getDailyStats,
  getCategorySales,
  getTopProducts,
  getHourlyStats,
} from "@/lib/dashboard";

import type { StatsPeriod } from "@/types/dashboard";

import PageHeader from "@/components/admin/PageHeader";
import Loading from "@/components/ui/Loading";
import StatCard from "@/components/admin/StatCard";
import RecentOrderTable from "@/components/admin/RecentOrderTable";
import DailyStatsChart from "@/components/admin/DailyStatsChart";
import ProductStatsChart from "@/components/admin/ProductStatsChart";
import HourlyStatsChart from "@/components/admin/HourlyStatsChart";

// URL 검색 파라미터 타입
type DashboardPageProps = {
  searchParams: Promise<{
    period?: string | string[];
  }>;
};

// 대시보드 데이터 조회 및 출력
async function DashboardStats({ searchParams }: DashboardPageProps) {
  // 관리자 로그인 확인
  const loggedIn = await isAdminLoggedIn();

  if (!loggedIn) {
    redirect("/admin/login");
  }

  // 조회 기간 확인 (기본값 7일)
  const params = await searchParams;

  const period: StatsPeriod = params.period === "30" ? 30 : 7;

  // 통계 및 차트 데이터 동시 조회
  const [
    memberCount,
    productCount,
    orderCount,
    totalSales,
    recentOrders,
    monthlyStats,
    dailyStats,
    categorySales,
    topProducts,
    hourlyStats,
  ] = await Promise.all([
    getMemberCount(),
    getMenuCount(),
    getTodayOrderCount(),
    getTotalSales(),
    getRecentOrders(),
    getMonthlyStats(),
    getDailyStats(period),
    getCategorySales(period),
    getTopProducts(period),
    getHourlyStats(period),
  ]);

  return (
    <div className="space-y-6">
      {/* 통계 카드 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="전체 회원 수" value={memberCount} unit="명" />

        <StatCard title="전체 메뉴 수" value={productCount} unit="개" />

        <StatCard title="오늘 주문 수" value={orderCount} unit="건" />

        <StatCard title="오늘 매출" value={totalSales} unit="원" />

        <StatCard
          title="이번 달 주문 수"
          value={monthlyStats.orderCount}
          unit="건"
        />

        <StatCard title="이번 달 매출" value={monthlyStats.sales} unit="원" />
      </div>

      {/* 판매 통계 및 기간 선택 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">판매 통계</h2>

          <p className="mt-1 text-sm text-gray-500">최근 {period}일 기준</p>
        </div>

        {/* 주간·월간 선택 버튼 */}
        <div className="flex rounded-lg border border-gray-200 bg-white p-1">
          <Link
            href="/admin?period=7"
            scroll={false}
            aria-current={period === 7 ? "page" : undefined}
            className={`rounded-md px-5 py-2 text-sm font-medium ${
              period === 7
                ? "bg-[#2340D9] text-white"
                : "text-gray-500 hover:bg-gray-100"
            }`}
          >
            주간
          </Link>

          <Link
            href="/admin?period=30"
            scroll={false}
            aria-current={period === 30 ? "page" : undefined}
            className={`rounded-md px-5 py-2 text-sm font-medium ${
              period === 30
                ? "bg-[#2340D9] text-white"
                : "text-gray-500 hover:bg-gray-100"
            }`}
          >
            월간
          </Link>
        </div>
      </div>

      {/* 일별 주문 수 및 매출 */}
      <DailyStatsChart data={dailyStats} />

      {/* 카테고리별 판매 비율 및 인기 상품 */}
      <ProductStatsChart
        categorySales={categorySales}
        topProducts={topProducts}
      />

      {/* 시간대별 주문량 */}
      <HourlyStatsChart data={hourlyStats} />

      {/* 최근 주문 목록 */}
      <RecentOrderTable orders={recentOrders} />
    </div>
  );
}

// 관리자 대시보드 페이지
export default function AdminDashboardPage({
  searchParams,
}: DashboardPageProps) {
  return (
    <div className="space-y-6">
      <PageHeader title="관리자 대시보드" />

      <Suspense fallback={<Loading message="통계를 불러오는 중입니다." />}>
        <DashboardStats searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
