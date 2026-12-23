/**
 * [파일 역할]
 * 주문 관리 기능 전반(DB 조회, 목록·상세 화면, 상태 변경 검증)에서
 * 공통으로 사용하는 주문 타입과 픽업 상태 규칙을 정의한다.
 */

/**
 * 주문 1건의 전체 정보 (orders 테이블 + 연결된 order_items 배열)
 * - 목록 화면에서는 요약 정보로, 상세 화면에서는 연락처·전체 음료 목록까지 함께 사용한다.
 */
export type Order = {
  id: number; // 주문 고유 번호 (orders.id)
  recipient_name: string; // 주문자(수령인) 이름
  recipient_phone: string; // 주문자 연락처 (상세 화면 표시용)
  address: string | null; // 주소 (픽업 방식이므로 DB에서 NULL 허용 → string | null)
  status: OrderStatus; // 현재 주문 상태 (허용된 5개 코드 중 하나)
  total_price: number; // 주문 총 결제 금액 (원)
  created_at: Date; // 주문 생성 일시 (PostgreSQL timestamptz → Date)
  items: OrderItem[]; // 이 주문에 포함된 음료 품목 목록 (1:N 관계)
};

/**
 * 주문 안에 포함된 개별 음료 품목 1건 (order_items JOIN products 결과)
 * - 목록의 대표 메뉴 요약과 상세 화면의 품목별 단가·수량·옵션 표시에 사용한다.
 */
export type OrderItem = {
  id: number; // 주문 품목 고유 번호 (order_items.id, React key용)
  order_id: number; // 소속 주문 번호 (lib/order.ts에서 주문별로 품목을 묶을 때 비교 기준)
  name: string; // 메뉴명 (products 테이블과 JOIN하여 조회)
  quantity: number; // 주문 수량
  unit_price: number; // 옵션 추가금이 반영된 1잔 단가 (원)
  options: string[]; // 선택한 옵션 목록 (DB에서 NOT NULL DEFAULT '{}'로 항상 배열 보장)
};

/**
 * 픽업 기준 주문 상태 코드 5가지
 * - DB public.orders 테이블의 orders_status_check 제약조건과 1:1로 일치시킨다.
 * - URL 필터 검증 및 상태 변경 로직에서 잘못된 문자열이 들어오는 것을 막기 위해 유니온 타입으로 제한한다.
 */
export type OrderStatus =
  | "paid"
  | "preparing"
  | "ready"
  | "picked_up"
  | "cancelled";

/**
 * DB에 저장된 영문 상태 코드를 관리자가 읽기 쉬운 한글 문구로 변환하는 매핑 객체
 * - 목록·상세·상태 변경 버튼의 화면 표시 및 URL status 유효성 검사(in 연산자)에 사용한다.
 */
export const ORDER_STATUS_LABEL = {
  paid: "주문 접수",
  preparing: "음료 제조 중",
  ready: "픽업 대기 중",
  picked_up: "픽업 완료",
  cancelled: "주문 취소",
};
// 주문 상태별 색상 스타일 (배지·버튼 등에서 공통 사용)
export const ORDER_STATUS_STYLE = {
  paid: "bg-blue-50 text-blue-700 border-blue-200", // 주문 접수: 파랑
  preparing: "bg-amber-50 text-amber-700 border-amber-200", // 음료 제조 중: 주황
  ready: "bg-emerald-50 text-emerald-700 border-emerald-200", // 픽업 대기 중: 초록
  picked_up: "bg-gray-100 text-gray-500 border-gray-200", // 픽업 완료: 회색
  cancelled: "bg-red-50 text-red-600 border-red-200", // 주문 취소: 빨강
};

// 주문 상태별 텍스트 색상 (버튼 내부 라벨용)
export const ORDER_STATUS_TEXT_COLOR = {
  paid: "text-blue-600",
  preparing: "text-amber-600",
  ready: "text-emerald-600",
  picked_up: "text-gray-500",
  cancelled: "text-red-600",
};
/**
 * 현재 주문 상태에서 이동할 수 있는 다음 상태 규칙
 * - 단계를 건너뛰거나 완료·취소된 주문을 되돌리는 실수를 막기 위해 사용한다.
 * - 화면(허용된 버튼만 노출)과 서버 액션(DB 업데이트 전 검증) 두 곳에서 공통으로 참조한다.
 */
export const ALLOWED_NEXT_STATUSES = {
  paid: ["preparing", "cancelled"] as OrderStatus[],
  preparing: ["ready"] as OrderStatus[],
  ready: ["picked_up"] as OrderStatus[],
  picked_up: [] as OrderStatus[],
  cancelled: [] as OrderStatus[],
};
