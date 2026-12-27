import { notFound } from 'next/navigation';
import { requireUserId } from '@/lib/auth';
import { getMyOrderDetail } from '@/lib/mypage';
import OrderDetail from '@/components/mypage/OrderDetail';

type MyOrderDetailPageProps = {
  params: Promise<{ id: string }>;
};

// 주문 상세 페이지
export default async function ShopMypageOrdersIdPage({
  params,
}: MyOrderDetailPageProps) {
  // 로그인 회원 ID 확인
  const memberId = await requireUserId();

  // URL에서 주문 ID 가져오기
  const { id } = await params;
  const orderId = Number(id);

  // 주문 ID 유효성 검사
  if (
    !/^\d+$/.test(id) ||
    !Number.isInteger(orderId) ||
    orderId <= 0 ||
    orderId > 2147483647
  ) {
    notFound();
  }

  // 주문 상세정보 조회
  const order = await getMyOrderDetail(memberId, orderId);

  // 주문이 없거나 본인의 주문이 아닌 경우
  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">주문 상세 내역</h1>

      <OrderDetail order={order} />
    </div>
  );
}
