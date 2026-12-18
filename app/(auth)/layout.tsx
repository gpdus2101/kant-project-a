// 로그인·회원가입 페이지를 감싸는 공통 레이아웃으로, 고객용 헤더·푸터와 구분된 인증 화면의 배치와 스타일을 관리한다.

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return <>{children}</>;
}
