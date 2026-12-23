import { connection } from "next/server";
import { pool } from "@/lib/db";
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

// 메뉴(상품) 목록 반환: 카테고리·검색어·정렬 조건이 있으면 적용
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

// 특정 id의 데이터 반환
export async function getMenu(id: number): Promise<Menu> {
    const result = await pool.query<Menu>("SELECT * FROM public.products WHERE id = $1", [id]);
    return result.rows[0];
}
