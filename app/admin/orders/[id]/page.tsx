/**
 * [페이지 역할]
 * 주문 상세 경로 호환용 리다이렉트 페이지 (/admin/orders/[id])
 * - 주문 상세 UI는 목록 페이지(/admin/orders) 하단 패널(?orderId=...)로 통합되어 있다.
 * - 대시보드 홈(최근 주문) 등 다른 페이지에서 /admin/orders/[id] 경로로 링크가 들어와도
 *   깨지지 않고 해당 주문 상세 패널이 바로 열리도록 /admin/orders?orderId=[id]로 자동 이동시킨다.
 */
import { redirect } from "next/navigation";
import { isAdminLoggedIn } from "@/lib/dal";

export default async function AdminOrdersIdPage({
  params,
}: PageProps<"/admin/orders/[id]">) {
  // 관리자 인증 가드: 비로그인 상태에서 접근 시 관리자 로그인 페이지로 이동
  const loggedIn = await isAdminLoggedIn();
  if (!loggedIn) {
    redirect("/admin/login");
  }

  // URL 경로 파라미터([id])에서 주문번호를 꺼내 하단 상세 패널 쿼리(?orderId=...)로 리다이렉트
  // (redirect는 내부적으로 실행을 즉시 종료하므로 별도의 return 문이 필요 없다.)
  const { id } = await params;
  redirect(`/admin/orders?orderId=${id}`);
}
