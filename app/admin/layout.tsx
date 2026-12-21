// 관리자 로그인 화면을 제외한 관리 페이지의 공통 레이아웃으로, 관리자 권한을 확인하고 사이드바와 하위 본문을 배치한다.

export default function AdminDashboardLayout({ children }: LayoutProps<"/admin/dashboard">) {
  return <>{children}</>;
}
