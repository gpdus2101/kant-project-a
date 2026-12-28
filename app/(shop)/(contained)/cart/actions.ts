/**
 * [파일 역할]
 * 사용자 장바구니의 담기·수량 변경·개별 삭제·선택 삭제·전체 비우기를 처리하는 Next.js Server Actions.
 * - DB 비밀번호와 쿼리 로직이 브라우저에 노출되지 않도록 "use server"로 서버에서만 실행한다.
 * - 모든 액션은 getSessionUserId()로 로그인 여부를 재검사하고, 본인 소유(member_id) 행만 수정·삭제한다.
 * - DB 변경 직후 /cart 및 루트 레이아웃("/", "layout")을 재검증하여 화면 합계와 Header 배지를 즉시 갱신한다.
 */
"use server";

import { revalidatePath } from "next/cache";
import type { PoolClient } from "pg";
import { pool } from "@/lib/db";
import {
    getDefaultQuantities,
    getTemps,
    isValidQuantity,
    MAX_REQUEST_LENGTH,
    resolveOptions,
    type MenuSelection,
    type Temp,
} from "@/lib/menu-options";
import { getMenu, getMenuOptionGroups } from "@/lib/menus";
import { getSessionUserId } from "@/lib/session";
import type { CartActionResult } from "@/types/cart";

export type AddToCartResult = "ok" | "login" | "invalid" | "error";

const MAX_MENUS_PER_ADD = 100; // 한 번에 담을 수 있는 메뉴 종류 수

// [회원 id, 메뉴 id, 수량, 옵션, 옵션 추가금]
type CartItemValues = [number, number, number, string[], number];

// 장바구니에 한 줄 저장 (트랜잭션 안에서는 pool 대신 client를 전달)
async function upsertCartItem(db: Pick<PoolClient, "query">, values: CartItemValues) {
    // 같은 메뉴·옵션이 있으면 수량 합치기 (최대 99개)
    const updated = await db.query(
        `UPDATE public.cart_items
         SET quantity = LEAST(quantity + $3::int, 99), option_price = $5::int
         WHERE id = (
             SELECT id FROM public.cart_items
             WHERE member_id = $1 AND product_id = $2 AND options = $4::text[]
             ORDER BY id LIMIT 1
         )`,
        values,
    );

    // 없으면 새로 추가
    if (updated.rowCount === 0) {
        await db.query(
            `INSERT INTO public.cart_items (member_id, product_id, quantity, options, option_price)
             VALUES ($1, $2, $3, $4, $5)`,
            values,
        );
    }
}

/**
 * [함수 역할]
 * 메뉴 1건을 장바구니에 담는다. (추가금은 서버에서 DB 값으로 계산)
 * - 같은 메뉴·옵션이 이미 있으면 수량을 합치고, 없으면 새로 추가한다.
 * - 사용처: components/menu/MenuOptionForm.tsx
 */
export async function addToCart(productId: number, selection: MenuSelection): Promise<AddToCartResult> {
    const memberId = await getSessionUserId();
    if (!memberId) return "login";

    // 브라우저에서 온 값 검증
    if (!Number.isInteger(productId) || !selection?.optionQuantities || !isValidQuantity(selection.quantity))
        return "invalid";
    const request = String(selection.request ?? "").trim();
    if (request.length > MAX_REQUEST_LENGTH) return "invalid";

    try {
        const [menu, groups] = await Promise.all([getMenu(productId), getMenuOptionGroups(productId)]);
        const resolved = menu && resolveOptions(menu.temp_option, groups, selection);
        if (!resolved) return "invalid";

        // 요청 사항 컬럼이 없어 options에 함께 저장
        const options = request ? [...resolved.options, `요청: ${request}`] : resolved.options;
        const values: CartItemValues = [memberId, productId, selection.quantity, options, resolved.optionPrice];

        await upsertCartItem(pool, values);

        // 장바구니 페이지와 헤더 배지 갱신
        revalidatePath("/", "layout");
        return "ok";
    } catch (error) {
        console.error("장바구니 담기 실패", error);
        return "error";
    }
}

/**
 * [함수 역할]
 * 여러 메뉴를 기본 옵션으로 1잔씩 한 번에 담는다. (하나라도 담을 수 없으면 전부 취소)
 * - 사용처: components/balance/BalancePicker.tsx
 */
export async function addMenusToCart(productIds: number[], temp: Temp): Promise<AddToCartResult> {
    const memberId = await getSessionUserId();
    if (!memberId) return "login";

    // 브라우저에서 온 값 검증
    if (!Array.isArray(productIds) || productIds.length === 0 || productIds.length > MAX_MENUS_PER_ADD)
        return "invalid";
    if (!productIds.every(id => Number.isInteger(id))) return "invalid";

    try {
        const items = await Promise.all(
            [...new Set(productIds)].map(async (productId): Promise<CartItemValues | null> => {
                const [menu, groups] = await Promise.all([getMenu(productId), getMenuOptionGroups(productId)]);
                if (!menu) return null;
                const resolved = resolveOptions(menu.temp_option, groups, {
                    temp: getTemps(menu.temp_option).length > 0 ? temp : null,
                    optionQuantities: getDefaultQuantities(groups),
                });
                return resolved && [memberId, productId, 1, resolved.options, resolved.optionPrice];
            }),
        );
        const validItems = items.filter(item => item !== null);
        if (validItems.length !== items.length) return "invalid";

        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            for (const item of validItems) await upsertCartItem(client, item);
            await client.query("COMMIT");
        } catch (error) {
            await client.query("ROLLBACK").catch(() => {});
            throw error;
        } finally {
            client.release();
        }

        // 장바구니 페이지와 헤더 배지 갱신
        revalidatePath("/", "layout");
        return "ok";
    } catch (error) {
        console.error("추천 메뉴 담기 실패", error);
        return "error";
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
