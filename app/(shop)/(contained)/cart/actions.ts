/**
 * [파일 역할]
 * 사용자 장바구니의 담기·수량 변경·개별 삭제·선택 삭제·전체 비우기를 처리하는 Next.js Server Actions.
 * - DB 비밀번호와 쿼리 로직이 브라우저에 노출되지 않도록 "use server"로 서버에서만 실행한다.
 * - 모든 액션은 getSessionUserId()로 로그인 여부를 재검사하고, 본인 소유(member_id) 행만 수정·삭제한다.
 * - DB 변경 직후 /cart 및 루트 레이아웃("/", "layout")을 재검증하여 화면 합계와 Header 배지를 즉시 갱신한다.
 */
"use server";

import { pool } from "@/lib/db";
import { CartActionResult } from "@/types/cart";
import { getSessionUserId } from "@/lib/session";
import { revalidatePath } from "next/cache";

/**
 * [함수 역할]
 * 메뉴 1건을 장바구니에 담는다.
 * - 동일 상품(product_id) + 동일 옵션(options)이 이미 있으면 기존 행의 수량을 합산(UPDATE)하고,
 *   옵션이 다르면 별도의 새 행으로 추가(INSERT)한다.
 * - 사용처: components/cart/AddToCartButton.tsx
 */
export async function addToCartAction(
  productId: number,
  quantity: number = 1,
  options: string[] = [],
  optionPrice: number = 0,
): Promise<CartActionResult> {
  // 1단계(보안): 세션 쿠키(JWT)에서 로그인한 회원 ID를 꺼낸다. 비로그인이면 즉시 차단.
  const memberId = await getSessionUserId();
  if (!memberId) {
    return { success: false, message: "로그인이 필요합니다." };
  }

  // 2단계(입력 검증): DB CHECK 제약조건(1~99) 위반을 막기 위해 DB 접근 전에 수량 범위를 먼저 검사한다.
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    return { success: false, message: "수량은 1~99개 사이여야 합니다." };
  }

  try {
    // 옵션 선택 순서가 달라도(["ICE","샷"] vs ["샷","ICE"]) 같은 옵션으로 인식되도록 복사본을 정렬한다.
    const normalizedOptions = [...options].sort();

    // 3단계(중복 확인): 내 장바구니에 같은 상품 + 같은 옵션 조합이 이미 있는지 먼저 SELECT로 확인한다.
    const existing = await pool.query<{ id: number; quantity: number }>(
      `SELECT id, quantity FROM public.cart_items WHERE member_id = $1 AND product_id = $2 AND options = $3::text[]`,
      [memberId, productId, normalizedOptions],
    );

    if (existing.rows.length > 0) {
      // 이미 담긴 조합이면 수량을 합산하되, DB 최대 수량(99)을 넘지 않도록 Math.min으로 상한을 건다.
      const nextQuantity = Math.min(existing.rows[0].quantity + quantity, 99);
      await pool.query(
        `UPDATE public.cart_items SET quantity = $1 WHERE id = $2 AND member_id = $3`,
        [nextQuantity, existing.rows[0].id, memberId],
      );
    } else {
      // 처음 담는 상품이거나 옵션이 다르면 별도 행으로 INSERT한다.
      await pool.query(
        `INSERT INTO public.cart_items (member_id, product_id, quantity, options, option_price)
        VALUES ($1, $2, $3, $4, $5)`,
        [memberId, productId, quantity, normalizedOptions, optionPrice],
      );
    }

    // 4단계(캐시 갱신): 장바구니 페이지(/cart)와 모든 페이지 상단 Header 배지("/", "layout")를 최신화한다.
    revalidatePath("/cart");
    revalidatePath("/", "layout");
    return { success: true, message: "장바구니에 담았습니다." };
  } catch (error) {
    // DB 오류 발생 시 앱이 크래시되지 않도록 서버 로그만 남기고 실패 결과를 반환한다.
    console.error("장바구니 담기 실패", error);
    return { success: false, message: "장바구니 담기에 실패했습니다." };
  }
}

/**
 * [함수 역할]
 * 장바구니 목록에서 특정 항목(cartItemId) 1건의 수량을 변경한다.
 * - 사용처: components/cart/CartClient.tsx (QuantityStepper onChange 연결)
 */
export async function updateCartQuantityAction(
  cartItemId: number,
  quantity: number,
): Promise<CartActionResult> {
  // 1단계(보안): 로그인한 회원인지 확인
  const memberId = await getSessionUserId();
  if (!memberId) {
    return { success: false, message: "로그인이 필요합니다." };
  }

  // 2단계(입력 검증): 허용 수량(1~99 정수) 확인
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    return { success: false, message: "수량은 1~99개 사이여야 합니다." };
  }

  try {
    // 3단계(DB 수정): WHERE id = $2 AND member_id = $3 로 본인 소유 행만 수정되도록 보장한다.
    const result = await pool.query(
      `UPDATE public.cart_items
       SET quantity = $1
       WHERE id = $2 AND member_id = $3`,
      [quantity, cartItemId, memberId],
    );

    // 수정된 행이 0건이면 존재하지 않거나 타인 소유의 항목이므로 실패 응답 반환
    if (result.rowCount === 0) {
      return { success: false, message: "장바구니 항목을 찾을 수 없습니다." };
    }

    // 4단계(캐시 갱신): 장바구니 합계와 헤더 배지 수량을 즉시 갱신
    revalidatePath("/cart");
    revalidatePath("/", "layout");
    return { success: true };
  } catch (error) {
    console.error("장바구니 수량 변경 실패", error);
    return { success: false, message: "수량 변경에 실패했습니다." };
  }
}

/**
 * [함수 역할]
 * 장바구니 항목 1건을 개별 삭제한다. (항목 카드 우측 상단 X 버튼 클릭 시 호출)
 * - 사용처: components/cart/CartClient.tsx
 */
export async function removeCartItemAction(
  cartItemId: number,
): Promise<CartActionResult> {
  const memberId = await getSessionUserId();
  if (!memberId) {
    return { success: false, message: "로그인이 필요합니다." };
  }

  try {
    // 본인 소유(member_id = $2)인 경우에만 해당 행을 삭제한다.
    const result = await pool.query(
      `DELETE FROM public.cart_items
       WHERE id = $1 AND member_id = $2`,
      [cartItemId, memberId],
    );

    if (result.rowCount === 0) {
      return { success: false, message: "삭제할 항목을 찾을 수 없습니다." };
    }

    revalidatePath("/cart");
    revalidatePath("/", "layout");
    return { success: true, message: "항목을 삭제했습니다." };
  } catch (error) {
    console.error("장바구니 개별 삭제 실패", error);
    return { success: false, message: "항목 삭제에 실패했습니다." };
  }
}

/**
 * [함수 역할]
 * 체크박스로 선택한 여러 장바구니 항목(cartItemIds)을 한 번에 삭제한다.
 * - 사용처: components/cart/CartClient.tsx ("선택 삭제" 버튼)
 */
export async function removeCartItemsAction(
  cartItemIds: number[],
): Promise<CartActionResult> {
  const memberId = await getSessionUserId();
  if (!memberId) {
    return { success: false, message: "로그인이 필요합니다." };
  }

  // 선택한 항목이 없으면 불필요한 DB 쿼리를 보내지 않고 안내 메시지 반환
  if (cartItemIds.length === 0) {
    return { success: false, message: "삭제할 항목을 선택해 주세요." };
  }

  try {
    // PostgreSQL의 ANY($2::int[])로 배열에 포함된 ID들을 한 번의 쿼리로 일괄 삭제한다.
    // member_id = $1 조건을 함께 걸어 타인의 장바구니 항목이 삭제되는 것을 원천 차단한다.
    await pool.query(
      `DELETE FROM public.cart_items
       WHERE member_id = $1 AND id = ANY($2::int[])`,
      [memberId, cartItemIds],
    );

    revalidatePath("/cart");
    revalidatePath("/", "layout");
    return { success: true, message: "선택한 항목을 삭제했습니다." };
  } catch (error) {
    console.error("장바구니 선택 삭제 실패", error);
    return { success: false, message: "선택 삭제에 실패했습니다." };
  }
}

/**
 * [함수 역할]
 * 로그인한 회원의 장바구니 항목을 전부 삭제한다.
 * - 사용처: components/cart/CartClient.tsx ("전체 비우기" 버튼)
 */
export async function clearCartAction(): Promise<CartActionResult> {
  const memberId = await getSessionUserId();
  if (!memberId) {
    return { success: false, message: "로그인이 필요합니다." };
  }

  try {
    // 로그인한 본인의 member_id에 해당하는 행만 모두 비운다.
    await pool.query(
      `DELETE FROM public.cart_items
       WHERE member_id = $1`,
      [memberId],
    );

    revalidatePath("/cart");
    revalidatePath("/", "layout");
    return { success: true, message: "장바구니를 비웠습니다." };
  } catch (error) {
    console.error("장바구니 전체 비우기 실패", error);
    return { success: false, message: "장바구니 비우기에 실패했습니다." };
  }
}
