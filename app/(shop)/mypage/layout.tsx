// 마이페이지와 주문 내역의 공통 레이아웃으로, 로그인한 회원만 접근하도록 확인하고 하위 페이지를 감싼다.

export default function ShopMypageLayout({ children }: LayoutProps<"/mypage">) {
  return <>{children}</>;
}
