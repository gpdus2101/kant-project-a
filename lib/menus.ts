import { connection } from "next/server";
import { pool } from "@/lib/db";
import { getPaging, type PageParam } from "@/lib/paginate";
import { Menu } from "@/types/menu";
import { CATEGORIES, CategoryValue, SortValue } from "@/lib/menu-filters";

type MenuFilters = {
    category?: CategoryValue;
    keyword?: string;
    sort?: SortValue;
};

// 정렬 기준 → SQL ORDER BY (사용자 입력을 SQL에 직접 넣지 않도록 고정 매핑)
// 추천순·인기순은 기준 데이터(판매량 등)가 아직 없어서 최신순(id DESC)으로 처리
const ORDER_BY: Record<SortValue, string> = {
    recommended: "id DESC",
    popular: "id DESC",
    price_desc: "price DESC, id DESC",
    price_asc: "price ASC, id DESC",
};

// 사용자 메뉴 Data (카테고리·검색어·정렬 적용)
export async function getMenus({ category = "all", keyword = "", sort = "recommended" }: MenuFilters = {}): Promise<
    Menu[]
> {
    await connection();

    const conditions: string[] = [];
    const values: string[] = [];

    const dbCategory = CATEGORIES.find(c => c.value === category);
    if (dbCategory && "dbValue" in dbCategory) {
        values.push(dbCategory.dbValue);
        conditions.push(`$${values.length} = ANY(category)`);
    }

    const trimmed = keyword.trim();
    if (trimmed) {
        // %, _ 는 LIKE 특수문자라서 글자 그대로 검색되도록 이스케이프
        values.push(`%${trimmed.replace(/[\\%_]/g, "\\$&")}%`);
        conditions.push(`name ILIKE $${values.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const result = await pool.query<Menu>(`SELECT * FROM public.products ${where} ORDER BY ${ORDER_BY[sort]}`, values);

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
