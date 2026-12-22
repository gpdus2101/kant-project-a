/**
 * [컴포넌트 역할]
 * 관리자 주문 관리 페이지(/admin/orders) 하단에 표시되는 주문 상세 패널.
 * - 선택된 주문 1건(Order)을 props로 전달받아 주문 메뉴·옵션, 결제·회원 정보, 상태 변경 이력을 표시한다.
 * - 데이터 표시 전용이므로 서버 컴포넌트로 작성한다.
 */
import { Order } from "@/types/order";

// type OrderDetailProps = {
//   order: Order;
// };

export default function OrderDetail({ order }: { order: Order }) {
  return (
    <section className="mt-6 rounded-xl border border-gray-200 p-6 flex flex-col gap-6">
      {/* 상단 헤더: 주문 상세 제목(#주문번호) 및 현재 주문 상태 배지 영역 */}
      <header>
        <h2>주문 상세 · {order.id}</h2>
      </header>

      {/* 하단 본문: 주문 메뉴 / 결제·회원 정보 / 상태 변경 이력 3개 구역 */}
      <div className="grid grid-cols-3 gap-6">
        {/* 1구역: 주문 메뉴 및 선택 옵션 목록 */}
        <div>
          <h3>주문 메뉴</h3>
          <ul>
            {order.items.map((item) => (
              <li key={item.id}>
                <h3>
                  {item.name} X {item.quantity}
                </h3>
                <p>₩ {(item.unit_price * item.quantity).toLocaleString()}</p>
                <p>{item.options.join(" · ")}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* 2구역: 결제 및 회원 정보 (회원명·연락처·결제 수단·결제 금액 등) */}
        <div>
          <h3>결제 · 회원 정보</h3>
          <div className="flex justify-between">
            <ul>
              <li>회원</li>
              <li>결제 수단</li>
              <li>쿠폰 할인</li>
              <li>결제 금액</li>
              <li>픽업 시간</li>
            </ul>
            <ul>
              <li>
                [{order.recipient_name}] · {order.recipient_phone}
              </li>
              <li>카드 (모의)</li>
              <li>- ₩ 0</li>
              <li>₩ {order.total_price.toLocaleString("ko-KR")}</li>
              <li>지금 바로</li>
            </ul>
          </div>
        </div>

        {/* 3구역: 주문 상태 변경 이력 및 다음 단계 변경 버튼 영역 */}
        <div>
          <h3>상태 변경 이력</h3>
          <ul>
            <li>{order.created_at.toLocaleString("ko-KR")} 주문 접수</li>
            <li>- 제조 중</li>
            <li>- 픽업 대기</li>
            <li>- 픽업 완료</li>
          </ul>
        </div>
      </div>
      {/* 하단 액션 버튼 영역 (추후 주문 상태 변경 폼 컴포넌트로 연결 예정) */}
      <div className="flex justify-end gap-2">
        <button type="button">주문 취소</button>
        <button type="button">다음 단계로 (제조 중)</button>
      </div>
    </section>
  );
}
