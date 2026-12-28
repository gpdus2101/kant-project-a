/**
 * [파일 역할]
 * 주문 관리 기능 전반(DB 조회, 목록·상세 화면, 상태 변경 검증)에서
 * 공통으로 사용하는 주문 타입과 픽업 상태 규칙을 정의한다.
 */
import type { BadgeColor } from "@/components/ui/Badge";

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
// 주문 상태별 배지 색상 (공용 Badge의 color 값)
export const ORDER_STATUS_BADGE_COLOR: Record<OrderStatus, BadgeColor> = {
  paid: "blue", // 주문 접수
  preparing: "amber", // 음료 제조 중
  ready: "green", // 픽업 대기 중
  picked_up: "gray", // 픽업 완료
  cancelled: "red", // 주문 취소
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

/**
 * 주문서 모의 결제 서버 액션(createOrderAction)의 반환 상태 타입
 * - CheckoutForm에서 useActionState의 상태 타입으로 사용한다.
 * - 서버 검증 실패 시 상단 안내 문구(message)와 입력 필드별 에러 문구(fieldErrors)를 함께 돌려준다.
 */
export type CheckoutActionState = {
  success: boolean; // 결제/주문 생성 성공 여부 (초기 상태 및 실패 시 false)
  message: string; // 화면에 표시할 전체 안내 또는 에러 메시지 (초기 상태 "")
  fieldErrors?: {
    // 입력 검증 실패 시 각 Input 바로 아래에 표시할 필드별 에러 메시지 (오류가 있는 필드만 선택적으로 포함)
    recipientName?: string; // 수령인 이름 입력 오류 메시지
    recipientPhone?: string; // 수령인 연락처 입력 오류 메시지
    address?: string; // 주소(픽업 기준 선택 입력) 입력 오류 메시지
  };
};

/**
 * 관리자 주문 목록(/admin/orders) 정렬 옵션 목록
 * - 클라이언트 컴포넌트(OrderSortSelect)와 서버 DAL(lib/order.ts)이 함께 참조할 수 있도록
 *   "server-only" 의존이 없는 types/order.ts에 정의한다.
 * - URL 쿼리(sort) 검증과 정렬 셀렉트박스의 <option> 생성에 공통으로 사용한다.
 */
export const ORDER_SORT_OPTIONS = [
  { value: "latest", label: "최신순" }, // 주문일시 최신순 (created_at DESC, id DESC)
  { value: "oldest", label: "오래된순" }, // 주문일시 오래된순 (created_at ASC, id ASC)
  { value: "price_desc", label: "결제 금액 높은순" }, // 총 결제 금액 높은순 (total_price DESC, id DESC)
  { value: "price_asc", label: "결제 금액 낮은순" }, // 총 결제 금액 낮은순 (total_price ASC, id ASC)
] as const;

// 허용된 정렬 코드 4가지만 통과시키는 유니온 타입 ("latest" | "oldest" | "price_desc" | "price_asc")
export type OrderSortValue = (typeof ORDER_SORT_OPTIONS)[number]["value"];

/**
 * URL 쿼리(sort) 값을 허용된 정렬 코드로 검증한다.
 * - 중복 쿼리(배열)·undefined·임의의 문자열이 들어오면 기본값("latest")으로 안전하게 되돌린다.
 */
export function parseOrderSort(value?: string | string[]): OrderSortValue {
  if (typeof value !== "string") return "latest";
  return ORDER_SORT_OPTIONS.some((option) => option.value === value)
    ? (value as OrderSortValue)
    : "latest";
}

/**
 * 관리자 주문 목록 상단 상태 탭에 표시할 상태별 건수 타입
 * - 5개 OrderStatus 각각의 건수와 전체 합계(all)를 모두 숫자로 보장한다.
 */
export type OrderStatusCounts = Record<OrderStatus, number> & {
  all: number;
};
