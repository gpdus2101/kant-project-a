/**
 * [파일 역할]
 * Supabase PostgreSQL(cart_items, products)에서 사용자 장바구니 데이터를 조회하는 DAL 파일.
 * - DB 읽기(SELECT) 쿼리를 화면 컴포넌트(page.tsx, Header 등)와 분리하여 유지보수를 쉽게 한다.
 * - 모든 함수는 memberId를 필수로 받아 본인 소유 장바구니 데이터만 조회하도록 제한한다.
 */
import "server-only";
import { pool } from "./db";
import { connection } from "next/server";
import { CartItem } from "@/types/cart";

/**
 * [함수 역할]
 * 로그인한 회원의 전체 장바구니 목록을 최신 담은 순으로 조회한다.
 * - cart_items에는 메뉴명·가격·이미지가 없으므로 products 테이블과 JOIN하여 한 번에 가져온다.
 * - 사용처: app/(shop)/(contained)/cart/page.tsx
 * - 반환값: 장바구니 항목 배열 (CartItem[])
 */
export async function getCartItems(memberId: number): Promise<CartItem[]> {
  // Next.js 캐시를 비활성화하고 요청 시마다 DB에서 최신 장바구니 목록을 읽어온다.
  await connection();

  // cart_items(ci)와 products(p)를 product_id 기준으로 JOIN하여 화면 표시에 필요한 9개 컬럼 조회
  // - WHERE ci.member_id = $1: 로그인한 본인 소유 항목만 조회 (타인 데이터 노출 방지)
  // - ORDER BY ci.created_at DESC, ci.id DESC: 가장 최근에 담은 항목이 목록 상단에 오도록 정렬
  const cartResult = await pool.query<CartItem>(
    `SELECT ci.id, ci.product_id, p.name, ci.quantity, ci.options, ci.option_price, p.image_url, p.price, p.stock
    FROM public.cart_items AS ci
    JOIN public.products p ON p.id = ci.product_id
    WHERE ci.member_id = $1
    ORDER BY ci.created_at DESC, ci.id DESC`,
    [memberId],
  );
  return cartResult.rows;
}

/**
 * [함수 역할]
 * 로그인한 회원의 장바구니 항목 중 체크박스로 선택한 특정 ID 목록(ids)만 조회한다.
 * - 장바구니에서 선택한 항목만 주문서(/checkout?items=...)로 넘길 때 사용한다.
 * - 반환값: 선택된 장바구니 항목 배열 (CartItem[])
 */
export async function getCartItemsByIds(
  memberId: number,
  ids: number[],
): Promise<CartItem[]> {
  // 선택된 ID가 없으면 불필요한 DB 조회를 막기 위해 즉시 빈 배열 반환
  if (ids.length === 0) return [];

  // 요청 시마다 최신 DB 데이터를 조회하도록 캐시 비활성화
  await connection();

  // 본인 소유(ci.member_id = $1)이면서 전달받은 ID 배열에 포함된 항목(ci.id = ANY($2::int[]))만 조회
  const cartResult = await pool.query<CartItem>(
    `SELECT ci.id, ci.product_id, p.name, ci.quantity, ci.options, ci.option_price, p.image_url, p.price, p.stock
    FROM public.cart_items AS ci
    JOIN public.products p ON p.id = ci.product_id
    WHERE ci.member_id = $1 AND ci.id = ANY($2::int[])
    ORDER BY ci.created_at DESC, ci.id DESC `,
    [memberId, ids],
  );
  return cartResult.rows;
}

/**
 * [함수 역할]
 * 로그인한 회원의 장바구니에 담긴 총 수량 합계를 조회한다.
 * - 모든 페이지 상단에 표시되는 Header 장바구니 배지 숫자용이므로 JOIN 없이 가볍게 집계만 수행한다.
 * - 사용처: components/layout/Header.tsx
 * - 반환값: 장바구니 총 수량 (number, 비어 있으면 0)
 */
export async function getCartCount(memberId: number): Promise<number> {
  // 장바구니 변경 직후 헤더 배지에도 최신 수량이 반영되도록 캐시 비활성화
  await connection();

  // SUM(quantity): 장바구니 전체 수량 합산 (비어 있으면 NULL 반환)
  // COALESCE(..., 0): NULL일 경우 0으로 대체하여 안전하게 처리
  const countResult = await pool.query<{ count: string }>(
    `SELECT COALESCE(SUM(quantity),0) AS count
        FROM public.cart_items
        WHERE member_id = $1`,
    [memberId],
  );

  // PostgreSQL의 SUM 결과는 pg 드라이버에서 문자열로 넘어올 수 있으므로 Number()로 숫자 변환
  return Number(countResult.rows[0]?.count ?? 0);
}
