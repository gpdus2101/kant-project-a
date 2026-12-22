// 마이페이지 공통 레이아웃으

import Link from "next/link";

export default function ShopMypageLayout({ children }: LayoutProps<"/mypage">) {
  return (
    <div>
      <aside>
        <h2>마이페이지</h2>

        <nav>
          <ul>
            <li>
              <Link href="/mypage">회원정보</Link>
            </li>
            <li>
              <Link href="/mypage/orders">주문 내역</Link>
            </li>
          </ul>
        </nav>
      </aside>
      <div>{children}</div>
    </div>
  );
}
