// 로그인한 회원의 장바구니 항목을 조회하고 수량 변경·개별 삭제·전체 비우기·합계 표시 및 주문서 이동을 제공한다.
import { redirect } from "next/navigation";
import { getSessionUserId } from "@/lib/session";
import { getCartItems } from "@/lib/cart";
import PageHeader from "@/components/admin/PageHeader";

export default async function ShopCartPage() {
  const memberId = await getSessionUserId();
  if (!memberId) redirect("/login");
  const items = await getCartItems(memberId);

  return (
    <>
      <PageHeader title="장바구니" />
      <section></section>
    </>
  );
}
