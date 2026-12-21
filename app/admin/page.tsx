// 관리자 대시보드 메인 페이지

import { Suspense } from "react";
import {
  getMemberCount,
  getMenuCount,
  getTodayOrderCount,
  getTotalSales,
  getRecentOrders,
} from "@/lib/dashboard";

import StatCard from "@/components/admin/StatCard";
import RecentOrderTable from "@/components/admin/RecentOrderTable";

// 대시보드 데이터 조회 및 출력
async function DashboardStats() {
  // 통계 및 최근 주문 데이터 동시 조회
  const [memberCount, productCount, orderCount, totalSales, recentOrders] =
    await Promise.all([
      getMemberCount(),
      getMenuCount(),
      getTodayOrderCount(),
      getTotalSales(),
      getRecentOrders(),
    ]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:gird-cols-2 xl:grid-cols-4">
        <StatCard title="전체 회원 수" value={memberCount} unit="명" />
        <StatCard title="전체 메뉴 수" value={productCount} unit="개" />
        <StatCard title="오늘 주문 수" value={orderCount} unit="건" />
        <StatCard title="오늘 매출" value={totalSales} unit="원" />
      </div>
      <RecentOrderTable orders={recentOrders} />
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl text-bold">관리자 대시보드</h1>

      <Suspense fallback={<p>통계 불러오는 중...</p>}>
        <DashboardStats />
      </Suspense>
    </div>
  );
}
