// 관리자가 주문 ID에 해당하는 주문 품목·단가·수량·총액·수령인·배송지를 확인하고 상태 변경(도전)을 연결한다.

import { redirect } from "next/navigation";
import { isAdminLoggedIn } from "@/lib/dal";

export default async function AdminDashboardOrdersIdPage() {
  const loggedIn = await isAdminLoggedIn();
  if (!loggedIn) {
    redirect("/admin/login");
  }
  return <div>/admin/dashboard/orders/[id] 페이지 (작업 예정)</div>;
}
