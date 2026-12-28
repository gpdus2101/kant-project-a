/**
 * [파일 역할]
 * 사용자 장바구니 기능 전반(DB 조회, 장바구니 화면, 서버 액션)에서
 * 공통으로 사용하는 장바구니 항목·결제 요약·액션 결과 타입을 정의한다.
 */

/**
 * 장바구니 목록의 개별 항목 1건 (cart_items JOIN products 조회 결과)
 * - 장바구니 화면의 상품 카드 표시 및 결제 예정 금액 계산에 사용한다.
 */
export type CartItem = {
  id: number; // 장바구니 항목 고유 번호 (cart_items.id, React key 및 수정·삭제 기준)
  product_id: number; // 메뉴 고유 번호 (cart_items.product_id → products.id 참조)
  name: string; // 메뉴명 (products.name)
  image_url: string; // 메뉴 썸네일 이미지 URL (products.image_url)
  price: number; // 메뉴 기본 판매가 (원, products.price)
  stock: number; // 메뉴의 남은 재고 (products.stock, 0이면 품절)
  option_price: number; // 선택한 옵션의 추가 금액 (원, cart_items.option_price)
  quantity: number; // 담은 수량 (1~99, cart_items.quantity)
  options: string[]; // 선택한 옵션 목록 (DB text[] → 문자열 배열, 예: ["ICE", "샷 추가"])
};

/**
 * 장바구니 우측 결제 요약 영역에 표시할 금액 집계 정보
 * - 체크박스로 선택된 항목들만 합산하여 화면에 보여줄 때 사용한다.
 */
export type CartSummary = {
  itemCount: number; // 선택된 항목들의 총 수량 (주문하기 버튼의 N 표시용)
  menuTotal: number; // 선택된 메뉴의 기본 금액 합계 (price * quantity 합)
  optionTotal: number; // 선택된 메뉴의 옵션 추가 금액 합계 (option_price * quantity 합)
  discount: number; // 쿠폰 할인 금액 (현재 기본값 0, 결제 단계 확장 대비)
  totalPrice: number; // 최종 결제 예정 금액 (menuTotal + optionTotal - discount)
};

/**
 * 장바구니 담기·수량 변경·삭제 등 서버 액션의 공통 반환 형식
 * - 화면에서 성공/실패 여부에 따라 안내 메시지나 상태를 분기 처리하기 위해 사용한다.
 */
export type CartActionResult = {
  success: boolean; // 서버 작업 성공 여부 (true: 성공, false: 실패)
  message?: string; // 화면에 안내할 성공 또는 에러 메시지 (선택 값)
};
