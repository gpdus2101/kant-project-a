import OrderList from "@/components/mypage/OrderList";
import { requireUserId } from "@/lib/auth";
import type { MyOrder } from "@/types/mypage";

// 화면 확인용 임시 데이터
const testOrders: MyOrder[] = [
  {
    id: 101,
    total_price: 5800,
    status: "paid",
    created_at: new Date("2026-12-21T11:46:00Z"),
  },
  {
    id: 102,
    total_price: 11700,
    status: "cancelled",
    created_at: new Date("2026-12-14T09:51:00Z"),
  },
];

export default async function MyOrdersPage() {
  await requireUserId();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">주문 내역</h1>

      {process.env.NODE_ENV === "development" ? (
        <OrderList orders={testOrders} />
      ) : (
        <p>주문 내역을 확인하려면 로그인이 필요합니다.</p>
      )}
    </div>
  );
}
