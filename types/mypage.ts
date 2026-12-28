import type { OrderStatus, OrderItem } from "@/types/order";

// 마이페이지 회원정보 타입
export type MemberProfile = {
  id: number;
  email: string;
  name: string;
  phone: string | null;
  address: string | null;
};

// 회원정보 수정 타입
export type UpdateMemberProfile = {
  name: string;
  phone: string | null;
  address: string | null;
};

// 회원정보 수정 결과 타입
export type profileActionState = {
  success: boolean;
  message: string;
};

// 마이페이지 주문 내역 타입
export type MyOrder = {
  id: number;
  total_price: number;
  status: OrderStatus;
  created_at: Date;
};

// 마이페이지 주문 상세 타입
export type MyOrderDetail = MyOrder & {
  items: OrderItem[];
};

// 주문 취소 결과 타입
export type CancelOrderState = {
  success: boolean;
  message: string;
};

// 비밀번호 변경 결과 타입
export type ChangePasswordState = {
  success: boolean;
  message: string;
};

// 회원 탈퇴 결과 타입
export type DeleteAccountState = {
  success: boolean;
  message: string;
};
