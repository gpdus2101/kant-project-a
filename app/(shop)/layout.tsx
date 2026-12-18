// 고객 사이트의 공통 레이아웃으로, Header와 Footer를 배치하고 홈·메뉴·장바구니·마이페이지 등의 본문을 감싼다.

export default function ShopLayout({ children }: LayoutProps<"/">) {
  return <>{children}</>;
}
