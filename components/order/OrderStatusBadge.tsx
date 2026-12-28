/**
 * [컴포넌트 역할]
 * DB에 저장된 픽업 기준 주문 상태 코드(paid, preparing, ready, picked_up, cancelled)를
 * 한글 라벨(주문 접수, 음료 제조 중, 픽업 대기 중, 픽업 완료, 주문 취소)과 상태별 배지 색상으로 표시한다.
 * - 주문 완료(/checkout/complete) 및 사용자·관리자 주문 화면에서 동일한 배지 스타일을 재사용하기 위해 분리했다.
 * - 상태 변경이나 클릭 이벤트가 없는 단순 표시 전용 컴포넌트이므로 서버/클라이언트 어디서나 사용 가능하다.
 */
import Badge from "../ui/Badge";
import {
  ORDER_STATUS_BADGE_COLOR,
  ORDER_STATUS_LABEL,
  type OrderStatus,
} from "@/types/order";

// OrderStatusBadge가 전달받는 props 타입
export type OrderStatusBadgeProps = {
  status: OrderStatus; // DB에서 조회한 영문 주문 상태 코드 (필수)
  className?: string; // 사용하는 화면에서 여백 등 스타일을 추가하고 싶을 때 넘기는 클래스 (선택)
};

export default function OrderStatusBadge({
  status,
  className,
}: OrderStatusBadgeProps) {
  return (
    // 상태 코드(status)에 매핑된 배지 색상과 한글 문구를 공용 Badge 컴포넌트에 전달해 렌더링한다.
    <Badge color={ORDER_STATUS_BADGE_COLOR[status]} className={className}>
      {ORDER_STATUS_LABEL[status]}
    </Badge>
  );
}
