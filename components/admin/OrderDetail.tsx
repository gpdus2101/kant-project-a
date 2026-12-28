/**
 * [컴포넌트 역할]
 * 관리자 주문 관리 페이지(/admin/orders)에서 주문 목록 옆에 표시되는 주문 상세 패널.
 * - 선택된 주문 1건(Order)을 props로 전달받아 주문 메뉴·옵션, 결제·회원 정보, 상태 변경 이력을 표시한다.
 * - 팀 공용 Card·Badge 컴포넌트를 사용해 관리자 대시보드 UI와 디자인을 통일한다.
 * - 데이터 표시 전용이므로 서버 컴포넌트로 작성한다.
 */
import Link from "next/link";
import Button from "../ui/Button";
import {
  Order,
  ORDER_STATUS_LABEL,
  ORDER_STATUS_BADGE_COLOR,
  ALLOWED_NEXT_STATUSES,
} from "@/types/order";
import Badge from "../ui/Badge";
import Card from "../ui/Card";
import OrderForceStatusForm from "./OrderForceStatusForm";

type OrderDetailProps = {
  order: Order;
  closeHref: string; // 닫을 때 이동할 주소
};

export default function OrderDetail({ order, closeHref }: OrderDetailProps) {
  // 현재 주문 상태에서 이동 가능한 다음 상태 목록 조회 (types/order.ts의 허용 규칙 참조)
  const nextStatuses = ALLOWED_NEXT_STATUSES[order.status];

  // 허용 목록에 "cancelled"가 포함되어 있을 때만 주문 취소 버튼 노출 (현재 paid 상태만 가능)
  const canCancel = nextStatuses.includes("cancelled");

  // "cancelled"를 제외한 다음 진행 단계 1개 추출 (완료·취소 상태면 undefined → 버튼 숨김)
  const nextStep = nextStatuses.find((s) => s !== "cancelled");

  return (
    <Card className="flex flex-col gap-6">
      {/* 상단 헤더: 주문 상세 제목(#주문번호) 및 현재 주문 상태 배지 영역 */}
      <header className="flex items-center gap-2 border-b border-[#e3e6ec] pb-4">
        <h2 className="text-lg font-bold text-[#151821]">
          주문 상세 · {order.id}
        </h2>
        <Badge color={ORDER_STATUS_BADGE_COLOR[order.status]}>
          {ORDER_STATUS_LABEL[order.status]}
        </Badge>
        <Link
          href={closeHref}
          scroll={false}
          aria-label="주문 상세 닫기"
          className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg text-[#5E6472] hover:bg-gray-100"
        >
          ✕
        </Link>
      </header>

      {/* 하단 본문: 주문 메뉴 / 결제·회원 정보 / 상태 변경 이력 3개 구역 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 xl:grid-cols-1">
        {/* 1구역: 주문 메뉴 및 선택 옵션 목록 */}
        <div>
          <h3 className="mb-3 text-sm font-bold text-[#151821]">주문 메뉴</h3>
          <ul>
            {order.items.map((item) => (
              <li
                key={item.id}
                className="py-2 first:pt-0 border-b border-[#e3e6ec]"
              >
                <div className="flex justify-between text-sm font-medium text-[#151821]">
                  <h3 className="mb-3 text-sm font-bold text-[#151821]">
                    {item.name} X {item.quantity}
                  </h3>
                  <p>₩ {(item.unit_price * item.quantity).toLocaleString()}</p>
                </div>
                <p className="mt-1 text-xs text-[#5E6472]">
                  {item.options.join(" · ")}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* 2구역: 결제 및 회원 정보 (회원명·연락처·결제 수단·결제 금액 등) */}
        <div>
          <h3 className="mb-3 text-sm font-bold text-[#151821]">
            결제 · 회원 정보
          </h3>
          <div className="flex justify-between">
            <ul className="space-y-2 text-sm text-[#5E6472]">
              <li>회원</li>
              <li>결제 수단</li>
              {/* <li>쿠폰 할인</li> */}
              <li>결제 금액</li>
              <li>픽업 시간</li>
            </ul>
            <ul className="space-y-2 text-right text-sm font-medium text-[#151821]">
              <li>
                [{order.recipient_name}] · {order.recipient_phone}
              </li>
              <li>카드 (모의)</li>
              {/* <li>- ₩ 0</li> */}
              <li>₩ {order.total_price.toLocaleString("ko-KR")}</li>
              <li>지금 바로</li>
            </ul>
          </div>
        </div>

        {/* 3구역: 주문 상태 변경 이력 및 다음 단계 변경 버튼 영역 */}
        <div>
          <h3 className="mb-3 text-sm font-bold text-[#151821]">
            상태 변경 이력
          </h3>
          <ul className="space-y-2 text-sm text-[#5E6472]">
            <li className="font-medium text-[#151821]">
              {order.created_at.toLocaleString("ko-KR")} 주문 접수
            </li>
            <li>- 제조 중</li>
            <li>- 픽업 대기</li>
            <li>- 픽업 완료</li>
          </ul>
        </div>
      </div>
      {/* 하단 주문 상태 변경 폼: key={order.id}를 주어 다른 주문 상세로 전환할 때 이전 상태 메시지(useActionState)를 초기화 */}
      <OrderForceStatusForm
        key={`${order.id}-${order.status}`}
        orderId={order.id}
        currentStatus={order.status}
      />
    </Card>
  );
}
