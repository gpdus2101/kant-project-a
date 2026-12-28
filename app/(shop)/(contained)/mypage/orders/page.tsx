import OrderList from '@/components/mypage/OrderList';
import { requireUserId } from '@/lib/auth';
import { getMyOrders } from '@/lib/mypage';

// 주문 내역 페이지
export default async function MyOrdersPage() {
  // 로그인 회원 ID 확인
  const memberId = await requireUserId();

  // 회원별 주문 내역 조회
  const orders = await getMyOrders(memberId);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">주문 내역</h1>

      <OrderList orders={orders} />
    </div>
  );
}
