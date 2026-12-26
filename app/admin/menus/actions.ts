// 관리자 메뉴 등록·수정·삭제 서버 액션
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdminLoggedIn } from "@/lib/dal";
import { pool } from "@/lib/db";
import { MENU_CATEGORIES } from "@/lib/menu-filters";
import { TEMP_OPTION_LABEL, type MenuField, type MenuFormState } from "@/types/menu";

const LOGIN_REQUIRED = "관리자 로그인이 필요합니다.";
const MAX_INTEGER = 2147483647; // DB integer 최댓값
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

    const integer = (field: MenuField) => {
        const value = text(field);
        if (!/^\d+$/.test(value)) errors[field] = "0 이상의 정수를 입력해 주세요.";
        else if (Number(value) > MAX_INTEGER) errors[field] = "입력할 수 있는 값을 넘었습니다.";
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
    ];

    return { values, errors, hasError: Object.keys(errors).length > 0 };
}

// 메뉴 등록 (성공 시 목록 첫 페이지로 이동)
export async function createMenu(_prev: MenuFormState, formData: FormData): Promise<MenuFormState> {
    if (!(await isAdminLoggedIn())) return { message: LOGIN_REQUIRED, errors: {} };

    const { values, errors, hasError } = parseMenuForm(formData);
    if (hasError) return { message: "입력한 내용을 확인해 주세요.", errors };

    try {
        await pool.query(
            `INSERT INTO public.products
                (name, brand, category, price, temp_option, calories, carbs_g, protein_g, fat_g, sugar_g,
                 sodium_mg, caffeine_mg, image_url, source_url)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
            values,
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

    const { values, errors, hasError } = parseMenuForm(formData);
    if (hasError) return { message: "입력한 내용을 확인해 주세요.", errors };

    try {
        const result = await pool.query(
            `UPDATE public.products
             SET name = $1, brand = $2, category = $3, price = $4, temp_option = $5, calories = $6, carbs_g = $7,
                 protein_g = $8, fat_g = $9, sugar_g = $10, sodium_mg = $11, caffeine_mg = $12, image_url = $13,
                 source_url = $14
             WHERE id = $15`,
            [...values, id],
        );
        if (result.rowCount === 0) return { message: "메뉴를 찾을 수 없습니다.", errors: {} };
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
