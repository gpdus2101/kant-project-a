// 관리자 대시보드 메인 페이지

import { Suspense } from "react";
import { isAdminLoggedIn } from "@/lib/dal";
import { redirect } from "next/navigation";
import {
  getMemberCount,
  getMenuCount,
  getTodayOrderCount,
  getTotalSales,
  getRecentOrders,
  getMonthlyStats,
} from "@/lib/dashboard";
import PageHeader from "@/components/admin/PageHeader";
import Loading from "@/components/ui/Loading";

import StatCard from "@/components/admin/StatCard";
import RecentOrderTable from "@/components/admin/RecentOrderTable";

// 대시보드 데이터 조회 및 출력
async function DashboardStats() {
  // 관리자 로그인이 되어있는지 브라우저에 저장된 쿠키확인후 로그인이 안되있으면 /admin/login으로 리다이렉트
  const loggedIn = await isAdminLoggedIn();
  if (!loggedIn) {
    redirect("/admin/login");
  }
  // 통계 및 최근 주문 데이터 동시 조회
  const [
    memberCount,
    productCount,
    orderCount,
    totalSales,
    recentOrders,
    Monthlystats,
  ] = await Promise.all([
    getMemberCount(),
    getMenuCount(),
    getTodayOrderCount(),
    getTotalSales(),
    getRecentOrders(),
    getMonthlyStats(),
  ]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="전체 회원 수" value={memberCount} unit="명" />
        <StatCard title="전체 메뉴 수" value={productCount} unit="개" />
        <StatCard title="오늘 주문 수" value={orderCount} unit="건" />
        <StatCard title="오늘 매출" value={totalSales} unit="원" />
        <StatCard
          title="이번 달 주문 수"
          value={Monthlystats.orderCount}
          unit="건"
        />
        <StatCard title="이번 달 매출" value={Monthlystats.sales} unit="원" />
      </div>
      <RecentOrderTable orders={recentOrders} />
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="관리자 대시보드" />

      <Suspense fallback={<Loading message="통계를 불러오는 중입니다." />}>
        <DashboardStats />
      </Suspense>
    </div>
  );
}
