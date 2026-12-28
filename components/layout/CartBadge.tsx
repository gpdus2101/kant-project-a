/**
 * [컴포넌트 역할]
 * 상단 Header 우측에 표시되는 실시간 장바구니 아이콘 + 수량 배지(서버 컴포넌트).
 * - 세션 쿠키에서 로그인한 회원 ID를 확인해 DB 장바구니 총 수량(getCartCount)을 표시하고, 비로그인 시 0을 표시한다.
 * - next.config.ts의 cacheComponents 환경에서는 쿠키·DB 조회 컴포넌트를 <Suspense>로 감싸야 하므로
 *   Header.tsx에서 <Suspense fallback={<CartBadgeFallback />}>와 함께 사용한다.
 */
import Link from "next/link";
import { BagIcon } from "@/components/ui/Icons";
import { getSessionUserId } from "@/lib/session";
import { getCartCount } from "@/lib/cart";

/** DB 수량 조회가 완료되기 전 Suspense fallback으로 표시할 임시 배지 (레이아웃 흔들림 방지) */
export function CartBadgeFallback() {
  return (
    <Link href="/cart" aria-label="장바구니" className="relative">
      <BagIcon />
      <span className="absolute -right-2 -bottom-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-[11px] font-semibold text-white">
        0
      </span>
    </Link>
  );
}

/** 실제 로그인 회원의 DB 장바구니 수량을 조회해 표시하는 비동기 서버 컴포넌트 */
export default async function CartBadge() {
  // 비로그인(undefined)이면 DB를 조회하지 않고 0으로 처리한다.
  const memberId = await getSessionUserId();
  const cartCount = memberId ? await getCartCount(memberId) : 0;

  return (
    <Link
      href="/cart"
      aria-label={`장바구니 ${cartCount}개`}
      className="relative"
    >
      <BagIcon />
      <span className="absolute -right-2 -bottom-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-[11px] font-semibold text-white tabular-nums">
        {cartCount}
      </span>
    </Link>
  );
}
