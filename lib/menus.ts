import { connection } from "next/server";
import { pool } from "@/lib/db";
import { getPaging, type PageParam } from "@/lib/paginate";
import { Menu } from "@/types/menu";
import type { BalanceAnswers } from "@/lib/balance";
import type { OptionGroup } from "@/lib/menu-options";
import { SortValue } from "@/lib/menu-filters";

type MenuFilters = {
    category?: string; // 없으면 전체
    subcategory?: string; // 대분류가 선택됐을 때만 함께 사용
    keyword?: string;
    sort?: SortValue;
    page?: PageParam;
};

const MENU_PAGE_SIZE = 12;

// 메뉴별 주문 수량 (취소 제외)
const SOLD_COUNT = `(
    SELECT COALESCE(SUM(oi.quantity), 0)
    FROM public.order_items oi
    JOIN public.orders o ON o.id = oi.order_id
    WHERE oi.product_id = products.id AND o.status <> 'cancelled'
)`;

// 정렬 기준 → SQL ORDER BY (사용자 입력을 SQL에 직접 넣지 않도록 고정 매핑)
// 추천순은 아직 기준이 없어 최신순으로 처리
const ORDER_BY: Record<SortValue, string> = {
    recommended: "id DESC",
    popular: `${SOLD_COUNT} DESC, id DESC`,
    price_desc: "price DESC, id DESC",
    price_asc: "price ASC, id DESC",
};

// 메뉴 카테고리 Data (대분류만)
export async function getMenuCategories(): Promise<string[]> {
    await connection();

    const result = await pool.query<{ name: string }>(
        `SELECT category[1] AS name FROM public.products
         WHERE category[1] IS NOT NULL
         GROUP BY category[1] ORDER BY MIN(id)`,
    );
    return result.rows.map(row => row.name);
}

/**
 * [함수 역할]
 * 선택한 대분류(category[1])에 속한 소분류(category[2]) 목록만 중복 없이 조회한다.
 * - DB category 컬럼은 {대분류, 소분류} 2칸 배열이며 PostgreSQL 배열 인덱스는 1부터 시작한다.
 * - 메뉴 등록 순서(MIN(id))를 유지해 2차 소분류 탭 순서를 일정하게 맞춘다.
 * - 사용처: app/(shop)/(contained)/menu/page.tsx
 */
export async function getMenuSubcategories(category: string): Promise<string[]> {
    // 요청마다 최신 DB 카테고리 구성을 반영하도록 캐시 비활성화
    await connection();

    const result = await pool.query<{ name: string }>(
        `SELECT category[2] AS name FROM public.products
         WHERE category[1] = $1 AND category[2] IS NOT NULL
         GROUP BY category[2] ORDER BY MIN(id)`,
        [category],
    );
    return result.rows.map(row => row.name);
}

// 사용자 메뉴 Data
export async function getMenus({ category, subcategory, keyword = "", sort = "recommended", page }: MenuFilters = {}) {
    await connection();

    const conditions: string[] = [];
    const values: string[] = [];

    if (category) {
        values.push(category);
        conditions.push(`category[1] = $${values.length}`);
        // '라떼'가 커피(20건)와 음료(17건) 양쪽에 모두 존재하므로,
        // 소분류 필터는 단독으로 쓰지 않고 반드시 category[1] 조건과 함께 건다.
        if (subcategory) {
            values.push(subcategory);
            conditions.push(`category[2] = $${values.length}`);
        }
    }

    const trimmed = keyword.trim();
    if (trimmed) {
        // %, _ 는 LIKE 특수문자라서 글자 그대로 검색되도록 이스케이프
        values.push(`%${trimmed.replace(/[\\%_]/g, "\\$&")}%`);
        conditions.push(`name ILIKE $${values.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const countResult = await pool.query(`SELECT COUNT(*) AS count FROM public.products ${where}`, values);
    const paging = getPaging(Number(countResult.rows[0].count), page, MENU_PAGE_SIZE);

    const result = await pool.query<Menu>(
        `SELECT * FROM public.products ${where} ORDER BY ${ORDER_BY[sort]}
         LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
        [...values, paging.pageSize, (paging.pageNo - 1) * paging.pageSize],
    );

    return { pagedItems: result.rows, paging };
}

// 반반 질문 추천 Data
export async function getBalanceMenus({ cat, temp, texture, sweet, caf }: BalanceAnswers): Promise<Menu[]> {
    await connection();

    const isCoffee = cat === "coffee";
    const sugarLimit = isCoffee ? 20 : 35; // 당류 기준 (g)
    const caffeineLimit = isCoffee ? 150 : 10; // 카페인 기준 (mg)

    const conditions = [
        isCoffee ? "'커피' = ANY(category)" : "NOT ('커피' = ANY(category))",
        temp === "hot" ? "temp_option IN ('HOT', 'BOTH')" : "temp_option IN ('ICE', 'BOTH')",
        texture === "clear" ? "fat_g < 5" : "fat_g >= 5",
        caf === "high" ? `caffeine_mg >= ${caffeineLimit}` : `caffeine_mg < ${caffeineLimit}`,
    ];
    if (sweet) conditions.push(sweet === "light" ? `sugar_g < ${sugarLimit}` : `sugar_g >= ${sugarLimit}`);

    const result = await pool.query<Menu>(
        `SELECT * FROM public.products WHERE ${conditions.join(" AND ")} ORDER BY id`,
    );
    return result.rows;
}

// 신메뉴 Data (등록일 컬럼이 없어 id 순)
export async function getNewMenus(limit: number): Promise<Menu[]> {
    await connection();

    const result = await pool.query<Menu>("SELECT * FROM public.products ORDER BY id DESC LIMIT $1", [limit]);
    return result.rows;
}

// 추천메뉴 Data (주문 수량 순)
export async function getRecommendedMenus(limit: number): Promise<Menu[]> {
    await connection();

    const result = await pool.query<Menu>(`SELECT * FROM public.products ORDER BY ${ORDER_BY.popular} LIMIT $1`, [
        limit,
    ]);
    return result.rows;
}

// 관리자 메뉴 Data
export async function getAdminMenus(page: PageParam) {
    await connection();

    const countResult = await pool.query("SELECT COUNT(*) AS count FROM public.products");
    const paging = getPaging(Number(countResult.rows[0].count), page);

    const result = await pool.query<Menu>("SELECT * FROM public.products ORDER BY id DESC LIMIT $1 OFFSET $2", [
        paging.pageSize,
        (paging.pageNo - 1) * paging.pageSize,
    ]);

    return { pagedItems: result.rows, paging };
}

// 메뉴 상세 Data (id로 1개 조회)
export async function getMenu(id: number): Promise<Menu | undefined> {
    await connection();

    const result = await pool.query<Menu>("SELECT * FROM public.products WHERE id = $1", [id]);
    return result.rows[0];
}

export async function getMenuOptionGroups(productId: number): Promise<OptionGroup[]> {
    await connection();
    const result = await pool.query<OptionGroup>(
        `SELECT g.id, g.name, g.is_required, g.ice_only,
                json_agg(json_build_object(
                    'id', o.id, 'name', o.name, 'summary', o.summary, 'charge', o.charge,
                    'is_default', o.is_default, 'max_quantity', o.max_quantity
                ) ORDER BY o.id) AS options
         FROM public.product_option_groups pg
         JOIN public.option_groups g ON g.id = pg.group_id
         JOIN public.options o ON o.group_id = g.id
         WHERE pg.product_id = $1
         GROUP BY g.id
         ORDER BY g.sort_order`,
        [productId],
    );
    return result.rows;
}
