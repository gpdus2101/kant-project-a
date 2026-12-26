// 주문 ID와 소유자를 확인하여 본인의 주문 품목·수량·총액·배송 상태를 보여 주고 결제완료 주문 취소(권장)를 연결한다.

import { requireUserId } from "@/lib/auth";

export default async function ShopMypageOrdersIdPage() {
  await requireUserId();

  return <div>/mypage/orders/[id] 페이지 (작업 예정)</div>;
}
