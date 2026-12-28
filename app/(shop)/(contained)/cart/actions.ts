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
import { pool, withTransaction } from "@/lib/db";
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
import { lockStock, StockError } from "@/lib/stock";
import type { CartActionResult } from "@/types/cart";

// soldout: 품절, stock: 장바구니 수량까지 합치면 재고보다 많음
export type AddToCartResult = "ok" | "login" | "invalid" | "soldout" | "stock" | "error";
export type AddMenuResult = { result: AddToCartResult; cartItemId?: number }; // cartItemId: 담긴 장바구니 항목 (바로 주문에 사용)
export type AddMenusResult = { result: AddToCartResult; menuName?: string }; // menuName: 재고가 부족한 메뉴

const MAX_MENUS_PER_ADD = 100; // 한 번에 담을 수 있는 메뉴 종류 수

// [회원 id, 메뉴 id, 수량, 옵션, 옵션 추가금]
type CartItemValues = [number, number, number, string[], number];

// 재고를 확인하고 장바구니에 한 줄 저장한 뒤 항목 id를 반환 (재고가 부족하면 StockError)
async function upsertCartItem(client: PoolClient, values: CartItemValues): Promise<number> {
    const [memberId, productId, quantity] = values;
    const product = await lockStock(client, productId);
    if (!product) throw new Error("메뉴를 찾을 수 없습니다.");
    if (product.stock === 0) throw new StockError("soldout", [product.name]);

    // 옵션이 다른 같은 메뉴까지 합쳐서 재고와 비교
    const inCart = await client.query<{ count: number }>(
        `SELECT COALESCE(SUM(quantity), 0)::int AS count FROM public.cart_items
         WHERE member_id = $1 AND product_id = $2`,
        [memberId, productId],
    );
    if (inCart.rows[0].count + quantity > product.stock) throw new StockError("stock", [product.name]);

    // 같은 메뉴·옵션이 있으면 수량 합치기 (최대 99개)
    const updated = await client.query<{ id: number }>(
        `UPDATE public.cart_items
         SET quantity = LEAST(quantity + $3::int, 99), option_price = $5::int
         WHERE id = (
             SELECT id FROM public.cart_items
             WHERE member_id = $1 AND product_id = $2 AND options = $4::text[]
             ORDER BY id LIMIT 1
         )
         RETURNING id`,
        values,
    );
    if (updated.rows[0]) return updated.rows[0].id;

    // 없으면 새로 추가
    const inserted = await client.query<{ id: number }>(
        `INSERT INTO public.cart_items (member_id, product_id, quantity, options, option_price)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id`,
        values,
    );
    return inserted.rows[0].id;
}

/**
 * [함수 역할]
 * 메뉴 1건을 장바구니에 담는다. (추가금은 서버에서 DB 값으로 계산)
 * - 같은 메뉴·옵션이 이미 있으면 수량을 합치고, 없으면 새로 추가한다.
 * - 사용처: components/menu/MenuOptionForm.tsx
 */
export async function addToCart(productId: number, selection: MenuSelection): Promise<AddMenuResult> {
    const memberId = await getSessionUserId();
    if (!memberId) return { result: "login" };

    // 브라우저에서 온 값 검증
    if (!Number.isInteger(productId) || !selection?.optionQuantities || !isValidQuantity(selection.quantity))
        return { result: "invalid" };
    const request = String(selection.request ?? "").trim();
    if (request.length > MAX_REQUEST_LENGTH) return { result: "invalid" };

    try {
        const [menu, groups] = await Promise.all([getMenu(productId), getMenuOptionGroups(productId)]);
        const resolved = menu && resolveOptions(menu.temp_option, groups, selection);
        if (!resolved) return { result: "invalid" };

        // 요청 사항 컬럼이 없어 options에 함께 저장
        const options = request ? [...resolved.options, `요청: ${request}`] : resolved.options;
        const values: CartItemValues = [memberId, productId, selection.quantity, options, resolved.optionPrice];

        const cartItemId = await withTransaction(client => upsertCartItem(client, values));

        // 장바구니 페이지와 헤더 배지 갱신
        revalidatePath("/", "layout");
        return { result: "ok", cartItemId };
    } catch (error) {
        if (error instanceof StockError) return { result: error.reason };
        console.error("장바구니 담기 실패", error);
        return { result: "error" };
    }
}

/**
 * [함수 역할]
 * 여러 메뉴를 기본 옵션으로 1잔씩 한 번에 담는다. (하나라도 담을 수 없으면 전부 취소)
 * - 사용처: components/balance/BalancePicker.tsx
 */
export async function addMenusToCart(productIds: number[], temp: Temp): Promise<AddMenusResult> {
    const memberId = await getSessionUserId();
    if (!memberId) return { result: "login" };

    // 브라우저에서 온 값 검증
    if (!Array.isArray(productIds) || productIds.length === 0 || productIds.length > MAX_MENUS_PER_ADD)
        return { result: "invalid" };
    if (!productIds.every(id => Number.isInteger(id))) return { result: "invalid" };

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
        if (validItems.length !== items.length) return { result: "invalid" };

        // 여러 메뉴를 잠글 때는 항상 id 순으로 (교착 상태 방지)
        validItems.sort((a, b) => a[1] - b[1]);
        await withTransaction(async client => {
            for (const item of validItems) await upsertCartItem(client, item);
        });

        // 장바구니 페이지와 헤더 배지 갱신
        revalidatePath("/", "layout");
        return { result: "ok" };
    } catch (error) {
        if (error instanceof StockError) return { result: error.reason, menuName: error.menuNames[0] };
        console.error("추천 메뉴 담기 실패", error);
        return { result: "error" };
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
    // 3단계(재고 확인 + DB 수정): 본인 소유(member_id) 항목만 조회·수정한다.
    const failMessage = await withTransaction(async (client) => {
      const found = await client.query<{ product_id: number }>(
        `SELECT product_id FROM public.cart_items
         WHERE id = $1 AND member_id = $2`,
        [cartItemId, memberId],
      );
      if (!found.rows[0]) return "장바구니 항목을 찾을 수 없습니다.";

      const productId = found.rows[0].product_id;
      const product = await lockStock(client, productId);
      const cart = await client.query<{ id: number; quantity: number }>(
        `SELECT id, quantity FROM public.cart_items
         WHERE member_id = $1 AND product_id = $2`,
        [memberId, productId],
      );
      const current = cart.rows.find((row) => row.id === cartItemId);
      if (!product || !current) return "장바구니 항목을 찾을 수 없습니다.";

      // 늘릴 때만 재고와 비교한다. (담은 뒤 재고가 줄어도 수량을 줄일 수는 있어야 함)
      const total = cart.rows.reduce((sum, row) => sum + row.quantity, 0);
      const nextTotal = total - current.quantity + quantity;
      if (quantity > current.quantity && nextTotal > product.stock) {
        return product.stock === 0
          ? "품절된 메뉴입니다."
          : `재고가 ${product.stock}개 남아 더 담을 수 없습니다.`;
      }

      await client.query(
        "UPDATE public.cart_items SET quantity = $1 WHERE id = $2",
        [quantity, cartItemId],
      );
      return null;
    });
    if (failMessage) {
      revalidatePath("/cart"); // 화면의 재고도 최신 값으로 갱신
      return { success: false, message: failMessage };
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
