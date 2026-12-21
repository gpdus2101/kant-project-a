// 주문 ID·주문번호·회원 ID·배송 정보·총액·주문 품목 및 상태 코드 등 주문 관련 공통 타입을 정의한다.

// DB orders 테이블에서 가져올 주문 1건의 컬럼과 타입을 정의
export type Order = {
  id: number;
  recipient_name: string;
  status: OrderStatus;
  total_price: number;
  created_at: Date;
  items: OrderItem[];
};

// DB order_item 테이블에서 가져올 주문 안의 음료 1건의 컬럼과 타입을 정의
export type OrderItem = {
  id: number;
  name: string;
  quantity: number;
  unit_price: number;
  options?: string[];
};

// DB CHECK 제약조건과 맞춰 둔 5개 상태만 허용하는 유니온 타입 ( | = 또는) 주문 상태, 필터에 사용
export type OrderStatus =
  | "paid"
  | "preparing"
  | "ready"
  | "picked_up"
  | "cancelled";

// DB에 저장된 영문 상태를 화면용 한글로 바꾸는 객체
export const ORDER_STATUS_LABEL = {
  paid: "주문 접수",
  preparing: "음료 제조 중",
  ready: "픽업 대기 중",
  picked_up: "픽업 완료",
  cancelled: "주문 취소",
};

// 현재 주문의 상태에서  변경 가능한 다음 상태 목록 (화면 버튼 표시 & 서버 검증에서 공용 사용)
export const ALLOWED_NEXT_STATUSES = {
  paid: ["preparing", "cancelled"] as OrderStatus[],
  preparing: ["ready"] as OrderStatus[],
  ready: ["picked_up"] as OrderStatus[],
  picked_up: [] as OrderStatus[],
  cancelled: [] as OrderStatus[],
};
