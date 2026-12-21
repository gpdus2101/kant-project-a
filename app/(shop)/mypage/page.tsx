// 마이페이지 메인 화면

import Link from "next/link";

export default function ShopMypagePage() {
  return (
    <div>
      <h1>마이페이지</h1>

      <section>
        <h2>회원정보</h2>
      </section>

      <section>
        <h2>주문내역</h2>
        <Link href="/mypage/orders">주문 내역 보기</Link>
      </section>

      <section>
        <h2>비밀번호 변경</h2>
      </section>

      <section>
        <h2>회원 탈퇴</h2>
      </section>
    </div>
  );
}
