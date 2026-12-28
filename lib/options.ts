// 관리자 옵션 관리 화면의 데이터 조회
import "server-only";
import { connection } from "next/server";
import { pool } from "@/lib/db";
import type { AdminOptionGroup, OptionGroupMenu } from "@/types/option";

// 옵션 그룹 전체 목록 (항목이 없는 그룹도 포함)
export async function getAdminOptionGroups(): Promise<AdminOptionGroup[]> {
    await connection();

    const result = await pool.query<AdminOptionGroup>(
        `SELECT g.id, g.name, g.admin_name, g.is_required, g.ice_only, g.sort_order,
                COALESCE((
                    SELECT json_agg(json_build_object(
                        'id', o.id, 'name', o.name, 'summary', o.summary, 'charge', o.charge,
                        'is_default', o.is_default, 'max_quantity', o.max_quantity
                    ) ORDER BY o.id)
                    FROM public.options o WHERE o.group_id = g.id
                ), '[]'::json) AS options,
                (SELECT COUNT(*)::int FROM public.product_option_groups pg WHERE pg.group_id = g.id) AS menu_count
         FROM public.option_groups g
         ORDER BY g.sort_order, g.id`,
    );
    return result.rows;
}

// 옵션 그룹을 쓰는 메뉴 목록
export async function getOptionGroupMenus(groupId: number): Promise<OptionGroupMenu[]> {
    await connection();

    const result = await pool.query<OptionGroupMenu>(
        `SELECT p.id, p.name
         FROM public.product_option_groups pg
         JOIN public.products p ON p.id = pg.product_id
         WHERE pg.group_id = $1
         ORDER BY p.name, p.id`,
        [groupId],
    );
    return result.rows;
}

// 메뉴에 연결된 옵션 그룹 id 목록
export async function getMenuOptionGroupIds(productId: number): Promise<number[]> {
    await connection();

    const result = await pool.query<{ group_id: number }>(
        "SELECT group_id FROM public.product_option_groups WHERE product_id = $1",
        [productId],
    );
    return result.rows.map(row => row.group_id);
}
