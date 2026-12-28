import Link from 'next/link';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import CancelOrderButton from '@/components/mypage/CancelOrderButton';
import type { MyOrderDetail } from '@/types/mypage';
import { ORDER_STATUS_LABEL, ORDER_STATUS_BADGE_COLOR } from '@/types/order';

type OrderDetailProps = {
  order: MyOrderDetail;
};

// 주문 상세 정보 컴포넌트
export default function OrderDetail({ order }: OrderDetailProps) {
  return (
    <div className="space-y-4">
      {/* 주문 기본정보 */}
      <Card>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">주문번호 #{order.id}</h2>

          <Badge color={ORDER_STATUS_BADGE_COLOR[order.status]}>
            {ORDER_STATUS_LABEL[order.status]}
          </Badge>
        </div>

        <p className="mt-2 text-sm text-gray-500">
          {order.created_at.toLocaleString('ko-KR', {
            timeZone: 'Asia/Seoul',
          })}
        </p>
      </Card>

      {/* 주문 상품 목록 */}
      <Card>
        <h2 className="mb-4 text-lg font-bold">주문 상품</h2>

        {order.items.length === 0 ? (
          <p className="text-sm text-gray-500">주문 상품 정보가 없습니다.</p>
        ) : (
          <div className="divide-y divide-gray-200">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between py-4"
              >
                <div className="space-y-1">
                  <h3 className="font-medium">{item.name}</h3>

                  {/* 선택 옵션 */}
                  {item.options.length > 0 && (
                    <p className="text-sm text-gray-500">
                      {item.options.join(' / ')}
                    </p>
                  )}

                  <p className="text-sm text-gray-500">
                    {item.unit_price.toLocaleString('ko-KR')}원 ×{' '}
                    {item.quantity}개
                  </p>
                </div>

                {/* 상품별 결제 금액 */}
                <p className="font-bold">
                  {(item.unit_price * item.quantity).toLocaleString('ko-KR')}원
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 총 결제 금액 */}
      <Card>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">총 결제 금액</h2>

          <p className="text-xl font-bold text-(--color-main)">
            {order.total_price.toLocaleString('ko-KR')}원
          </p>
        </div>
      </Card>

      {/* 주문 취소 및 주문 목록 이동 */}
      <div className="flex items-start justify-between gap-4">
        <CancelOrderButton orderId={order.id} status={order.status} />

        <Link
          href="/mypage/orders"
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-100"
        >
          주문 목록으로 돌아가기
        </Link>
      </div>
    </div>
  );
}
