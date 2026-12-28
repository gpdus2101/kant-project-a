// 관리자 메뉴 등록·수정·삭제 서버 액션
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdminLoggedIn } from "@/lib/dal";
import { pool } from "@/lib/db";
import { MENU_CATEGORIES } from "@/lib/menu-filters";
import { TEMP_OPTION_LABEL, type MenuField, type MenuFormState } from "@/types/menu";

const LOGIN_REQUIRED = "관리자 로그인이 필요합니다.";
const CHECK_INPUT = "입력한 내용을 확인해 주세요.";
const MAX_INTEGER = 2147483647; // DB integer 최댓값
const MAX_STOCK = 99999;
const MAX_DECIMAL = 99999.9; // DB numeric(6,1) 최댓값

// 입력값 검증 및 변환
function parseMenuForm(formData: FormData) {
    const errors: MenuFormState["errors"] = {};
    const text = (field: MenuField) => String(formData.get(field) ?? "").trim();

    const requiredText = (field: MenuField) => {
        const value = text(field);
        if (!value) errors[field] = "필수 입력 항목입니다.";
        return value;
    };

    const integer = (field: MenuField, max = MAX_INTEGER) => {
        const value = text(field);
        if (!/^\d+$/.test(value)) errors[field] = "0 이상의 정수를 입력해 주세요.";
        else if (Number(value) > max) errors[field] = "입력할 수 있는 값을 넘었습니다.";
        return Number(value);
    };

    const decimal = (field: MenuField) => {
        const value = text(field);
        if (!/^\d+(\.\d)?$/.test(value)) errors[field] = "0 이상, 소수점 첫째 자리까지 입력해 주세요.";
        else if (Number(value) > MAX_DECIMAL) errors[field] = "입력할 수 있는 값을 넘었습니다.";
        return Number(value);
    };

    // http(s) 주소만 허용 (allowPath: 내부 경로도 허용)
    const url = (field: MenuField, allowPath = false) => {
        const value = text(field);
        if (!value) return null;
        const isPath = allowPath && /^\/(?!\/)/.test(value);
        if (!isPath && !(/^https?:\/\//i.test(value) && URL.canParse(value))) {
            errors[field] = "올바른 주소를 입력해 주세요.";
        }
        return value;
    };

    const category = MENU_CATEGORIES.find(c => c.join("/") === text("category"));
    if (!category) errors.category = "카테고리를 선택해 주세요.";

    const tempOption = text("temp_option");
    if (!Object.hasOwn(TEMP_OPTION_LABEL, tempOption)) errors.temp_option = "온도를 선택해 주세요.";

    // INSERT·UPDATE 컬럼 순서와 일치해야 함
    const values = [
        requiredText("name"),
        requiredText("brand"),
        category,
        integer("price"),
        tempOption,
        integer("calories"),
        decimal("carbs_g"),
        decimal("protein_g"),
        decimal("fat_g"),
        decimal("sugar_g"),
        decimal("sodium_mg"),
        decimal("caffeine_mg"),
        url("image_url", true),
        url("source_url"),
        integer("stock", MAX_STOCK),
    ];

    // 체크한 옵션 그룹 id (중복 제거)
    const groupIds = [...new Set(formData.getAll("option_group_ids").map(Number))];
    if (groupIds.some(id => !Number.isInteger(id) || id < 1 || id > MAX_INTEGER)) {
        errors.option_group_ids = "옵션 그룹을 다시 선택해 주세요.";
    }

    return { values, groupIds, errors, hasError: Object.keys(errors).length > 0 };
}

// 고른 옵션 그룹 확인 (문제가 있으면 오류 문구 반환)
async function checkOptionGroups(groupIds: number[]): Promise<string> {
    if (groupIds.length === 0) return "";

    const result = await pool.query<{ name: string }>(
        "SELECT name FROM public.option_groups WHERE id = ANY($1::int[])",
        [groupIds],
    );
    if (result.rows.length !== groupIds.length) return "삭제된 옵션 그룹이 있습니다. 새로고침 후 다시 선택해 주세요.";
    if (new Set(result.rows.map(row => row.name)).size !== groupIds.length) {
        return "그룹명이 같은 옵션 그룹은 하나만 선택할 수 있습니다.";
    }
    return "";
}

// 메뉴와 옵션 그룹 연결을 한 번에 저장 (중간에 실패하면 전부 취소). 메뉴가 없으면 false
async function saveMenuWithGroups(sql: string, values: unknown[], groupIds: number[]): Promise<boolean> {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const saved = await client.query<{ id: number }>(sql, values);
        if (saved.rowCount === 0) {
            await client.query("ROLLBACK");
            return false;
        }
        const menuId = saved.rows[0].id;

        // 체크 해제한 연결은 지우고, 새로 체크한 연결만 추가
        await client.query(
            "DELETE FROM public.product_option_groups WHERE product_id = $1 AND group_id <> ALL($2::int[])",
            [menuId, groupIds],
        );
        await client.query(
            `INSERT INTO public.product_option_groups (product_id, group_id)
             SELECT $1::int, unnest($2::int[])
             ON CONFLICT DO NOTHING`,
            [menuId, groupIds],
        );

        await client.query("COMMIT");
        return true;
    } catch (error) {
        // 연결이 끊긴 경우 ROLLBACK도 실패할 수 있어 원래 오류를 유지한다
        await client.query("ROLLBACK").catch(() => {});
        throw error;
    } finally {
        client.release();
    }
}

// 메뉴 등록 (성공 시 목록 첫 페이지로 이동)
export async function createMenu(_prev: MenuFormState, formData: FormData): Promise<MenuFormState> {
    if (!(await isAdminLoggedIn())) return { message: LOGIN_REQUIRED, errors: {} };

    const { values, groupIds, errors, hasError } = parseMenuForm(formData);
    if (hasError) return { message: CHECK_INPUT, errors };

    try {
        const groupError = await checkOptionGroups(groupIds);
        if (groupError) return { message: CHECK_INPUT, errors: { option_group_ids: groupError } };

        await saveMenuWithGroups(
            `INSERT INTO public.products
                (name, brand, category, price, temp_option, calories, carbs_g, protein_g, fat_g, sugar_g,
                 sodium_mg, caffeine_mg, image_url, source_url, stock)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
             RETURNING id`,
            values,
            groupIds,
        );
    } catch (error) {
        console.error("메뉴 등록 실패", error);
        return { message: "메뉴 등록에 실패했습니다.", errors: {} };
    }

    // redirect는 try 밖에서 호출해야 함
    revalidatePath("/admin/menus");
    redirect("/admin/menus");
}

// 메뉴 수정
export async function updateMenu(id: number, _prev: MenuFormState, formData: FormData): Promise<MenuFormState> {
    if (!(await isAdminLoggedIn())) return { message: LOGIN_REQUIRED, errors: {} };

    const { values, groupIds, errors, hasError } = parseMenuForm(formData);
    if (hasError) return { message: CHECK_INPUT, errors };

    try {
        const groupError = await checkOptionGroups(groupIds);
        if (groupError) return { message: CHECK_INPUT, errors: { option_group_ids: groupError } };

        // 수정하는 동안 팔린 수량이 사라지지 않도록, 화면에 보였던 재고와의 차이만큼만 더하고 뺀다
        const shownStock = Number(formData.get("shown_stock"));
        if (!Number.isInteger(shownStock)) return { message: CHECK_INPUT, errors: {} };

        const updated = await saveMenuWithGroups(
            `UPDATE public.products
             SET name = $1, brand = $2, category = $3, price = $4, temp_option = $5, calories = $6, carbs_g = $7,
                 protein_g = $8, fat_g = $9, sugar_g = $10, sodium_mg = $11, caffeine_mg = $12, image_url = $13,
                 source_url = $14, stock = GREATEST(stock + $15::int - $16::int, 0)
             WHERE id = $17
             RETURNING id`,
            [...values, shownStock, id],
            groupIds,
        );
        if (!updated) return { message: "메뉴를 찾을 수 없습니다.", errors: {} };
    } catch (error) {
        console.error("메뉴 수정 실패", error);
        return { message: "메뉴 수정에 실패했습니다.", errors: {} };
    }

    revalidatePath("/admin/menus");
    return { message: "메뉴가 수정되었습니다.", errors: {} };
}

// 메뉴 삭제 (실패 시 오류 문구 반환)
export async function deleteMenu(id: number): Promise<string> {
    if (!(await isAdminLoggedIn())) return LOGIN_REQUIRED;

    try {
        const result = await pool.query("DELETE FROM public.products WHERE id = $1", [id]);
        if (result.rowCount === 0) return "메뉴를 찾을 수 없습니다.";
    } catch (error) {
        // 23503: 주문 내역이 있는 메뉴 (외래키 위반)
        if (error instanceof Error && "code" in error && error.code === "23503") {
            return "주문 내역이 있는 메뉴는 삭제할 수 없습니다.";
        }
        console.error("메뉴 삭제 실패", error);
        return "메뉴 삭제에 실패했습니다.";
    }

    revalidatePath("/admin/menus");
    return "";
}
