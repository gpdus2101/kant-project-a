import Link from 'next/link';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import type { MyOrder } from '@/types/mypage';
import { ORDER_STATUS_LABEL, ORDER_STATUS_BADGE_COLOR } from '@/types/order';

type OrderListProps = {
  orders: MyOrder[];
};

// 회원별 주문 목록 컴포넌트
export default function OrderList({ orders }: OrderListProps) {
  // 주문 내역이 없는 경우
  if (orders.length === 0) {
    return (
      <Card>
        <p className="py-6 text-center text-gray-500">주문 내역이 없습니다.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <Card key={order.id}>
          {/* 주문번호 및 상태 */}
          <div className="flex items-center justify-between">
            <h3 className="font-bold">주문번호 #{order.id}</h3>

            <Badge color={ORDER_STATUS_BADGE_COLOR[order.status]}>
              {ORDER_STATUS_LABEL[order.status]}
            </Badge>
          </div>

          {/* 주문일시 */}
          <p className="mt-2 text-sm text-gray-500">
            {order.created_at.toLocaleString('ko-KR', {
              timeZone: 'Asia/Seoul',
            })}
          </p>

          {/* 주문 금액 및 상세보기 */}
          <div className="mt-4 flex items-center justify-between border-t pt-4">
            <p className="text-lg font-bold">
              {order.total_price.toLocaleString('ko-KR')}원
            </p>

            <Link
              href={`/mypage/orders/${order.id}`}
              className="text-sm text-blue-600 hover:underline"
            >
              주문 상세 보기
            </Link>
          </div>
        </Card>
      ))}
    </div>
  );
}
