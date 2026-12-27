import Link from "next/link";
import ProfileForm from "@/components/mypage/ProfileForm";
import { requireUserId } from "@/lib/auth";
import type { MemberProfile } from "@/types/mypage";

// 화면 확인용 임시 데이터
const testMember: MemberProfile = {
  id: 0,
  email: "test@example.com",
  name: "테스트 회원",
  phone: "010-0000-0000",
  address: "서울특별시",
};

export default async function ShopMypagePage() {
  await requireUserId();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">마이페이지</h1>

      {/* 회원정보 */}
      <section>
        {process.env.NODE_ENV === "development" ? (
          <ProfileForm member={testMember} />
        ) : (
          <p>회원정보 조회는 로그인 기능 연동 후 이용할 수 있습니다.</p>
        )}
      </section>

      {/* 주문 내역 */}
      <section>
        <h2 className="text-lg font-bold">주문내역</h2>
        <Link href="/mypage/orders">주문 내역 보기</Link>
      </section>

      {/* 비밀번호 변경 */}
      <section>
        <h2 className="text-lg font-bold">비밀번호 변경</h2>
      </section>

      {/* 회원 탈퇴 */}
      <section>
        <h2 className="text-lg font-bold">회원 탈퇴</h2>
      </section>
    </div>
  );
}
