/**
 * [파일 역할]
 * 주문서(/checkout)의 모의 결제 및 주문 생성을 처리하는 Next.js Server Action 파일.
 * - 브라우저에서 전달된 금액·옵션은 신뢰하지 않고, DB(cart_items JOIN products) 기준으로 금액을 재계산한다.
 * - PostgreSQL 트랜잭션(BEGIN → COMMIT / ROLLBACK)으로 주문 생성(orders)·품목 저장(order_items)·
 *   선택 장바구니 삭제(cart_items)를 원자적으로 처리하여 부분 저장 사고를 방지한다.
 * - 완료 후 캐시(/cart, /mypage/orders, 루트 레이아웃 헤더 배지)를 갱신하고 /checkout/complete로 이동한다.
 */
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { PoolClient } from "pg";
import { pool } from "@/lib/db";
import { getSessionUserId } from "@/lib/session";
import { deductOrderStock, StockError } from "@/lib/stock";
import { parseCartItemIds } from "@/lib/utils";
import type { CheckoutActionState } from "@/types/order";

// PostgreSQL int4(integer) 컬럼이 허용하는 최대 양수 값 (초과 시 DB 저장 오류 방지용)
const MAX_PG_INT = 2147483647;

// 연락처 허용 문자 형식: 숫자, +, 하이픈(-), 공백만 허용 (추가로 숫자만 8~15자리인지 별도 검사)
const PHONE_REGEX = /^[0-9+\-\s]+$/;

/**
 * [함수 역할]
 * 주문서 폼 제출을 받아 모의 결제(주문 생성)를 수행한다.
 * - useActionState 훅에 연결하므로 (_prevState, formData) 시그니처를 사용한다.
 * - 성공 시 try/catch 바깥에서 /checkout/complete?orderId=<생성된ID>로 리다이렉트한다.
 */
export async function createOrderAction(
  _prevState: CheckoutActionState,
  formData: FormData,
): Promise<CheckoutActionState> {
  // 1. 로그인 확인: 서버 액션은 직접 호출될 수 있으므로 세션 쿠키를 다시 검증한다.
  // - redirect()는 내부적으로 예외를 던져 동작하므로 반드시 try/catch 바깥에서 호출한다.
  const memberId = await getSessionUserId();
  if (!memberId) redirect("/login");

  // 2. hidden input("items") 재파싱: 개발자 도구로 조작된 값·빈 값·잘못된 ID를 차단한다.
  const itemIds = parseCartItemIds(String(formData.get("items") ?? ""));
  if (!itemIds) {
    return {
      success: false,
      message:
        "주문할 장바구니 항목이 올바르지 않습니다. 장바구니에서 다시 선택해 주세요.",
    };
  }

  // 3. 수령인 정보 추출 및 공백 정리 (가격·옵션·총액 필드는 의도적으로 아예 읽지 않음)
  const recipientName = String(formData.get("recipientName") ?? "").trim();
  const recipientPhone = String(formData.get("recipientPhone") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();

  // 4. 필드별 유효성 검증: 오류가 있는 필드만 fieldErrors 객체에 담아 Input 아래에 표시한다.
  const fieldErrors: NonNullable<CheckoutActionState["fieldErrors"]> = {};

  if (!recipientName) {
    fieldErrors.recipientName = "수령인 이름을 입력해 주세요.";
  } else if (recipientName.length > 50) {
    fieldErrors.recipientName = "수령인 이름은 50자 이하로 입력해 주세요.";
  }

  // 하이픈·공백 등을 제거한 순수 숫자 개수도 확인해 "---" 같은 비정상 입력을 차단한다.
  const phoneDigits = recipientPhone.replace(/\D/g, "");
  if (!recipientPhone) {
    fieldErrors.recipientPhone = "연락처를 입력해 주세요.";
  } else if (
    recipientPhone.length > 30 ||
    !PHONE_REGEX.test(recipientPhone) ||
    phoneDigits.length < 8 ||
    phoneDigits.length > 15
  ) {
    fieldErrors.recipientPhone = "올바른 연락처를 입력해 주세요.";
  }

  // 픽업 주문 기준이므로 주소는 비어 있어도 통과하며, 길이 상한(200자)만 확인한다.
  if (address.length > 200) {
    fieldErrors.address = "주소는 200자 이하로 입력해 주세요.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      success: false,
      message: "입력 정보를 확인해 주세요.",
      fieldErrors,
    };
  }

  // 트랜잭션에 사용할 단일 DB 커넥션과 생성된 주문 ID를 try/catch 바깥에 선언
  let client: PoolClient | undefined;
  let createdOrderId: number | null = null;

  try {
    // 5. Pool에서 전용 커넥션 1개 빌리기 (pool.query를 따로 쓰면 매번 다른 연결이 잡혀 트랜잭션이 깨짐!)
    client = await pool.connect();
    await client.query("BEGIN");

    // 6. 본인 소유 선택 항목을 products 가격과 JOIN해 조회 + 행 잠금(FOR UPDATE OF ci)
    const cartResult = await client.query<{
      id: number;
      product_id: number;
      quantity: number;
      options: string[];
      option_price: number;
      price: number;
    }>(
      `SELECT ci.id, ci.product_id, ci.quantity, ci.options, ci.option_price, p.price
       FROM public.cart_items AS ci
       JOIN public.products AS p ON p.id = ci.product_id
       WHERE ci.member_id = $1 AND ci.id = ANY($2::int[])
       ORDER BY ci.id ASC
       FOR UPDATE OF ci`,
      [memberId, itemIds],
    );

    // 요청한 ID 개수와 실제 조회된 행 수가 다르면(이미 주문·삭제·타인 ID) 롤백하고 중단
    if (cartResult.rows.length !== itemIds.length) {
      await client.query("ROLLBACK");
      return {
        success: false,
        message:
          "선택한 장바구니 항목 중 주문할 수 없는 항목이 있습니다. 장바구니를 다시 확인해 주세요.",
      };
    }

    // 7. DB 값 기준으로 단가·총액 재계산 (클라이언트 전송 금액 절대 신뢰 금지)
    const orderLines = cartResult.rows.map((row) => {
      const unitPrice = Number(row.price) + Number(row.option_price);
      const quantity = Number(row.quantity);
      return {
        productId: Number(row.product_id),
        quantity,
        unitPrice,
        options: Array.isArray(row.options) ? row.options : [],
      };
    });

    const totalPrice = orderLines.reduce(
      (sum, line) => sum + line.unitPrice * line.quantity,
      0,
    );

    // PostgreSQL CHECK 제약조건 및 int4 범위 사전 확인
    const hasInvalidLine = orderLines.some(
      (line) =>
        !Number.isInteger(line.unitPrice) ||
        line.unitPrice < 0 ||
        !Number.isInteger(line.quantity) ||
        line.quantity <= 0,
    );
    if (
      hasInvalidLine ||
      !Number.isInteger(totalPrice) ||
      totalPrice < 0 ||
      totalPrice > MAX_PG_INT
    ) {
      throw new Error("계산된 주문 금액 또는 수량이 유효 범위를 벗어났습니다.");
    }

    // 8. public.orders INSERT (픽업 기준: status='paid', address 비어 있으면 NULL)
    const orderResult = await client.query<{ id: number }>(
      `INSERT INTO public.orders
         (member_id, status, total_price, recipient_name, recipient_phone, address)
       VALUES ($1, 'paid', $2, $3, $4, $5)
       RETURNING id`,
      [memberId, totalPrice, recipientName, recipientPhone, address || null],
    );
    createdOrderId = orderResult.rows[0].id;

    // 9. public.order_items INSERT (옵션은 text[] 배열로 저장 — 이슈 #28 기준)
    for (const line of orderLines) {
      await client.query(
        `INSERT INTO public.order_items (order_id, product_id, quantity, unit_price, options)
         VALUES ($1, $2, $3, $4, $5::text[])`,
        [
          createdOrderId,
          line.productId,
          line.quantity,
          line.unitPrice,
          line.options,
        ],
      );
    }

    // 재고 차감: 부족한 메뉴가 있으면 StockError가 발생해 주문 전체가 취소된다.
    await deductOrderStock(client, createdOrderId);

    // 10. 주문 완료된 항목만 public.cart_items에서 DELETE (미선택 항목은 그대로 유지)
    const deleteResult = await client.query(
      `DELETE FROM public.cart_items
       WHERE member_id = $1 AND id = ANY($2::int[])`,
      [memberId, itemIds],
    );
    if (deleteResult.rowCount !== itemIds.length) {
      throw new Error("장바구니 항목 삭제 건수가 일치하지 않습니다.");
    }

    // 11. 3가지 쓰기 작업이 모두 성공했을 때만 최종 확정(COMMIT)
    await client.query("COMMIT");
  } catch (error) {
    // 중간에 하나라도 실패하면 ROLLBACK으로 orders/order_items/cart_items를 전부 원상복구
    if (client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("주문 트랜잭션 롤백 실패", rollbackError);
      }
    }
    if (error instanceof StockError) {
      return {
        success: false,
        message: `재고가 부족한 메뉴가 있습니다: ${error.menuNames.join(", ")}. 장바구니에서 수량을 확인해 주세요.`,
      };
    }
    console.error("주문 생성(모의 결제) 실패", error);
    return {
      success: false,
      message: "결제 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",
    };
  } finally {
    // 성공/실패 여부와 관계없이 빌린 커넥션을 반드시 Pool에 반납!
    client?.release();
  }

  // 12. try/catch 바깥에서 캐시 갱신 및 주문 완료 페이지로 이동
  revalidatePath("/cart");
  revalidatePath("/mypage/orders");
  revalidatePath("/", "layout");
  redirect(`/checkout/complete?orderId=${createdOrderId}`);
}
