// 관리자 옵션 그룹 등록·수정·삭제 서버 액션
"use server";

import { revalidatePath } from "next/cache";
import { isAdminLoggedIn } from "@/lib/dal";
import { pool } from "@/lib/db";
import { MAX_CHARGE, MAX_QUANTITY, MAX_SORT_ORDER } from "@/lib/menu-options";
import type { OptionGroupInput, SaveOptionGroupResult } from "@/types/option";

const LOGIN_REQUIRED = "관리자 로그인이 필요합니다.";
const NOT_FOUND = "옵션 그룹을 찾을 수 없습니다.";

const isIntegerBetween = (value: unknown, min: number, max: number) =>
    Number.isInteger(value) && (value as number) >= min && (value as number) <= max;

const toText = (value: unknown) => (typeof value === "string" ? value.trim() : "");

// 브라우저에서 온 값 검증 및 정리 (잘못된 값이면 안내 문구 반환)
function parseInput(input: OptionGroupInput): OptionGroupInput | string {
    if (!input || !Array.isArray(input.options)) return "입력한 내용을 확인해 주세요.";

    const name = toText(input.name);
    const adminName = toText(input.admin_name);
    const isRequired = input.is_required === true;

    if (!name) return "그룹명을 입력해 주세요.";
    if (!adminName) return "관리용 이름을 입력해 주세요.";
    if (!isIntegerBetween(input.sort_order, 0, MAX_SORT_ORDER)) {
        return `표시 순서는 0~${MAX_SORT_ORDER} 사이의 정수로 입력해 주세요.`;
    }
    if (input.options.length === 0) return "옵션 항목을 1개 이상 추가해 주세요.";

    const options: OptionGroupInput["options"] = [];
    for (const option of input.options) {
        const optionName = toText(option?.name);
        if (!optionName) return "옵션명을 모두 입력해 주세요.";
        if (option.id !== null && !Number.isInteger(option.id)) return "입력한 내용을 확인해 주세요.";
        if (!isIntegerBetween(option.charge, 0, MAX_CHARGE)) {
            return `추가 금액은 0~${MAX_CHARGE.toLocaleString("ko-KR")}원 사이의 정수로 입력해 주세요.`;
        }
        // 필수 그룹은 1개만 고르므로 최대 수량을 쓰지 않는다
        if (!isRequired && !isIntegerBetween(option.max_quantity, 1, MAX_QUANTITY)) {
            return `최대 수량은 1~${MAX_QUANTITY} 사이의 정수로 입력해 주세요.`;
        }

        options.push({
            id: option.id,
            name: optionName,
            summary: toText(option.summary) || null,
            charge: option.charge,
            // 기본값은 필수 그룹에만 있다
            is_default: isRequired && option.is_default === true,
            max_quantity: isRequired ? 1 : option.max_quantity,
        });
    }

    if (new Set(options.map(option => option.name)).size !== options.length) {
        return "같은 옵션명이 있습니다. 옵션명은 서로 다르게 입력해 주세요.";
    }
    if (isRequired && options.filter(option => option.is_default).length !== 1) {
        return "필수 그룹은 기본값을 1개 선택해 주세요.";
    }

    return {
        name,
        admin_name: adminName,
        is_required: isRequired,
        ice_only: input.ice_only === true,
        sort_order: input.sort_order,
        options,
    };
}

// 옵션 그룹 저장 (id가 null이면 등록, 있으면 수정)
export async function saveOptionGroup(id: number | null, input: OptionGroupInput): Promise<SaveOptionGroupResult> {
    if (!(await isAdminLoggedIn())) return { ok: false, message: LOGIN_REQUIRED };
    if (id !== null && !Number.isInteger(id)) return { ok: false, message: NOT_FOUND };

    const parsed = parseInput(input);
    if (typeof parsed === "string") return { ok: false, message: parsed };

    let groupId: number;
    try {
        const saved = await saveInTransaction(id, parsed);
        if (!saved.ok) return saved;
        groupId = saved.id;
    } catch (error) {
        // 23505: 관리용 이름 중복 (유니크 제약조건 위반)
        if (
            error instanceof Error &&
            "constraint" in error &&
            error.constraint === "option_groups_admin_name_key"
        ) {
            return { ok: false, message: "이미 사용 중인 관리용 이름입니다." };
        }
        console.error("옵션 그룹 저장 실패", error);
        return { ok: false, message: "옵션 그룹 저장에 실패했습니다. 새로고침 후 다시 시도해 주세요." };
    }

    // 관리자 화면과 손님 메뉴 상세 화면 모두 갱신
    revalidatePath("/", "layout");
    return { ok: true, id: groupId };
}

// 그룹과 항목을 한 번에 저장 (중간에 실패하면 전부 취소)
async function saveInTransaction(id: number | null, input: OptionGroupInput): Promise<SaveOptionGroupResult> {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        // 동시에 저장해도 순서가 겹치지 않도록 다른 저장을 잠시 기다리게 한다 (조회는 가능)
        await client.query("LOCK TABLE public.option_groups IN SHARE ROW EXCLUSIVE MODE");

        // 그룹명이 같은 그룹(예: 시럽)은 한 메뉴에 함께 쓰지 않으므로 같은 순서를 허용한다
        const duplicate = await client.query<{ admin_name: string }>(
            `SELECT admin_name FROM public.option_groups
             WHERE sort_order = $1 AND name <> $2 AND id IS DISTINCT FROM $3::int
             ORDER BY id LIMIT 1`,
            [input.sort_order, input.name, id],
        );
        if (duplicate.rows.length > 0) {
            await client.query("ROLLBACK");
            return {
                ok: false,
                message: `표시 순서 ${input.sort_order}번은 '${duplicate.rows[0].admin_name}' 그룹이 사용 중입니다.`,
            };
        }

        const groupValues = [input.name, input.admin_name, input.is_required, input.ice_only, input.sort_order];
        const group =
            id === null
                ? await client.query<{ id: number }>(
                      `INSERT INTO public.option_groups (name, admin_name, is_required, ice_only, sort_order)
                       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
                      groupValues,
                  )
                : await client.query<{ id: number }>(
                      `UPDATE public.option_groups
                       SET name = $1, admin_name = $2, is_required = $3, ice_only = $4, sort_order = $5
                       WHERE id = $6 RETURNING id`,
                      [...groupValues, id],
                  );
        if (group.rowCount === 0) {
            await client.query("ROLLBACK");
            return { ok: false, message: NOT_FOUND };
        }
        const groupId = group.rows[0].id;

        // 화면에서 지운 항목 삭제
        const keepIds = input.options.flatMap(option => (option.id === null ? [] : [option.id]));
        await client.query("DELETE FROM public.options WHERE group_id = $1 AND id <> ALL($2::int[])", [
            groupId,
            keepIds,
        ]);

        // 이름이나 기본값을 서로 맞바꿔도 유니크 제약조건에 걸리지 않도록 잠시 비워 둔다
        await client.query(
            "UPDATE public.options SET name = '__tmp__' || id, is_default = false WHERE group_id = $1",
            [groupId],
        );

        for (const option of input.options) {
            const values = [
                groupId,
                option.name,
                option.summary,
                option.charge,
                option.is_default,
                option.max_quantity,
            ];
            if (option.id === null) {
                await client.query(
                    `INSERT INTO public.options (group_id, name, summary, charge, is_default, max_quantity)
                     VALUES ($1, $2, $3, $4, $5, $6)`,
                    values,
                );
            } else {
                const updated = await client.query(
                    `UPDATE public.options
                     SET name = $2, summary = $3, charge = $4, is_default = $5, max_quantity = $6
                     WHERE group_id = $1 AND id = $7`,
                    [...values, option.id],
                );
                if (updated.rowCount === 0) throw new Error(`옵션 항목 ${option.id}을(를) 찾을 수 없음`);
            }
        }

        await client.query("COMMIT");
        return { ok: true, id: groupId };
    } catch (error) {
        // 연결이 끊긴 경우 ROLLBACK도 실패할 수 있어 원래 오류를 유지한다
        await client.query("ROLLBACK").catch(() => {});
        throw error;
    } finally {
        client.release();
    }
}

// 옵션 그룹 삭제 (항목과 메뉴 연결은 ON DELETE CASCADE로 함께 삭제). 실패 시 오류 문구 반환
export async function deleteOptionGroup(id: number): Promise<string> {
    if (!(await isAdminLoggedIn())) return LOGIN_REQUIRED;
    if (!Number.isInteger(id)) return NOT_FOUND;

    try {
        const result = await pool.query("DELETE FROM public.option_groups WHERE id = $1", [id]);
        if (result.rowCount === 0) return NOT_FOUND;
    } catch (error) {
        console.error("옵션 그룹 삭제 실패", error);
        return "옵션 그룹 삭제에 실패했습니다.";
    }

    revalidatePath("/", "layout");
    return "";
}
