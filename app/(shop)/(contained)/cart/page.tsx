/**
 * [페이지 역할]
 * 사용자 장바구니 페이지 (/cart)
 * - 서버 컴포넌트로서 진입 시 로그인 여부를 먼저 검사(비로그인 시 /login 리다이렉트)하고,
 *   DB에서 본인 장바구니 목록(getCartItems)을 조회해 클라이언트 컴포넌트(CartClient)에 전달한다.
 */
import { redirect } from "next/navigation";
import { getSessionUserId } from "@/lib/session";
import { getCartItems } from "@/lib/cart";
import CartClient from "@/components/cart/CartClient";

export default async function ShopCartPage() {
  // 접근 제어 가드: 세션 쿠키(JWT)가 없거나 유효하지 않으면 로그인 페이지로 이동한다.
  const memberId = await getSessionUserId();
  if (!memberId) redirect("/login");

  // 로그인한 본인(memberId)의 최신 장바구니 목록을 DB에서 조회한다.
  const items = await getCartItems(memberId);

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-[#151821]">장바구니</h1>
      {/* 체크박스 선택·수량 변경·삭제·합계 계산 등 상호작용은 CartClient에 위임한다. */}
      <CartClient items={items} />
    </section>
  );
}
